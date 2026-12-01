"use client"

import { Fragment, useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import {
  BugIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  CopyIcon,
  DownloadIcon,
  SearchIcon,
  Trash2Icon,
} from "lucide-react"
import { AppShell } from "@/components/app-shell"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { cn } from "@/lib/utils"

type Message = { id: string; topic: string; payload: string; time: string; qos?: number }
type Channel = "logs" | "status" | "heartbeat" | "ack" | "other"
type ChannelStore = Record<Channel, Message[]>

const CHANNELS: { id: Channel; label: string; description: string }[] = [
  { id: "logs", label: "Logs", description: "Device events (device → backend)" },
  { id: "status", label: "Status", description: "Online/offline presence (device → backend)" },
  { id: "heartbeat", label: "Heartbeat", description: "Liveness pings (device → backend)" },
  { id: "ack", label: "Ack", description: "Stored-log acknowledgement (backend → device)" },
  { id: "other", label: "Other", description: "Unclassified MQTT topics" },
]
const HISTORY_LIMIT = 200
const BUFFER_LIMIT = 500

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080"

function emptyStore(): ChannelStore {
  return { logs: [], status: [], heartbeat: [], ack: [], other: [] }
}

function channelOf(topic: string): Channel {
  const parts = topic.split("/")
  if (parts[0] !== "dropbox") return "other"
  if (parts[2] === "logs" && parts[3] === "ack") return "ack"
  if (parts[2] === "logs" || parts[2] === "status" || parts[2] === "heartbeat") return parts[2]
  return "other"
}

function mergeMessages(current: Message[], incoming: Message[]) {
  const byId = new Map(current.map((message) => [message.id, message]))
  for (const message of incoming) byId.set(message.id, message)
  return [...byId.values()].sort((a, b) => Date.parse(b.time) - Date.parse(a.time)).slice(0, BUFFER_LIMIT)
}

function addToStore(current: ChannelStore, incoming: Message[]): ChannelStore {
  if (incoming.length === 0) return current
  const grouped = emptyStore()
  for (const message of incoming) grouped[channelOf(message.topic)].push(message)
  const next = { ...current }
  for (const channel of Object.keys(grouped) as Channel[]) {
    if (grouped[channel].length > 0) next[channel] = mergeMessages(current[channel], grouped[channel])
  }
  return next
}

function formatPayload(payload: string) {
  try {
    return JSON.stringify(JSON.parse(payload), null, 2)
  } catch {
    return payload
  }
}

export default function DebugPage() {
  const router = useRouter()
  const [username, setUsername] = useState("")
  const [avatarUrl, setAvatarUrl] = useState("")
  const [store, setStore] = useState<ChannelStore>(emptyStore)
  const [channel, setChannel] = useState<"all" | Channel>("all")
  const [query, setQuery] = useState("")
  const [topic, setTopic] = useState("")
  const [expandedMessages, setExpandedMessages] = useState<Set<string>>(() => new Set())
  const [connected, setConnected] = useState(false)
  const [authenticated, setAuthenticated] = useState(false)
  const [checkingSession, setCheckingSession] = useState(true)

  useEffect(() => {
    let active = true
    fetch(`${apiUrl}/api/v1/auth/session`, { credentials: "include" })
      .then(async (response) => response.ok ? response.json() : null)
      .then((result) => {
        if (!active) return
        if (result?.data?.email) {
          setUsername(result.data.username ?? result.data.email)
          setAvatarUrl(result.data.avatarUrl ?? "")
          setAuthenticated(true)
        } else {
          router.replace("/login")
        }
      })
      .catch(() => { if (active) router.replace("/login") })
      .finally(() => { if (active) setCheckingSession(false) })
    return () => { active = false }
  }, [router])

  useEffect(() => {
    if (!authenticated) return
    let active = true
    const historyChannels: Channel[] = ["logs", "status", "heartbeat", "ack"]
    Promise.allSettled(historyChannels.map((name) =>
      fetch(`${apiUrl}/api/v1/debug/messages?channel=${name}&limit=${HISTORY_LIMIT}`, { credentials: "include" })
        .then(async (response) => response.ok ? response.json() : null)
        .then((result) => Array.isArray(result?.data) ? result.data as Message[] : []),
    )).then((results) => {
      if (!active) return
      const incoming = results.flatMap((result) => result.status === "fulfilled" ? result.value : [])
      setStore((current) => addToStore(current, incoming))
    })
    const events = new EventSource(`${apiUrl}/api/v1/debug/messages/stream`, { withCredentials: true })
    events.onopen = () => setConnected(true)
    events.onerror = () => setConnected(false)
    events.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data) as Message
        setStore((current) => addToStore(current, [message]))
      } catch { /* Ignore malformed packets and keep the stream open. */ }
    }
    return () => { active = false; events.close() }
  }, [authenticated])

  const counts = useMemo(() => {
    const result = {} as Record<Channel, number>
    for (const item of CHANNELS) result[item.id] = store[item.id].length
    return result
  }, [store])
  const total = useMemo(() => CHANNELS.reduce((sum, item) => sum + store[item.id].length, 0), [store])
  const activeTopics = useMemo(
    () => new Set(CHANNELS.flatMap((item) => store[item.id].map((message) => message.topic))).size,
    [store],
  )
  const allMessages = useMemo(
    () => mergeMessages([], CHANNELS.flatMap((item) => store[item.id])),
    [store],
  )
  const source = channel === "all" ? allMessages : store[channel]
  const visibleMessages = useMemo(() => source.filter((message) =>
    `${message.topic} ${message.payload}`.toLowerCase().includes(query.toLowerCase()) &&
    (!topic || message.topic.toLowerCase().includes(topic.toLowerCase())),
  ), [source, query, topic])

  function clearMessages() {
    setStore(emptyStore())
    setChannel("all")
    setExpandedMessages(new Set())
  }

  function toggleMessage(messageId: string) {
    setExpandedMessages((current) => {
      const next = new Set(current)
      if (next.has(messageId)) next.delete(messageId)
      else next.add(messageId)
      return next
    })
  }

  function exportMessages() {
    const file = new Blob([JSON.stringify(visibleMessages, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(file)
    const anchor = document.createElement("a")
    anchor.href = url
    anchor.download = "mqtt-messages.json"
    anchor.click()
    URL.revokeObjectURL(url)
  }

  if (checkingSession) {
    return <div className="flex min-h-svh items-center justify-center text-sm text-muted-foreground">Loading workspace…</div>
  }

  const activeLabel = channel === "all" ? "All messages" : CHANNELS.find((item) => item.id === channel)?.label ?? "Messages"

  return (
    <AppShell title="Debug" user={{ name: username, avatarUrl }}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">Debug console</h1>
          <p className="text-sm text-muted-foreground">Inspect live MQTT traffic between your devices and the backend.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={connected ? "secondary" : "outline"} className="gap-1.5">
            <span className={cn("size-1.5 rounded-full", connected ? "bg-primary" : "bg-muted-foreground/50")} />
            {connected ? "Live" : "Connecting"}
          </Badge>
          <Button variant="outline" size="sm" onClick={exportMessages} disabled={visibleMessages.length === 0}>
            <DownloadIcon data-icon="inline-start" /> Export
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="pb-2"><CardDescription>Messages captured</CardDescription><CardTitle className="text-2xl">{total}</CardTitle></CardHeader>
          <CardContent className="text-xs text-muted-foreground">History and current session</CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardDescription>Active topics</CardDescription><CardTitle className="text-2xl">{activeTopics}</CardTitle></CardHeader>
          <CardContent className="text-xs text-muted-foreground">Unique MQTT topics</CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardDescription>Connection</CardDescription><CardTitle className="text-2xl">{connected ? "Connected" : "Waiting"}</CardTitle></CardHeader>
          <CardContent className="text-xs text-muted-foreground">Message stream</CardContent>
        </Card>
      </div>

      <Card className="min-w-0">
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-4">
          <div><CardTitle>Message stream</CardTitle><CardDescription>{activeLabel}, newest first.</CardDescription></div>
          <Button variant="ghost" size="sm" onClick={clearMessages} disabled={total === 0}><Trash2Icon data-icon="inline-start" /> Clear</Button>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Button variant={channel === "all" ? "default" : "outline"} size="sm" onClick={() => setChannel("all")}>
              All <span className={cn("ml-1 text-xs", channel === "all" ? "text-primary-foreground/75" : "text-muted-foreground")}>{total}</span>
            </Button>
            {CHANNELS.map((item) => {
              if (item.id === "other" && counts.other === 0) return null
              const selected = channel === item.id
              return (
                <Button key={item.id} variant={selected ? "default" : "outline"} size="sm" title={item.description} onClick={() => setChannel(item.id)}>
                  {item.label} <span className={cn("ml-1 text-xs", selected ? "text-primary-foreground/75" : "text-muted-foreground")}>{counts[item.id]}</span>
                </Button>
              )
            })}
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            <div className="relative"><SearchIcon className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" /><Input className="pl-9" placeholder="Search topic or payload" value={query} onChange={(event) => setQuery(event.target.value)} /></div>
            <Input placeholder="Filter by box or full topic" value={topic} onChange={(event) => setTopic(event.target.value)} />
          </div>
          {visibleMessages.length > 0 ? (
            <Table>
              <TableHeader><TableRow><TableHead className="w-36">Time</TableHead><TableHead>Topic</TableHead><TableHead>Payload</TableHead><TableHead className="w-16">QoS</TableHead><TableHead className="w-20" /></TableRow></TableHeader>
              <TableBody>{visibleMessages.map((message) => (
                <Fragment key={message.id}>
                  <TableRow key={message.id}>
                    <TableCell className="font-mono text-xs text-muted-foreground">{new Date(message.time).toLocaleTimeString()}</TableCell>
                    <TableCell><div className="flex items-center gap-2"><Badge variant="secondary" className="max-w-56 truncate font-mono">{message.topic}</Badge>{channelOf(message.topic) === "ack" && <Badge variant="outline">out</Badge>}</div></TableCell>
                    <TableCell className="max-w-xl truncate font-mono text-xs">{message.payload}</TableCell>
                    <TableCell><Badge variant="outline">{message.qos ?? 0}</Badge></TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`${expandedMessages.has(message.id) ? "Collapse" : "Expand"} message details`}
                          aria-expanded={expandedMessages.has(message.id)}
                          aria-controls={`message-details-${message.id}`}
                          onClick={() => toggleMessage(message.id)}
                        >
                          {expandedMessages.has(message.id) ? <ChevronDownIcon /> : <ChevronRightIcon />}
                        </Button>
                        <Button variant="ghost" size="icon-sm" aria-label="Copy payload" onClick={() => navigator.clipboard.writeText(message.payload)}><CopyIcon /></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                  {expandedMessages.has(message.id) && (
                    <TableRow key={`${message.id}-details`}>
                      <TableCell id={`message-details-${message.id}`} colSpan={5} className="bg-muted/30 p-4">
                        <div className="grid min-w-0 gap-4">
                          <dl className="grid min-w-0 gap-4 text-xs">
                            <div className="min-w-0">
                              <dt className="text-muted-foreground">Topic</dt>
                              <dd className="mt-1 break-all font-mono">{message.topic}</dd>
                            </div>
                            <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-3">
                              <div><dt className="text-muted-foreground">QoS</dt><dd className="mt-1">{message.qos ?? 0}</dd></div>
                              <div><dt className="text-muted-foreground">Publisher</dt><dd className="mt-1">{channelOf(message.topic) === "ack" ? "Backend" : "Device"}</dd></div>
                              <div className="min-w-0"><dt className="text-muted-foreground">Received</dt><dd className="mt-1 break-words">{new Date(message.time).toLocaleString()}</dd></div>
                            </div>
                          </dl>
                          <div className="min-w-0">
                            <p className="mb-2 text-xs font-medium text-muted-foreground">Payload</p>
                            <pre className="max-h-96 overflow-auto rounded-md border bg-background p-3 font-mono text-xs leading-relaxed whitespace-pre-wrap break-all">{formatPayload(message.payload)}</pre>
                          </div>
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </Fragment>
              ))}</TableBody>
            </Table>
          ) : (
            <Empty className="min-h-64 border">
              <EmptyHeader>
                <EmptyMedia variant="icon"><BugIcon /></EmptyMedia>
                <EmptyTitle>{total > 0 ? "No matching messages" : "Waiting for MQTT messages"}</EmptyTitle>
                <EmptyDescription>{total > 0 ? "Try another tab, search, or topic filter." : "Device telemetry, logs, and acknowledgements will appear here."}</EmptyDescription>
              </EmptyHeader>
            </Empty>
          )}
        </CardContent>
      </Card>

    </AppShell>
  )
}
