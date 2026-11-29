"use client"

import Link from "next/link"
import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { ArrowRightIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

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
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Create your account</CardTitle>
        <CardDescription>Set up your profile to open the device console.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} encType="multipart/form-data">
          <FieldGroup>
            <Field data-invalid={Boolean(error)}><FieldLabel htmlFor="username">Username</FieldLabel><Input id="username" name="username" autoComplete="username" placeholder="Your name" required maxLength={64} aria-invalid={Boolean(error)} /></Field>
            <Field data-invalid={Boolean(error)}><FieldLabel htmlFor="email">Email</FieldLabel><Input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required aria-invalid={Boolean(error)} /></Field>
            <Field data-invalid={Boolean(error)}><FieldLabel htmlFor="password">Password</FieldLabel><Input id="password" name="password" type="password" autoComplete="new-password" minLength={8} maxLength={72} required aria-invalid={Boolean(error)} /><FieldDescription>Use at least 8 characters.</FieldDescription></Field>
            <Field data-invalid={Boolean(error)}><FieldLabel htmlFor="avatar">Profile image</FieldLabel><Input id="avatar" name="avatar" type="file" accept="image/jpeg,image/png,image/gif" required aria-invalid={Boolean(error)} /><FieldDescription>JPEG, PNG, or GIF up to 5 MB.</FieldDescription></Field>
            {error && <Field><FieldError>{error}</FieldError></Field>}
            <Field><Button type="submit" disabled={pending} className="w-full">{pending ? "Creating account…" : "Create account"}{!pending && <ArrowRightIcon data-icon="inline-end" />}</Button></Field>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
    <p className="mt-6 text-center text-sm text-muted-foreground">Already have an account? <Link href="/login" className="font-medium text-foreground underline-offset-4 hover:underline">Sign in</Link></p>
  </div>
}
