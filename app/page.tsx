"use client"

import Link from "next/link"
import { useCallback, useEffect, useMemo, useState } from "react"
import {
  ArrowRightIcon,
  BoxIcon,
  CheckCircle2Icon,
  CheckIcon,
  ClockIcon,
  LinkIcon,
  LoaderCircleIcon,
  PackagePlusIcon,
  RadioIcon,
  TrendingDownIcon,
  TrendingUpIcon,
  WifiIcon,
  WifiOffIcon,
  XCircleIcon,
  XIcon,
} from "lucide-react"
import { AppShell } from "@/components/app-shell"
import { DeliveriesChart, type DayBucket } from "@/components/dashboard/deliveries-chart"
import { ErrorToast } from "@/components/error-toast"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { BoxPicker } from "@/components/ui/box-picker"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import { fetchSession } from "@/lib/session"
import { cn } from "@/lib/utils"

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
type BoxStatus = "not_onboarded" | "onboarding" | "offline" | "online"
type DropBox = { id: string; name: string; location: string; status: BoxStatus; createdAt?: string; claimedAt?: string; lastSeenAt?: string }
type Message = { id: string; topic: string; payload: string; time: string; qos?: number }
type Envelope<T> = { data?: T; message?: string }
type FeedKind = "ok" | "bad" | "info" | "neutral"
type FeedItem = { key: string; kind: FeedKind; title: string; detail: string; time: number }

const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080").replace(/\/$/, "")
const DAY = 24 * 60 * 60 * 1000
const REFRESH_MS = 30_000

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, { ...init, credentials: "include", headers: { "Content-Type": "application/json", ...init?.headers } })
  const body = await response.json().catch(() => ({})) as Envelope<T>
  if (!response.ok) throw new Error(body.message || "Request failed")
  return body.data as T
}

function toTime(value?: string | null) {
  if (!value) return NaN
  return new Date(value).getTime()
}

function relative(time: number, now: number) {
  if (Number.isNaN(time)) return "—"
  const diff = Math.max(0, now - time)
  if (diff < 60_000) return "just now"
  if (diff < 3_600_000) return `${Math.round(diff / 60_000)}m ago`
  if (diff < DAY) return `${Math.round(diff / 3_600_000)}h ago`
  const days = Math.round(diff / DAY)
  return days === 1 ? "yesterday" : `${days} days ago`
}

const clock = new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false })
const shortDate = new Intl.DateTimeFormat(undefined, { weekday: "short", day: "numeric", month: "short" })
const longDate = new Intl.DateTimeFormat(undefined, { weekday: "long", day: "numeric", month: "long" })

function startOfDay(time: number) {
  const date = new Date(time)
  date.setHours(0, 0, 0, 0)
  return date
}

// Completed/failed parcels grouped by the local day the gateway set their final status.
function bucketByDay(parcels: Parcel[], days: number, now: number): DayBucket[] {
  const today = startOfDay(now)
  const buckets: DayBucket[] = Array.from({ length: days }, (_, i) => ({
    date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - (days - 1 - i)),
    delivered: 0,
    rejected: 0,
  }))
  const first = buckets[0].date.getTime()
  for (const parcel of parcels) {
    if (parcel.status === "waiting") continue
    const time = toTime(parcel.updatedAt)
    if (Number.isNaN(time) || time < first) continue
    const index = Math.floor((startOfDay(time).getTime() - first) / DAY + 0.5)
    const bucket = buckets[index]
    if (!bucket) continue
    if (parcel.status === "complete") bucket.delivered += 1
    else bucket.rejected += 1
  }
  return buckets
}

const boxStatus: Record<BoxStatus, { label: string; variant: "success" | "neutral" | "info"; icon: typeof WifiIcon }> = {
  online: { label: "Online", variant: "success", icon: WifiIcon },
  offline: { label: "Offline", variant: "neutral", icon: WifiOffIcon },
  onboarding: { label: "Setting up", variant: "info", icon: LinkIcon },
  not_onboarded: { label: "Not set up", variant: "info", icon: LinkIcon },
}

