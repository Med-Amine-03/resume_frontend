import { supabase } from "./supabase"
import { saveJobSearch, saveJobListings } from "./database" 

const API_BASE_URL = (() => {
  const url = process.env.NEXT_PUBLIC_API_URL || "https://resumeapi-beamgderc8aacwdr.canadacentral-01.azurewebsites.net"
  
  return url.replace(/\/$/, "")
})()

export interface AnalysisResult {
  session_id: string
  result: { 
  raw_text: string
  analysis: {
    summary: string
    skills: string[]
    experience: Array<{
      position: string
      company: string
      duration: string
      bullets: string[]
    }>
    projects?: Array<{
      title: string
      type: string
      items: string[]
    }>
    education?: Array<{
      title: string
      type: string
      items: Array<{
        name: string
        institution: string
        period: string
        details: string[]
        type: string
      }>
    }>
    languages?: Array<{
      title: string
      type: string
      items: Array<[string, string]>
    }>
    suggestions: Array<{
      section: string
      message: string
    }>
    overall_score: number
    sections: {
      content: number
      formatting: number
      ats: number
      keywords: number
    }
    improvements: Array<{
      type: "critical" | "warning" | "suggestion"
      title: string
      description: string
      impact: "High" | "Medium" | "Low"
    }>
  }
  }
  improved_resume_url?: string
}

export interface JobMatch {
  id: string
  title: string
  company: string
  location: string
  salary: string
  type: string
  remote: boolean
  posted: string
  match_score: number
  description: string
  requirements: string[]
  benefits: string[]
  url: string
}


export type ImprovedSectionType = "paragraph" | "experience" | "list" | "two_column_list" | "education" | "languages"

export interface ImprovedResumeSection {
  title: string
  type: ImprovedSectionType | string
  items: any
}

export interface ImprovedResumeDoc {
  name?: string
  title?: string
  contact?: string
  sections: ImprovedResumeSection[]
}

async function getAuthHeaders(includeContentType = true): Promise<Record<string, string>> {
  try {
    const {
      data: { session },
    } = await supabase.auth.getSession()
    if (session?.access_token) {
      const headers: Record<string, string> = {
        Authorization: `Bearer ${session.access_token}`,
      }
      if (includeContentType) {
        headers["Content-Type"] = "application/json"
      }
      return headers
    }
  } catch (error) {
    console.error("[v0] Failed to get auth token:", error)
  }
  return {}
}

export async function uploadAndAnalyzeResume(
  file: File,
  onProgress?: (progress: number) => void,
): Promise<AnalysisResult> {
  const formData = new FormData()
  formData.append("file", file)

  try {
    if (onProgress) onProgress(5)

    const authHeaders = await getAuthHeaders(false)

    const response = await fetch("/api/resume/analyze", {
      method: "POST",
      headers: authHeaders,
      body: formData,
    })

    if (!response.ok) {
      let errorDetail = `HTTP error! status: ${response.status}`
      try {
        const errorData = await response.json()
        if (errorData?.error) errorDetail = errorData.error
      } catch {
        errorDetail = response.statusText || errorDetail
      }
      throw new Error(`Failed to analyze resume: ${errorDetail}`)
    }

    const result = await response.json()

    const responseData = result.result || result;

    if (!responseData || typeof responseData !== "object" || !responseData.raw_text || !responseData.analysis) {
      throw new Error("Invalid response format from API")
    }

    const analysisResult: AnalysisResult = {
      session_id: result.session_id || "",
      result: {
        raw_text: responseData.raw_text,
        analysis: {
          summary: responseData.analysis.summary ?? "",
          skills: Array.isArray(responseData.analysis.skills) ? responseData.analysis.skills : [],
          experience: Array.isArray(responseData.analysis.experience) ? responseData.analysis.experience : [],
          projects: Array.isArray(responseData.analysis.projects) ? responseData.analysis.projects : [],
          education: Array.isArray(responseData.analysis.education) ? responseData.analysis.education : [],
          languages: Array.isArray(responseData.analysis.languages) ? responseData.analysis.languages : [],
          suggestions: Array.isArray(responseData.analysis.suggestions) ? responseData.analysis.suggestions : [],
          overall_score: Number(responseData.analysis.overall_score ?? 0),
          sections: {
            content: Number(responseData.analysis.sections?.content ?? 0),
            formatting: Number(responseData.analysis.sections?.formatting ?? 0),
            ats: Number(responseData.analysis.sections?.ats ?? 0),
            keywords: Number(responseData.analysis.sections?.keywords ?? 0),
          },
          improvements: Array.isArray(responseData.analysis.improvements) ? responseData.analysis.improvements : [],
        }
      },
      improved_resume_url: result.improved_resume_url || responseData.improved_resume_url
    }

    return analysisResult
  } catch (error) {
    if (error instanceof TypeError && error.message === "Failed to fetch") {
      throw new Error(
        `Connection Error: Cannot reach the backend\n\n` +
          `This could be due to:\n` +
          `• Network connectivity issues\n` +
          `• Backend server is not running\n` +
          `• CORS configuration problems\n\n` +
          `Please check your connection and try again.`,
      )
    }
    throw error
  }
}

