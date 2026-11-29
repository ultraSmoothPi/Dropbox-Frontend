"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { QRCodeSVG } from "qrcode.react"
import { CheckIcon, CopyIcon, LoaderCircleIcon, PlusIcon, QrCodeIcon, RefreshCwIcon } from "lucide-react"
import { AppShell } from "@/components/app-shell"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty"
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

type DropBox = { id: string; name: string; location: string; status: "not_onboarded" | "onboarding" | "offline" | "online"; createdAt?: string; claimedAt?: string; lastSeenAt?: string }
type Envelope<T> = { data?: T; message?: string }
type Onboarding = { dropBox: DropBox; token: string; expiresAt: string }

const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080").replace(/\/$/, "")

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, { ...init, credentials: "include", headers: { "Content-Type": "application/json", ...init?.headers } })
  const body = await response.json().catch(() => ({})) as Envelope<T>
  if (!response.ok) throw new Error(body.message || "Request failed")
  return body.data as T
}

function formatSeen(value?: string) {
  if (!value) return "Never"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "Never"
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(date)
}

export default function Page() {
  const [boxes, setBoxes] = useState<DropBox[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [name, setName] = useState("")
  const [location, setLocation] = useState("")
  const [addOpen, setAddOpen] = useState(false)
  const [onboardOpen, setOnboardOpen] = useState(false)
  const [onboarding, setOnboarding] = useState<Onboarding | null>(null)
  const [copied, setCopied] = useState(false)

  const loadBoxes = useCallback(async () => {
    try { setBoxes(await api<DropBox[]>("/api/v1/dropboxes")); setError("") }
    catch (reason) { setError(reason instanceof Error ? reason.message : "Could not load drop boxes") }
    finally { setLoading(false) }
  }, [])

  useEffect(() => {
    let active = true
    api<DropBox[]>("/api/v1/dropboxes")
      .then((result) => {
        if (!active) return
        setBoxes(result)
        setError("")
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : "Could not load drop boxes")
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])
  useEffect(() => {
    if (!onboardOpen || !onboarding) return
    const timer = window.setInterval(() => { void loadBoxes() }, 2500)
    return () => window.clearInterval(timer)
  }, [onboardOpen, onboarding, loadBoxes])

  const onboarded = useMemo(() => onboarding && boxes.find((box) => box.id === onboarding.dropBox.id)?.claimedAt, [boxes, onboarding])
  const qrValue = useMemo(() => onboarding ? JSON.stringify({ version: 1, api: API_URL, boxId: onboarding.dropBox.id, token: onboarding.token }) : "", [onboarding])

  async function createDropBox(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setError("")
    try {
      await api<DropBox>("/api/v1/dropboxes", { method: "POST", body: JSON.stringify({ name: name.trim(), location: location.trim() }) })
      setName(""); setLocation(""); setAddOpen(false); await loadBoxes()
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Could not create drop box") }
    finally { setSaving(false) }
  }

  async function startOnboarding(box: DropBox) {
    setError(""); setSaving(true)
    try {
      const result = await api<Onboarding>(`/api/v1/dropboxes/${encodeURIComponent(box.id)}/onboard`, { method: "POST" })
      setOnboarding(result); setOnboardOpen(true); await loadBoxes()
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Could not start onboarding") }
    finally { setSaving(false) }
  }

  async function copyPayload() {
    await navigator.clipboard.writeText(qrValue); setCopied(true); window.setTimeout(() => setCopied(false), 1800)
  }

  return (
    <AppShell title="Drop Boxes">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">Drop Boxes</h1>
          <p className="text-sm text-muted-foreground">Register a box, then scan its claim code with the Raspberry Pi.</p>
        </div>
        <Button onClick={() => { setError(""); setAddOpen(true) }}><PlusIcon data-icon="inline-start" /> Add drop box</Button>
      </div>

      {error && <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">{error}</p>}

      {loading ? <div className="flex items-center gap-2 py-12 text-sm text-muted-foreground"><LoaderCircleIcon className="animate-spin" /> Loading drop boxes…</div>
        : boxes.length === 0 ? <Empty className="min-h-64 border"><EmptyHeader><EmptyTitle>No drop boxes yet</EmptyTitle><EmptyDescription>Add your first box to save it to your account, then onboard its Raspberry Pi.</EmptyDescription></EmptyHeader><Button variant="outline" onClick={() => setAddOpen(true)}><PlusIcon data-icon="inline-start" /> Add drop box</Button></Empty>
          : <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{boxes.map((box) => {
            const claimed = Boolean(box.claimedAt)
            const online = box.status === "online"
            return <Card key={box.id}>
              <CardHeader className="flex flex-row items-start justify-between gap-3">
                <div className="flex min-w-0 flex-col gap-1"><CardTitle className="truncate">{box.name}</CardTitle><CardDescription className="truncate">{box.location || "No location set"}</CardDescription></div>
                <Badge variant={online ? "default" : claimed ? "secondary" : "outline"}>{online ? "Online" : claimed ? "Offline" : "Not onboarded"}</Badge>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <div className="flex items-center justify-between text-sm"><span className="text-muted-foreground">Last seen</span><span>{formatSeen(box.lastSeenAt)}</span></div>
                {!claimed && <Button variant="outline" className="w-full" disabled={saving} onClick={() => void startOnboarding(box)}><QrCodeIcon data-icon="inline-start" /> Onboard box</Button>}
              </CardContent>
            </Card>
          })}</div>}

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add a drop box</DialogTitle><DialogDescription>Save the box details first. You can onboard the Pi after it appears here.</DialogDescription></DialogHeader>
          <form id="dropbox-create-form" onSubmit={(event) => void createDropBox(event)}>
            <FieldGroup>
              <Field><FieldLabel htmlFor="box-name">Name</FieldLabel><Input id="box-name" autoFocus maxLength={100} required value={name} onChange={(event) => setName(event.target.value)} placeholder="Front porch" /></Field>
              <Field><FieldLabel htmlFor="box-location">Location</FieldLabel><Input id="box-location" maxLength={200} value={location} onChange={(event) => setLocation(event.target.value)} placeholder="Bangkok" /><FieldDescription>Optional. Add a room or address label.</FieldDescription></Field>
            </FieldGroup>
          </form>
          <DialogFooter><Button type="button" variant="outline" onClick={() => setAddOpen(false)}>Cancel</Button><Button type="submit" form="dropbox-create-form" disabled={saving || !name.trim()}>{saving && <LoaderCircleIcon className="animate-spin" />} Save drop box</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={onboardOpen} onOpenChange={(open) => { setOnboardOpen(open); if (!open) setOnboarding(null) }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>{onboarded ? "Box onboarded" : "Onboard your Raspberry Pi"}</DialogTitle><DialogDescription>{onboarded ? `${onboarding?.dropBox.name} has securely claimed its device certificate.` : "Open the dropbox-iot setup on the Pi and point its camera at this code. The claim code expires in 10 minutes."}</DialogDescription></DialogHeader>
          <div className="flex flex-col items-center gap-4 py-2">
            {onboarded ? <div className="flex size-16 items-center justify-center rounded-full bg-primary/10 text-primary"><CheckIcon /></div> : <div className="rounded-xl border bg-white p-4"><QRCodeSVG value={qrValue} size={220} level="M" includeMargin /></div>}
            {!onboarded && onboarding && <><p className="text-center text-xs text-muted-foreground">Expires {new Intl.DateTimeFormat(undefined, { timeStyle: "short" }).format(new Date(onboarding.expiresAt))}. The token can only be used once.</p><Button variant="ghost" size="sm" onClick={() => void copyPayload()}>{copied ? <CheckIcon data-icon="inline-start" /> : <CopyIcon data-icon="inline-start" />}{copied ? "Copied setup payload" : "Copy setup payload"}</Button></>}
            <Button variant="outline" size="sm" onClick={() => void loadBoxes()}><RefreshCwIcon data-icon="inline-start" /> Refresh status</Button>
          </div>
          <DialogFooter><Button onClick={() => { setOnboardOpen(false); setOnboarding(null) }}>{onboarded ? "Done" : "Close"}</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </AppShell>
  )
}
