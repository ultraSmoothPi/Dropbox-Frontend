"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import Image from "next/image"
import {
  PackageCheckIcon,
  PackageIcon,
  PackageSearchIcon,
  PackageXIcon,
  RefreshCwIcon,
  ScanFaceIcon,
  ScrollTextIcon,
  ShieldAlertIcon,
  WifiOffIcon,
} from "lucide-react"
import { AppShell } from "@/components/app-shell"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"

type DeviceLogImage = {
  url: string
  kind: string
}

type DeviceLog = {
  id: string
  dropBoxId: string
  type: string
  severity: "info" | "warning" | "critical" | string
  seq?: number
  occurredAt: string
  receivedAt: string
  data: Record<string, unknown>
  images: DeviceLogImage[]
  intrusionEventId?: string
  imageStatus: "present" | "missing" | string
}

type ParcelInfo = {
  id: string
  trackingId: string
  description?: string | null
  carrier?: string | null
  status: string
}

type IntrusionEvent = {
  id: string
  dropBoxId: string
  capturedAt: string
  detector: string
  motionScore: number
  imageUrls: string[]
  status: "uploading" | "queued" | "processing" | "complete" | "failed"
  personDetected?: boolean
  suspicious?: boolean
  action?: string
  confidence?: number
  summary?: string
  lastError?: string
}

const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080").replace(/\/$/, "")

type LogFilter = "all" | "parcels" | "security" | "device"

const LOG_FILTERS: { value: LogFilter; label: string; emptyLabel: string }[] = [
  { value: "all", label: "All", emptyLabel: "device" },
  { value: "parcels", label: "Parcels", emptyLabel: "parcel" },
  { value: "security", label: "Security", emptyLabel: "security" },
  { value: "device", label: "Device", emptyLabel: "device" },
]

const REASON_LABELS: Record<string, string> = {
  tracking_not_found: "Tracking not registered",
  parcel_not_placed: "Parcel not placed",
  lwt: "Connection lost",
}

function reasonLabel(value: string) {
  return REASON_LABELS[value] ?? value.replaceAll("_", " ")
}

function logFilter(type: string): LogFilter {
  if (type.startsWith("parcel.")) return "parcels"
  if (type === "person.detected" || type === "box.tampered") return "security"
  return "device"
}

const LOG_META: Record<string, { label: string; icon: typeof PackageIcon; hint: string }> = {
  "person.detected": { label: "Person detected", icon: ScanFaceIcon, hint: "Someone is in front of the box" },
  "parcel.unknown": { label: "Unknown parcel", icon: PackageSearchIcon, hint: "Scanned tracking ID is not registered" },
  "parcel.stored": { label: "Parcel stored", icon: PackageCheckIcon, hint: "Courier deposit completed" },
  "parcel.rejected": { label: "Parcel rejected", icon: PackageXIcon, hint: "Tracking was valid but no parcel was placed" },
  "box.tampered": { label: "Box tampered", icon: ShieldAlertIcon, hint: "Impact or tampering detected" },
  "box.offline": { label: "Box unreachable", icon: WifiOffIcon, hint: "The box stopped reporting" },
}

function logMeta(type: string) {
  return LOG_META[type] ?? { label: type.replaceAll(".", " "), icon: ScrollTextIcon, hint: "Device event" }
}

function severityVariant(severity: string): "destructive" | "secondary" | "outline" {
  if (severity === "critical") return "destructive"
  if (severity === "warning") return "outline"
  return "secondary"
}

function fromIntrusion(event: IntrusionEvent): DeviceLog {
  return {
    id: event.id,
    dropBoxId: event.dropBoxId,
    type: "person.detected",
    severity: event.suspicious ? "critical" : "info",
    occurredAt: event.capturedAt,
    receivedAt: event.capturedAt,
    data: {
      detector: event.detector,
      motionScore: event.motionScore,
      action: event.action,
      confidence: event.confidence,
      summary: event.summary,
      analysisStatus: event.status,
      legacy: true,
    },
    images: event.imageUrls.map((url) => ({ url, kind: "face" })),
    intrusionEventId: event.id,
    imageStatus: "present",
  }
}

function mergeLogs(logs: DeviceLog[], legacyEvents: IntrusionEvent[]) {
  const byID = new Map<string, DeviceLog>()
  for (const event of legacyEvents) {
    byID.set(event.id, fromIntrusion(event))
  }
  for (const log of logs) {
    // New person/tamper logs reuse the intrusion event ID, so enrich them with
    // whatever Gemini has already reported for that event.
    const legacy = byID.get(log.id)
    if (legacy) {
      byID.set(log.id, {
        ...log,
        severity: legacy.severity === "critical" ? "critical" : log.severity,
        data: { ...legacy.data, ...log.data },
        images: log.images.length > 0 ? log.images : legacy.images,
      })
    } else {
      byID.set(log.id, log)
    }
  }
  return [...byID.values()]
    .sort((a, b) => new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime())
    .slice(0, 100)
}

