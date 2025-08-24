"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ResumeUpload } from "@/components/resume-upload"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, FileText, Upload, Zap } from "lucide-react"

export default function UploadPage() {
  const [uploadStatus, setUploadStatus] = useState<"idle" | "uploading" | "success" | "error">("idle")

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center space-y-6 mb-12">
          <Badge variant="secondary" className="px-4 py-2">
            <Upload className="w-4 h-4 mr-2" />
            Step 1 of 3
          </Badge>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Upload Your Resume</h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
            Get instant AI-powered analysis and personalized feedback to improve your resume
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main upload section - centered on mobile, left-aligned on desktop */}
          <div className="lg:col-span-2 flex justify-center lg:justify-start">
            <div className="w-full max-w-2xl">
              <ResumeUpload onUploadStatusChange={setUploadStatus} />
            </div>
          </div>

          {/* Info sidebar - full width on mobile, sidebar on desktop */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Zap className="w-5 h-5 text-primary" />
                  What Happens Next?
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-xs font-medium text-primary">1</span>
                  </div>
                  <div>
                    <p className="font-medium">AI Analysis</p>
                    <p className="text-sm text-muted-foreground">
                      Our AI will analyze your resume for content, structure, and ATS compatibility.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-xs font-medium text-primary">2</span>
                  </div>
                  <div>
                    <p className="font-medium">Improvement Suggestions</p>
                    <p className="text-sm text-muted-foreground">
                      Get detailed feedback and suggestions for improvement.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-xs font-medium text-primary">3</span>
                  </div>
                  <div>
                    <p className="font-medium">Job Matching</p>
                    <p className="text-sm text-muted-foreground">
                      Receive personalized job recommendations based on your profile.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <FileText className="w-5 h-5 text-green-500" />
                  Supported Formats
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span className="text-sm">PDF files (.pdf)</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span className="text-sm">Word documents (.doc, .docx)</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span className="text-sm">Maximum file size: 10MB</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Privacy & Security</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Your resume is encrypted and stored securely. We never share your personal information with third
                  parties without your consent.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
