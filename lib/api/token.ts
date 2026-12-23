import { headers } from "next/headers";
import { auth } from "../auth";
import { redirect } from "next/navigation";

type AuthFetchOptions = {
  method?: string;
  headers?: Record<string, string>;
  body?: string;
};


// Get session from the frontend and send it to backend by headers 
export const getSession = async () => {
  const session = await auth.api.getSession({
    headers: await headers()
  })
  return session;
}
// if not token added then send unauthorized
export const getToken = async () => {
  const session = await getSession();
  if (!session || !session.session.token) {
    redirect("/unauthorized")
  }
  return session.session.token

}


export const authFetch = async (api: string, options?: AuthFetchOptions) => {
  const token = await getToken();
  const res = await fetch(api, {
    method: options?.method,
    headers: {
      ...options?.headers,
      /*  send token to the backend as authorization*/

      //   authorization:`Bearer ${token}`,
    },
    body: options?.body,
  })
  console.log(res)
  if (!res.ok) {
    throw new Error(`Request failed (${res.status} ${res.statusText})`);
  }

  return await res.json();
}
