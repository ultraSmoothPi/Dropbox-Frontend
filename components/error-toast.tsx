"use client"

import { useState, useSyncExternalStore } from "react"
import { createPortal } from "react-dom"
import { ChevronDownIcon, TriangleAlertIcon } from "lucide-react"
import { cn } from "@/lib/utils"

type ErrorToastProps = {
  messages: string[]
  className?: string
}

const subscribe = () => () => {}
const getClientSnapshot = () => true
const getServerSnapshot = () => false

/**
 * Floating error notifications pinned to the bottom-right of the viewport.
 * Each error message gets its own popup while expanded. Collapsing consolidates
 * them into a single alert icon, badged with the message count when there are
 * two or more errors.
 */
function ErrorPopover({ message, onCollapse }: { message: string; onCollapse: () => void }) {
  return (
    <div
      role="alert"
      className="flex max-w-sm items-center gap-2 rounded-2xl bg-destructive p-2 pr-1.5 text-destructive-foreground shadow-lg"
    >
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-destructive-foreground/15">
        <TriangleAlertIcon className="size-4" />
      </span>
      <p className="min-w-0 flex-1 text-sm leading-snug">{message}</p>
      <button
        type="button"
        onClick={onCollapse}
        aria-label="Collapse errors"
        className="flex size-7 shrink-0 items-center justify-center rounded-md text-destructive-foreground/80 transition-colors hover:bg-destructive-foreground/15 hover:text-destructive-foreground focus-visible:ring-2 focus-visible:ring-destructive-foreground/40 focus-visible:outline-none"
      >
        <ChevronDownIcon className="size-4" />
      </button>
    </div>
  )
}

export function ErrorToast({ messages, className }: ErrorToastProps) {
  const mounted = useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot)
  const signature = messages.join("\n")
  const [collapsedFor, setCollapsedFor] = useState<string | null>(null)

  if (!mounted || messages.length === 0) return null

  const collapsed = collapsedFor === signature

  return createPortal(
    <div className={cn("fixed right-4 bottom-4 z-50 flex flex-col items-end gap-2", className)}>
      {collapsed ? (
        <button
          type="button"
          onClick={() => setCollapsedFor(null)}
          aria-label={`Show ${messages.length} error ${messages.length === 1 ? "message" : "messages"}`}
          className="relative flex size-11 items-center justify-center rounded-full bg-destructive text-destructive-foreground shadow-lg transition hover:brightness-95 focus-visible:ring-2 focus-visible:ring-destructive-foreground/40 focus-visible:outline-none"
        >
          <TriangleAlertIcon className="size-6" />
          {messages.length > 1 && (
            <span className="absolute -top-2 -right-1 flex h-6 min-w-6 items-center justify-center rounded-full bg-destructive-foreground px-1 text-[18px] font-bold text-destructive">
              {messages.length}
            </span>
          )}
        </button>
      ) : (
        messages.map((message) => (
          <ErrorPopover key={message} message={message} onCollapse={() => setCollapsedFor(signature)} />
        ))
      )}
    </div>,
    document.body
  )
}
