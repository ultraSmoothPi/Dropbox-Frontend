"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useCallback, useEffect, useState } from "react"
import {
  ActivityIcon,
  BoxIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  PackageIcon,
  SearchIcon,
  ScrollTextIcon,
  UserRoundIcon,
} from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "@/components/ui/command"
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
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { ThemeToggle } from "@/components/theme-toggle"
import { apiUrl, fetchSession, type SessionUser } from "@/lib/session"

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboardIcon },
  { href: "/parcels", label: "Parcels", icon: PackageIcon },
  { href: "/logs", label: "Logs", icon: ScrollTextIcon },
  { href: "/dropboxes", label: "Drop Boxes", icon: BoxIcon },
  { href: "/debug", label: "Debug", icon: ActivityIcon },
]

type AppShellProps = {
  title: string
  user?: { name: string; avatarUrl?: string }
  onSignOut?: () => void
  children: React.ReactNode
}

export function AppShell({ title, user, onSignOut, children }: AppShellProps) {
  const pathname = usePathname()
  const router = useRouter()
  const [session, setSession] = useState<SessionUser | null>(null)
  const [commandOpen, setCommandOpen] = useState(false)
  const hasUser = Boolean(user)

  const signOut = useCallback(async () => {
    if (onSignOut) {
      await onSignOut()
      return
    }
    await fetch(`${apiUrl}/api/v1/auth/logout`, { method: "POST", credentials: "include" }).catch(() => undefined)
    router.replace("/login")
  }, [onSignOut, router])

  useEffect(() => {
    if (hasUser) return
    let active = true
    fetchSession().then((result) => {
      if (!active) return
      if (!result) {
        router.replace("/login")
        return
      }
      setSession(result)
    })
    return () => { active = false }
  }, [hasUser, router])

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

  const name = user?.name || session?.username || session?.email || "Workspace member"
  const avatarUrl = user?.avatarUrl ?? session?.avatarUrl ?? undefined

  return (
    <SidebarProvider>
      <Sidebar collapsible="icon">
        <SidebarHeader>
          <Link href="/" className="flex items-center gap-2 px-2 py-1.5 group-data-[collapsible=icon]:w-full group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-0 group-data-[collapsible=icon]:px-0">
            <span className="flex size-8 flex-none items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <PackageIcon className="size-4" />
            </span>
            <span className="font-semibold tracking-tight group-data-[collapsible=icon]:hidden">
              Smart Dropbox
            </span>
          </Link>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Workspace</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="gap-1.5">
                {navItems.map((item) => {
                  const active = pathname === item.href
                  const Icon = item.icon
                  return (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        isActive={active}
                        tooltip={item.label}
                        render={<Link href={item.href} />}
                      >
                        <Icon />
                        <span>{item.label}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <Separator />
          <div className="flex items-center gap-1 p-2">
            <Link
              href="/profile"
              aria-label="View profile"
              title="View profile"
              className="flex min-w-0 flex-1 items-center gap-2 rounded-md px-1 py-1 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:outline-none"
            >
              <Avatar size="sm">
                <AvatarImage src={avatarUrl} alt={name} />
                <AvatarFallback>{name.slice(0, 1).toUpperCase()}</AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
                <p className="truncate text-xs font-medium">{name}</p>
                <p className="truncate text-xs text-sidebar-foreground/70">Workspace member</p>
              </div>
            </Link>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={onSignOut ?? (() => router.replace("/login"))}
              className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-sidebar-ring"
              aria-label="Sign out"
              title="Sign out"
            >
              <LogOutIcon />
            </Button>
          </div>
        </SidebarFooter>
      </Sidebar>

      <SidebarInset>
        <header className="flex h-14 items-center gap-3 border-b px-4 md:px-6">
          <SidebarTrigger />
          <Separator orientation="vertical" className="h-4" />
          <p className="text-sm font-medium">{title}</p>
          <div className="ml-auto flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setCommandOpen(true)} className="text-muted-foreground">
              <SearchIcon data-icon="inline-start" /> Search <CommandShortcut className="ml-2">⌘K</CommandShortcut>
            </Button>
            <ThemeToggle />
          </div>
        </header>
        <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-4 md:p-8">{children}</main>
      </SidebarInset>

      <CommandDialog open={commandOpen} onOpenChange={setCommandOpen}>
        <CommandInput placeholder="Search workspace…" />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          <CommandGroup heading="Navigation">
            {[
              { href: "/", label: "Dashboard", icon: LayoutDashboardIcon },
              { href: "/parcels", label: "Parcels", icon: PackageIcon },
              { href: "/logs", label: "Logs", icon: ScrollTextIcon },
              { href: "/dropboxes", label: "Drop Boxes", icon: BoxIcon },
              { href: "/debug", label: "Debug", icon: ActivityIcon },
              { href: "/profile", label: "Profile", icon: UserRoundIcon },
            ].map((item) => {
              const Icon = item.icon
              return (
                <CommandItem
                  key={item.href}
                  value={`${item.label} ${item.href}`}
                  onSelect={() => { setCommandOpen(false); router.push(item.href) }}
                >
                  <Icon />
                  {item.label}
                </CommandItem>
              )
            })}
            <CommandItem value="Sign out logout" onSelect={() => { setCommandOpen(false); void signOut() }}>
              <LogOutIcon />
              Sign out
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </SidebarProvider>
  )
}
