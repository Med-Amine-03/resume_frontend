"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { Loader } from "@/components/loader"
import { ResumePreview } from "@/components/resume-preview"
import type { AnalysisResult } from "@/lib/api"
import { AlertCircle, Lightbulb, ArrowRight, Download, BookOpen, GraduationCap, Languages } from "lucide-react"
import { downloadAnalysisReport } from "@/lib/api"

export default function ReportPage() {
  const [analysisData, setAnalysisData] = useState<AnalysisResult | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [downloadingReport, setDownloadingReport] = useState(false)
  const [activeTab, setActiveTab] = useState("original")

  useEffect(() => {
    const storedData = localStorage.getItem("resumeAnalysisResult")
    if (storedData) {
      try {
        const parsedData: AnalysisResult = JSON.parse(storedData)
        setAnalysisData(parsedData)
      } catch (e) {
        setError("Failed to parse analysis data from storage.")
        console.error("Parsing error:", e)
      }
    } else {
      setError("No analysis data found. Please upload a resume first.")
    }
    setLoading(false)
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-64px)]">
        <Loader message="Loading analysis report..." />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-64px)] p-4 text-center">
        <AlertCircle className="w-12 h-12 text-destructive mb-4" />
        <h2 className="text-xl font-semibold text-destructive">Error Loading Report</h2>
        <p className="text-muted-foreground mt-2">{error}</p>
        <Button onClick={() => (window.location.href = "/upload")} className="mt-6">
          Upload New Resume
        </Button>
      </div>
    )
  }

  if (!analysisData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-64px)] p-4 text-center">
        <Lightbulb className="w-12 h-12 text-primary mb-4" />
        <h2 className="text-xl font-semibold">No Report Available</h2>
        <p className="text-muted-foreground mt-2">It looks like you haven't uploaded a resume yet.</p>
        <Button onClick={() => (window.location.href = "/upload")} className="mt-6">
          Upload Your Resume
        </Button>
      </div>
    )
  }

  const { raw_text, analysis } = analysisData.result
  const {
    overall_score,
    sections,
    improvements,
    summary,
    skills,
    experience,
    suggestions,
    projects = [],
    education = [],
    languages = [],
  } = analysis

  const getScoreColor = (score: number) => {
    if (score >= 80) return "bg-green-500/20 text-green-700 dark:text-green-400"
    if (score >= 60) return "bg-yellow-500/20 text-yellow-700 dark:text-yellow-400"
    return "bg-red-500/20 text-red-700 dark:text-red-400"
  }

  const handleDownloadReport = async () => {
    if (!analysisData) return

    setDownloadingReport(true)
    try {
      await downloadAnalysisReport(analysisData)
    } catch (error) {
      console.error("Failed to download report:", error)
      
    } finally {
      setDownloadingReport(false)
    }
  }

  const handleImproveResume = () => {
    setActiveTab("improved")
    const previewSection = document.querySelector("[data-preview-section]")
    if (previewSection) {
      previewSection.scrollIntoView({ behavior: "smooth", block: "start" })
    }
  }

  const handleFetchJobs = () => {
    if (!analysisData?.result?.analysis?.skills?.length) return

    
    localStorage.setItem("analysisResult", JSON.stringify(analysisData))

    
    const skillsParam = analysisData.result.analysis.skills.slice(0, 5).join(",")
    window.location.href = `/jobs?skills=${encodeURIComponent(skillsParam)}`
  }

  return (
    <main className="container mx-auto py-8 px-4 md:px-6 lg:px-8">
      <h1 className="text-3xl font-bold mb-8 text-center">Resume Analysis Report</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
       
        <div className="lg:col-span-2 space-y-8">
         
          <Card className="bg-gradient-to-r from-primary/10 to-accent/10 dark:from-primary/20 dark:to-accent/20 shadow-lg">
            <CardContent className="p-6 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-semibold mb-2">Overall Score</h2>
                <p className="text-muted-foreground">Your resume's effectiveness for ATS and readability.</p>
              </div>
              <div className={`text-5xl font-bold ${getScoreColor(overall_score)} p-4 rounded-lg`}>
                {overall_score}%
              </div>
            </CardContent>
          </Card>

          
          <Card>
            <CardHeader>
              <CardTitle>Section Breakdown</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {Object.entries(sections).map(([key, value]) => (
                <div key={key} className="flex items-center gap-4">
                  <span className="capitalize font-medium w-24">{key.replace(/_/g, " ")}:</span>
                  <Progress value={value} className="h-3 flex-1" />
                  <span className="font-semibold w-10 text-right">{value}%</span>
                </div>
              ))}
            </CardContent>
          </Card>

         
          <Card>
            <CardHeader>
              <CardTitle>Areas for Improvement</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {improvements.length > 0 ? (
                improvements.map((item: { type: string; title: string; description: string; impact: string }, index: number) => (
                  <div key={index} className="flex items-start gap-3 p-3 rounded-md bg-muted/50">
                    <div className="w-5 h-5 mt-0.5 rounded-full border flex items-center justify-center">
                      <span className="sr-only">{item.type}</span>
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-base">{item.title}</h4>
                      <p className="text-sm text-muted-foreground">{item.description}</p>
                      <Badge variant="outline" className="mt-2 text-xs">
                        Impact: {item.impact}
                      </Badge>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-muted-foreground text-center py-4">
                  No specific improvements suggested at this time. Great job!
                </p>
              )}
            </CardContent>
          </Card>

          
          <Card>
            <CardHeader>
              <CardTitle>AI Generated Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">{summary}</p>
            </CardContent>
          </Card>

          
          <Card>
            <CardHeader>
              <CardTitle>Extracted Skills</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {skills.map((skill: string, index: number) => (
                <Badge key={index} variant="secondary">
                  {skill}
                </Badge>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Experience</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {experience.map((job: { position: string; company: string; duration: string; bullets: string[] }, index: number) => (
                <div key={index} className="border-b pb-4 last:border-b-0 last:pb-0">
                  <h3 className="font-semibold text-lg break-words">{job.position}</h3>
                  <p className="text-muted-foreground text-sm break-words">
                    {job.company} • {job.duration}
                  </p>
                  {job.bullets && job.bullets.length > 0 && (
                    <ul className="list-disc list-inside text-muted-foreground text-sm mt-2 space-y-1">
                      {job.bullets.map((bullet: string, bIndex: number) => (
                        <li key={bIndex} className="break-words">
                          {bullet}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>

          
          {projects.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-primary" />
                  Projects
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {projects.map((projectSection: { items: string[] }, idx: number) => (
                  <div key={idx}>
                    {projectSection.items && Array.isArray(projectSection.items) && (
                      <ul className="list-disc list-inside text-muted-foreground text-sm space-y-2">
                        {projectSection.items.map((item: string, itemIdx: number) => (
                          <li key={itemIdx} className="break-words leading-relaxed">
                            {item}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          
          {education.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-primary" />
                  Education & Certifications
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {education.map((eduSection: { items: Array<{ name: string; institution: string; period: string; details: string[] }> }, idx: number) => (
                  <div key={idx}>
                    {eduSection.items && Array.isArray(eduSection.items) && (
                      <div className="space-y-4">
                        {eduSection.items.map((item: { name: string; institution: string; period: string; details: string[] }, itemIdx: number) => (
                          <div key={itemIdx} className="border-b pb-4 last:border-b-0 last:pb-0">
                            <h3 className="font-semibold text-lg break-words">{item.name}</h3>
                            <p className="text-muted-foreground text-sm break-words">
                              {item.institution} • {item.period}
                            </p>
                            {Array.isArray(item.details) && item.details.length > 0 && (
                              <ul className="list-disc list-inside text-muted-foreground text-sm mt-2 space-y-1">
                                {item.details.map((detail: string, detailIdx: number) => (
                                  <li key={detailIdx} className="break-words">
                                    {detail}
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          
          {languages.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Languages className="w-5 h-5 text-primary" />
                  Languages
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {languages.map((langSection: { items: [string, string][] }, idx: number) => (
                    <div key={idx} className="contents">
                      {langSection.items &&
                        Array.isArray(langSection.items) &&
                        langSection.items.map((langPair: [string, string], itemIdx: number) => {
                          if (Array.isArray(langPair) && langPair.length >= 2) {
                            return (
                              <Badge key={itemIdx} variant="secondary">
                                {langPair[0]} ({langPair[1]})
                              </Badge>
                            )
                          }
                          return null
                        })}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

         
          <Card>
            <CardHeader>
              <CardTitle>AI Suggestions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {analysis.suggestions.length > 0 ? (
                analysis.suggestions.map((item: { section: string; message: string }, index: number) => (
                  <div key={index} className="flex items-start gap-3 p-3 rounded-md bg-muted/50">
                    <Lightbulb className="w-5 h-5 text-purple-500 flex-shrink-0" />
                    <div className="flex-1">
                      <h4 className="font-semibold text-base capitalize">{item.section.replace(/_/g, " ")}</h4>
                      <p className="text-sm text-muted-foreground">{item.message}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-muted-foreground text-center py-4">No specific suggestions at this time.</p>
              )}
            </CardContent>
          </Card>

          
          <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8">
            <Button
              size="lg"
              className="bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:from-purple-600 hover:to-pink-600 transition-all duration-300 shadow-lg"
              onClick={handleImproveResume}
            >
              Improve My Resume Now <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-primary text-primary hover:bg-primary/10 bg-transparent"
              onClick={handleDownloadReport}
              disabled={downloadingReport}
            >
              <Download className="mr-2 h-5 w-5" />
              {downloadingReport ? "Generating..." : "Download Report"}
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-green-500 text-green-600 hover:bg-green-50 dark:hover:bg-green-950 bg-transparent"
              onClick={handleFetchJobs}
            >
              Find Jobs
            </Button>
          </div>
        </div>

        
        <div className="lg:col-span-1">
          <Card className="sticky top-24" data-preview-section>
            <CardHeader>
              <CardTitle>Resume Preview</CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="original">Original</TabsTrigger>
                  <TabsTrigger value="improved">Improved</TabsTrigger>
                </TabsList>
                <TabsContent value="original" className="mt-4">
                  <ResumePreview type="original" rawText={raw_text} />
                </TabsContent>
                <TabsContent value="improved" className="mt-4">
                  <ResumePreview type="improved" sessionId={analysisData.session_id} />
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  )
}
