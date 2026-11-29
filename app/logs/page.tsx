"use client"

import { AppShell } from "@/components/app-shell"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

type LogEntry = {
  id: number
  time: string
  event: string
  detail: string
  variant: "success" | "warning" | "info" | "neutral"
}

const logs: LogEntry[] = [
  { id: 1, time: "14:32:08", event: "Door opened", detail: "Front Porch", variant: "info" },
  { id: 2, time: "14:31:52", event: "Motion detected", detail: "Front Porch camera", variant: "neutral" },
  { id: 3, time: "13:58:20", event: "Parcel delivered", detail: "UPS · TRK-1001", variant: "success" },
  { id: 4, time: "13:12:41", event: "Door closed", detail: "Front Porch", variant: "info" },
  { id: 5, time: "12:45:03", event: "Parcel removed", detail: "Owner pickup", variant: "warning" },
  { id: 6, time: "11:20:17", event: "Battery low", detail: "Lock at 18%", variant: "warning" },
]

export default function Page() {
  return (
    <AppShell title="Logs">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Activity logs</h1>
        <p className="text-sm text-muted-foreground">Every action recorded for your current drop box.</p>
      </div>

      <Card className="min-w-0">
        <CardHeader className="pb-4">
          <CardTitle>Recent activity</CardTitle>
          <CardDescription>Door events, deliveries and system notifications.</CardDescription>
        </CardHeader>
        <CardContent className="divide-y divide-border">
          {logs.map((log) => (
            <div key={log.id} className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
              <div className="flex min-w-0 items-center gap-3">
                <Badge variant={log.variant}>{log.event}</Badge>
                <span className="truncate text-sm text-muted-foreground">{log.detail}</span>
              </div>
              <span className="shrink-0 font-mono text-xs text-muted-foreground">{log.time}</span>
            </div>
          ))}
        </CardContent>
      </Card>
    </AppShell>
  )
}
