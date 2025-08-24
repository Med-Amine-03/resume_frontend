import { id } from "date-fns/locale"
import { supabase } from "./supabase"

export interface JobSearchData {
  user_id: string
  resume_analysis_id?: string
  search_keywords: string[]
  location: string
  total_jobs_found: number
}

export interface JobListingData {
  job_search_id: string
  keyword: string
  title: string
  company: string
  location: string
  description: string
  application_url: string
  salary_range?: string
  job_type?: string
  experience_level?: string
  posted_date?: string
  source_platform?: string
}

export async function saveJobSearch(data: JobSearchData) {
  const { data: jobSearch, error } = await supabase
    .from("job_searches")
    .insert({
      user_id: data.user_id,
      resume_analysis_id: data.resume_analysis_id || null,
      search_keywords: data.search_keywords,
      location: data.location,
      total_jobs_found: data.total_jobs_found,
      search_status: "completed",
      completed_at: new Date().toISOString(),
    })
    .select()
    .single()

  if (error) {
    console.error("Error saving job search:", error)
    throw error
  }

  return jobSearch
}

export async function saveJobListings(listings: JobListingData[]) {
  const { data, error } = await supabase
    .from("job_listings")
    .insert(
      listings.map((listing) => ({
        job_search_id: listing.job_search_id,
        keyword: listing.keyword,
        title: listing.title,
        company: listing.company,
        location: listing.location,
        description: listing.description,
        application_url: listing.application_url,
        salary_range: listing.salary_range || null,
        job_type: listing.job_type || null,
        experience_level: listing.experience_level || null,
        posted_date: listing.posted_date ? new Date(listing.posted_date) : null,
        source_platform: listing.source_platform || "LinkedIn",
        is_applied: false,
      })),
    )
    .select()

  if (error) {
    console.error("Error saving job listings:", error)
    throw error
  }

  return data
}

export async function getUserJobSearches(userId: string) {
  const { data, error } = await supabase
    .from("job_searches")
    .select(`
      *,
      job_listings (*)
    `)
    .eq("user_id", userId)
    .order("created_at", { ascending: false })

  if (error) {
    console.error("Error fetching user job searches:", error)
    throw error
  }

  return data
}

export async function saveResumeAnalysis(analysisData: any) {
  const { data:inserted, error } = await supabase.from("resume_analyses").insert(analysisData).select("id").single()

  if (error) {
    console.error("Error saving resume analysis:", error)
    throw error
  }

  return inserted
}


export async function saveFileStore(fileData:any){
  const {data,error}=await supabase.from("file_storage").insert(fileData).select().single()
  if (error) {
      console.error("Error saving file to store:", error)
      throw error
    }

    return data
}