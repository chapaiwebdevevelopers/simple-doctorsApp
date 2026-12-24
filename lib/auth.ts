import { betterAuth } from "better-auth"
import { MongoClient } from "mongodb"
import { mongodbAdapter } from "@better-auth/mongo-adapter"

const ALLOWED_SIGNUP_ROLES = new Set(["patient", "doctor"])

function createAuth() {
  const databaseUri = process.env.BETTER_AUTH_DB_URI

  if (!databaseUri) {
    throw new Error("BETTER_AUTH_DB_URI is not configured on the server.")
  }

  const client = new MongoClient(databaseUri)
  const db = client.db("doctorsapp")

  return betterAuth({
    emailAndPassword: {
      enabled: true,
    },
    user: {
      additionalFields: {
        role: {
          type: "string",
          defaultValue: "patient",
          input: true,
        },
      },
    },
    databaseHooks: {
      user: {
        create: {
          before: async (user) => {
            const requestedRole =
              typeof user.role === "string" ? user.role : "patient"
            const role = ALLOWED_SIGNUP_ROLES.has(requestedRole)
              ? requestedRole
              : "patient"

            return {
              data: {
                ...user,
                role,
              },
            }
          },
        },
      },
    },
    socialProviders: {
      google: {
        clientId: process.env.GOOGLE_CLIENT_ID as string,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
      },
    },
    database: mongodbAdapter(db, {
      client,
    }),
  })
}

type Auth = ReturnType<typeof createAuth>

let authInstance: Auth | null = null

function getAuth(): Auth {
  authInstance ??= createAuth()
  return authInstance
}

const authTarget = () => {
  throw new Error("Better Auth proxy must be invoked through its handler.")
}

export const auth = new Proxy(authTarget, {
  get(_target, property) {
    return Reflect.get(getAuth(), property, getAuth())
  },
  has(_target, property) {
    return Reflect.has(getAuth(), property)
  },
}) as unknown as Auth
