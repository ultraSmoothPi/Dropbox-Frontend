"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import {
  ActivityIcon,
  BugIcon,
  CopyIcon,
  DownloadIcon,
  LogOutIcon,
  SearchIcon,
  Trash2Icon,
} from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "@/components/ui/command"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { ThemeToggle } from "@/components/theme-toggle"
import { cn } from "@/lib/utils"

type Message = { id: string; topic: string; payload: string; time: string; qos?: number }

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080"

export default function Home() {
  const router = useRouter()
  const [username, setUsername] = useState("")
  const [avatarUrl, setAvatarUrl] = useState("")
  const [messages, setMessages] = useState<Message[]>([])
  const [query, setQuery] = useState("")
  const [topic, setTopic] = useState("")
  const [connected, setConnected] = useState(false)
  const [authenticated, setAuthenticated] = useState(false)
  const [checkingSession, setCheckingSession] = useState(true)
  const [commandOpen, setCommandOpen] = useState(false)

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
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        setCommandOpen((open) => !open)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  useEffect(() => {
    if (!authenticated) return
    fetch(`${apiUrl}/api/v1/debug/messages?limit=500`, { credentials: "include" })
      .then(async (response) => response.ok ? response.json() : null)
      .then((result) => { if (Array.isArray(result?.data)) setMessages((current) => [...new Map([...current, ...result.data].map((message: Message) => [message.id, message])).values()].sort((a, b) => Date.parse(b.time) - Date.parse(a.time)).slice(0, 500)) })
      .catch(() => undefined)
    const events = new EventSource(`${apiUrl}/api/v1/debug/messages/stream`, { withCredentials: true })
    events.onopen = () => setConnected(true)
    events.onerror = () => setConnected(false)
    events.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data) as Message
        setMessages((current) => [message, ...current].slice(0, 500))
      } catch { /* Ignore malformed packets and keep the stream open. */ }
    }
    return () => events.close()
  }, [authenticated])

  const visibleMessages = useMemo(() => messages.filter((message) =>
    `${message.topic} ${message.payload}`.toLowerCase().includes(query.toLowerCase()) &&
    (!topic || message.topic.toLowerCase().includes(topic.toLowerCase())),
  ), [messages, query, topic])

  const signOut = useCallback(async () => {
    await fetch(`${apiUrl}/api/v1/auth/logout`, { method: "POST", credentials: "include" }).catch(() => undefined)
    router.replace("/login")
  }, [router])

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

  return (
    <SidebarProvider>
      <Sidebar collapsible="icon">
        <SidebarHeader>
          <div className="flex items-center gap-2 px-2 py-1.5">
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground"><ActivityIcon className="size-4" /></div>
            <span className="font-semibold tracking-tight group-data-[collapsible=icon]:hidden">Smart Dropbox</span>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Workspace</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton isActive tooltip="Debug">
                    <BugIcon /><span>Debug</span>
                  </SidebarMenuButton>
                  <SidebarMenuBadge>{messages.length}</SidebarMenuBadge>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <Separator />
          <div className="flex items-center gap-2 p-2">
            <Avatar size="sm"><AvatarImage src={avatarUrl} /><AvatarFallback>{username.slice(0, 1).toUpperCase()}</AvatarFallback></Avatar>
            <div className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
              <p className="truncate text-xs font-medium">{username}</p>
              <p className="text-xs text-muted-foreground">Workspace member</p>
            </div>
            <Button variant="ghost" size="icon-sm" onClick={signOut} aria-label="Sign out" title="Sign out"><LogOutIcon /></Button>
          </div>
        </SidebarFooter>
      </Sidebar>

      <SidebarInset>
        <header className="flex h-14 items-center gap-3 border-b px-4 md:px-6">
          <SidebarTrigger />
          <Separator orientation="vertical" className="h-4" />
          <p className="text-sm font-medium">Debug</p>
          <div className="ml-auto flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setCommandOpen(true)} className="text-muted-foreground">
              <SearchIcon data-icon="inline-start" /> Search <CommandShortcut className="ml-2">⌘K</CommandShortcut>
            </Button>
            <Badge variant={connected ? "secondary" : "outline"} className="gap-1.5">
              <span className={cn("size-1.5 rounded-full", connected ? "bg-primary" : "bg-muted-foreground/50")} />
              {connected ? "Live" : "Connecting"}
            </Badge>
            <ThemeToggle />
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-4 md:p-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1">
              <h1 className="text-2xl font-semibold tracking-tight">Debug console</h1>
              <p className="text-sm text-muted-foreground">Inspect messages received from your MQTT devices.</p>
            </div>
            <Button variant="outline" size="sm" onClick={exportMessages} disabled={visibleMessages.length === 0}>
              <DownloadIcon data-icon="inline-start" /> Export
            </Button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader className="pb-2"><CardDescription>Messages captured</CardDescription><CardTitle className="text-2xl">{messages.length}</CardTitle></CardHeader>
              <CardContent className="text-xs text-muted-foreground">Current session</CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2"><CardDescription>Active topics</CardDescription><CardTitle className="text-2xl">{new Set(messages.map((message) => message.topic)).size}</CardTitle></CardHeader>
              <CardContent className="text-xs text-muted-foreground">Unique MQTT topics</CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2"><CardDescription>Connection</CardDescription><CardTitle className="text-2xl">{connected ? "Connected" : "Waiting"}</CardTitle></CardHeader>
              <CardContent className="text-xs text-muted-foreground">Message stream</CardContent>
            </Card>
          </div>

          <Card className="min-w-0">
            <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-4">
              <div><CardTitle>Message stream</CardTitle><CardDescription>Live device events, newest first.</CardDescription></div>
              <Button variant="ghost" size="sm" onClick={() => setMessages([])} disabled={messages.length === 0}><Trash2Icon data-icon="inline-start" /> Clear</Button>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-2 sm:grid-cols-2">
                <div className="relative"><SearchIcon className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" /><Input className="pl-9" placeholder="Search messages" value={query} onChange={(event) => setQuery(event.target.value)} /></div>
                <Input placeholder="Filter by topic" value={topic} onChange={(event) => setTopic(event.target.value)} />
              </div>
              {visibleMessages.length > 0 ? (
                <Table>
                  <TableHeader><TableRow><TableHead className="w-36">Time</TableHead><TableHead>Topic</TableHead><TableHead>Payload</TableHead><TableHead className="w-16">QoS</TableHead><TableHead className="w-10" /></TableRow></TableHeader>
                  <TableBody>{visibleMessages.map((message) => (
                    <TableRow key={message.id}>
                      <TableCell className="font-mono text-xs text-muted-foreground">{new Date(message.time).toLocaleTimeString()}</TableCell>
                      <TableCell><Badge variant="secondary" className="max-w-56 truncate font-mono">{message.topic}</Badge></TableCell>
                      <TableCell className="max-w-xl truncate font-mono text-xs">{message.payload}</TableCell>
                      <TableCell><Badge variant="outline">{message.qos ?? 0}</Badge></TableCell>
                      <TableCell><Button variant="ghost" size="icon-sm" aria-label="Copy payload" onClick={() => navigator.clipboard.writeText(message.payload)}><CopyIcon /></Button></TableCell>
                    </TableRow>
                  ))}</TableBody>
                </Table>
              ) : (
                <Empty className="min-h-64 border">
                  <EmptyHeader>
                    <EmptyMedia variant="icon"><BugIcon /></EmptyMedia>
                    <EmptyTitle>{messages.length ? "No matching messages" : "Waiting for MQTT messages"}</EmptyTitle>
                    <EmptyDescription>{messages.length ? "Try another search or topic filter." : "Incoming device messages will appear here."}</EmptyDescription>
                  </EmptyHeader>
                </Empty>
              )}
            </CardContent>
          </Card>
        </main>
      </SidebarInset>

      <CommandDialog open={commandOpen} onOpenChange={setCommandOpen}>
        <CommandInput placeholder="Search workspace…" />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          <CommandGroup heading="Navigation">
            <CommandItem onSelect={() => setCommandOpen(false)}><BugIcon /> Debug <CommandShortcut>⌘D</CommandShortcut></CommandItem>
            <CommandItem onSelect={() => { setCommandOpen(false); void signOut() }}><LogOutIcon /> Sign out</CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </SidebarProvider>
  )
}
