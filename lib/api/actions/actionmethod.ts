import { ALLOWEDMETHODS } from "@/type/method"
import { server } from "../defaultserver"
import { authFetch } from "../token"

export const actionMethod = async <TData = unknown, TResponse = unknown>(
  method: ALLOWEDMETHODS,
  api: string,
  data?: TData
): Promise<TResponse> => {
  const path = api.replace(/^\/+/, "")
  
  const hasBody = method !== "GET" && data !== undefined
  return await authFetch(`${server}/${path}`, {
    method,
    headers: hasBody ? { "Content-Type": "application/json" } : undefined,
    body: hasBody ? JSON.stringify(data) : undefined,
  }) as TResponse
}