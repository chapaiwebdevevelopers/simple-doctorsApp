import { NextResponse } from "next/server"

import { IMGBB_UPLOAD_URL } from "@/const/auth"

export async function POST(request: Request) {
  const apiKey = process.env.IMGBB_API_KEY
  if (!apiKey) {
    return NextResponse.json(
      { error: "IMGBB_API_KEY is not configured on the server." },
      { status: 500 }
    )
  }

  const incoming = await request.formData()
  const file = incoming.get("image")

  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json(
      { error: "Please select a valid image file." },
      { status: 400 }
    )
  }

  const body = new FormData()
  body.append("image", file)

  const response = await fetch(`${IMGBB_UPLOAD_URL}?key=${apiKey}`, {
    method: "POST",
    body,
  })

  if (!response.ok) {
    return NextResponse.json(
      { error: "Failed to upload image to ImgBB." },
      { status: 502 }
    )
  }

  const result = (await response.json()) as {
    data?: { url?: string }
  }
  const url = result.data?.url

  if (!url) {
    return NextResponse.json(
      { error: "ImgBB did not return an image URL." },
      { status: 502 }
    )
  }

  return NextResponse.json({ url })
}
