"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { JobMatch } from "@/lib/api"
import { Loader2, Sparkles } from 'lucide-react'
import { extractTextFromImprovedFile } from "@/lib/api"

interface QuickApplyModalProps {
  job: JobMatch
  open: boolean
  onOpenChange: (open: boolean) => void
  resumeText?: string
}

export function QuickApplyModal({ job, open, onOpenChange, resumeText }: QuickApplyModalProps) {
  const [coverLetter, setCoverLetter] = useState("")
  const [coverLetterPdf, setCoverLetterPdf] = useState<string | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [showAIProcess, setShowAIProcess] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    if (open) {
      // Reset states when modal opens
      setCoverLetter("")
      setCoverLetterPdf(null)
      setShowAIProcess(false)
    }
  }, [open])


  const generateCoverLetter = async () => {
    setIsGenerating(true)
    setShowAIProcess(true)
    
    try {
      // Create form data for the API request
      const formData = new FormData()
      formData.append("jobTitle", job.title)
      formData.append("jobCompany", job.company)
      formData.append("jobDescription", job.description)
      formData.append("resumeText", resumeText || "Sample resume text for testing purposes. In a real implementation, this would be the actual resume content.")
      
      // Make API call to generate cover letter
      const response = await fetch("/api/resumeLetter", {
        method: "POST",
        body: formData,
      })
      
      if (!response.ok) {
        throw new Error(`Failed to generate cover letter: ${response.statusText}`)
      }
      
      // Handle PDF response
      const arrayBuffer = await response.arrayBuffer()
      const base64Pdf = Buffer.from(arrayBuffer).toString('base64')
      setCoverLetterPdf(base64Pdf)
      
      toast({
        title: "Cover letter generated!",
        description: "Your cover letter has been generated as a PDF.",
      })
    } catch (error) {
      console.error("Error generating cover letter:", error)
      toast({
        title: "Error generating cover letter",
        description: "There was a problem generating your cover letter. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsGenerating(false)
      setShowAIProcess(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95vw] sm:max-w-4xl p-0">
        <div className="flex flex-col h-[88vh] sm:h-[75vh]">
          <DialogHeader className="px-4 py-3 border-b">
            <DialogTitle className="text-xl font-bold">
              Apply to <span className="break-words">{job.title}</span>
            </DialogTitle>
            <DialogDescription className="text-gray-600 dark:text-gray-400">
              at <span className="break-words">{job.company}</span> • {job.location}
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 min-h-0 px-4 py-4">
            <div className="flex flex-col h-full">
              {/* Cover Letter Section */}
              <div className="flex-1 flex flex-col min-h-0">

                <div className="flex-1 min-h-0">
                  {coverLetterPdf ? (
                    <div className="h-full flex flex-col">
                      <div className="flex-1 bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden">
                        <iframe
                          src={`data:application/pdf;base64,${coverLetterPdf}`}
                          className="w-full h-full min-h-[300px]"
                          title="Cover Letter PDF"
                        />
                      </div>
                      <div className="flex gap-2 mt-2">
                        <Button
                          onClick={() => {
                            const link = document.createElement('a');
                            link.href = `data:application/pdf;base64,${coverLetterPdf}`;
                            link.download = 'cover_letter.pdf';
                            link.click();
                          }}
                          className="flex-1"
                        >
                          Download PDF
                        </Button>
                        <Button
                          onClick={() => window.open(job.url, '_blank')}
                          variant="outline"
                          className="flex-1 border-gray-300 text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800"
                        >
                          Apply on LinkedIn
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-900 rounded-lg p-8 text-center">
                      <Sparkles className="w-12 h-12 text-primary mb-4" />
                      <h3 className="text-xl font-semibold mb-2">Generate a Cover Letter with AI</h3>
                      <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md">
                        Let our AI create a personalized cover letter based on your resume and this job description.
                      </p>
                      <Button
                        onClick={generateCoverLetter}
                        disabled={isGenerating}
                        className="mb-4 bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:from-purple-700 hover:to-indigo-700"
                      >
                        {isGenerating ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Generating...
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-4 h-4 mr-2" />
                            Generate Cover Letter
                          </>
                        )}
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 p-4 border-t flex-shrink-0">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="border-gray-300 text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