const feedStyle: Record<FeedKind, { className: string; icon: typeof CheckIcon }> = {
  ok: { className: "bg-[#DCFCE7] text-[#15803D] dark:bg-success/15 dark:text-success", icon: CheckIcon },
  bad: { className: "bg-[#FEE2E2] text-[#B91C1C] dark:bg-destructive/15 dark:text-destructive", icon: XIcon },
  info: { className: "bg-[#DBEAFE] text-[#1D4ED8] dark:bg-info/15 dark:text-info", icon: RadioIcon },
  neutral: { className: "bg-[#E2E8F0] text-[#475569] dark:bg-neutral/15 dark:text-neutral", icon: WifiOffIcon },
}

function describeMessage(message: Message, boxes: Map<string, DropBox>): FeedItem {
  const [root, boxId, channel] = message.topic.split("/")
  const box = root === "dropbox" && boxId ? boxes.get(boxId) : undefined
  const name = box?.name ?? (boxId ? `Box ${boxId.slice(0, 8)}` : "Device")
  const payload = message.payload.trim()
  const base = { key: `m-${message.id}`, time: toTime(message.time), detail: `${message.topic} · ${payload.slice(0, 60)}` }
  if (root === "dropbox" && channel === "status" && payload === "online") return { ...base, kind: "ok", title: `${name} is online` }
  if (root === "dropbox" && channel === "status" && payload === "offline") return { ...base, kind: "neutral", title: `${name} went offline` }
  if (root === "dropbox") return { ...base, kind: "info", title: `Message from ${name}` }
  return { ...base, kind: "info", title: "Device message" }
}

function isStatusMessage(message: Message) {
  const parts = message.topic.split("/")
  return parts.length === 3 && parts[0] === "dropbox" && parts[2] === "status"
}

function isHeartbeat(message: Message) {
  const parts = message.topic.split("/")
  return parts.length === 3 && parts[0] === "dropbox" && parts[2] === "heartbeat"
}

function isLogAck(message: Message) {
  const parts = message.topic.split("/")
  return parts.length === 4 && parts[0] === "dropbox" && parts[2] === "logs" && parts[3] === "ack"
}

