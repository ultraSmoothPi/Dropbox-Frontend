"use client"

import { useCallback, useEffect, useState } from "react"
import Image from "next/image"
import { AlertTriangleIcon, RefreshCwIcon, ShieldCheckIcon } from "lucide-react"
import { AppShell } from "@/components/app-shell"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"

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
  model?: string
  lastError?: string
}

const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080").replace(/\/$/, "")

function statusLabel(event: IntrusionEvent) {
  if (event.status !== "complete") return event.status === "failed" ? "Analysis failed" : event.status === "processing" ? "Analyzing" : "Queued"
  if (event.suspicious) return "Review recommended"
  return event.personDetected ? "Person detected" : "No person detected"
}

function statusVariant(event: IntrusionEvent): "destructive" | "secondary" | "outline" {
  if (event.status !== "complete" || !event.suspicious) return event.status === "complete" ? "secondary" : "outline"
  return "destructive"
}

export default function Page() {
  const [events, setEvents] = useState<IntrusionEvent[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const loadEvents = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/api/v1/events?limit=50`, { credentials: "include" })
      const body = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(body.message || "Could not load events")
      setEvents(Array.isArray(body.data) ? body.data : [])
      setError("")
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not load events")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    fetch(`${API_URL}/api/v1/events?limit=50`, { credentials: "include" })
      .then(async (response) => {
        const body = await response.json().catch(() => ({}))
        if (!response.ok) throw new Error(body.message || "Could not load events")
        return body
      })
      .then((body) => {
        if (!active) return
        setEvents(Array.isArray(body.data) ? body.data : [])
        setError("")
      })
      .catch((reason: unknown) => { if (active) setError(reason instanceof Error ? reason.message : "Could not load events") })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])
  useEffect(() => {
    const timer = window.setInterval(() => { void loadEvents() }, 5000)
    return () => window.clearInterval(timer)
  }, [loadEvents])

  return (
    <AppShell title="Logs">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">Security events</h1>
          <p className="text-sm text-muted-foreground">Motion-triggered image bursts analyzed by Gemini.</p>
        </div>
        <Button variant="outline" onClick={() => void loadEvents()}><RefreshCwIcon data-icon="inline-start" /> Refresh</Button>
      </div>

      {error && <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">{error}</p>}
      {loading ? <p className="py-12 text-sm text-muted-foreground">Loading security events…</p> : events.length === 0 ? (
        <Empty className="min-h-72 border">
          <EmptyHeader>
            <EmptyMedia variant="icon"><ShieldCheckIcon /></EmptyMedia>
            <EmptyTitle>No security events yet</EmptyTitle>
            <EmptyDescription>The Pi uploads a short image burst when it detects motion. Gemini analyzes each event once the images are stored.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : <div className="flex flex-col gap-4">{events.map((event) => (
        <Card key={event.id}>
          <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3">
            <div className="flex min-w-0 flex-col gap-1">
              <CardTitle className="flex items-center gap-2 text-base">
                {event.suspicious ? <AlertTriangleIcon className="text-destructive" /> : <ShieldCheckIcon className="text-muted-foreground" />}
                {event.action?.replaceAll("_", " ") || "Motion event"}
              </CardTitle>
              <CardDescription>{new Date(event.capturedAt).toLocaleString()} · {event.detector.replaceAll("_", " ")} · motion {Math.round(event.motionScore * 100)}%</CardDescription>
            </div>
            <Badge variant={statusVariant(event)}>{statusLabel(event)}</Badge>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {event.summary && <p className="text-sm">{event.summary}</p>}
            {event.status === "complete" && event.confidence != null && <p className="text-xs text-muted-foreground">Model confidence {Math.round(event.confidence * 100)}%{event.model ? ` · ${event.model}` : ""}</p>}
            {event.lastError && event.status === "failed" && <p className="text-sm text-destructive">{event.lastError}</p>}
            {event.imageUrls.length > 0 && <div className="grid gap-2 sm:grid-cols-3">{event.imageUrls.map((imageUrl, index) => (
              <div key={imageUrl} className="overflow-hidden rounded-md border bg-muted">
                <Image src={`${API_URL}${imageUrl}`} alt={`Event image ${index + 1}`} width={640} height={360} unoptimized crossOrigin="use-credentials" className="h-auto w-full object-cover" />
              </div>
            ))}</div>}
          </CardContent>
        </Card>
      ))}</div>}
    </AppShell>
  )
}
