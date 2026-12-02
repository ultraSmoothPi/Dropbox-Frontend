"use client"

import { useEffect, useState } from "react"
import { LoaderCircleIcon, PackageIcon, PackagePlusIcon, PencilIcon, Trash2Icon } from "lucide-react"
import { AppShell } from "@/components/app-shell"
import { ErrorToast } from "@/components/error-toast"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { BoxPicker } from "@/components/ui/box-picker"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

type ParcelStatus = "waiting" | "complete" | "fail"
type Parcel = {
  id: string
  trackingId: string
  description?: string | null
  carrier?: string | null
  status: ParcelStatus
  boxIds?: string[]
  completedByBoxId?: string | null
  createdAt?: string
  updatedAt?: string
}
type DropBox = { id: string; name: string; location?: string | null }
type Envelope<T> = { data?: T; message?: string }

const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080").replace(/\/$/, "")

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, { ...init, credentials: "include", headers: { "Content-Type": "application/json", ...init?.headers } })
  const body = await response.json().catch(() => ({})) as Envelope<T>
  if (!response.ok) throw new Error(body.message || "Request failed")
  return body.data as T
}

function statusMeta(status: ParcelStatus): { label: string; variant: "warning" | "success" | "danger" } {
  if (status === "complete") return { label: "Complete", variant: "success" }
  if (status === "fail") return { label: "Failed", variant: "danger" }
  return { label: "Waiting", variant: "warning" }
}

function isRetryable(status: ParcelStatus) {
  return status === "waiting" || status === "fail"
}

function formatDate(value?: string) {
  if (!value) return "—"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "—"
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(date)
}

function sameBoxSet(a: string[], b: string[]) {
  if (a.length !== b.length) return false
  const set = new Set(b)
  return a.every((id) => set.has(id))
}

function detectCourier(trackingId: string): string {
  const value = trackingId.trim().toUpperCase().replaceAll(/\s+/g, "")
  if (/^TH\d{12}[A-Z]$/.test(value)) return "Shopee Express (SPX)"
  if (/^(EE|ED|RR|RB|CP)\d{9}TH$/.test(value)) return "Thailand Post"
  if (/^TH(?=[A-Z0-9]{11,12}$)(?=[A-Z0-9]*[A-Z])(?=[A-Z0-9]*\d)[A-Z0-9]+$/.test(value)) return "Flash Express"
  if (/^(KEX|TBK|SHP)\d{9,12}$/.test(value) && value.length >= 12 && value.length <= 15) return "KEX (Kerry Express)"
  if (/^\d{10}$/.test(value)) return "DHL Express"
  if (/^(?:\d{12,15}|JT[A-Z0-9]{10,13})$/.test(value)) return "J&T Express"
  if (/^NVTH[A-Z0-9]{10,12}$/.test(value)) return "Ninja Van"
  if (/^BEX(?:TH)?[A-Z0-9]+$/.test(value) && value.length >= 14 && value.length <= 18) return "Best Express"
  return ""
}

