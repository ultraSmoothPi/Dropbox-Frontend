"use client"

import Link from "next/link"
import { cn } from "cn"

export type BoxOption = {
  id: string
  name: string
  location?: string | null
}

export function BoxPicker({
  boxes,
  value,
  onChange,
  disabled,
}: {
  boxes: BoxOption[]
  value: string[]
  onChange: (next: string[]) => void
  disabled?: boolean
}) {
  if (boxes.length === 0) {
    return (
      <div className="rounded-lg border border-dashed px-3 py-4 text-sm text-muted-foreground">
        No boxes yet.{" "}
        <Link href="/dropboxes" className="font-medium text-foreground underline underline-offset-4">
          Create a drop box
        </Link>{" "}
        before assigning a parcel.
      </div>
    )
  }

  function toggle(id: string) {
    if (disabled) return
    if (value.includes(id)) {
      onChange(value.filter((entry) => entry !== id))
    } else {
      onChange([...value, id])
    }
  }

  return (
    <div
      className={cn(
        "max-h-44 overflow-y-auto rounded-lg border bg-transparent p-1",
        disabled && "opacity-60",
      )}
    >
      {boxes.map((box) => {
        const checked = value.includes(box.id)
        return (
          <label
            key={box.id}
            className={cn(
              "flex cursor-pointer items-start gap-2.5 rounded-md px-2 py-1.5 text-sm hover:bg-muted/60",
              disabled && "cursor-not-allowed hover:bg-transparent",
            )}
          >
            <input
              type="checkbox"
              className="mt-0.5 size-4 accent-primary"
              checked={checked}
              disabled={disabled}
              onChange={() => toggle(box.id)}
            />
            <span className="min-w-0">
              <span className="block truncate font-medium">{box.name}</span>
              {box.location ? (
                <span className="block truncate text-xs text-muted-foreground">{box.location}</span>
              ) : null}
            </span>
          </label>
        )
      })}
    </div>
  )
}
