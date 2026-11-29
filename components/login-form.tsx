"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { EyeIcon, EyeOffIcon, LockIcon, MailIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group"
import { GoogleIcon } from "@/components/google-icon"

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080"

export function LoginForm({ className, ...props }: React.ComponentProps<"div">) {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [pending, setPending] = useState(false)
  const [visible, setVisible] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPending(true)
    setError("")
    try {
      const response = await fetch(`${apiUrl}/api/v1/auth/login`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      })
      if (!response.ok) {
        const body = await response.json().catch(() => null)
        throw new Error(body?.message ?? "Unable to sign in. Check your email and password.")
      }
      router.replace("/")
      router.refresh()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to sign in right now.")
    } finally {
      setPending(false)
    }
  }

  return (
    <div className={className} {...props}>
      <Card className="shadow-sm [--card-spacing:--spacing(6)]">
        <CardHeader className="gap-1.5 text-center">
          <CardTitle className="text-2xl font-semibold tracking-tight">Log in to your account</CardTitle>
          <CardDescription>Enter your details to open the device console.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit}>
            <FieldGroup>
              <Field data-invalid={Boolean(error)}>
                <FieldLabel htmlFor="email">Email address</FieldLabel>
                <InputGroup className="h-10">
                  <InputGroupAddon>
                    <MailIcon />
                  </InputGroupAddon>
                  <InputGroupInput
                    id="email"
                    type="email"
                    autoComplete="username"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    required
                    aria-invalid={Boolean(error)}
                  />
                </InputGroup>
              </Field>

              <Field data-invalid={Boolean(error)}>
                <div className="flex items-center justify-between">
                  <FieldLabel htmlFor="password">Password</FieldLabel>
                  <button
                    type="button"
                    aria-disabled="true"
                    title="Password reset is coming soon"
                    className="cursor-not-allowed text-xs font-medium text-muted-foreground/70"
                  >
                    Forgot your password?
                  </button>
                </div>
                <InputGroup className="h-10">
                  <InputGroupAddon>
                    <LockIcon />
                  </InputGroupAddon>
                  <InputGroupInput
                    id="password"
                    type={visible ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    required
                    minLength={8}
                    aria-invalid={Boolean(error)}
                  />
                  <InputGroupAddon align="inline-end">
                    <InputGroupButton
                      size="icon-sm"
                      aria-label={visible ? "Hide password" : "Show password"}
                      onClick={() => setVisible((value) => !value)}
                    >
                      {visible ? <EyeOffIcon /> : <EyeIcon />}
                    </InputGroupButton>
                  </InputGroupAddon>
                </InputGroup>
                {error && <FieldError>{error}</FieldError>}
              </Field>

              <Field>
                <Button type="submit" disabled={pending} className="h-10 w-full">
                  {pending ? "Logging in…" : "Log in"}
                </Button>
              </Field>
            </FieldGroup>
          </form>

          <div className="my-6 flex items-center gap-3">
            <span className="h-px flex-1 bg-border" />
            <span className="text-xs text-muted-foreground">or</span>
            <span className="h-px flex-1 bg-border" />
          </div>

          <Button
            type="button"
            variant="outline"
            disabled
            className="h-10 w-full"
            title="Google sign-in is coming soon"
          >
            <GoogleIcon className="size-4" />
            Continue with Google
          </Button>
        </CardContent>
      </Card>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Don&apos;t have an account?{" "}
        <Link href="/register" className="font-medium text-primary-strong underline-offset-4 hover:underline">
          Sign up
        </Link>
      </p>
    </div>
  )
}