export default function Page() {
  const [parcels, setParcels] = useState<Parcel[]>([])
  const [boxes, setBoxes] = useState<DropBox[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState("")
  const [deleteTarget, setDeleteTarget] = useState<Parcel | null>(null)
  const [error, setError] = useState("")
  const [trackingId, setTrackingId] = useState("")
  const [description, setDescription] = useState("")
  const [carrier, setCarrier] = useState("")
  const [autoDetectedCarrier, setAutoDetectedCarrier] = useState("")
  const [boxIds, setBoxIds] = useState<string[]>([])
  const [addOpen, setAddOpen] = useState(false)
  const [editing, setEditing] = useState<Parcel | null>(null)
  const [editTrackingId, setEditTrackingId] = useState("")
  const [editDescription, setEditDescription] = useState("")
  const [editCarrier, setEditCarrier] = useState("")
  const [editBoxIds, setEditBoxIds] = useState<string[]>([])

  useEffect(() => {
    let active = true
    Promise.all([api<Parcel[]>("/api/v1/parcels"), api<DropBox[]>("/api/v1/dropboxes")])
      .then(([result, nextBoxes]) => {
        if (!active) return
        setParcels(result)
        setBoxes(nextBoxes ?? [])
        setError("")
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : "Could not load parcels")
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  function boxNames(ids?: string[]) {
    if (!ids || ids.length === 0) return "—"
    return ids.map((id) => boxes.find((box) => box.id === id)?.name ?? id.slice(0, 8)).join(", ")
  }

  function openAdd() {
    setTrackingId("")
    setDescription("")
    setCarrier("")
    setAutoDetectedCarrier("")
    setBoxIds([])
    setError("")
    setAddOpen(true)
  }

  function replaceParcel(updated: Parcel) {
    setParcels((current) => current.map((parcel) => parcel.id === updated.id ? updated : parcel))
  }

  async function createParcel(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (boxIds.length === 0) {
      setError("Assign this parcel to at least one box")
      return
    }
    setSaving(true)
    setError("")
    try {
      const created = await api<Parcel>("/api/v1/parcels", { method: "POST", body: JSON.stringify({ trackingId: trackingId.trim(), description: description.trim(), carrier: carrier.trim(), boxIds }) })
      setParcels((current) => [created, ...current])
      setTrackingId("")
      setDescription("")
      setCarrier("")
      setAutoDetectedCarrier("")
      setBoxIds([])
      setAddOpen(false)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not add tracking number")
    } finally {
      setSaving(false)
    }
  }

  function openDelete(parcel: Parcel) {
    setDeleteTarget(parcel)
    setError("")
  }

  async function deleteParcel() {
    if (!deleteTarget) return
    setDeletingId(deleteTarget.id)
    setError("")
    try {
      await api<void>(`/api/v1/parcels/${encodeURIComponent(deleteTarget.id)}`, { method: "DELETE" })
      setParcels((current) => current.filter((item) => item.id !== deleteTarget.id))
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not delete parcel")
    } finally {
      setDeletingId("")
      setDeleteTarget(null)
    }
  }

  function openEdit(parcel: Parcel) {
    setEditing(parcel)
    setEditTrackingId(parcel.trackingId)
    setEditDescription(parcel.description ?? "")
    setEditCarrier(parcel.carrier ?? "")
    setEditBoxIds(parcel.boxIds ?? [])
    setError("")
  }

  async function saveEdit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!editing) return
    const payload: { trackingId?: string; description?: string; carrier?: string; boxIds?: string[] } = {}
    if (isRetryable(editing.status) && editTrackingId.trim() && editTrackingId.trim() !== editing.trackingId) payload.trackingId = editTrackingId.trim()
    if (editDescription.trim() !== (editing.description ?? "")) payload.description = editDescription.trim()
    if (editCarrier.trim() !== (editing.carrier ?? "")) payload.carrier = editCarrier.trim()
    if (isRetryable(editing.status) && !sameBoxSet(editBoxIds, editing.boxIds ?? [])) payload.boxIds = editBoxIds
    if (Object.keys(payload).length === 0) return
    setSaving(true)
    setError("")
    try {
      replaceParcel(await api<Parcel>(`/api/v1/parcels/${encodeURIComponent(editing.id)}`, { method: "PATCH", body: JSON.stringify(payload) }))
      setEditing(null)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not update parcel")
    } finally {
      setSaving(false)
    }
  }

  const editRetryable = editing ? isRetryable(editing.status) : false
  const editDirty = editing ? (
    (editRetryable && editTrackingId.trim() !== editing.trackingId) ||
    editDescription.trim() !== (editing.description ?? "") ||
    editCarrier.trim() !== (editing.carrier ?? "") ||
    (editRetryable && !sameBoxSet(editBoxIds, editing.boxIds ?? []))
  ) : false
  const editBoxesValid = !editRetryable || editBoxIds.length > 0 || (editing?.boxIds ?? []).length === 0

  return (
    <AppShell title="Parcels">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">Parcels</h1>
          <p className="text-sm text-muted-foreground">Track incoming deliveries and choose which box may receive each one. Failed deliveries can be retried.</p>
        </div>
        <Button onClick={openAdd}>
          <PackagePlusIcon data-icon="inline-start" /> Report parcel
        </Button>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 py-12 text-sm text-muted-foreground"><LoaderCircleIcon className="animate-spin" /> Loading parcels…</div>
      ) : parcels.length === 0 ? (
        <Empty className="min-h-64 border">
          <EmptyHeader>
            <EmptyMedia variant="icon"><PackageIcon /></EmptyMedia>
            <EmptyTitle>No parcels yet</EmptyTitle>
            <EmptyDescription>Add a tracking number and assign it to a box so the delivery is accepted in the right place.</EmptyDescription>
          </EmptyHeader>
          <Button variant="outline" onClick={openAdd}><PackagePlusIcon data-icon="inline-start" /> Report parcel</Button>
        </Empty>
      ) : (
        <Card className="min-w-0">
          <CardHeader className="pb-4">
            <CardTitle>Tracked parcels</CardTitle>
            <CardDescription>Newest tracking numbers and their arrival status.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tracking</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead className="w-28">Carrier</TableHead>
                  <TableHead>Boxes</TableHead>
                  <TableHead className="w-28">Status</TableHead>
                  <TableHead className="w-44">Added</TableHead>
                  <TableHead className="w-28">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {parcels.map((parcel) => {
                  const meta = statusMeta(parcel.status)
                  const retryable = isRetryable(parcel.status)
                  const deleting = deletingId === parcel.id
                  return (
                    <TableRow key={parcel.id}>
                      <TableCell className="font-mono text-xs">{parcel.trackingId}</TableCell>
                      <TableCell className="max-w-64 truncate text-muted-foreground">{parcel.description || "—"}</TableCell>
                      <TableCell className="max-w-28 truncate text-muted-foreground">{parcel.carrier || "—"}</TableCell>
                      <TableCell className="max-w-48 truncate text-muted-foreground">{boxNames(parcel.boxIds)}</TableCell>
                      <TableCell><Badge variant={meta.variant}>{meta.label}</Badge></TableCell>
                      <TableCell className="text-muted-foreground">{formatDate(parcel.createdAt)}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Button variant="ghost" size="icon-sm" onClick={() => openEdit(parcel)} aria-label="Edit parcel details" title="Edit parcel details">
                            <PencilIcon />
                          </Button>
                          {retryable && (
                            <Button variant="ghost" size="icon-sm" disabled={deleting} onClick={() => openDelete(parcel)} aria-label="Delete tracking number" title="Delete tracking number">
                              {deleting ? <LoaderCircleIcon className="animate-spin" /> : <Trash2Icon />}
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Report a parcel</DialogTitle>
            <DialogDescription>Add the tracking number, choose the boxes that may receive it, and optional details.</DialogDescription>
          </DialogHeader>
          <form id="parcel-create-form" onSubmit={(event) => void createParcel(event)} className="grid gap-5 sm:grid-cols-2">
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="tracking-id">Tracking number</FieldLabel>
                <Input id="tracking-id" autoFocus maxLength={128} required value={trackingId} onChange={(event) => {
                  const value = event.target.value
                  const detected = detectCourier(value)
                  setTrackingId(value)
                  if (!carrier || carrier === autoDetectedCarrier) {
                    setCarrier(detected)
                    setAutoDetectedCarrier(detected)
                  }
                }} placeholder="EE123456789TH" />
              </Field>
              <Field>
                <FieldLabel htmlFor="parcel-carrier">Carrier</FieldLabel>
                <Input id="parcel-carrier" maxLength={100} value={carrier} onChange={(event) => {
                  setCarrier(event.target.value)
                  setAutoDetectedCarrier("")
                }} placeholder="KEX, Flash Express, ..." />
              </Field>
              <Field>
                <FieldLabel htmlFor="parcel-description">Description</FieldLabel>
                <Textarea id="parcel-description" maxLength={500} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="What is inside?" />
              </Field>
            </FieldGroup>
            <FieldGroup className="sm:border-l sm:pl-5">
              <Field>
                <FieldLabel>Deliver to boxes</FieldLabel>
                <BoxPicker boxes={boxes} value={boxIds} onChange={setBoxIds} />
                <FieldDescription>Choose at least one box. Only these boxes can receive the parcel.</FieldDescription>
              </Field>
            </FieldGroup>
          </form>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button type="submit" form="parcel-create-form" disabled={saving || !trackingId.trim() || boxIds.length === 0}>
              {saving && <LoaderCircleIcon className="animate-spin" />} Save parcel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(editing)} onOpenChange={(open) => { if (!open) setEditing(null) }}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit parcel</DialogTitle>
            <DialogDescription>Failed parcels can be retried. Tracking details and assigned boxes can be changed while waiting or failed; completed parcels are final.</DialogDescription>
          </DialogHeader>
          <form id="parcel-edit-form" onSubmit={(event) => void saveEdit(event)} className="grid gap-5 sm:grid-cols-2">
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="edit-tracking-id">Tracking number</FieldLabel>
                <Input id="edit-tracking-id" autoFocus maxLength={128} required disabled={!editRetryable} value={editTrackingId} onChange={(event) => setEditTrackingId(event.target.value)} />
                {!editRetryable && <FieldDescription>Completed parcels keep their tracking number.</FieldDescription>}
              </Field>
              <Field>
                <FieldLabel htmlFor="edit-parcel-carrier">Carrier</FieldLabel>
                <Input id="edit-parcel-carrier" maxLength={100} value={editCarrier} onChange={(event) => setEditCarrier(event.target.value)} placeholder="UPS, FedEx, DHL…" />
              </Field>
              <Field>
                <FieldLabel htmlFor="edit-parcel-description">Description</FieldLabel>
                <Textarea id="edit-parcel-description" maxLength={500} value={editDescription} onChange={(event) => setEditDescription(event.target.value)} placeholder="What is inside?" />
              </Field>
            </FieldGroup>
            <FieldGroup className="sm:border-l sm:pl-5">
              <Field>
                <FieldLabel>Deliver to boxes</FieldLabel>
                <BoxPicker boxes={boxes} value={editBoxIds} onChange={setEditBoxIds} disabled={!editRetryable} />
                <FieldDescription>{editRetryable ? "Only these boxes can receive the parcel." : "Boxes are locked after a parcel is completed."}</FieldDescription>
              </Field>
            </FieldGroup>
          </form>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
            <Button type="submit" form="parcel-edit-form" disabled={saving || !editTrackingId.trim() || !editDirty || !editBoxesValid}>
              {saving && <LoaderCircleIcon className="animate-spin" />} Save changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ErrorToast messages={error ? [error] : []} />

      <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => { if (!open && !deletingId) setDeleteTarget(null) }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete parcel?</DialogTitle>
            <DialogDescription>
              Tracking number {deleteTarget?.trackingId} will be removed. This can only be done while the parcel is waiting.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setDeleteTarget(null)} disabled={Boolean(deletingId)}>Cancel</Button>
            <Button type="button" variant="destructive" onClick={() => void deleteParcel()} disabled={Boolean(deletingId)}>
              {deletingId ? <LoaderCircleIcon className="animate-spin" /> : <Trash2Icon />} Delete parcel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppShell>
  )
}
