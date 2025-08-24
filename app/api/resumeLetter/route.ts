import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

const supabase = createClient(
  "https://ttxchqtdiyaeajxbeuuh.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InR0eGNocXRkaXlhZWFqeGJldXVoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTUyNzE1NTYsImV4cCI6MjA3MDg0NzU1Nn0.Nw5TaiAZN67VRW50ZyGAeoQhN9K_uTGtOSdE796uq_k",
)

const API_BASE_URL = "https://resumeapi-beamgderc8aacwdr.canadacentral-01.azurewebsites.net"

export async function POST(request: NextRequest) {
  try {
    

    const formData = await request.formData()
    const authHeader = request.headers.get("authorization")
    
    const jobTitle = formData.get("jobTitle") as string
    const jobCompany = formData.get("jobCompany") as string
    const jobDescription = formData.get("jobDescription") as string
    const resumeText = formData.get("resumeText") as string

    



    const response = await fetch(`${API_BASE_URL}/cover_letter`, {
      method: "POST",
      headers: {
        ...(authHeader && { Authorization: authHeader }),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        job_title: jobTitle,
        company_name: jobCompany,
        job_description: jobDescription,
        resume_text: resumeText,
        date: new Date().toISOString().split('T')[0],
      }),
    })



    if (!response.ok) {
      const errorText = await response.text()
      console.log(" FastAPI error response:", errorText)
      return NextResponse.json({ error: `FastAPI error: ${errorText}` }, { status: response.status })
    }

  
    const arrayBuffer = await response.arrayBuffer()
    
    return new NextResponse(arrayBuffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'attachment; filename="cover_letter.pdf"',
      },
    })

    

    if (!response.ok) {
      const errorText = await response.text()
      console.log(" FastAPI error response:", errorText)
      return NextResponse.json({ error: `FastAPI error: ${errorText}` }, { status: response.status })
    }

    const coverLetterResult = await response.json()
    console.log(" Cover letter result:", coverLetterResult)

    return NextResponse.json(coverLetterResult)
  } catch (error: any) {
    console.error(" Cover letter generation error:", error)
    return NextResponse.json({ error: `Internal server error: ${error.message}` }, { status: 500 })
  }
}