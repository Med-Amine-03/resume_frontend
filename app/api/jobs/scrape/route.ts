import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"
import { saveJobSearch, saveJobListings } from "@/lib/database"

const supabase = createClient(
  "https://ttxchqtdiyaeajxbeuuh.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InR0eGNocXRkaXlhZWFqeGJldXVoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTUyNzE1NTYsImV4cCI6MjA3MDg0NzU1Nn0.Nw5TaiAZN67VRW50ZyGAeoQhN9K_uTGtOSdE796uq_k",
)

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "https://resumeapi-beamgderc8aacwdr.canadacentral-01.azurewebsites.net"
let keywords: string[] = []
export async function POST(request: NextRequest) {
  console.log("Job scraping API called");
  try {
    const { resume_text, location, email, password, max_jobs } = await request.json()
    console.log("Received payload:", { location, email, max_jobs });
    const authHeader = request.headers.get("authorization")

    const allJobs: any[] = []
    let userId: string | null = null
    let resumeAnalysisId: string | null = null

    
    if (authHeader) {
      try {
        const token = authHeader.replace("Bearer ", "")
        const {
          data: { user },
        } = await supabase.auth.getUser(token)

        if (user) {
          userId = user.id
          
          const { data: resumeAnalyses } = await supabase
            .from("resume_analyses")
            .select("id, improved_text")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false })
            .limit(1)

          if (resumeAnalyses && resumeAnalyses.length > 0) {
            resumeAnalysisId = resumeAnalyses[0].id
          }
        }
      } catch (error) {
        console.error("Error getting user info:", error)
      }
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 1000 * 60 * 25); 
    try {
      console.log("Calling external scraping service:", `${API_BASE_URL}/scrapping`);
      // 10 minutes
      const response = await fetch(`${API_BASE_URL}/scrapping`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          resume_text: resume_text,
          location: location,
          email: email,
          password: password,
          max_jobs: max_jobs || 3,
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      

      if (response.ok) {
        const data = await response.json()
        allJobs.push(...(data.jobs || []))
        keywords = data.keywords || []
      } else {
        console.error("External scraping service returned error:", response.status, response.statusText)
      }
    } catch (error) {
      console.error("Error scraping jobs:", error)
    }

    const uniqueJobs = Array.from(new Map(allJobs.map(job => [job.url, job])).values())

    if (userId) {
      try {
        const jobSearch = await saveJobSearch({
          user_id: userId,
          resume_analysis_id: resumeAnalysisId || undefined,
          search_keywords:keywords || ["auto_generated"],
          location: location,
          total_jobs_found: uniqueJobs.length,
        })

        const jobListingsToSave = uniqueJobs.map((job: any) => ({
          job_search_id: jobSearch.id,
          keyword: keywords.join(", ") || "auto_generated",
          title: job.title,
          company: job.company,
          location: job.location,
          description: job.about,
          application_url: job.url,
        }))

        if (jobListingsToSave.length > 0) {
          await saveJobListings(jobListingsToSave)
        }

        
      } catch (error) {
        console.error("Error saving job search to database:", error)
      }
    } else {
      console.log("User not authenticated, skipping job data save to database")
    }

    return NextResponse.json({
      total_jobs: uniqueJobs.length,
      keywords: keywords,
      jobs: uniqueJobs.map((job, index) => ({
        id: `job-${Date.now()}-${index}`,
        title: job.title,
        company: job.company,
        location: job.location,
        salary: job.salary || "Not specified",
        type: job.type || "Full-time",
        remote: job.remote || false,
        posted: job.posted_date || "Recently posted",
        match_score: Math.floor(Math.random() * 40) + 60, 
        description: job.about || job.description || "No description available",
        requirements: job.requirements || ["Requirement 1", "Requirement 2", "Requirement 3"],
        benefits: job.benefits || ["Health insurance", "Paid time off", "401(k)"],
        url: job.url,
      })),
    })
  } catch (error) {
    console.error("Job scraping error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