async function fetchLogs(): Promise<DeviceLog[]> {
  const [logsResponse, eventsResponse] = await Promise.all([
    fetch(`${API_URL}/api/v1/logs?limit=50`, { credentials: "include" }),
    fetch(`${API_URL}/api/v1/events?limit=50`, { credentials: "include" }).catch(() => null),
  ])
  const body = await logsResponse.json().catch(() => ({}))
  if (!logsResponse.ok) throw new Error(body.message || "Could not load logs")
  let legacy: IntrusionEvent[] = []
  if (eventsResponse?.ok) {
    const eventsBody = await eventsResponse.json().catch(() => ({}))
    legacy = Array.isArray(eventsBody.data) ? eventsBody.data : []
  }
  return mergeLogs(Array.isArray(body.data) ? body.data : [], legacy)
}

async function fetchParcels(): Promise<ParcelInfo[]> {
  try {
    const response = await fetch(`${API_URL}/api/v1/parcels`, { credentials: "include" })
    if (!response.ok) return []
    const body = await response.json().catch(() => ({}))
    return Array.isArray(body.data) ? body.data : []
  } catch {
    return []
  }
}

function dataDetails(log: DeviceLog) {
  const data = log.data ?? {}
  const rows: string[] = []
  if (typeof data.trackingId === "string" && data.trackingId) rows.push(`Tracking ${data.trackingId}`)
  if (typeof data.parcelId === "string" && data.parcelId) rows.push(`Parcel ${data.parcelId}`)
  if (typeof data.symbology === "string" && data.symbology) rows.push(`Symbology ${data.symbology.toUpperCase()}`)
  if (typeof data.reason === "string" && data.reason) rows.push(`Reason ${reasonLabel(data.reason)}`)
  if (typeof data.detector === "string" && data.detector) rows.push(`Detector ${data.detector.replaceAll("_", " ")}`)
  if (typeof data.action === "string" && data.action && data.action !== "none") rows.push(`Action ${data.action.replaceAll("_", " ")}`)
  if (typeof data.sensor === "string" && data.sensor) rows.push(`Sensor ${data.sensor}`)
  if (typeof data.magnitude === "number") rows.push(`Impact ${data.magnitude}`)
  if (typeof data.lastSeenAt === "string") rows.push(`Last seen ${new Date(data.lastSeenAt).toLocaleString()}`)
  if (typeof data.confidence === "number" && log.type === "person.detected") rows.push(`Confidence ${Math.round(data.confidence * 100)}%`)
  return rows
}

