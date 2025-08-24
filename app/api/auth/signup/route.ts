import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://ttxchqtdiyaeajxbeuuh.supabase.co"
const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InR0eGNocXRkaXlhZWFqeGJldXVoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTUyNzE1NTYsImV4cCI6MjA3MDg0NzU1Nn0.Nw5TaiAZN67VRW50ZyGAeoQhN9K_uTGtOSdE796uq_k"
const supabase = createClient(supabaseUrl, supabaseKey)

export async function POST(request: NextRequest) {
  try {
    console.log("[v0] Signup API route called")

    const { email, password, jobCredentials } = await request.json()
    console.log("[v0] Signup request data:", { email, hasPassword: !!password, hasJobCredentials: !!jobCredentials })

    // Create user in Supabase Auth
    console.log("[v0] Creating user in Supabase Auth")
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          job_search_email: jobCredentials?.jobSearchEmail,
          job_search_password: jobCredentials?.jobSearchPassword,
          preferred_location: jobCredentials?.preferredLocation || "Tunisia",
        },
      },
    })

    if (authError) {
      console.log("[v0] Supabase Auth error:", authError)
      return NextResponse.json({ error: authError.message }, { status: 400 })
    }

    if (!authData.user) {
      console.log("[v0] No user returned from Supabase Auth")
      return NextResponse.json({ error: "Failed to create user" }, { status: 400 })
    }

    console.log("[v0] User created in Supabase Auth:", authData.user.id)

    // User record and session will be created during signin when user has valid auth context
    console.log("[v0] Skipping custom table insertions - will be handled during signin")

    console.log("[v0] Signup API route completed successfully")
    return NextResponse.json({
      user: authData.user,
      session: authData.session,
      message: authData.session ? "Account created successfully" : "Please check your email to verify your account",
    })
  } catch (error) {
    console.error("[v0] Signup API route error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
