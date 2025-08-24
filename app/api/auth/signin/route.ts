import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://ttxchqtdiyaeajxbeuuh.supabase.co"
const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InR0eGNocXRkaXlhZWFqeGJldXVoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTUyNzE1NTYsImV4cCI6MjA3MDg0NzU1Nn0.Nw5TaiAZN67VRW50ZyGAeoQhN9K_uTGtOSdE796uq_k"
const supabase = createClient(supabaseUrl, supabaseKey)

export async function POST(request: NextRequest) {
  try {
    console.log("[v0] Signin API route called")
    const { email, password } = await request.json()
    console.log("[v0] Signin request for:", email)

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      console.log("[v0] Signin error:", error)
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    console.log("[v0] User signed in successfully:", data.user.id)
    console.log("[v0] User metadata:", data.user.user_metadata)

    const authenticatedSupabase = createClient(supabaseUrl, supabaseKey, {
      global: {
        headers: {
          Authorization: `Bearer ${data.session.access_token}`,
        },
      },
    })

    let profile = null
    const { data: existingProfile, error: profileError } = await authenticatedSupabase
      .from("users")
      .select("*")
      .eq("id", data.user.id)
      .single()

    if (profileError && profileError.code === "PGRST116") {
      console.log("[v0] No existing profile found, creating new one")
      const metadata = data.user.user_metadata || {}
      console.log("[v0] Using metadata for profile creation:", metadata)

      const profileData = {
        id: data.user.id,
        email: data.user.email,
        job_search_email: metadata.job_search_email || null,
        job_search_password: metadata.job_search_password || null,
        preferred_location: metadata.preferred_location || "Tunisia",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }

      console.log("[v0] Profile data to insert:", profileData)

      const { data: newProfile, error: createError } = await authenticatedSupabase
        .from("users")
        .upsert(profileData, { onConflict: "id" })
        .select()
        .single()

      if (!createError) {
        profile = newProfile
        console.log("[v0] User profile created/updated successfully:", newProfile)
      } else {
        console.error("[v0] Error creating user profile:", createError)
        console.log("[v0] Profile creation error details:", createError.details, createError.hint, createError.code)
      }
    } else if (!profileError) {
      profile = existingProfile
      console.log("[v0] Existing user profile found:", existingProfile)
    } else {
      console.error("[v0] Unexpected profile query error:", profileError)
    }

    let sessionRecord = null
    if (data.session) {
      const sessionData = {
        user_id: data.user.id,
        session_token: data.session.access_token.substring(0, 255), // Truncate to fit column limit
        expires_at: data.session.expires_at ? new Date(data.session.expires_at * 1000).toISOString() : new Date(Date.now() + 3600000).toISOString(), // 1 hour from now if not provided
        created_at: new Date().toISOString(),
      }

      console.log("[v0] Creating session record with truncated token")

      const { data: newSession, error: sessionError } = await authenticatedSupabase
        .from("user_sessions")
        .insert(sessionData)
        .select()
        .single()

      if (!sessionError) {
        sessionRecord = newSession
        console.log("[v0] Session record created successfully:", newSession)
      } else {
        console.error("[v0] Error creating session record:", sessionError)
        console.log("[v0] Session creation error details:", sessionError.details, sessionError.hint, sessionError.code)
      }
    }

    console.log("[v0] Signin completed successfully")
    return NextResponse.json({
      user: data.user,
      session: data.session,
      profile: profile || null,
      sessionRecord: sessionRecord || null,
    })
  } catch (error) {
    console.error("[v0] Signin API route error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
