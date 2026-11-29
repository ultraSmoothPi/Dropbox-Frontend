import { LayoutDashboardIcon } from "lucide-react"
import { AppShell } from "@/components/app-shell"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"

export default function Page() {
  return (
    <AppShell title="Dashboard">
      <Empty className="min-h-80">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <LayoutDashboardIcon />
          </EmptyMedia>
          <EmptyTitle>Dashboard is coming soon</EmptyTitle>
          <EmptyDescription>
            This area doesn&apos;t have a purpose yet. Metrics and recent activity will land here later.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    </AppShell>
  )
}