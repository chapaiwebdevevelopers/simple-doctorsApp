import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { signJwtToken } from "../jwt"
import { auth } from "../auth"

type AuthFetchOptions = {
  method?: string
  headers?: Record<string, string>
  body?: string
}

export const getSession = async () => {
  const session = await auth.api.getSession({
    headers: await headers(),
  })
  return session
}

export const getJwtToken = async () => {
  const session = await getSession()

  if (!session?.user) {
    redirect("/unauthorized")
  }

  return signJwtToken({
    subject: session.user.id,
    role: session.user.role,
    email: session.user.email,
    name: session.user.name,
  })
}

export const authFetch = async (api: string, options?: AuthFetchOptions) => {
  const token = await getJwtToken()
  const res = await fetch(api, {
    method: options?.method,
    headers: {
      ...options?.headers,
      authorization: `Bearer ${token}`,
    },
    body: options?.body,
  })

  if (!res.ok) {
    throw new Error(`Request failed (${res.status} ${res.statusText})`)
  }

  return await res.json()
}
