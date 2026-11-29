"use client"

import { useEffect, useState } from "react"
import { LoaderCircleIcon, PackageIcon, PackagePlusIcon, PencilIcon, Trash2Icon } from "lucide-react"
import { AppShell } from "@/components/app-shell"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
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
  completedByBoxId?: string | null
  createdAt?: string
  updatedAt?: string
}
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

function formatDate(value?: string) {
  if (!value) return "—"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "—"
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(date)
}

export default function Page() {
  const [parcels, setParcels] = useState<Parcel[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState("")
  const [deleteTarget, setDeleteTarget] = useState<Parcel | null>(null)
  const [error, setError] = useState("")
  const [trackingId, setTrackingId] = useState("")
  const [description, setDescription] = useState("")
  const [carrier, setCarrier] = useState("")
  const [addOpen, setAddOpen] = useState(false)
  const [editing, setEditing] = useState<Parcel | null>(null)
  const [editTrackingId, setEditTrackingId] = useState("")
  const [editDescription, setEditDescription] = useState("")
  const [editCarrier, setEditCarrier] = useState("")

  useEffect(() => {
    let active = true
    api<Parcel[]>("/api/v1/parcels")
      .then((result) => {
        if (!active) return
        setParcels(result)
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

  function replaceParcel(updated: Parcel) {
    setParcels((current) => current.map((parcel) => parcel.id === updated.id ? updated : parcel))
  }

  async function createParcel(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setError("")
    try {
      const created = await api<Parcel>("/api/v1/parcels", { method: "POST", body: JSON.stringify({ trackingId: trackingId.trim(), description: description.trim(), carrier: carrier.trim() }) })
      setParcels((current) => [created, ...current])
      setTrackingId("")
      setDescription("")
      setCarrier("")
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
    setError("")
  }

  async function saveEdit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!editing) return
    const payload: { trackingId?: string; description?: string; carrier?: string } = {}
    if (editing.status === "waiting" && editTrackingId.trim() && editTrackingId.trim() !== editing.trackingId) payload.trackingId = editTrackingId.trim()
    if (editDescription.trim() !== (editing.description ?? "")) payload.description = editDescription.trim()
    if (editCarrier.trim() !== (editing.carrier ?? "")) payload.carrier = editCarrier.trim()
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

  const editWaiting = editing?.status === "waiting"
  const editDirty = editing ? (
    (editWaiting && editTrackingId.trim() !== editing.trackingId) ||
    editDescription.trim() !== (editing.description ?? "") ||
    editCarrier.trim() !== (editing.carrier ?? "")
  ) : false

  return (
    <AppShell title="Parcels">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">Parcels</h1>
          <p className="text-sm text-muted-foreground">Track incoming deliveries; the drop box updates the final status.</p>
        </div>
        <Button onClick={() => { setError(""); setAddOpen(true) }}>
          <PackagePlusIcon data-icon="inline-start" /> Report parcel
        </Button>
      </div>

      {error && <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">{error}</p>}

      {loading ? (
        <div className="flex items-center gap-2 py-12 text-sm text-muted-foreground"><LoaderCircleIcon className="animate-spin" /> Loading parcels…</div>
      ) : parcels.length === 0 ? (
        <Empty className="min-h-64 border">
          <EmptyHeader>
            <EmptyMedia variant="icon"><PackageIcon /></EmptyMedia>
            <EmptyTitle>No parcels yet</EmptyTitle>
            <EmptyDescription>Add a tracking number so the drop box can recognize the delivery when it arrives.</EmptyDescription>
          </EmptyHeader>
          <Button variant="outline" onClick={() => setAddOpen(true)}><PackagePlusIcon data-icon="inline-start" /> Report parcel</Button>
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
                  <TableHead className="w-28">Status</TableHead>
                  <TableHead className="w-44">Added</TableHead>
                  <TableHead className="w-28">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {parcels.map((parcel) => {
                  const meta = statusMeta(parcel.status)
                  const waiting = parcel.status === "waiting"
                  const deleting = deletingId === parcel.id
                  return (
                    <TableRow key={parcel.id}>
                      <TableCell className="font-mono text-xs">{parcel.trackingId}</TableCell>
                      <TableCell className="max-w-64 truncate text-muted-foreground">{parcel.description || "—"}</TableCell>
                      <TableCell className="max-w-28 truncate text-muted-foreground">{parcel.carrier || "—"}</TableCell>
                      <TableCell><Badge variant={meta.variant}>{meta.label}</Badge></TableCell>
                      <TableCell className="text-muted-foreground">{formatDate(parcel.createdAt)}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Button variant="ghost" size="icon-sm" onClick={() => openEdit(parcel)} aria-label="Edit parcel details" title="Edit parcel details">
                            <PencilIcon />
                          </Button>
                          {waiting && (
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
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Report a parcel</DialogTitle>
            <DialogDescription>Add the tracking number and optional details. The drop box will match it when the parcel arrives.</DialogDescription>
          </DialogHeader>
          <form id="parcel-create-form" onSubmit={(event) => void createParcel(event)}>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="tracking-id">Tracking number</FieldLabel>
                <Input id="tracking-id" autoFocus maxLength={128} required value={trackingId} onChange={(event) => setTrackingId(event.target.value)} placeholder="TRK-1001" />
                <FieldDescription>Up to 128 characters. Tracking numbers must be unique.</FieldDescription>
              </Field>
              <Field>
                <FieldLabel htmlFor="parcel-carrier">Carrier</FieldLabel>
                <Input id="parcel-carrier" maxLength={100} value={carrier} onChange={(event) => setCarrier(event.target.value)} placeholder="UPS, FedEx, DHL…" />
                <FieldDescription>Optional. Up to 100 characters.</FieldDescription>
              </Field>
              <Field>
                <FieldLabel htmlFor="parcel-description">Description</FieldLabel>
                <Textarea id="parcel-description" maxLength={500} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="What is inside?" />
                <FieldDescription>Optional. Up to 500 characters.</FieldDescription>
              </Field>
            </FieldGroup>
          </form>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button type="submit" form="parcel-create-form" disabled={saving || !trackingId.trim()}>
              {saving && <LoaderCircleIcon className="animate-spin" />} Save parcel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(editing)} onOpenChange={(open) => { if (!open) setEditing(null) }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit parcel</DialogTitle>
            <DialogDescription>Description and carrier can be edited any time. The tracking number can only change while waiting.</DialogDescription>
          </DialogHeader>
          <form id="parcel-edit-form" onSubmit={(event) => void saveEdit(event)}>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="edit-tracking-id">Tracking number</FieldLabel>
                <Input id="edit-tracking-id" autoFocus maxLength={128} required disabled={!editWaiting} value={editTrackingId} onChange={(event) => setEditTrackingId(event.target.value)} />
                {!editWaiting && <FieldDescription>Final parcels keep their tracking number.</FieldDescription>}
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
          </form>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
            <Button type="submit" form="parcel-edit-form" disabled={saving || !editTrackingId.trim() || !editDirty}>
              {saving && <LoaderCircleIcon className="animate-spin" />} Save changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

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
