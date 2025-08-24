"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, Download, ArrowRight, Mail, Briefcase, Sparkles } from 'lucide-react'
import Link from "next/link"
import { useSearchParams } from "next/navigation"

export default function SuccessPage() {
  const searchParams = useSearchParams()
  const [successType, setSuccessType] = useState("resume")

  useEffect(() => {
    const type = searchParams.get("type") || "resume"
    setSuccessType(type)
  }, [searchParams])

  const getSuccessContent = () => {
    switch (successType) {
      case "resume":
        return {
          icon: <Sparkles className="w-12 h-12 text-green-500" />,
          title: "Resume Analysis Complete!",
          description: "Your resume has been successfully analyzed and improved by our AI.",
          badge: "Resume Improved",
          actions: [
            { label: "View Analysis Report", href: "/report", icon: ArrowRight },
            { label: "Download Improved Resume", href: "#", icon: Download },
          ],
        }
      case "job":
        return {
          icon: <Briefcase className="w-12 h-12 text-blue-500" />,
          title: "Job Application Sent!",
          description: "Your application has been successfully sent to the employer.",
          badge: "Application Sent",
          actions: [
            { label: "View More Jobs", href: "/jobs", icon: ArrowRight },
            { label: "Track Applications", href: "/settings", icon: Mail },
          ],
        }
      case "signup":
        return {
          icon: <CheckCircle className="w-12 h-12 text-primary" />,
          title: "Welcome to Resume Analyzer AI!",
          description: "Your account has been created successfully. Let's get started with your first resume analysis.",
          badge: "Account Created",
          actions: [
            { label: "Upload Your Resume", href: "/upload", icon: ArrowRight },
            { label: "Complete Profile", href: "/settings", icon: ArrowRight },
          ],
        }
      default:
        return {
          icon: <CheckCircle className="w-12 h-12 text-green-500" />,
          title: "Success!",
          description: "Your action has been completed successfully.",
          badge: "Complete",
          actions: [{ label: "Continue", href: "/", icon: ArrowRight }],
        }
    }
  }

  const content = getSuccessContent()

  return (
    <div className="container mx-auto py-12 px-4">
      <div className="max-w-2xl mx-auto text-center space-y-8">
        <div className="flex justify-center">
          <div className="w-24 h-24 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center">
            {content.icon}
          </div>
        </div>
        <div className="space-y-4">
          <h1 className="text-4xl font-bold tracking-tight">
            {content.title}
          </h1>
          <p className="text-xl text-muted-foreground">
            {content.description}
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          {content.actions.map((action, index) => (
            <Button key={index} asChild size="lg" variant={index === 0 ? "default" : "outline"}>
              <Link href={action.href}>
                {action.label}
              </Link>
            </Button>
          ))}
        </div>
      </div>

      {/* Additional Info */}
      {successType === "resume" && (
        <Card className="bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800 mt-8">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-blue-500/10 flex items-center justify-center flex-shrink-0">
                <Mail className="w-4 h-4 text-blue-500" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium">Job Matching Available</p>
                <p className="text-xs text-muted-foreground">
                  Based on your improved resume, we've found {Math.floor(Math.random() * 20) + 10} potential job
                  matches for you.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {successType === "job" && (
        <Card className="bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-800 mt-8">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-green-500/10 flex items-center justify-center flex-shrink-0">
                <CheckCircle className="w-4 h-4 text-green-500" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium">Application Tracking</p>
                <p className="text-xs text-muted-foreground">
                  We'll notify you of any updates on your application status.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Back to Dashboard */}
      <div className="text-center mt-8">
        <Button variant="ghost" asChild>
          <Link href="/">← Back to Dashboard</Link>
        </Button>
      </div>
    </div>
  )
}