// --- JSON extraction helpers ---

function stripFencesAndPrefixes(input: string) {
  let text = input || ""
  // Remove common prefixes - be more aggressive
  text = text.replace(/^Raw LLM output:\s*/i, "")
  text = text.replace(/^Here is the updated resume.*?:\s*/i, "")
  text = text.replace(/^Here is the.*?:\s*/i, "")
  // Remove code fences
  text = text.replace(/```json/gi, "").replace(/```/g, "")
  return text.trim()
}

function extractJsonObjectFromText(input: string) {
  const text = stripFencesAndPrefixes(input)
  if (!text) return null

  // First try to parse the entire text as JSON
  try {
    const parsed = JSON.parse(text)
    if (parsed && typeof parsed === "object" && Array.isArray(parsed.sections)) {
      return parsed
    }
  } catch {
    // Continue to bracket-based extraction
  }

  let start = text.indexOf("{")
  if (start === -1) return null

  let depth = 0
  let inString = false
  let escape = false

  for (let i = start; i < text.length; i++) {
    const ch = text[i]

    if (inString) {
      if (escape) {
        escape = false
      } else if (ch === "\\") {
        escape = true
      } else if (ch === '"') {
        inString = false
      }
    } else {
      if (ch === '"') inString = true
      else if (ch === "{") depth++
      else if (ch === "}") {
        depth--
        if (depth === 0) {
          const jsonStr = text.slice(start, i + 1)
          try {
            const parsed = JSON.parse(jsonStr)
            if (parsed && typeof parsed === "object" && Array.isArray((parsed as any).sections)) {
              return parsed
            }
          } catch {
            // Continue searching for another JSON object
            start = text.indexOf("{", i + 1)
            if (start === -1) return null
            i = start - 1 // Will be incremented by the loop
            depth = 0
            continue
          }
        }
      }
    }
  }
  return null
}


export async function getImprovedResumePreview(): Promise<
  { kind: "download_only"; message: string } | { kind: "text"; text: string }
> {
 
  return {
    kind: "download_only",
    message: "Improved resume is available for download as PDF. Click the download button to get your enhanced resume.",
  }
}


export function getImprovedResumeDownloadUrl(sessionId: string): string {
  return `${API_BASE_URL}/download_pdf/${sessionId}`
}

export async function downloadAnalysisReport(analysisData: AnalysisResult): Promise<void> {
  try {
    
    const reportContent = generateReportContent(analysisData.result)

    
    const blob = new Blob([reportContent], { type: "text/plain;charset=utf-8" })
    const url = URL.createObjectURL(blob)

    
    const link = document.createElement("a")
    link.href = url
    link.download = `resume-analysis-report-${new Date().toISOString().split("T")[0]}.txt`
    document.body.appendChild(link)
    link.click()

    
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  } catch (error) {
    throw new Error("Failed to generate report download")
  }
}

function generateReportContent(data: AnalysisResult["result"]): string {
  const { analysis } = data

  let report = `RESUME ANALYSIS REPORT
Generated on: ${new Date().toLocaleDateString()}
==================================================

OVERALL SCORE: ${analysis.overall_score}%

SECTION BREAKDOWN:
--------------------------------------------------
Content: ${analysis.sections.content}%
Formatting: ${analysis.sections.formatting}%
ATS Compatibility: ${analysis.sections.ats}%
Keywords: ${analysis.sections.keywords}%

AI SUMMARY:
--------------------------------------------------
${analysis.summary}

EXTRACTED SKILLS:
--------------------------------------------------
${analysis.skills.join(", ")}

EXPERIENCE:
--------------------------------------------------
`

  analysis.experience.forEach((job, index) => {
    report += `${index + 1}. ${job.position} at ${job.company} (${job.duration})\n`
    if (job.bullets && job.bullets.length > 0) {
      job.bullets.forEach((bullet) => {
        report += `   • ${bullet}\n`
      })
    }
    report += "\n"
  })

  if (analysis.projects && analysis.projects.length > 0) {
    report += `PROJECTS:
--------------------------------------------------
`
    analysis.projects.forEach((projectSection) => {
      if (projectSection.items && Array.isArray(projectSection.items)) {
        projectSection.items.forEach((item, index) => {
          report += `${index + 1}. ${item}\n`
        })
      }
    })
    report += "\n"
  }

  if (analysis.education && analysis.education.length > 0) {
    report += `EDUCATION:
--------------------------------------------------
`
    analysis.education.forEach((eduSection) => {
      if (eduSection.items && Array.isArray(eduSection.items)) {
        eduSection.items.forEach((item) => {
          report += `• ${item.name} - ${item.institution} (${item.period})\n`
          if (item.details && item.details.length > 0) {
            item.details.forEach((detail) => {
              report += `  - ${detail}\n`
            })
          }
        })
      }
    })
    report += "\n"
  }

  if (analysis.languages && analysis.languages.length > 0) {
    report += `LANGUAGES:
--------------------------------------------------
`
    analysis.languages.forEach((langSection) => {
      if (langSection.items && Array.isArray(langSection.items)) {
        langSection.items.forEach((langPair) => {
          if (Array.isArray(langPair) && langPair.length >= 2) {
            report += `• ${langPair[0]}: ${langPair[1]}\n`
          }
        })
      }
    })
    report += "\n"
  }

  report += `IMPROVEMENTS NEEDED:
--------------------------------------------------
`
  analysis.improvements.forEach((improvement, index) => {
    report += `${index + 1}. ${improvement.title} (${improvement.impact} Impact)\n`
    report += `   ${improvement.description}\n\n`
  })

  report += `AI SUGGESTIONS:
--------------------------------------------------
`
  analysis.suggestions.forEach((suggestion, index) => {
    report += `${index + 1}. ${suggestion.section.toUpperCase()}: ${suggestion.message}\n\n`
  })

  report += `==================================================
End of Report`

  return report
}

