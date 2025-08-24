"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import {
  getImprovedResumePreview,
  generateImprovedFile,
  extractTextFromImprovedFile,
  type ImprovedResumeDoc,
} from "@/lib/api"
import { ImprovedResumeView } from "@/components/improved-resume-view"
import { FileText, Sparkles, Maximize2, Copy, Download, AlertCircle } from "lucide-react"
import { saveFileStore } from "@/lib/database"
import { useAuth } from "@/lib/auth-context"
import { supabase } from "@/lib/supabase"


interface ResumePreviewProps {
  type: "original" | "improved"
  rawText?: string
  sessionId?: string
}

type PreviewState =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "error"; message: string }
  | { kind: "text"; text: string }
  | { kind: "structured"; doc: ImprovedResumeDoc }
  | { kind: "download_only"; message: string }

export function ResumePreview({ type, rawText = "", sessionId }: ResumePreviewProps) {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const [analysisId, setAnalysisId] = useState<string | null>(null)
  const [preview, setPreview] = useState<PreviewState>({ kind: "idle" })
  const [isGenerating, setIsGenerating] = useState(false)
  const [isDownloading, setIsDownloading] = useState(false)
  const [improvedFileUrl, setImprovedFileUrl] = useState<string | null>(null)
  const [improvedText, setImprovedText] = useState<string>(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("improvedResumeText") || ""
    }
    return ""
  })
  const [hasGeneratedImproved, setHasGeneratedImproved] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("hasGeneratedImproved") === "true"
    }
    return false
  })

  useEffect(() => {
    if (improvedText) {
      localStorage.setItem("improvedResumeText", improvedText)
    }
  }, [improvedText])

  useEffect(() => {
    localStorage.setItem("hasGeneratedImproved", hasGeneratedImproved.toString())
  }, [hasGeneratedImproved])

  // Cleanup function to clear localStorage items when component unmounts
  useEffect(() => {
    return () => {
      localStorage.removeItem("improvedResumeText");
      localStorage.removeItem("hasGeneratedImproved");
    };
  }, []);

  const copyText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 1200)
    } catch {
      // ignore
    }
  }

  const handleDownloadPDF = async () => {
    // Use the improved file URL from storage if available, otherwise use the backend endpoint
    const downloadUrl = improvedFileUrl ||
      (sessionId ? `${process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8004"}/download_pdf/${sessionId}` : null);
    
    if (!downloadUrl) {
      console.error("No download URL available");
      return;
    }
    
    setIsDownloading(true)
    try {
      if (improvedFileUrl) {
        // For files from storage, we need to fetch and then create a blob URL for download
        const response = await fetch(downloadUrl);
        if (!response.ok) throw new Error("Failed to fetch file");
        const blob = await response.blob();
        const blobUrl = URL.createObjectURL(blob);
        
        // Create temporary anchor element and trigger download
        const link = document.createElement("a");
        link.href = blobUrl;
        link.download = "cv_updated.pdf";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        // Clean up the blob URL
        setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
      } else {
        // For backend endpoint, use the original method
        const link = document.createElement("a");
        link.href = downloadUrl;
        link.download = "cv_updated.pdf";
        link.target = "_blank";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    } catch (error) {
      console.error("Download failed:", error);
    } finally {
      setIsDownloading(false);
    }
  }

  const loadPreview = async () => {
    setPreview({ kind: "loading" })
    try {
      const result = await getImprovedResumePreview()
      if (result.kind === "text") {
        setPreview({ kind: "text", text: result.text })
      } else if (result.kind === "download_only") {
        setPreview({ kind: "download_only", message: result.message })
      }
    } catch (e: any) {
      setPreview({ kind: "error", message: e?.message || "Failed to load improved resume preview." })
    }
  }

  
async function saveImprovedResume(userId: string, sessionId: string, improvedFile: File, improvedContent: string) {
  try {
    // 1️⃣ Upload file to storage
    const { data: storageData, error: uploadError } = await supabase.storage
      .from("resume") // updated bucket name
      .upload(`improved/${userId}/${Date.now()}_${improvedFile.name}`, improvedFile, {
        cacheControl: "3600",
        upsert: true,
        contentType: improvedFile.type || "application/pdf",
      })

    if (uploadError) throw uploadError

    // 2️⃣ Get public URL of uploaded file
    const { data: publicUrlData } = supabase.storage
      .from("resume")
      .getPublicUrl(storageData.path)

    const fileUrl = publicUrlData.publicUrl

    // 3️⃣ Get the most recent resume analysis for the user
    const { data: analyses, error: fetchError } = await supabase
      .from("resume_analyses")
      .select("id")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(1)

    if (fetchError) throw fetchError

    if (!analyses || analyses.length === 0) {
      throw new Error("No resume analysis found for user")
    }

    const analysisId = analyses[0].id

    // 4️⃣ Update existing row in DB
    const { data: updatedRow, error: updateError } = await supabase
      .from("resume_analyses")
      .update({
        improved_file_path: fileUrl,
        improved_text: improvedContent,
      })
      .eq("id", analysisId)
      .select()
      .single()

    if (updateError) throw updateError

    // 5️⃣ Save file information to file_storage table
    const fileStorageData = await saveFileStore({
      user_id: userId,
      resume_analysis_id: analysisId,
      file_type: "improved_resume",
      filename: improvedFile.name,
      file_path: fileUrl,
      file_size: improvedFile.size,
      mime_type: improvedFile.type || "application/pdf",
      created_at: new Date().toISOString(),
    })

    console.log("Resume updated ✅", updatedRow)
    console.log("File storage record created ✅", fileStorageData)
    return updatedRow
  } catch (err) {
    console.error("Error saving improved resume ❌", err)
    throw err
  }
}

  const handleGenerateImproved = async () => {
    if (!sessionId) {
      setPreview({ kind: "error", message: "Session ID is missing. Please upload a resume first." });
      return;
    }
    
    setIsGenerating(true)
    try {
      const result = await generateImprovedFile(sessionId)
      if (!result.success) {
        setPreview({ kind: "error", message: result.error || "Failed to generate improved file" })
        return
      }

      const extractResult = await extractTextFromImprovedFile(sessionId)
      if (extractResult.success) {
        setImprovedText(extractResult.text)
        setHasGeneratedImproved(true)
        setPreview({ kind: "text", text: extractResult.text })
       /*  the rest of the work */
        if (user) {
          // Download the improved file from the backend
          const downloadUrl = `${process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8004"}/download_pdf/${sessionId}`
          const response = await fetch(downloadUrl)
          if (response.ok) {
            const blob = await response.blob()
            const filename = `improved_resume_${Date.now()}.pdf`
            const improvedFile = new File([blob], filename, { type: "application/pdf" })
            const result = await saveImprovedResume(user.id, sessionId, improvedFile, extractResult.text)
            // Set the improved file URL for direct download
            if (result) {
              setImprovedFileUrl(result.improved_file_path || null)
            }
          }
        }

      } else {
        setHasGeneratedImproved(true)
        setPreview({
          kind: "download_only",
          message: "Your improved resume has been generated successfully. The enhanced version is ready for download.",
        })
      }
    } catch (error) {
      setPreview({ kind: "error", message: "Failed to generate improved file" })
    } finally {
      setIsGenerating(false)
    }
  }

  useEffect(() => {
    if (type === "improved") {
      if (improvedText) {
        // Always show the improved text if it exists
        setPreview({ kind: "text", text: improvedText })
      } else if (hasGeneratedImproved) {
        // If generated but no text available, show download only
        setPreview({
          kind: "download_only",
          message: "Your improved resume has been generated successfully. The enhanced version is ready for download.",
        })
      } else {
        // Not generated yet, show idle state
        setPreview({ kind: "idle" })
      }
    }
  }, [type, improvedText, hasGeneratedImproved])

  if (type === "improved") {
    return (
      <Card className="h-[60vh] md:h-[70vh] lg:h-[75vh] flex flex-col">
        <CardHeader className="flex-shrink-0 px-4 py-3 md:px-6 md:py-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Sparkles className="w-5 h-5 text-purple-500" />
              Improved Resume
            </CardTitle>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="default"
                size="sm"
                onClick={handleGenerateImproved}
                disabled={isGenerating}
                className="bg-purple-600 hover:bg-purple-700 text-xs sm:text-sm"
              >
                <Sparkles className={`w-4 h-4 mr-2 ${isGenerating ? "animate-spin" : ""}`} />
                {isGenerating ? "Generating..." : "Generate Improved"}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleDownloadPDF}
                disabled={isDownloading}
                className="text-xs sm:text-sm bg-transparent"
              >
                <Download className={`w-4 h-4 mr-2 ${isDownloading ? "animate-spin" : ""}`} />
                {isDownloading ? "Downloading..." : "Download PDF"}
              </Button>
              <Button variant="outline" size="sm" onClick={() => setOpen(true)} className="text-xs sm:text-sm">
                <Maximize2 className="w-4 h-4 mr-2" />
                <span className="hidden sm:inline">Fullscreen</span>
                <span className="sm:hidden">Full</span>
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="flex-1 p-0 overflow-hidden">
          <ScrollArea className="h-full w-full">
            <div className="p-4 md:p-6">
              {preview.kind === "loading" && (
                <div className="h-full w-full flex items-center justify-center text-sm text-muted-foreground min-h-[200px]">
                  Loading improved resume preview...
                </div>
              )}
              {preview.kind === "error" && (
                <div className="h-full w-full flex flex-col items-center justify-center text-center p-4 md:p-6 min-h-[200px]">
                  <AlertCircle className="w-6 h-6 text-destructive mb-2" />
                  <p className="text-sm text-muted-foreground break-words max-w-full">{preview.message}</p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleGenerateImproved}
                    disabled={isGenerating}
                    className="mt-4 bg-transparent"
                  >
                    <Sparkles className="w-4 h-4 mr-2" />
                    Try Generate Again
                  </Button>
                </div>
              )}
              {preview.kind === "text" && (
                <div className="space-y-4 w-full">
                  <div className="flex justify-end">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copyText(preview.text)}
                      className="text-xs sm:text-sm"
                    >
                      <Copy className="w-4 h-4 mr-2" />
                      {copied ? "Copied" : "Copy text"}
                    </Button>
                  </div>
                  <div className="w-full overflow-hidden">
                    <pre className="whitespace-pre-wrap break-words text-xs sm:text-sm font-mono leading-relaxed text-gray-800 dark:text-gray-200 bg-gray-50 dark:bg-gray-900 p-3 md:p-4 rounded-lg border max-w-full overflow-x-auto">
                      {preview.text}
                    </pre>
                  </div>
                </div>
              )}
              {preview.kind === "structured" && (
                <div className="space-y-4 w-full overflow-hidden">
                  <ImprovedResumeView doc={preview.doc} />
                </div>
              )}
              {preview.kind === "idle" && (
                <div className="h-full w-full flex flex-col items-center justify-center text-center p-4 md:p-6 space-y-4 min-h-[200px]">
                  <div className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-6 md:p-8 rounded-xl border max-w-full">
                    <Sparkles className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
                      Ready to Improve Your Resume?
                    </h3>
                    <p className="text-sm text-muted-foreground mb-4 break-words max-w-full">
                      Click "Generate Improved" to create an enhanced version of your resume using AI.
                    </p>
                    <Button
                      onClick={handleGenerateImproved}
                      disabled={isGenerating}
                      className="bg-purple-600 hover:bg-purple-700"
                    >
                      <Sparkles className={`w-4 h-4 mr-2 ${isGenerating ? "animate-spin" : ""}`} />
                      {isGenerating ? "Generating..." : "Generate Improved Resume"}
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>
        </CardContent>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent className="w-[96vw] sm:max-w-5xl p-0">
            <div className="flex flex-col h-[88vh]">
              <DialogHeader className="px-4 py-3 border-b">
                <div className="flex items-center justify-between">
                  <DialogTitle className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-purple-500" />
                    Improved Resume
                  </DialogTitle>
                  {preview.kind === "text" && (
                    <Button variant="outline" size="sm" onClick={() => copyText(preview.text)}>
                      <Copy className="w-4 h-4 mr-2" />
                      {copied ? "Copied" : "Copy"}
                    </Button>
                  )}
                  {(preview.kind === "structured" || preview.kind === "text") && (
                    <Button variant="outline" size="sm" onClick={handleDownloadPDF} disabled={isDownloading}>
                      <Download className={`w-4 h-4 mr-2 ${isDownloading ? "animate-spin" : ""}`} />
                      {isDownloading ? "Downloading..." : "Download PDF"}
                    </Button>
                  )}
                </div>
              </DialogHeader>
              <div className="flex-1 min-h-0 overflow-hidden">
                <ScrollArea className="h-full w-full p-4">
                  {preview.kind === "text" && (
                    <div className="w-full overflow-hidden">
                      <pre className="whitespace-pre-wrap break-words text-xs sm:text-sm font-mono leading-relaxed text-gray-800 dark:text-gray-200 bg-gray-50 dark:bg-gray-900 p-4 rounded-lg border max-w-full overflow-x-auto">
                        {preview.text}
                      </pre>
                    </div>
                  )}
                  {preview.kind === "structured" && (
                    <div className="w-full overflow-hidden">
                      <ImprovedResumeView doc={preview.doc} />
                    </div>
                  )}
                  {preview.kind === "loading" && (
                    <div className="h-full w-full flex items-center justify-center text-sm text-muted-foreground min-h-[200px]">
                      Loading improved resume preview...
                    </div>
                  )}
                  {preview.kind === "error" && (
                    <div className="h-full w-full flex flex-col items-center justify-center text-center p-4 md:p-6 min-h-[200px]">
                      <AlertCircle className="w-6 h-6 text-destructive mb-2" />
                      <p className="text-sm text-muted-foreground break-words max-w-full">{preview.message}</p>
                    </div>
                  )}
                  {preview.kind === "idle" && (
                    <div className="h-full w-full flex flex-col items-center justify-center text-center p-4 md:p-6 space-y-4 min-h-[200px]">
                      <div className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-6 md:p-8 rounded-xl border max-w-full">
                        <Sparkles className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
                          Ready to Improve Your Resume?
                        </h3>
                        <p className="text-sm text-muted-foreground mb-4 break-words max-w-full">
                          Click "Generate Improved" to create an enhanced version of your resume using AI.
                        </p>
                        <Button
                          onClick={handleGenerateImproved}
                          disabled={isGenerating}
                          className="bg-purple-600 hover:bg-purple-700"
                        >
                          <Sparkles className={`w-4 h-4 mr-2 ${isGenerating ? "animate-spin" : ""}`} />
                          {isGenerating ? "Generating..." : "Generate Improved Resume"}
                        </Button>
                      </div>
                    </div>
                  )}
                </ScrollArea>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </Card>
    )
  }

  return (
    <>
      <Card className="h-[60vh] md:h-[70vh] lg:h-[75vh] flex flex-col">
        <CardHeader className="flex-shrink-0 px-4 py-3 md:px-6 md:py-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle className="flex items-center gap-2 text-lg">
              <FileText className="w-5 h-5" />
              Original Resume
            </CardTitle>

            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => copyText(rawText)} className="text-xs sm:text-sm">
                <Copy className="w-4 h-4 mr-2" />
                {copied ? "Copied" : "Copy text"}
              </Button>
              <Button variant="outline" size="sm" onClick={() => setOpen(true)} className="text-xs sm:text-sm">
                <Maximize2 className="w-4 h-4 mr-2" />
                <span className="hidden sm:inline">Expand</span>
                <span className="sm:hidden">Full</span>
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="flex-1 p-0 overflow-hidden">
          <ScrollArea className="h-full w-full">
            <div className="p-4 md:p-6">
              {rawText ? (
                <div className="space-y-4 w-full">
                  <div className="w-full overflow-hidden">
                    <pre className="whitespace-pre-wrap break-words text-xs sm:text-sm font-mono leading-relaxed text-gray-800 dark:text-gray-200 bg-gray-50 dark:bg-gray-900 p-3 md:p-4 rounded-lg border max-w-full overflow-x-auto">
                      {rawText}
                    </pre>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground min-h-[200px]">
                  <div className="text-center">
                    <FileText className="w-12 h-12 mx-auto mb-4" />
                    <p>No resume content available</p>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="w-[96vw] sm:max-w-5xl p-0">
          <div className="flex flex-col h-[88vh]">
            <DialogHeader className="px-4 py-3 border-b">
              <div className="flex items-center justify-between">
                <DialogTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  Resume Preview
                </DialogTitle>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={() => copyText(rawText)}>
                    <Copy className="w-4 h-4 mr-2" />
                    {copied ? "Copied" : "Copy"}
                  </Button>
                </div>
              </div>
            </DialogHeader>
            <div className="flex-1 min-h-0 overflow-hidden">
              <ScrollArea className="h-full w-full p-4">
                <div className="w-full overflow-hidden">
                  <pre className="whitespace-pre-wrap break-words text-xs sm:text-sm font-mono leading-relaxed text-gray-800 dark:text-gray-200 bg-gray-50 dark:bg-gray-900 p-4 rounded-lg border max-w-full overflow-x-auto">
                    {rawText}
                  </pre>
                </div>
              </ScrollArea>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
