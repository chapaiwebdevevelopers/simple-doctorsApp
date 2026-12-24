import { SignJWT } from "jose"

type JwtClaims = {
  subject: string
  role: string
  email?: string
  name?: string
  expirationTime?: string
}

export async function signJwtToken({
  subject,
  role,
  email,
  name,
  expirationTime = "15m",
}: JwtClaims): Promise<string> {
  const secret = process.env.JWT_SECRET
  if (!secret) {
    throw new Error("JWT_SECRET is not configured on the server.")
  }

  const issuer = (
    process.env.JWT_ISSUER ||
    process.env.BETTER_AUTH_URL ||
    "http://localhost:3000"
  ).replace(/\/+$/, "")
  const audience = (
    process.env.JWT_AUDIENCE ||
    process.env.NEXT_PUBLIC_SERVER_URL ||
    "http://localhost:5000"
  ).replace(/\/+$/, "")

  return new SignJWT({
    email,
    name,
    role,
  })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setSubject(subject)
    .setIssuer(issuer)
    .setAudience(audience)
    .setIssuedAt()
    .setExpirationTime(expirationTime)
    .sign(new TextEncoder().encode(secret))
}