// Other helpers unchanged...

export async function generateImprovedResume(sessionId: string): Promise<{ improved_resume_url: string }> {
  const response = await fetch(`${API_BASE_URL}/uploaded_file/${sessionId}`, {
    method: "POST",
  })
  if (!response.ok) throw new Error("Failed to generate improved resume")
  // The endpoint returns a file, not JSON, so we need to handle it differently
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  return { improved_resume_url: url };
}

export async function getJobMatches(resumeId: string): Promise<JobMatch[]> {
  const response = await fetch(`${API_BASE_URL}/job-matches/${resumeId}`)
  if (!response.ok) throw new Error("Failed to fetch job matches")
  return response.json()
}

export async function applyToJob(jobId: string, resumeId: string, coverLetter?: string): Promise<{ success: boolean }> {
  const response = await fetch(`${API_BASE_URL}/apply-job`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ job_id: jobId, resume_id: resumeId, cover_letter: coverLetter }),
  })
  if (!response.ok) throw new Error("Failed to apply to job")
  return response.json()
}

export async function getUserAnalytics(userId: string) {
  const response = await fetch(`${API_BASE_URL}/analytics/${userId}`)
  if (!response.ok) throw new Error("Failed to fetch analytics")
  return response.json()
}

export async function testApiConnection(): Promise<{ success: boolean; message: string; url: string }> {
  try {
    const response = await fetch(`${API_BASE_URL}/analyze`, {
      method: "OPTIONS", // Use OPTIONS to test CORS without sending data
      headers: {
        Accept: "application/json",
      },
    })

    if (response.ok || response.status === 405) {
      // 405 Method Not Allowed is fine - means the endpoint exists
      return {
        success: true,
        message: "Backend is responding",
        url: `${API_BASE_URL}/analyze`,
      }
    } else {
      return {
        success: false,
        message: `Backend returned ${response.status}: ${response.statusText}`,
        url: `${API_BASE_URL}/analyze`,
      }
    }
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "Unknown connection error",
      url: `${API_BASE_URL}/analyze`,
    }
  }
}

export async function extractTextFromImprovedFile(sessionId: string): Promise<{ success: boolean; text: string; error?: string }> {
  try {
    const response = await fetch(`${API_BASE_URL}/extract_text/${sessionId}`, {
      method: "GET",
    })

    if (!response.ok) {
      if (response.status === 404) {
        return {
          success: false,
          text: "",
          error: "Text extraction endpoint not found. This feature may not be available in the current backend version.",
        }
      }
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data = await response.text()

    
    try {
      const jsonData = JSON.parse(data)
      const extractedText = jsonData.text || jsonData.extracted_text || jsonData.content || data
      return { success: true, text: extractedText }
    } catch {
      
      return { success: true, text: data }
    }
  } catch (error) {
    console.error("Error extracting text from improved file:", error)
    return {
      success: false,
      text: "",
      error: error instanceof Error ? error.message : "Unknown error occurred",
    }
  }
}

export async function generateImprovedFile(sessionId: string): Promise<{ success: boolean; error?: string }> {
  try {
    const response = await fetch(`${API_BASE_URL}/uploaded_file/${sessionId}`, {
      method: "POST",
    })

    if (!response.ok) {
      
      if (response.status === 404) {
        return {
          success: false,
          error: "Improved resume generation endpoint not found. This feature may not be available in the current backend version.",
        }
      }
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    return { success: true }
  } catch (error) {
    console.error("Error generating improved file:", error)
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error occurred",
    }
  }
}


export interface JobListing {
  id: string
  title: string
  company: string
  location: string
  salary?: string
  description: string
  url: string
  posted_date?: string
  job_type?: string
}

export interface JobScrapingResponse {
  jobs: JobListing[]
  total_found: number
  keyword: string
}



