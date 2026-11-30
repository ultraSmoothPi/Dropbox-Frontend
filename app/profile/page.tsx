"use client"

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { ImageIcon, Link2Icon, MessageCircleIcon, UploadIcon, UserIcon, XIcon } from "lucide-react"
import { QRCodeSVG } from "qrcode.react"
import { AppShell } from "@/components/app-shell"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { fetchSession, updateProfile, type SessionUser } from "@/lib/session"
import { fetchLineLinkStatus, startLineLink, unlinkLineAccount, type LineLinkStart, type LineLinkStatus } from "@/lib/line"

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
  const [lineStatus, setLineStatus] = useState<LineLinkStatus | null>(null)
  const [lineLink, setLineLink] = useState<LineLinkStart | null>(null)
  const [lineBusy, setLineBusy] = useState(false)
  const [lineError, setLineError] = useState("")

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
      void fetchLineLinkStatus().then(setLineStatus).catch((cause: unknown) => {
        setLineError(cause instanceof Error ? cause.message : "Unable to check LINE account status.")
      })
    }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [router])

  useEffect(() => {
    if (!lineLink || lineStatus?.linked) return
    const timer = window.setInterval(() => {
      void fetchLineLinkStatus().then((status) => {
        setLineStatus(status)
        if (status.linked) setLineLink(null)
      }).catch(() => {})
    }, 2500)
    return () => window.clearInterval(timer)
  }, [lineLink, lineStatus?.linked])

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

  async function handleStartLineLink() {
    setLineBusy(true)
    setLineError("")
    try {
      const link = await startLineLink()
      setLineLink(link)
    } catch (cause) {
      setLineError(cause instanceof Error ? cause.message : "Unable to start LINE account linking.")
    } finally {
      setLineBusy(false)
    }
  }

  async function handleUnlinkLine() {
    if (!window.confirm("Unlink your LINE account from Smart Dropbox?")) return
    setLineBusy(true)
    setLineError("")
    try {
      await unlinkLineAccount()
      setLineStatus({ linked: false })
      setLineLink(null)
    } catch (cause) {
      setLineError(cause instanceof Error ? cause.message : "Unable to unlink your LINE account.")
    } finally {
      setLineBusy(false)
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

        <Card className="min-w-0 lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><MessageCircleIcon /> LINE notifications</CardTitle>
            <CardDescription>Connect LINE to receive account messages and Smart Dropbox alerts.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {lineStatus?.linked ? (
              <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="text-sm text-muted-foreground">Your LINE account is connected.</p>
                <Button type="button" variant="outline" disabled={lineBusy} onClick={() => void handleUnlinkLine()}>
                  <Link2Icon data-icon="inline-start" /> Unlink LINE
                </Button>
              </div>
            ) : (
              <>
                <p className="text-sm text-muted-foreground">Start once to create a QR code and link code. Scan it with LINE, add the official account, then send the prefilled message to finish linking.</p>
                {!lineLink ? (
                  <Button type="button" className="w-fit" disabled={lineBusy} onClick={() => void handleStartLineLink()}>
                    <MessageCircleIcon data-icon="inline-start" /> {lineBusy ? "Preparing LINE link…" : "Add friend and link LINE"}
                  </Button>
                ) : (
                  <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                    <div className="rounded-lg border bg-white p-3">
                      <QRCodeSVG value={lineLink.friendUrl} size={192} level="M" aria-label="LINE add friend and account link QR code" />
                    </div>
                    <div className="flex flex-col items-start gap-3">
                      <p className="max-w-lg text-sm">Scan this code with your phone. LINE opens the official account chat with a one-time link message ready to send. After you send it, tap the account-link message LINE sends back.</p>
                      <Button nativeButton={false} render={<a href={lineLink.friendUrl} target="_blank" rel="noreferrer" />} variant="outline">
                        Open LINE
                      </Button>
                      <Button type="button" variant="ghost" disabled={lineBusy} onClick={() => void handleStartLineLink()}>
                        Generate a fresh code
                      </Button>
                      <p className="text-xs text-muted-foreground">Link code expires at {new Date(lineLink.expiresAt).toLocaleTimeString()}.</p>
                    </div>
                  </div>
                )}
              </>
            )}
            {lineError && <p role="alert" className="text-sm text-destructive">{lineError}</p>}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  )
}