export default function Page() {
  const [logs, setLogs] = useState<DeviceLog[]>([])
  const [parcels, setParcels] = useState<ParcelInfo[]>([])
  const [filter, setFilter] = useState<LogFilter>("all")
  const [loading, setLoading] = useState(true)
  const [connected, setConnected] = useState(false)
  const [error, setError] = useState("")

  const loadLogs = useCallback(async () => {
    try {
      const [items, parcelItems] = await Promise.all([fetchLogs(), fetchParcels()])
      setLogs(items)
      setParcels(parcelItems)
      setError("")
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not load logs")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    Promise.all([fetchLogs(), fetchParcels()])
      .then(([items, parcelItems]) => {
        if (!active) return
        setLogs(items)
        setParcels(parcelItems)
        setError("")
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : "Could not load logs")
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const parcelByTracking = useMemo(() => {
    const map = new Map<string, ParcelInfo>()
    for (const parcel of parcels) {
      if (parcel.trackingId) map.set(parcel.trackingId, parcel)
    }
    return map
  }, [parcels])

  const visibleLogs = useMemo(
    () => (filter === "all" ? logs : logs.filter((log) => logFilter(log.type) === filter)),
    [logs, filter],
  )

  useEffect(() => {
    const source = new EventSource(`${API_URL}/api/v1/logs/stream`, { withCredentials: true })
    source.onopen = () => setConnected(true)
    source.onerror = () => setConnected(false)
    source.onmessage = (event) => {
      try {
        const log = JSON.parse(event.data) as DeviceLog
        if (log.type.startsWith("parcel.")) {
          void fetchParcels().then((items) => {
            if (items.length > 0) setParcels(items)
          })
        }
        setLogs((previous) => {
          const existing = previous.find((item) => item.id === log.id)
          const merged = existing
            ? {
                ...log,
                severity: existing.severity === "critical" ? "critical" : log.severity,
                data: { ...existing.data, ...log.data },
                images: log.images.length > 0 ? log.images : existing.images,
              }
            : log
          return [merged, ...previous.filter((item) => item.id !== log.id)].slice(0, 100)
        })
      } catch {
        // Ignore malformed events; the next one will still render.
      }
    }
    return () => source.close()
  }, [])

  return (
    <AppShell title="Logs">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">Device logs</h1>
          <p className="text-sm text-muted-foreground">Realtime MQTT events and security analysis from your drop boxes.</p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant={connected ? "secondary" : "outline"}>{connected ? "Live" : "Reconnecting"}</Badge>
          <Button variant="outline" onClick={() => void loadLogs()}>
            <RefreshCwIcon data-icon="inline-start" /> Refresh
          </Button>
        </div>
      </div>

      {error && <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">{error}</p>}
      {!loading && (
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter device logs">
          {LOG_FILTERS.map((item) => (
            <Button
              key={item.value}
              size="sm"
              variant={filter === item.value ? "secondary" : "ghost"}
              aria-pressed={filter === item.value}
              onClick={() => setFilter(item.value)}
            >
              {item.label}
            </Button>
          ))}
        </div>
      )}
      {loading ? (
        <p className="py-12 text-sm text-muted-foreground">Loading device logs…</p>
      ) : logs.length === 0 ? (
        <Empty className="min-h-72 border">
          <EmptyHeader>
            <EmptyMedia variant="icon"><ScanFaceIcon /></EmptyMedia>
            <EmptyTitle>No device logs yet</EmptyTitle>
            <EmptyDescription>The box publishes a log to MQTT when someone approaches, a parcel is scanned, or the box is tampered with.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : visibleLogs.length === 0 ? (
        <Empty className="min-h-56 border">
          <EmptyHeader>
            <EmptyMedia variant="icon"><ScrollTextIcon /></EmptyMedia>
            <EmptyTitle>No {LOG_FILTERS.find((item) => item.value === filter)?.emptyLabel} events found</EmptyTitle>
            <EmptyDescription>Switch filters or refresh to see other device activity.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="flex flex-col gap-4">
          {visibleLogs.map((log) => {
            const meta = logMeta(log.type)
            const Icon = meta.icon
            const details = dataDetails(log)
            const summary = typeof log.data?.summary === "string" ? log.data.summary : ""
            const trackingID = typeof log.data?.trackingId === "string" ? log.data.trackingId : ""
            const parcel = trackingID ? parcelByTracking.get(trackingID) : undefined
            const parcelContext = [parcel?.carrier, parcel?.description].filter(Boolean).join(" · ")
            return (
              <Card key={log.id}>
                <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3">
                  <div className="flex min-w-0 flex-col gap-1">
                    <CardTitle className="flex items-center gap-2 text-base">
                      <Icon className={log.severity === "critical" ? "text-destructive" : "text-muted-foreground"} />
                      {meta.label}
                    </CardTitle>
                    <CardDescription>
                      {new Date(log.occurredAt).toLocaleString()} · box {log.dropBoxId.slice(0, 8)}
                      {log.seq != null ? ` · seq ${log.seq}` : ""}
                    </CardDescription>
                  </div>
                  <Badge variant={severityVariant(log.severity)}>{log.severity}</Badge>
                </CardHeader>
                <CardContent className="flex flex-col gap-4">
                  <p className="text-sm text-muted-foreground">{summary || meta.hint}</p>
                  {parcelContext && <p className="text-xs text-muted-foreground">{parcelContext}</p>}
                  {details.length > 0 && (
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                      {details.map((detail) => <span key={detail}>{detail}</span>)}
                    </div>
                  )}
                  {log.imageStatus === "missing" && (
                    <p className="text-xs text-destructive">Image was referenced but has not arrived yet.</p>
                  )}
                  {log.images.length > 0 && (
                    <div className="grid gap-2 sm:grid-cols-3">
                      {log.images.map((image, index) => (
                        <div key={image.url} className="overflow-hidden rounded-md border bg-muted">
                          <Image
                            src={`${API_URL}${image.url}`}
                            alt={`${meta.label} image ${index + 1}`}
                            width={640}
                            height={360}
                            unoptimized
                            crossOrigin="use-credentials"
                            className="h-auto w-full object-cover"
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </AppShell>
  )
}
