"use client"

import { PackagePlusIcon } from "lucide-react"
import { AppShell } from "@/components/app-shell"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

type Parcel = {
  id: string
  description: string
  carrier: string
  status: string
  variant: "success" | "warning" | "info" | "danger"
}

const parcels: Parcel[] = [
  { id: "TRK-1001", description: "Home goods — 4 items", carrier: "UPS", status: "Delivered", variant: "success" },
  { id: "TRK-1002", description: "Book — 1 item", carrier: "FedEx", status: "In transit", variant: "warning" },
  { id: "TRK-1003", description: "Groceries", carrier: "DHL", status: "Out for delivery", variant: "info" },
  { id: "TRK-1004", description: "Electronics", carrier: "USPS", status: "Delivered", variant: "success" },
  { id: "TRK-1005", description: "Documents", carrier: "La Poste", status: "Delayed", variant: "danger" },
]

export default function Page() {
  return (
    <AppShell title="Parcels">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">Parcels</h1>
          <p className="text-sm text-muted-foreground">Packages reported for your current drop box.</p>
        </div>
        <Button>
          <PackagePlusIcon data-icon="inline-start" /> Report parcel
        </Button>
      </div>

      <Card className="min-w-0">
        <CardHeader className="pb-4">
          <CardTitle>Recent parcels</CardTitle>
          <CardDescription>Newest deliveries and their current status.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tracking</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Carrier</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {parcels.map((parcel) => (
                <TableRow key={parcel.id}>
                  <TableCell className="font-mono text-xs">{parcel.id}</TableCell>
                  <TableCell>{parcel.description}</TableCell>
                  <TableCell className="text-muted-foreground">{parcel.carrier}</TableCell>
                  <TableCell>
                    <Badge variant={parcel.variant}>{parcel.status}</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </AppShell>
  )
}
