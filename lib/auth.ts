import { betterAuth } from "better-auth"
import { MongoClient } from "mongodb"
import { mongodbAdapter } from "@better-auth/mongo-adapter"

const client = new MongoClient(process.env.BETTER_AUTH_DB_URI as string)
const db = client.db("doctorsapp")

const ALLOWED_SIGNUP_ROLES = new Set(["patient", "doctor"])

export const auth = betterAuth({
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
    // google signup or login option enable
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },

    // github signup or login option enable
    // github: {
    //   clientId: process.env.GITHUB_CLIENT_ID as string,
    //   clientSecret: process.env.GITHUB_CLIENT_SECRET as string,
    // },
  },

  database: mongodbAdapter(db, {
    client,
  }),
})
