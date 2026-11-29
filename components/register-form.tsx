"use client"

import Link from "next/link"
import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { ImageIcon, LockIcon, MailIcon, UserIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { GoogleIcon } from "@/components/google-icon"

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080"

export function RegisterForm() {
  const router = useRouter()
  const [error, setError] = useState("")
  const [pending, setPending] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setPending(true)
    try {
      const form = new FormData(event.currentTarget)
      const response = await fetch(`${apiUrl}/api/v1/auth/register`, { method: "POST", credentials: "include", body: form })
      if (!response.ok) { const body = await response.json().catch(() => null); throw new Error(body?.message ?? "Unable to create your account.") }
      router.replace("/"); router.refresh()
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to create your account right now.") }
    finally { setPending(false) }
  }

  return <div>
    <Card className="shadow-sm [--card-spacing:--spacing(6)]">
      <CardHeader className="gap-1.5 text-center">
        <CardTitle className="text-2xl font-semibold tracking-tight">Create your account</CardTitle>
        <CardDescription>Set up your profile to open the device console.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} encType="multipart/form-data">
          <FieldGroup>
            <Field data-invalid={Boolean(error)}>
              <FieldLabel htmlFor="username">Username</FieldLabel>
              <InputGroup className="h-10">
                <InputGroupAddon><UserIcon /></InputGroupAddon>
                <InputGroupInput id="username" name="username" autoComplete="username" placeholder="Your name" required maxLength={64} aria-invalid={Boolean(error)} />
              </InputGroup>
            </Field>

            <Field data-invalid={Boolean(error)}>
              <FieldLabel htmlFor="email">Email address</FieldLabel>
              <InputGroup className="h-10">
                <InputGroupAddon><MailIcon /></InputGroupAddon>
                <InputGroupInput id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required aria-invalid={Boolean(error)} />
              </InputGroup>
            </Field>

            <Field data-invalid={Boolean(error)}>
              <FieldLabel htmlFor="password">Password</FieldLabel>
              <InputGroup className="h-10">
                <InputGroupAddon><LockIcon /></InputGroupAddon>
                <InputGroupInput id="password" name="password" type="password" autoComplete="new-password" placeholder="At least 8 characters" minLength={8} maxLength={72} required aria-invalid={Boolean(error)} />
              </InputGroup>
              <FieldDescription>Use at least 8 characters.</FieldDescription>
            </Field>

            <Field data-invalid={Boolean(error)}>
              <FieldLabel htmlFor="avatar">Profile image</FieldLabel>
              <InputGroup className="h-10">
                <InputGroupAddon><ImageIcon /></InputGroupAddon>
                <InputGroupInput id="avatar" name="avatar" type="file" accept="image/jpeg,image/png,image/gif" required aria-invalid={Boolean(error)} />
              </InputGroup>
              <FieldDescription>JPEG, PNG, or GIF up to 5 MB.</FieldDescription>
            </Field>

            {error && <Field><FieldError>{error}</FieldError></Field>}

            <Field>
              <Button type="submit" disabled={pending} className="h-10 w-full">{pending ? "Creating account…" : "Create account"}</Button>
            </Field>
          </FieldGroup>
        </form>

        <div className="my-6 flex items-center gap-3">
          <span className="h-px flex-1 bg-border" />
          <span className="text-xs text-muted-foreground">or</span>
          <span className="h-px flex-1 bg-border" />
        </div>

        <Button type="button" variant="outline" disabled className="h-10 w-full" title="Google sign-up is coming soon">
          <GoogleIcon className="size-4" />
          Continue with Google
        </Button>
      </CardContent>
    </Card>
    <p className="mt-6 text-center text-sm text-muted-foreground">Already have an account? <Link href="/login" className="font-medium text-primary-strong underline-offset-4 hover:underline">Sign in</Link></p>
  </div>
}
