"use client"

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { ImageIcon, UploadIcon, UserIcon, XIcon } from "lucide-react"
import { AppShell } from "@/components/app-shell"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { fetchSession, updateProfile, type SessionUser } from "@/lib/session"

export default function Page() {
  const router = useRouter()
  const [session, setSession] = useState<SessionUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [username, setUsername] = useState("")
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const previewUrlRef = useRef<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    let active = true
    fetchSession().then((result) => {
      if (!active) return
      if (!result) {
        router.replace("/login")
        return
      }
      setSession(result)
      setUsername(result.username ?? "")
    }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [router])

  useEffect(() => () => {
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current)
  }, [])

  function selectAvatar(file: File | null) {
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current)
    const url = file ? URL.createObjectURL(file) : null
    previewUrlRef.current = url
    setPreviewUrl(url)
    setAvatarFile(file)
    setSaved(false)
  }

  function handleAvatarChange(event: ChangeEvent<HTMLInputElement>) {
    selectAvatar(event.target.files?.[0] ?? null)
    event.target.value = ""
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!session) return
    const trimmed = username.trim()
    if (!trimmed) {
      setError("Username is required.")
      return
    }

    setSaving(true)
    setError("")
    setSaved(false)
    try {
      const updated = await updateProfile({ username: trimmed, avatar: avatarFile })
      setSession(updated)
      setUsername(updated.username ?? "")
      selectAvatar(null)
      setSaved(true)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to update your profile right now.")
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <div className="flex min-h-svh items-center justify-center text-sm text-muted-foreground">Loading profile…</div>
  }

  if (!session) return null

  const trimmedUsername = username.trim()
  const displayName = trimmedUsername || session.username || session.email
  const initials = displayName.slice(0, 1).toUpperCase()
  const avatarSrc = previewUrl ?? session.avatarUrl ?? undefined
  const hasChanges = trimmedUsername !== (session.username ?? "") || avatarFile !== null

  return (
    <AppShell title="Profile" user={{ name: displayName, avatarUrl: avatarSrc }}>
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Profile</h1>
        <p className="text-sm text-muted-foreground">Update how you appear across the workspace.</p>
      </div>

      <div className="grid w-full gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <Card className="min-w-0">
          <CardHeader>
            <div className="flex items-center gap-4">
              <Avatar size="lg" className="size-14">
                <AvatarImage src={avatarSrc} alt={displayName} />
                <AvatarFallback className="text-base">{initials}</AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <CardTitle className="truncate">{displayName}</CardTitle>
                <CardDescription className="truncate">{session.email}</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit}>
              <FieldGroup>
                <Field data-invalid={Boolean(error)}>
                  <FieldLabel htmlFor="username">Username</FieldLabel>
                  <InputGroup className="h-10">
                    <InputGroupAddon><UserIcon /></InputGroupAddon>
                    <InputGroupInput
                      id="username"
                      name="username"
                      value={username}
                      onChange={(event) => { setUsername(event.target.value); setSaved(false) }}
                      autoComplete="username"
                      placeholder="Your name"
                      required
                      maxLength={64}
                      aria-invalid={Boolean(error)}
                    />
                  </InputGroup>
                </Field>

                {error && <Field><FieldError>{error}</FieldError></Field>}
                {saved && <p className="text-sm font-medium text-primary-strong">Profile updated.</p>}

                <Field>
                  <Button type="submit" disabled={saving || !hasChanges} className="h-10 w-full sm:w-auto">
                    {saving ? "Saving…" : "Save changes"}
                  </Button>
                </Field>
              </FieldGroup>
            </form>
          </CardContent>
        </Card>

        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>Profile photo</CardTitle>
            <CardDescription>Shown next to your name across the workspace.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-4">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="group relative size-40 overflow-hidden rounded-full ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
              aria-label="Upload profile photo"
            >
              {avatarSrc ? (
                <Image
                  src={avatarSrc}
                  alt={displayName}
                  fill
                  unoptimized
                  sizes="160px"
                  className="object-cover"
                />
              ) : (
                <span className="flex size-full items-center justify-center bg-muted text-4xl text-muted-foreground">
                  {initials}
                </span>
              )}
              <span className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-full bg-foreground/60 text-background opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                <ImageIcon className="size-8" />
              </span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/gif"
              onChange={handleAvatarChange}
              className="sr-only"
            />
            <div className="flex flex-wrap items-center justify-center gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
                <UploadIcon data-icon="inline-start" /> {avatarFile ? "Choose another image" : "Upload new photo"}
              </Button>
              {avatarFile && (
                <Button type="button" variant="ghost" size="icon-sm" onClick={() => selectAvatar(null)} aria-label="Remove selected image" title="Remove selected image">
                  <XIcon />
                </Button>
              )}
            </div>
            {avatarFile ? (
              <p className="max-w-full truncate text-xs text-muted-foreground">{avatarFile.name}</p>
            ) : (
              <p className="text-center text-xs text-muted-foreground">JPEG, PNG, or GIF up to 5 MB.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  )
}
