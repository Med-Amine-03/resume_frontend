import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"
import { saveResumeAnalysis , saveFileStore} from "@/lib/database"

const supabase = createClient(
  "https://ttxchqtdiyaeajxbeuuh.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InR0eGNocXRkaXlhZWFqeGJldXVoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTUyNzE1NTYsImV4cCI6MjA3MDg0NzU1Nn0.Nw5TaiAZN67VRW50ZyGAeoQhN9K_uTGtOSdE796uq_k",
)

const API_BASE_URL = "https://resumeapi-beamgderc8aacwdr.canadacentral-01.azurewebsites.net"

export async function POST(request: NextRequest) {
  try {

    const formData = await request.formData()
    const authHeader = request.headers.get("authorization")
    const file = formData.get("file") as File


    const response = await fetch(`${API_BASE_URL}/analyze`, {
      method: "POST",
      headers: {
        ...(authHeader && { Authorization: authHeader }),
      },
      body: formData,
    })

    

    if (!response.ok) {
      const errorText = await response.text()
      return NextResponse.json({ error: `FastAPI error: ${errorText}` }, { status: response.status })
    }

    const analysisResult = await response.json()
    

    // Save to database if user is authenticated
    if (authHeader) {
      try {
        const token = authHeader.replace("Bearer ", "")
        const {
          data: { user },
        } = await supabase.auth.getUser(token)

        if (user) {
          const result = analysisResult.result
          const analysis = result?.analysis
          const file = formData.get("file") as File | null
          let file_path = null
          
          try{
            if (file) {
              const arrayBuffer = await file.arrayBuffer()
              const buffer = Buffer.from(arrayBuffer)

              const {data,error} = await supabase.storage
              .from("resume")
              .upload(`upload/${user.id}/${file.name}`, buffer, {
                contentType: file.type
              })

              const { data: publicUrl } = supabase.storage
              .from("resume")
              .getPublicUrl(`upload/${user.id}/${file.name}`)

              console.log("Public file URL:", publicUrl.publicUrl)
              file_path = publicUrl.publicUrl || null

              if (error) {
                console.error("Error uploading file to Supabase Storage:", error.message)
              } else {
                console.log("File uploaded:", data)
              }
            }


          }catch(uploadError) {
            console.error(" Error uploading file to Supabase Storage:", uploadError)
          }


          try {
            const analysisResult = await saveResumeAnalysis({
              user_id: user.id,
              original_filename: file?.name || "unknown",
              file_path:file_path,
              raw_text: result?.raw_text,
              analysis_summary: analysis?.summary,
              overall_score: analysis?.overall_score,
              content_score: analysis?.sections?.content,
              formatting_score: analysis?.sections?.formatting,
              ats_score: analysis?.sections?.ats,
              keywords_score: analysis?.sections?.keywords,
              skills: analysis?.skills,
              experience: analysis?.experience,
              projects: analysis?.projects,
              education: analysis?.education,
              languages: analysis?.languages,
              suggestions: analysis?.suggestions,
              improvements: analysis?.improvements,
              improved_text:null,
              improved_file_path: null,
            })
            await saveFileStore({
              user_id: user.id,
              resume_analysis_id: analysisResult.id || null,
              file_type: "original_resume",
              filename: file?.name || "unknown",
              file_path: file_path,
              file_size: file?.size || 0,
              mime_type: file?.type || "application/octet-stream",
              created_at: new Date().toISOString(),
            })
            
          } catch (dbError: any) {
            // Handle row-level security policy error gracefully
            if (dbError.code === '42501') {
              console.warn(" Database row-level security policy prevented saving analysis. This is a known issue and won't affect resume analysis functionality.")
            } else {
              console.error("Error saving analysis to database:", dbError)
            }
          }
        }
      } catch (error) {
        console.error("Error processing authenticated request:", error)
      }
    }

    return NextResponse.json(analysisResult)
  } catch (error: any) {
    
    return NextResponse.json({ error: `Internal server error: ${error.message}` }, { status: 500 })
  }
}
