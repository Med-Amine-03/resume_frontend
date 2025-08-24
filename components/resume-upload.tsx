"use client"

import type React from "react"

import { useState, useCallback } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { Upload, FileText, X, CheckCircle, AlertCircle, Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { uploadAndAnalyzeResume } from "@/lib/api"

interface ResumeUploadProps {
  onUploadStatusChange?: (status: "idle" | "uploading" | "success" | "error") => void
}

export function ResumeUpload({ onUploadStatusChange }: ResumeUploadProps) {
  const { toast } = useToast()
  const router = useRouter()
  const [dragActive, setDragActive] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [uploadStatus, setUploadStatus] = useState<"idle" | "uploading" | "success" | "error">("idle")
  const [currentStep, setCurrentStep] = useState("")

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0])
    }
  }, [])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault()
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0])
    }
  }

  const handleFile = (selectedFile: File) => {
    const allowedTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ]
    if (!allowedTypes.includes(selectedFile.type)) {
      toast({
        title: "Invalid file type",
        description: "Please upload a PDF, DOC, or DOCX file.",
        variant: "destructive",
      })
      return
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please upload a file smaller than 10MB.",
        variant: "destructive",
      })
      return
    }

    setFile(selectedFile)
    uploadFile(selectedFile)
  }

  const uploadFile = async (fileToUpload: File) => {
    setUploadStatus("uploading")
    onUploadStatusChange?.("uploading")
    setUploadProgress(0)
    setCurrentStep("Preparing upload...")

    const steps = [
      { progress: 15, message: "Uploading file...", duration: 600 },
      { progress: 30, message: "Processing document...", duration: 800 },
      { progress: 45, message: "Extracting text content...", duration: 1000 },
      { progress: 60, message: "Analyzing resume structure...", duration: 1200 },
      { progress: 75, message: "Evaluating skills and experience...", duration: 1000 },
      { progress: 90, message: "Generating recommendations...", duration: 800 },
      { progress: 98, message: "Finalizing analysis...", duration: 500 },
    ]

    let stepIndex = 0
    const progressInterval = setInterval(() => {
      if (stepIndex < steps.length) {
        const step = steps[stepIndex]
        setUploadProgress(step.progress)
        setCurrentStep(step.message)
        stepIndex++
      } else {
        clearInterval(progressInterval)
      }
    }, 800)

    try {
      const analysisResult = await uploadAndAnalyzeResume(fileToUpload, (progress) => {
        if (progress > uploadProgress) {
          setUploadProgress(Math.min(progress, 95))
        }
      })

      clearInterval(progressInterval)
      setUploadProgress(100)
      setCurrentStep("Analysis complete!")
      setUploadStatus("success")
      onUploadStatusChange?.("success")

      localStorage.setItem("resumeAnalysisResult", JSON.stringify(analysisResult))

      toast({
        title: "Upload successful!",
        description: "Your resume has been uploaded and analyzed successfully.",
      })

      setTimeout(() => {
        router.push("/report")
      }, 1500)
    } catch (error: any) {
      clearInterval(progressInterval)
      setUploadProgress(0)
      setCurrentStep("")
      setUploadStatus("error")
      onUploadStatusChange?.("error")

      const errorMessage = error.message || "There was an error analyzing your resume. Please try again."

      toast({
        title: "Upload failed",
        description: errorMessage,
        variant: "destructive",
        duration: errorMessage.includes("Connection Error") ? 15000 : 8000, // Longer duration for connection errors
      })
    }
  }

  const removeFile = () => {
    setFile(null)
    setUploadProgress(0)
    setCurrentStep("")
    setUploadStatus("idle")
    onUploadStatusChange?.("idle")
    localStorage.removeItem("resumeAnalysisResult")
  }

  const getFileIcon = (fileName: string) => {
    return <FileText className="w-8 h-8 text-primary" />
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
  }

  if (uploadStatus === "success") {
    return (
      <Card className="border-2 border-green-500/20 bg-green-500/5">
        <CardContent className="p-8 text-center space-y-4">
          <div className="flex justify-center">
            <div className="w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center">
              <CheckCircle className="w-8 h-8 text-green-500" />
            </div>
          </div>
          <div className="space-y-2">
            <h3 className="text-lg font-semibold text-green-700 dark:text-green-400">Upload Successful!</h3>
            <p className="text-sm text-muted-foreground">
              Your resume has been analyzed. You'll be redirected to the results shortly.
            </p>
          </div>
          <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Redirecting to report...</span>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <Card
        className={`border-2 border-dashed transition-colors ${
          dragActive
            ? "border-primary bg-primary/5"
            : uploadStatus === "error"
              ? "border-destructive bg-destructive/5"
              : "border-muted-foreground/25 hover:border-primary/50"
        }`}
      >
        <CardContent className="p-8">
          <div
            className="text-center space-y-4"
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <div className="flex justify-center">
              <div className="w-16 h-16 rounded-full flex items-center justify-center bg-primary/10">
                <Upload className="w-8 h-8 text-primary" />
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-lg font-semibold">Drop your resume here, or click to browse</h3>
              <p className="text-sm text-muted-foreground">Supports PDF, DOC, and DOCX files up to 10MB</p>
            </div>

            <div className="space-y-4">
              <input
                type="file"
                id="resume-upload"
                className="hidden"
                accept=".pdf,.doc,.docx"
                onChange={handleChange}
                disabled={uploadStatus === "uploading"}
              />
              <Button asChild disabled={uploadStatus === "uploading"}>
                <label htmlFor="resume-upload" className="cursor-pointer">
                  Choose File
                </label>
              </Button>
            </div>

            <div className="flex items-center justify-center gap-4 text-xs text-muted-foreground">
              <Badge variant="outline">PDF</Badge>
              <Badge variant="outline">DOC</Badge>
              <Badge variant="outline">DOCX</Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {file && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                {getFileIcon(file.name)}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{file.name}</p>
                  <p className="text-xs text-muted-foreground">{formatFileSize(file.size)}</p>
                </div>
              </div>

              {uploadStatus !== "uploading" && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={removeFile}
                  className="text-muted-foreground hover:text-destructive"
                >
                  <X className="w-4 h-4" />
                </Button>
              )}
            </div>

            {uploadStatus === "uploading" && (
              <div className="mt-4 space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{currentStep}</span>
                  <span className="text-muted-foreground">{Math.round(uploadProgress)}%</span>
                </div>
                <Progress value={uploadProgress} className="h-3" />
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  <span>AI is analyzing your resume...</span>
                </div>
              </div>
            )}

            {uploadStatus === "error" && (
              <div className="mt-4 flex items-center gap-2 text-sm text-destructive">
                <AlertCircle className="w-4 h-4" />
                <span>Upload failed. Please try again.</span>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <Card className="bg-muted/50">
        <CardContent className="p-4">
          <h4 className="font-medium mb-2">Tips for best results:</h4>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li>• Use a recent version of your resume</li>
            <li>• Ensure text is selectable (not scanned images)</li>
            <li>• Include contact information and work experience</li>
            <li>• Use standard section headings (Experience, Education, Skills)</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
