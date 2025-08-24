"use client"

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import { JobMatch } from "@/lib/api"
import { MapPin, Building, Clock, DollarSign, Briefcase, ExternalLink, Zap } from 'lucide-react'

interface JobDetailsModalProps {
  job: JobMatch
  open: boolean
  onOpenChange: (open: boolean) => void
  onQuickApply: () => void
}

export function JobDetailsModal({ job, open, onOpenChange, onQuickApply }: JobDetailsModalProps) {
  const getMatchColor = (score: number) => {
    if (score >= 90) return "bg-green-500"
    if (score >= 75) return "bg-yellow-500"
    return "bg-red-500"
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95vw] sm:max-w-4xl p-0">
        <div className="flex flex-col h-[88vh] sm:h-[75vh]">
          <DialogHeader className="flex-shrink-0 px-4 py-3 border-b">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
              <div className="space-y-2">
                <DialogTitle className="text-xl sm:text-2xl font-bold">
                  <span className="break-words">{job.title}</span>
                </DialogTitle>
                <DialogDescription className="text-base text-gray-700 dark:text-gray-300">
                  <span className="break-words">{job.company}</span>
                </DialogDescription>
              </div>
              <div className="flex items-center gap-2 pr-4 pt-1">
                <div className={`w-3 h-3 rounded-full ${getMatchColor(job.match_score)}`} />
                <span className="text-sm font-medium">
                  {job.match_score}% Match
                </span>
              </div>
            </div>
          </DialogHeader>

          <div className="flex-1 min-h-0">
            <ScrollArea className="h-full pr-4">
              <div className="space-y-6 p-4">
                {/* Job Info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                    <MapPin className="w-4 h-4" />
                    <span className="text-sm break-words">{job.location}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                    <Building className="w-4 h-4" />
                    <span className="text-sm break-words">{job.type}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                    <DollarSign className="w-4 h-4" />
                    <span className="text-sm break-words">{job.salary}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                    <Clock className="w-4 h-4" />
                    <span className="text-sm break-words">{job.posted}</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {job.remote && (
                    <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                      Remote
                    </Badge>
                  )}
                  <Badge variant="outline" className="border-gray-300 text-gray-700 dark:border-gray-600 dark:text-gray-300">
                    {job.type}
                  </Badge>
                </div>

                <Separator className="bg-gray-200 dark:bg-gray-700" />

                {/* Description */}
                <div>
                  <h3 className="text-lg font-semibold mb-3">Job Description</h3>
                  <p className="leading-relaxed whitespace-pre-wrap break-words text-gray-700 dark:text-gray-300">
                    {job.description}
                  </p>
                </div>

                <Separator className="bg-gray-200 dark:bg-gray-700" />

                {/* Requirements */}
                <div>
                  <h3 className="text-lg font-semibold mb-3">Requirements</h3>
                  <ul className="space-y-2">
                    {job.requirements.map((req, index) => (
                      <li key={index} className="flex items-start gap-2 text-gray-700 dark:text-gray-300">
                        <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 flex-shrink-0" />
                        <span className="break-words">{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Separator className="bg-gray-200 dark:bg-gray-700" />

                {/* Benefits */}
                <div>
                  <h3 className="text-lg font-semibold mb-3">Benefits</h3>
                  <div className="flex flex-wrap gap-2">
                    {job.benefits.map((benefit, index) => (
                      <Badge key={index} variant="outline" className="border-gray-300 text-gray-700 dark:border-gray-600 dark:text-gray-300">
                        <span className="break-words">{benefit}</span>
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </ScrollArea>
          </div>

          {/* Actions */}
          <div className="flex gap-3 p-4 border-t flex-shrink-0">
            <Button 
              onClick={onQuickApply}
              className="flex-1 bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:from-purple-700 hover:to-indigo-700"
            >
              <Zap className="w-4 h-4 mr-2" />
              Apply Now
            </Button>
            <Button 
              variant="outline" 
              asChild
              className="border-gray-300 text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              <a href={job.url} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="w-4 h-4 mr-2" />
                View Original
              </a>
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
