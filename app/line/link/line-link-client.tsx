"use client"

import { useEffect, useRef, useState } from "react"
import liff from "@line/liff"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { fetchLIFFID, completeLineLink } from "@/lib/line"

type LinkState = "loading" | "success" | "error"

export default function LineLinkClient({ code }: { code?: string }) {
  const [state, setState] = useState<LinkState>("loading")
  const [message, setMessage] = useState("Opening LINE and verifying your account…")
  const started = useRef(false)

  useEffect(() => {
    if (started.current) return
    started.current = true

    async function link() {
      try {
        const liffId = await fetchLIFFID()
        await liff.init({ liffId })
        // LINE first redirects to the configured endpoint with liff.state, then
        // liff.init restores the extra path and opens the secondary URL. Read
        // the path only after initialization so the code is available on both.
        const pathCode = code || window.location.pathname.split("/").filter(Boolean).at(-1)
        if (!pathCode || pathCode === "link") {
          throw new Error("This LINE link is missing its one-time code. Start again from your profile page.")
        }
        if (!liff.isLoggedIn()) {
          liff.login({ redirectUri: window.location.href })
          return
        }

        if (liff.isInClient()) {
          setMessage("Confirm adding Smart Dropbox as a friend…")
          await liff.requestFriendship()
        }
        const friendship = await liff.getFriendship()
        if (!friendship.friendFlag) {
          throw new Error("Add or unblock the Smart Dropbox Official Account to finish linking.")
        }

        setMessage("Connecting your LINE account…")
        const idToken = liff.getIDToken()
        if (!idToken) throw new Error("LINE did not return an ID token. Reopen this link in the LINE app and try again.")
        await completeLineLink(pathCode, idToken)
        setMessage("Your LINE account is connected. You can close this page.")
        setState("success")
      } catch (cause) {
        setMessage(cause instanceof Error ? cause.message : "Unable to link your LINE account.")
        setState("error")
      }
    }

    void link()
  }, [code])

  return (
    <main className="flex min-h-svh items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>{state === "success" ? "LINE connected" : state === "error" ? "Could not connect LINE" : "Connect LINE"}</CardTitle>
          <CardDescription>Smart Dropbox account linking</CardDescription>
        </CardHeader>
        <CardContent>
          <p role={state === "error" ? "alert" : "status"} className="text-sm text-muted-foreground">{message}</p>
          {state === "error" && <p className="mt-3 text-sm text-muted-foreground">Open the QR or link from inside LINE, then retry from your profile page if this code has expired.</p>}
        </CardContent>
      </Card>
    </main>
  )
}
