export const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080"

export type SessionUser = {
  id: number
  username: string | null
  email: string
  avatarUrl: string | null
}

type SessionData = {
  id?: number | null
  username?: string | null
  email?: string | null
  avatarUrl?: string | null
}

type SessionResponse = {
  data?: SessionData | null
}

type ErrorResponse = {
  message?: string
}

function toSessionUser(data: SessionData | null | undefined): SessionUser | null {
  if (!data || typeof data.id !== "number" || typeof data.email !== "string" || !data.email) return null
  return {
    id: data.id,
    username: data.username ?? null,
    email: data.email,
    avatarUrl: data.avatarUrl ?? null,
  }
}

export async function fetchSession(): Promise<SessionUser | null> {
  try {
    const response = await fetch(`${apiUrl}/api/v1/auth/session`, {
      credentials: "include",
      cache: "no-store",
    })
    if (!response.ok) return null

    const body = (await response.json()) as SessionResponse
    return toSessionUser(body?.data)
  } catch {
    return null
  }
}

export async function updateProfile(input: { username: string; avatar?: File | null }): Promise<SessionUser> {
  const form = new FormData()
  form.set("username", input.username)
  if (input.avatar) form.set("avatar", input.avatar)

  const response = await fetch(`${apiUrl}/api/v1/auth/profile`, {
    method: "PATCH",
    credentials: "include",
    body: form,
  })
  const body = (await response.json().catch(() => null)) as (SessionResponse & ErrorResponse) | null
  if (!response.ok) {
    throw new Error(body?.message ?? "Unable to update your profile.")
  }

  const user = toSessionUser(body?.data)
  if (!user) throw new Error("Unexpected response from the server.")
  return user
}
