import { apiUrl } from "@/lib/session"

export type LineLinkStatus = { linked: boolean }
export type LineLinkStart = { friendUrl: string; expiresAt: string }

type ApiResponse<T> = { data?: T | null; message?: string }

async function readResponse<T>(response: Response, fallback: string): Promise<T> {
  const body = (await response.json().catch(() => null)) as ApiResponse<T> | null
  if (!response.ok) throw new Error(body?.message ?? fallback)
  if (!body?.data) throw new Error("Unexpected response from the server.")
  return body.data
}

export async function fetchLineLinkStatus(): Promise<LineLinkStatus> {
  const response = await fetch(`${apiUrl}/api/v1/line/link`, { credentials: "include", cache: "no-store" })
  return readResponse(response, "Unable to check LINE account status.")
}

export async function startLineLink(): Promise<LineLinkStart> {
  const response = await fetch(`${apiUrl}/api/v1/line/link`, { method: "POST", credentials: "include" })
  return readResponse(response, "Unable to start LINE account linking.")
}

export async function unlinkLineAccount(): Promise<void> {
  const response = await fetch(`${apiUrl}/api/v1/line/link`, { method: "DELETE", credentials: "include" })
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as ApiResponse<unknown> | null
    throw new Error(body?.message ?? "Unable to unlink your LINE account.")
  }
}