export default function Page() {
  const [parcels, setParcels] = useState<Parcel[]>([])
  const [boxes, setBoxes] = useState<DropBox[]>([])
  const [messages, setMessages] = useState<Message[]>([])
  const [loadingData, setLoading] = useState(true)
  const [error, setError] = useState<string[]>([])
  const [connected, setConnected] = useState(false)
  const [name, setName] = useState("")
  // The clock starts on the client: reading the time during prerender is not allowed with Cache Components.
  const [clockNow, setNow] = useState<number | null>(null)
  const now = clockNow ?? 0
  const loading = loadingData || clockNow === null
  const [range, setRange] = useState<7 | 14>(14)
  const [addOpen, setAddOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState("")
  const [trackingId, setTrackingId] = useState("")
  const [carrier, setCarrier] = useState("")
  const [description, setDescription] = useState("")
  const [parcelBoxIds, setParcelBoxIds] = useState<string[]>([])
  const [freshId, setFreshId] = useState("")

  const load = useCallback(async () => {
    const [parcelsResult, boxesResult] = await Promise.allSettled([
      api<Parcel[]>("/api/v1/parcels"),
      api<DropBox[]>("/api/v1/dropboxes"),
    ])
    const nextErrors: string[] = []
    if (parcelsResult.status === "fulfilled") {
      setParcels(parcelsResult.value ?? [])
    } else {
      nextErrors.push(parcelsResult.reason instanceof Error ? parcelsResult.reason.message : "Could not load parcels")
    }
    if (boxesResult.status === "fulfilled") {
      setBoxes(boxesResult.value ?? [])
    } else {
      nextErrors.push(boxesResult.reason instanceof Error ? boxesResult.reason.message : "Could not load drop boxes")
    }
    setError(nextErrors)
    setLoading(false)
  }, [])

  // Initial load, then refresh parcels and boxes so gateway results show up without a reload.
  useEffect(() => {
    let active = true
    const run = () => { if (active && document.visibilityState === "visible") void load() }
    const tickNow = () => setNow(Date.now())
    run()
    const start = window.setTimeout(tickNow, 0)
    const timer = window.setInterval(run, REFRESH_MS)
    const tick = window.setInterval(tickNow, 15_000)
    fetchSession().then((user) => { if (active && user) setName(user.username || user.email.split("@")[0]) })
    return () => { active = false; window.clearTimeout(start); window.clearInterval(timer); window.clearInterval(tick) }
  }, [load])

  // Recent log/status messages plus the live stream. Heartbeats refresh last
  // seen without flooding the small dashboard feed, and acks are backend-only.
  useEffect(() => {
    let active = true
    Promise.allSettled([
      api<Message[]>("/api/v1/debug/messages?channel=logs&limit=50"),
      api<Message[]>("/api/v1/debug/messages?channel=status&limit=50"),
    ]).then((results) => {
      if (!active) return
      const incoming = results
        .flatMap((result) => result.status === "fulfilled" && Array.isArray(result.value) ? result.value : [])
        .filter((message) => !isHeartbeat(message) && !isLogAck(message))
      setMessages((current) => mergeMessages(current, incoming))
    })
    const events = new EventSource(`${API_URL}/api/v1/debug/messages/stream`, { withCredentials: true })
    events.onopen = () => setConnected(true)
    events.onerror = () => setConnected(false)
    events.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data) as Message
        if (isHeartbeat(message)) {
          const [, boxId] = message.topic.split("/")
          setBoxes((current) => current.map((box) => box.id === boxId ? { ...box, lastSeenAt: message.time } : box))
          return
        }
        if (isLogAck(message)) return
        setMessages((current) => mergeMessages(current, [message]))
        if (isStatusMessage(message)) {
          const [, boxId] = message.topic.split("/")
          const status = message.payload.trim()
          if (status === "online" || status === "offline") {
            setBoxes((current) => current.map((box) => box.id === boxId ? { ...box, status, lastSeenAt: message.time } : box))
          }
        }
      } catch { /* Ignore malformed packets and keep the stream open. */ }
    }
    return () => { active = false; events.close() }
  }, [])

  const boxById = useMemo(() => new Map(boxes.map((box) => [box.id, box])), [boxes])
  const waiting = useMemo(
    () => parcels.filter((p) => p.status === "waiting").sort((a, b) => toTime(b.createdAt) - toTime(a.createdAt)),
    [parcels],
  )
  const fortnight = useMemo(() => bucketByDay(parcels, 14, now), [parcels, now])
  const chartData = range === 7 ? fortnight.slice(-7) : fortnight

  const sum = (list: DayBucket[], key: "delivered" | "rejected") => list.reduce((total, d) => total + d[key], 0)
  const delivered7 = sum(fortnight.slice(-7), "delivered")
  const deliveredPrev7 = sum(fortnight.slice(0, 7), "delivered")
  const rejected7 = sum(fortnight.slice(-7), "rejected")
  const rangeDelivered = sum(chartData, "delivered")
  const rangeRejected = sum(chartData, "rejected")
  const busiest = chartData.reduce((best, d) => d.delivered + d.rejected > best.delivered + best.rejected ? d : best, chartData[0])
  const online = boxes.filter((b) => b.status === "online").length
  const pendingSetup = boxes.filter((b) => b.status === "not_onboarded" || b.status === "onboarding")
  const oldestWaiting = waiting.length ? toTime(waiting[waiting.length - 1].createdAt) : NaN

  const feed = useMemo(() => {
    const items: FeedItem[] = messages.map((message) => describeMessage(message, boxById))
    for (const parcel of parcels) {
      if (parcel.status === "waiting") continue
      const box = parcel.completedByBoxId ? boxById.get(parcel.completedByBoxId) : undefined
      const where = box ? ` at ${box.name}` : ""
      items.push(parcel.status === "complete"
        ? { key: `p-${parcel.id}`, kind: "ok", title: `Parcel delivered · ${parcel.trackingId}`, detail: `Gateway marked complete${where}`, time: toTime(parcel.updatedAt) }
        : { key: `p-${parcel.id}`, kind: "bad", title: `Parcel rejected · ${parcel.trackingId}`, detail: `Gateway marked failed${where}`, time: toTime(parcel.updatedAt) })
    }
    return items.filter((item) => !Number.isNaN(item.time)).sort((a, b) => b.time - a.time).slice(0, 12)
  }, [messages, parcels, boxById])

  function boxNames(ids?: string[]) {
    if (!ids || ids.length === 0) return "—"
    return ids.map((id) => boxById.get(id)?.name ?? id.slice(0, 8)).join(", ")
  }

  function openAdd() {
    setTrackingId("")
    setCarrier("")
    setDescription("")
    setParcelBoxIds([])
    setFormError("")
    setAddOpen(true)
  }

  async function createParcel(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (parcelBoxIds.length === 0) {
      setFormError("Assign this parcel to at least one box")
      return
    }
    setSaving(true)
    setFormError("")
    try {
      const created = await api<Parcel>("/api/v1/parcels", {
        method: "POST",
        body: JSON.stringify({ trackingId: trackingId.trim(), description: description.trim(), carrier: carrier.trim(), boxIds: parcelBoxIds }),
      })
      setParcels((current) => [created, ...current])
      setFreshId(created.id)
      setAddOpen(false)
    } catch (reason) {
      setFormError(reason instanceof Error ? reason.message : "Could not add this tracking number")
    } finally {
      setSaving(false)
    }
  }

  return (
    <AppShell title="Dashboard">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-balance md:text-[28px]">
            {name ? `Welcome back, ${name}` : "Welcome back"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {clockNow ? `${longDate.format(clockNow)} · here` : "Here"} is what is happening with your drop boxes.
          </p>
        </div>
        <div className="flex w-full flex-wrap gap-2 sm:w-auto">
          <Link href="/dropboxes" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "flex-1 px-3 sm:flex-none")}>
            <LinkIcon data-icon="inline-start" /> Set up a drop box
          </Link>
          <Button size="lg" className="flex-1 px-3 sm:flex-none" onClick={openAdd}>
            <PackagePlusIcon data-icon="inline-start" /> Add parcel
          </Button>
        </div>
      </div>

      {/* Summary */}
      <section aria-label="Summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          tone="accent"
          label="Waiting for delivery"
          icon={ClockIcon}
          loading={loading}
          value={waiting.length}
          foot={waiting.length ? `Oldest added ${relative(oldestWaiting, now)}` : "Nothing waiting"}
        />
        <MetricCard
          label="Delivered · 7 days"
          icon={CheckCircle2Icon}
          tone="success"
          loading={loading}
          value={delivered7}
          foot={
            <span className="flex items-center gap-1.5">
              {delivered7 >= deliveredPrev7
                ? <TrendingUpIcon className="size-3.5 text-success-foreground" />
                : <TrendingDownIcon className="size-3.5 text-muted-foreground" />}
              {delivered7 - deliveredPrev7 >= 0 ? "+" : ""}{delivered7 - deliveredPrev7} vs previous 7 days
            </span>
          }
        />
        <MetricCard
          label="Rejected at box · 7 days"
          icon={XCircleIcon}
          tone="danger"
          loading={loading}
          value={rejected7}
          foot="Scanned tracking number did not match"
        />
        <MetricCard
          label="Boxes online"
          icon={WifiIcon}
          tone="primary"
          loading={loading}
          value={<>{online}<span className="text-base font-medium text-muted-foreground">/{boxes.length}</span></>}
          foot={
            boxes.length ? (
              <span className="flex h-1.5 w-full gap-0.5 overflow-hidden rounded-full bg-muted" aria-hidden>
                {boxes.map((box) => (
                  <i key={box.id} className={cn("h-full flex-1 rounded-full", box.status === "online" ? "bg-success" : box.status === "offline" ? "bg-neutral" : "bg-border")} />
                ))}
              </span>
            ) : "No drop boxes yet"
          }
        />
      </section>

      <section className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        {/* Deliveries chart */}
        <Card className="min-w-0 rounded-2xl">
          <CardHeader>
            <CardTitle className="font-semibold">Deliveries</CardTitle>
            <CardDescription>Parcels the gateway marked complete or rejected each day</CardDescription>
            <CardAction>
              <div role="group" aria-label="Time range" className="inline-flex gap-0.5 rounded-lg bg-muted p-0.5">
                {([7, 14] as const).map((days) => (
                  <button
                    key={days}
                    type="button"
                    aria-pressed={range === days}
                    onClick={() => setRange(days)}
                    className={cn(
                      "rounded-md px-3 py-1 text-xs font-medium text-muted-foreground transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                      range === days && "bg-card text-foreground shadow-sm",
                    )}
                  >
                    {days} days
                  </button>
                ))}
              </div>
            </CardAction>
          </CardHeader>
          <CardContent>
            <div className="mb-2 flex flex-wrap gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5"><i className="size-2.5 rounded-[3px] bg-chart-delivered" />Delivered</span>
              <span className="flex items-center gap-1.5"><i className="size-2.5 rounded-[3px] bg-chart-rejected" />Rejected</span>
            </div>
            {loading ? <Skeleton className="h-[220px] w-full" /> : <DeliveriesChart data={chartData} />}
            <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-2 border-t pt-3">
              <Stat label="Delivered" value={rangeDelivered} />
              <Stat label="Rejected" value={rangeRejected} />
              <Stat label="Success rate" value={rangeDelivered + rangeRejected ? `${Math.round((rangeDelivered / (rangeDelivered + rangeRejected)) * 100)}%` : "—"} />
              <Stat label="Busiest day" value={busiest && busiest.delivered + busiest.rejected > 0 ? shortDate.format(busiest.date) : "—"} />
            </dl>
          </CardContent>
        </Card>

        {/* Drop boxes */}
        <Card className="min-w-0 rounded-2xl">
          <CardHeader>
            <CardTitle className="font-semibold">Drop boxes</CardTitle>
            <CardDescription>Status reported on <span className="font-mono text-xs">dropbox/&#123;id&#125;/status</span></CardDescription>
            <CardAction>
              <Link href="/dropboxes" className={cn(buttonVariants({ variant: "link", size: "sm" }), "px-0")}>
                Manage <ArrowRightIcon data-icon="inline-end" />
              </Link>
            </CardAction>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
            ) : boxes.length === 0 ? (
              <div className="flex flex-col items-center gap-3 py-8 text-center text-sm text-muted-foreground">
                <BoxIcon className="size-6" />
                <p>Add your first drop box to start receiving parcels.</p>
                <Link href="/dropboxes" className={buttonVariants({ variant: "outline", size: "sm" })}>Add a drop box</Link>
              </div>
            ) : (
              <ul className="divide-y">
                {boxes.map((box) => {
                  const meta = boxStatus[box.status] ?? boxStatus.offline
                  const Icon = meta.icon
                  return (
                    <li key={box.id} className="grid grid-cols-[40px_minmax(0,1fr)_auto] items-center gap-3 py-3 first:pt-0 last:pb-0">
                      <span className={cn("flex size-10 items-center justify-center rounded-xl", box.status === "online" ? "bg-[#E8F0E9] text-[#4F7260] dark:bg-[#34483A] dark:text-[#A8C3AE]" : "bg-muted text-muted-foreground")}>
                        <BoxIcon className="size-[18px]" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-semibold">{box.name}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          {box.location || "No location"} · <span className="font-mono">{box.id.slice(0, 8)}</span>
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <Badge variant={meta.variant}><Icon />{meta.label}</Badge>
                        <span className="text-[11px] text-muted-foreground">
                          {box.lastSeenAt ? `Seen ${relative(toTime(box.lastSeenAt), now)}` : "Never connected"}
                        </span>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
            {!loading && pendingSetup.length > 0 && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-muted px-3.5 py-3 text-sm text-muted-foreground">
                <span>{pendingSetup.length === 1 ? "1 box is" : `${pendingSetup.length} boxes are`} waiting to be claimed by a device.</span>
                <Link href="/dropboxes" className={buttonVariants({ variant: "outline", size: "sm" })}>Get claim token</Link>
              </div>
            )}
          </CardContent>
        </Card>
      </section>

      <section className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        {/* Waiting parcels */}
        <Card className="min-w-0 rounded-2xl">
          <CardHeader>
            <CardTitle className="font-semibold">Waiting parcels</CardTitle>
            <CardDescription>Each assigned box accepts the parcel when it is scanned</CardDescription>
            <CardAction>
              <Link href="/parcels" className={cn(buttonVariants({ variant: "link", size: "sm" }), "px-0")}>
                All parcels <ArrowRightIcon data-icon="inline-end" />
              </Link>
            </CardAction>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-9 w-full" />)}</div>
            ) : waiting.length === 0 ? (
              <div className="flex flex-col items-center gap-3 py-8 text-center text-sm text-muted-foreground">
                <p>No parcels waiting. Add a tracking number so your box knows to accept it.</p>
                <Button variant="outline" size="sm" onClick={openAdd}><PackagePlusIcon data-icon="inline-start" />Add parcel</Button>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tracking number</TableHead>
                    <TableHead>Carrier</TableHead>
                    <TableHead>Boxes</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead className="w-24">Status</TableHead>
                    <TableHead className="w-24 text-right">Added</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {waiting.slice(0, 8).map((parcel) => (
                    <TableRow key={parcel.id} className={cn(parcel.id === freshId && "animate-in fade-in bg-mustard-soft/60")}>
                      <TableCell className="font-mono text-xs font-medium">{parcel.trackingId}</TableCell>
                      <TableCell className="max-w-32 truncate">{parcel.carrier || <span className="text-muted-foreground">—</span>}</TableCell>
                      <TableCell className="max-w-40 truncate text-muted-foreground">{boxNames(parcel.boxIds)}</TableCell>
                      <TableCell className="max-w-56 truncate text-muted-foreground">{parcel.description || "—"}</TableCell>
                      <TableCell><Badge variant="accent"><ClockIcon />Waiting</Badge></TableCell>
                      <TableCell className="text-right text-xs text-muted-foreground">{relative(toTime(parcel.createdAt), now)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
          {!loading && waiting.length > 8 && (
            <CardFooter className="text-xs text-muted-foreground">
              Showing the 8 newest of {waiting.length} waiting parcels.
            </CardFooter>
          )}
        </Card>

        {/* Live activity */}
        <Card className="min-w-0 rounded-2xl">
          <CardHeader>
            <CardTitle className="font-semibold">Live activity</CardTitle>
            <CardDescription>Device messages and gateway results</CardDescription>
            <CardAction>
              <Badge variant={connected ? "success" : "neutral"} className="gap-1.5">
                <span className={cn("size-1.5 rounded-full", connected ? "animate-pulse bg-current" : "bg-current opacity-60")} />
                {connected ? "Live" : "Connecting"}
              </Badge>
            </CardAction>
          </CardHeader>
          <CardContent>
            {feed.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                {loading ? "Loading activity…" : "No activity yet. Messages from your boxes will appear here as they arrive."}
              </p>
            ) : (
              <ul aria-live="polite" className="max-h-[392px] divide-y overflow-y-auto">
                {feed.map((item) => {
                  const style = feedStyle[item.kind]
                  const Icon = style.icon
                  return (
                    <li key={item.key} className="grid grid-cols-[28px_minmax(0,1fr)_auto] items-start gap-2.5 py-2.5 first:pt-0 last:pb-0">
                      <span className={cn("flex size-7 items-center justify-center rounded-lg", style.className)}><Icon className="size-3.5" /></span>
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-medium">{item.title}</p>
                        <p className="truncate font-mono text-[11px] text-muted-foreground">{item.detail}</p>
                      </div>
                      <time className="font-mono text-[11px] text-muted-foreground" dateTime={new Date(item.time).toISOString()}>
                        {now - item.time < DAY ? clock.format(item.time) : shortDate.format(item.time)}
                      </time>
                    </li>
                  )
                })}
              </ul>
            )}
          </CardContent>
          <CardFooter className="justify-between text-xs text-muted-foreground">
            <span>{messages.length} recent device messages</span>
            <Link href="/debug" className={cn(buttonVariants({ variant: "link", size: "sm" }), "h-auto px-0")}>
              Open debug stream <ArrowRightIcon data-icon="inline-end" />
            </Link>
          </CardFooter>
        </Card>
      </section>

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Add parcel</DialogTitle>
            <DialogDescription>Assign the tracking number to the boxes that may receive it. You can edit it until it is delivered.</DialogDescription>
          </DialogHeader>
          <form id="dashboard-parcel-form" onSubmit={(event) => void createParcel(event)} className="grid gap-5 sm:grid-cols-2">
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="dash-tracking-id">Tracking number</FieldLabel>
                <Input id="dash-tracking-id" autoFocus required maxLength={128} className="font-mono" value={trackingId} onChange={(event) => setTrackingId(event.target.value)} placeholder="TH0123456789A" aria-invalid={Boolean(formError) || undefined} />
                {formError
                  ? <p role="alert" className="text-sm text-destructive">{formError}</p>
                  : <FieldDescription>Up to 128 characters. Each tracking number can only be added once.</FieldDescription>}
              </Field>
              <Field>
                <FieldLabel htmlFor="dash-carrier">Carrier</FieldLabel>
                <Input id="dash-carrier" maxLength={100} value={carrier} onChange={(event) => setCarrier(event.target.value)} placeholder="Kerry, Flash, Thailand Post…" />
              </Field>
              <Field>
                <FieldLabel htmlFor="dash-description">Description</FieldLabel>
                <Textarea id="dash-description" maxLength={500} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="What is inside?" />
              </Field>
            </FieldGroup>
            <FieldGroup className="sm:border-l sm:pl-5">
              <Field>
                <FieldLabel>Deliver to boxes</FieldLabel>
                <BoxPicker boxes={boxes} value={parcelBoxIds} onChange={setParcelBoxIds} />
                <FieldDescription>Choose at least one box. Only these boxes can receive the parcel.</FieldDescription>
              </Field>
            </FieldGroup>
          </form>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button type="submit" form="dashboard-parcel-form" disabled={saving || !trackingId.trim() || parcelBoxIds.length === 0}>
              {saving && <LoaderCircleIcon className="animate-spin" />} Add parcel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ErrorToast messages={error} />
    </AppShell>
  )
}

function mergeMessages(current: Message[], incoming: Message[]) {
  const byId = new Map(current.map((message) => [message.id, message]))
  for (const message of incoming) byId.set(message.id, message)
  return [...byId.values()].sort((a, b) => toTime(b.time) - toTime(a.time)).slice(0, 50)
}

type MetricTone = "default" | "accent" | "success" | "danger" | "primary"

const metricTones: Record<MetricTone, { card: string; label: string; chip: string; foot: string }> = {
  default: {
    card: "",
    label: "text-muted-foreground",
    chip: "bg-[#E8F0E9] text-[#4F7260] dark:bg-[#34483A] dark:text-[#A8C3AE]",
    foot: "text-muted-foreground",
  },
  accent: {
    card: "bg-mustard-soft ring-mustard/35",
    label: "text-mustard-strong",
    chip: "bg-popover text-mustard-strong",
    foot: "text-mustard-strong",
  },
  success: {
    card: "bg-[#DCFCE7] ring-success/25 dark:bg-success/15",
    label: "text-[#15803D] dark:text-success",
    chip: "bg-popover text-[#15803D] dark:text-success",
    foot: "text-[#15803D] dark:text-success",
  },
  danger: {
    card: "bg-[#FEE2E2] ring-destructive/25 dark:bg-destructive/15",
    label: "text-[#B91C1C] dark:text-destructive",
    chip: "bg-popover text-[#B91C1C] dark:text-destructive",
    foot: "text-[#B91C1C] dark:text-destructive",
  },
  primary: {
    card: "bg-[#E8F0E9] ring-primary/25 dark:bg-[#34483A]",
    label: "text-[#4F7260] dark:text-[#A8C3AE]",
    chip: "bg-popover text-[#4F7260] dark:text-[#A8C3AE]",
    foot: "text-[#4F7260] dark:text-[#A8C3AE]",
  },
}

function MetricCard({ label, icon: Icon, value, foot, tone = "default", loading }: {
  label: string
  icon: typeof ClockIcon
  value: React.ReactNode
  foot: React.ReactNode
  tone?: MetricTone
  loading?: boolean
}) {
  const styles = metricTones[tone]
  return (
    <Card className={cn(
      "gap-2.5 rounded-2xl px-5 py-[18px] transition-[box-shadow,translate] duration-200 hover:-translate-y-0.5 hover:shadow-lg",
      styles.card,
    )}>
      <div className={cn("flex items-center justify-between text-[13px] font-medium", styles.label)}>
        {label}
        <span className={cn("flex size-[34px] items-center justify-center rounded-[10px]", styles.chip)}>
          <Icon className="size-[18px]" />
        </span>
      </div>
      {loading
        ? <Skeleton className="h-8 w-16" />
        : <p className="text-[30px] leading-tight font-semibold tracking-tight tabular-nums">{value}</p>}
      <div className={cn("flex min-h-4 items-center text-xs", styles.foot)}>{loading ? null : foot}</div>
    </Card>
  )
}

function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-lg font-semibold tabular-nums">{value}</dd>
    </div>
  )
}
