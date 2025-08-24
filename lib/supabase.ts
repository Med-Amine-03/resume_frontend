import { createClient } from "@supabase/supabase-js"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://ttxchqtdiyaeajxbeuuh.supabase.co"
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InR0eGNocXRkaXlhZWFqeGJldXVoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTUyNzE1NTYsImV4cCI6MjA3MDg0NzU1Nn0.Nw5TaiAZN67VRW50ZyGAeoQhN9K_uTGtOSdE796uq_k"

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export interface User {
  id: string
  email: string
  password_hash: string
  job_search_email?: string
  job_search_password?: string
  preferred_location?: string
  created_at: string
  updated_at: string
}

export interface ResumeAnalysis {
  id: string
  user_id: string
  original_filename: string
  file_path?: string
  raw_text?: string
  analysis_summary?: string
  overall_score?: number
  content_score?: number
  formatting_score?: number
  ats_score?: number
  keywords_score?: number
  skills?: string[]
  experience?: any[]
  projects?: any[]
  education?: any[]
  languages?: any[]
  suggestions?: any[]
  improvements?: any[]
  improved_text?: string
  improved_file_path?: string
  created_at: string
  updated_at: string
}

export interface JobSearch {
  id: string
  user_id: string
  resume_analysis_id: string
  search_keywords: string[]
  location: string
  total_jobs_found: number
  search_status: "pending" | "completed" | "failed"
  created_at: string
  completed_at?: string
}

export interface JobListing {
  id: string
  job_search_id: string
  keyword: string
  title: string
  company?: string
  location?: string
  description?: string
  requirements?: string
  salary_range?: string
  job_type?: string
  experience_level?: string
  application_url?: string
  posted_date?: string
  source_platform?: string
  is_applied: boolean
  applied_at?: string
  created_at: string
}

export interface UserSession {
  id: string
  user_id: string
  session_token: string
  expires_at: string
  created_at: string
}

export interface FileStorage {
  id: string
  user_id: string
  resume_analysis_id: string
  file_type: "original_resume" | "improved_resume"
  filename: string
  file_path: string
  file_size: number
  mime_type: string
  created_at: string
}

export const saveResumeAnalysis = async (analysisData: {
  user_id: string
  original_filename: string
  raw_text: string
  analysis_summary: string
  overall_score: number
  content_score: number
  formatting_score: number
  ats_score: number
  keywords_score: number
  skills: string[]
  experience: any[]
  projects: any[]
  education: any[]
  languages: any[]
  suggestions: any[]
  improvements: any[]
}) => {
  const { data, error } = await supabase.from("resume_analyses").insert([analysisData]).select().single()

  if (error) {
    console.error("Error saving resume analysis:", error)
    throw error
  }

  return data
}

export const updateResumeAnalysis = async (
  id: string,
  updates: {
    improved_text?: string
    improved_file_path?: string
  },
) => {
  const { data, error } = await supabase.from("resume_analyses").update(updates).eq("id", id).select().single()

  if (error) {
    console.error("Error updating resume analysis:", error)
    throw error
  }

  return data
}

export const getResumeAnalyses = async (userId: string) => {
  const { data, error } = await supabase
    .from("resume_analyses")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })

  if (error) {
    console.error("Error fetching resume analyses:", error)
    throw error
  }

  return data
}

export const saveJobSearch = async (jobSearchData: {
  user_id: string
  resume_analysis_id: string
  search_keywords: string[]
  location: string
  total_jobs_found: number
}) => {
  const { data, error } = await supabase
    .from("job_searches")
    .insert([
      {
        ...jobSearchData,
        search_status: "completed",
      },
    ])
    .select()
    .single()

  if (error) {
    console.error("Error saving job search:", error)
    throw error
  }

  return data
}

export const saveJobListings = async (
  jobListings: {
    job_search_id: string
    keyword: string
    title: string
    company?: string
    location?: string
    description?: string
    application_url?: string
  }[],
) => {
  const { data, error } = await supabase.from("job_listings").insert(jobListings).select()

  if (error) {
    console.error("Error saving job listings:", error)
    throw error
  }

  return data
}

export { createClient } from "@supabase/supabase-js"
