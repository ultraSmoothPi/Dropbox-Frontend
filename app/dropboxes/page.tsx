"use client"

import { PlusIcon } from "lucide-react"
import { AppShell } from "@/components/app-shell"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

type DropBox = {
  id: number
  name: string
  location: string
  status: string
  variant: "success" | "neutral"
  lastSeen: string
  parcels: number
}

const boxes: DropBox[] = [
  { id: 1, name: "Front Porch", location: "Bangkok", status: "Online", variant: "success", lastSeen: "2 min ago", parcels: 3 },
  { id: 2, name: "Garage", location: "Bangkok", status: "Offline", variant: "neutral", lastSeen: "2 h ago", parcels: 0 },
  { id: 3, name: "Office", location: "Chiang Mai", status: "Online", variant: "success", lastSeen: "1 min ago", parcels: 1 },
]

export default function Page() {
  return (
    <AppShell title="Drop Boxes">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">Drop Boxes</h1>
          <p className="text-sm text-muted-foreground">Manage all of your drop boxes in one place.</p>
        </div>
        <Button>
          <PlusIcon data-icon="inline-start" /> Add drop box
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {boxes.map((box) => (
          <Card key={box.id}>
            <CardHeader className="flex flex-row items-start justify-between gap-2">
              <div className="space-y-1">
                <CardTitle>{box.name}</CardTitle>
                <CardDescription>{box.location}</CardDescription>
              </div>
              <Badge variant={box.variant}>{box.status}</Badge>
            </CardHeader>
            <CardContent className="space-y-1 text-sm text-muted-foreground">
              <div className="flex items-center justify-between">
                <span>Last seen</span>
                <span className="font-mono text-xs">{box.lastSeen}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Parcels</span>
                <span className="font-medium text-foreground">{box.parcels}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </AppShell>
  )
}
