# Folder Architecture & Uncommitted Changes Notes

This document explains the project's **constants → types → shared API utilities → actions → UI** pattern, based on the latest local changes not yet committed to Git.

---

## 1. Architecture Flow

```mermaid
flowchart LR
  C["const/requiredmethod.ts\n(ALLMETHODS as const)"] --> T["type/method.ts\n(ALLOWEDMETHODS)"]
  T --> AM["lib/api/actions/actionmethod.ts\n(actionMethod)"]
  DS["lib/api/defaultserver.tsx\n(server base URL)"] --> AM
  TK["lib/api/token.ts\n(getSession, getToken, authFetch)"] --> AM
  AM --> ACT["lib/api/actions/<role>/<feature>.ts\n(e.g. doctor/settings.ts)"]
  ACT --> UI["Pages / Components\n(e.g. doctor-settings-form.tsx)"]
```

**Core idea:**
1. Define fixed values once inside `const/` using `as const`.
2. Derive strict TypeScript union types in `type/` directly from those constants.
3. Keep common server helpers inside `lib/api/` (`defaultserver.tsx`, `token.ts`).
4. Build a single reusable request wrapper (`lib/api/actions/actionmethod.ts`) that combines `ALLOWEDMETHODS`, `server`, and `authFetch`.
5. Place feature/role-specific API actions under `lib/api/actions/<role>/` and public (unauthenticated) API helpers under `lib/api/public/`.

---

## 2. Folder Structure (API & Related Files)

```text
doctorsapp/
├── const/
│   └── requiredmethod.ts           # Allowed HTTP methods constant (as const)
├── type/
│   ├── doctor-settings.ts          # Doctor settings & payload types (modified)
│   └── method.ts                   # ALLOWEDMETHODS type derived from const
├── lib/
│   └── api/
│       ├── defaultserver.tsx       # Common backend server base URL
│       ├── token.ts                # Server session, token & authenticated fetch
│       ├── public/                 # Empty folder — for unauthenticated API calls
│       └── actions/
│           ├── actionmethod.ts     # Generic authenticated request wrapper
│           └── doctor/
│               └── settings.ts     # Empty placeholder — doctor settings actions
├── components/
│   └── dashboard/
│       └── doctor/
│           └── doctor-settings-form.tsx   # Adds userId to save payload (modified)
└── folderArchitecture.md           # This architecture note
```

---

## 3. File-by-File Breakdown

| File | Status | Purpose |
| --- | --- | --- |
| `const/requiredmethod.ts` | Untracked (new) | Exports `ALLMETHODS = ["GET", "POST", "PUT", "DELETE", "PATCH"] as const` as the single source of truth for HTTP methods. |
| `type/method.ts` | Untracked (new) | Derives `export type ALLOWEDMETHODS = (typeof ALLMETHODS)[number]` from `const/requiredmethod.ts`. |
| `lib/api/defaultserver.tsx` | Untracked (new) | Exports `server` from `process.env.NEXT_PUBLIC_SERVER_URL` with fallback `"http://localhost:5000"`. |
| `lib/api/token.ts` | Untracked (new) | Exports `getSession()` (via Better Auth `auth.api.getSession` + `next/headers`), `getJwtToken()` (redirects to `"/unauthorized"` if missing), and `authFetch(api, options)`. |
| `lib/jwt.ts` | Untracked (new) | Signs short-lived HS256 JWTs from server-side session claims using `JWT_SECRET`, `JWT_ISSUER`, and `JWT_AUDIENCE`. |
| `lib/api/actions/actionmethod.ts` | Untracked (new) | Generic `actionMethod<TData, TResponse>(method, api, data?)` helper. Strips leading slashes from `api`, joins with `server`, attaches JSON `Content-Type` and stringified `body` for non-`GET` requests with `data`, and delegates to `authFetch`. |
| `lib/api/actions/doctor/settings.ts` | Untracked (empty) | Placeholder for doctor settings API action functions. |
| `lib/api/public/` | Untracked (empty) | Folder reserved for public API helpers that do not require auth tokens. |
| `type/doctor-settings.ts` | Modified | Added `DoctorAppointmentSettingsPayload` extending `DoctorAppointmentSettings` with `userId: string`. |
| `components/dashboard/doctor/doctor-settings-form.tsx` | Modified | Reads `session` via `useSession()` and includes `userId: session?.user?.id ?? ""` in the `handleSaveSettings` payload. |

---

## 4. How to Add a New Authenticated API Action

1. Add any shared constant values in `const/` (with `as const`).
2. Derive or define the corresponding request/response types in `type/`.
3. Create an action file under `lib/api/actions/<role>/<feature>.ts` and call `actionMethod`:

```ts
"use server"

import { actionMethod } from "@/lib/api/actions/actionmethod"
import type { DoctorAppointmentSettingsPayload } from "@/type/doctor-settings"

export async function saveDoctorSettings(
  payload: DoctorAppointmentSettingsPayload
) {
  return await actionMethod("PATCH", "doctor/settings", payload)
}
```

---

## 5. Notes & Heads-Up (Not Committed Yet)

Latest commit before these changes: **`de0deac`** (*Added dashboard layout and doctor settings page*).

### Uncommitted Git Summary
- **Modified (2 files):**
  - `type/doctor-settings.ts` (+5 lines)
  - `components/dashboard/doctor/doctor-settings-form.tsx` (+8 / -3 lines)
- **Untracked (new, not in Git):**
  - `const/requiredmethod.ts`
  - `type/method.ts`
  - `lib/api/` (`defaultserver.tsx`, `token.ts`, `actions/actionmethod.ts`, `actions/doctor/settings.ts`, `public/`)
  - `folderArchitecture.md`

### Things to Watch Out For
- **Server-only helper:** `lib/api/token.ts` imports `headers` from `next/headers`, so `authFetch` and `actionMethod` can only run on the server (Server Components, Route Handlers, or `"use server"` actions) — not directly inside `"use client"` components like `doctor-settings-form.tsx`.
- **JWT bearer auth:** `lib/api/token.ts` signs a short-lived HS256 JWT from the Better Auth session and sends it as `Authorization: Bearer <token>` to the external backend. The backend must verify the same `JWT_SECRET`, issuer, and audience.
- **Missing redirect page check:** `getJwtToken()` calls `redirect("/unauthorized")` when no session exists — make sure `app/unauthorized/page.tsx` exists before relying on it.
- **Extension note:** `lib/api/defaultserver.tsx` has no JSX, so `.ts` is more idiomatic (though `.tsx` works fine).
- **Empty placeholders:** `lib/api/actions/doctor/settings.ts` and `lib/api/public/` are currently empty and ready to be implemented.
