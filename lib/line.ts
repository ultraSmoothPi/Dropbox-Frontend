import { apiUrl } from "@/lib/session"

export type LineLinkStatus = { linked: boolean }
export type LineLinkStart = { liffUrl: string; expiresAt: string }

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

export async function fetchLIFFID(): Promise<string> {
  const response = await fetch(`${apiUrl}/api/v1/line/config`, { cache: "no-store" })
  const config = await readResponse<{ liffId: string }>(response, "Unable to load LINE LIFF configuration.")
  return config.liffId
}

export async function completeLineLink(code: string, idToken: string): Promise<void> {
  const response = await fetch(`${apiUrl}/api/v1/line/link/complete`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code, idToken }),
  })
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as ApiResponse<unknown> | null
    throw new Error(body?.message ?? "Unable to link your LINE account.")
  }
}

export async function unlinkLineAccount(): Promise<void> {
  const response = await fetch(`${apiUrl}/api/v1/line/link`, { method: "DELETE", credentials: "include" })
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as ApiResponse<unknown> | null
    throw new Error(body?.message ?? "Unable to unlink your LINE account.")
  }
}
