"use client"

import { useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Search, MapPin, Briefcase, Filter, Loader2, ArrowLeft } from "lucide-react"
import { useRouter } from "next/navigation"
import { supabase } from "@/lib/supabase"
import { JobDetailsModal } from "@/components/job-details-modal"
import { QuickApplyModal } from "@/components/quick-apply-modal"
import { JobMatch } from "@/lib/api"
import { useRef } from "react"
import { useAuth } from "@/lib/auth-context"
import JobLoading from "@/app/jobs/loading"


interface Job extends JobMatch {
  about?: string; 
}

interface JobsResponse {
  total_jobs: number
  keywords: string[]
  jobs: Job[]
}

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [locationFilter, setLocationFilter] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [selectedJob, setSelectedJob] = useState<Job | null>(null)
  const [jobDetailsOpen, setJobDetailsOpen] = useState(false)
  const [quickApplyOpen, setQuickApplyOpen] = useState(false)
  const [resumeText, setResumeText] = useState("")
  const router = useRouter()
  const searchParams = useSearchParams()
  const { user, loading: authLoading } = useAuth()

 const fetchedRef = useRef(false)

useEffect(() => {
  
  if (!authLoading && !fetchedRef.current) {
    fetchedRef.current = true
    fetchJobs()
  }
}, [authLoading])

  const fetchJobs = async () => {
    setLoading(true)
    setError(null)

    try {
      
      let resumeText = ""
      const analysisData = localStorage.getItem("analysisResult")
      if (analysisData) {
        const analysis = JSON.parse(analysisData)
        resumeText = analysis.result?.raw_text || ""
      }

      
      if (!resumeText && user) {
        const { data: resumeAnalyses } = await supabase
          .from("resume_analyses")
          .select("raw_text")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(1)

        if (resumeAnalyses && resumeAnalyses.length > 0) {
          resumeText = resumeAnalyses[0].raw_text || ""
        }
      }

      
      setResumeText(resumeText)

      if (!resumeText) {
        throw new Error("No resume text found")
      }

      
      let email = ""
      let password = ""
      if (user) {
        const { data: profile } = await supabase
          .from("users")
          .select("job_search_email, job_search_password")
          .eq("id", user.id)
          .single()

        if (profile?.job_search_email && profile?.job_search_password) {
          email = profile.job_search_email
          password = profile.job_search_password
        }
      }

      
      const token = await supabase.auth.getSession().then(({ data }) => data.session?.access_token);

     
      const response = await fetch("/api/jobs/scrape", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token && { "Authorization": `Bearer ${token}` }),
        },
        body: JSON.stringify({
          resume_text: resumeText,
          location: "Tunisia", 
          email: email,
          password: password,
          max_jobs: Math.floor(Math.random() * (4 - 2)) + 2,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to fetch jobs")
      }

      const data: JobsResponse = await response.json()
      setJobs(data.jobs)
    } catch (err) {
      console.error("Error fetching jobs:", err)
      setError("Failed to fetch jobs. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const filteredJobs = jobs.filter((job) => {
    const matchesSearch =
      !searchTerm ||
      job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.company.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesLocation = !locationFilter || job.location.toLowerCase().includes(locationFilter.toLowerCase())

    return matchesSearch && matchesLocation
  })

  const totalJobs = filteredJobs.length

  const openJobDetails = (job: Job) => {
    setSelectedJob(job)
    setJobDetailsOpen(true)
  }

  const openQuickApply = (job: Job) => {
    setSelectedJob(job)
    setQuickApplyOpen(true)
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="space-y-8">
        
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => router.back()}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <div className="text-center flex-1">
            <h1 className="text-3xl md:text-4xl font-bold">Job Matches</h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Jobs found based on your resume skills and experience.
            </p>
          </div>
        </div>

        
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="w-5 h-5" />
              Filter Jobs
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search jobs or companies..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Location..."
                  value={locationFilter}
                  onChange={(e) => setLocationFilter(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </CardContent>
        </Card>

       
        <div className="flex items-center justify-between">
          <p className="text-muted-foreground">
            Showing {totalJobs} jobs
          </p>
          {loading && (
            <div className="flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span className="text-sm text-muted-foreground">Loading jobs...</span>
            </div>
          )}
        </div>

       
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredJobs.map((job, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="text-lg">{job.title}</CardTitle>
                  <p className="text-muted-foreground">{job.company}</p>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <MapPin className="w-4 h-4" />
                    {job.location}
                  </div>

                  {job.salary && <div className="text-sm font-medium text-green-600">{job.salary}</div>}

                  <p className="text-sm text-muted-foreground line-clamp-3">{job.about || job.description}</p>

                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => openJobDetails(job)} className="flex-1">
                      View Details
                    </Button>
                    <Button size="sm" onClick={() => openQuickApply(job)} variant="outline">
                      Apply Now
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          {loading && (
            <JobLoading loading={loading}   />
          )}

          {authLoading ? (
            <Card>
              <CardContent className="pt-6 text-center">
                <Loader2 className="w-12 h-12 mx-auto text-muted-foreground mb-4 animate-spin" />
                <p className="text-muted-foreground">Loading authentication...</p>
              </CardContent>
            </Card>
          ) : filteredJobs.length === 0 && !loading ? (
            <Card>
              <CardContent className="pt-6 text-center">
                <Briefcase className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No jobs found matching your criteria</p>
              </CardContent>
            </Card>
          ) : null}
        </div>

        {totalJobs === 0 && !loading && !authLoading && (
          <div className="text-center py-12">
            <Briefcase className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No jobs found</h3>
            <p className="text-muted-foreground">
              Try adjusting your filters or search terms to find more opportunities.
            </p>
          </div>
        )}
      </div>

      
      {selectedJob && (
        <JobDetailsModal
          job={selectedJob}
          open={jobDetailsOpen}
          onOpenChange={setJobDetailsOpen}
          onQuickApply={() => {
            setJobDetailsOpen(false);
            openQuickApply(selectedJob);
          }}
        />
      )}

     
      {selectedJob && (
        <QuickApplyModal
          job={selectedJob}
          open={quickApplyOpen}
          onOpenChange={setQuickApplyOpen}
          resumeText={resumeText}
        />
      )}
    </div>
  )
}

