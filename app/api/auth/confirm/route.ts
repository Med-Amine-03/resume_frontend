import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://ttxchqtdiyaeajxbeuuh.supabase.co"
const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InR0eGNocXRkaXlhZWFqeGJldXVoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTUyNzE1NTYsImV4cCI6MjA3MDg0NzU1Nn0.Nw5TaiAZN67VRW50ZyGAeoQhN9K_uTGtOSdE796uq_k"
const supabase = createClient(supabaseUrl, supabaseKey)

export async function GET(request: NextRequest) {
  try {
    console.log("[v0] Email confirmation callback called")

    const { searchParams } = new URL(request.url)
    const token_hash = searchParams.get("token_hash")
    const type = searchParams.get("type")
    const next = searchParams.get("next") ?? "/"

    console.log("[v0] Confirmation params:", { token_hash: !!token_hash, type, next })

    if (token_hash && type) {
      console.log("[v0] Verifying OTP token")

      const { data, error } = await supabase.auth.verifyOtp({
        type: type as any,
        token_hash,
      })

      if (error) {
        console.log("[v0] OTP verification error:", error)
        return NextResponse.redirect(new URL("/login?error=confirmation_failed", request.url))
      }

      if (data.user) {
        console.log("[v0] User confirmed successfully:", data.user.id)

        try {
          const metadata = data.user.user_metadata || {}
          console.log("[v0] Creating user profile with metadata:", metadata)

          const { error: insertError } = await supabase.from("users").insert({
            id: data.user.id,
            email: data.user.email,
            job_search_email: metadata.job_search_email || null,
            job_search_password: metadata.job_search_password || null,
            preferred_location: metadata.preferred_location || "Tunisia",
          })

          if (insertError) {
            if (insertError.message.includes("duplicate key")) {
              console.log("[v0] User profile already exists")
            } else {
              console.error("[v0] Error creating user profile:", insertError)
            }
          } else {
            console.log("[v0] User profile created successfully")
          }
        } catch (err) {
          console.error("[v0] Failed to create user profile:", err)
        }

        console.log("[v0] Redirecting to:", next)
        return NextResponse.redirect(new URL(next, request.url))
      }
    }

    console.log("[v0] Invalid confirmation parameters")
    return NextResponse.redirect(new URL("/login?error=confirmation_failed", request.url))
  } catch (error) {
    console.error("[v0] Confirmation callback error:", error)
    return NextResponse.redirect(new URL("/login?error=confirmation_failed", request.url))
  }
}
