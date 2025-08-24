"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { JobMatch } from "@/lib/api"
import { MapPin, Building, Clock, DollarSign, Eye, Zap } from 'lucide-react'

interface JobCardProps {
  job: JobMatch
  onViewDetails: () => void
  onQuickApply: () => void
}

export function JobCard({ job, onViewDetails, onQuickApply }: JobCardProps) {
  const getMatchColor = (score: number) => {
    if (score >= 90) return "bg-green-500"
    if (score >= 75) return "bg-yellow-500"
    return "bg-red-500"
  }

  const getMatchLabel = (score: number) => {
    if (score >= 90) return "Excellent Match"
    if (score >= 75) return "Good Match"
    return "Fair Match"
  }

  return (
    <Card className="h-full flex flex-col hover:shadow-lg transition-all duration-300 group">
      <CardHeader className="flex-shrink-0">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0 pt-1">
            <CardTitle className="text-lg font-semibold truncate group-hover:text-primary transition-colors">
              {job.title}
            </CardTitle>
            <CardDescription className="text-base font-medium text-foreground">
              {job.company}
            </CardDescription>
          </div>
          <div className="flex items-center gap-2 ml-2">
            <div className={`w-2 h-2 rounded-full ${getMatchColor(job.match_score)}`} />
            <span className="text-xs font-medium">{job.match_score}%</span>
          </div>
        </div>
        
        <div className="flex items-center gap-2 mt-2">
          <Badge 
            variant="secondary" 
            className={`text-xs ${
              job.match_score >= 90 
                ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200" 
                : job.match_score >= 75 
                  ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
                  : "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
            }`}
          >
            {getMatchLabel(job.match_score)}
          </Badge>
          {job.remote && (
            <Badge variant="outline" className="text-xs">
              Remote
            </Badge>
          )}
        </div>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col">
        <div className="space-y-3 flex-1">
          <div className="grid grid-cols-2 gap-2 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <MapPin className="w-3 h-3" />
              <span className="truncate">{job.location}</span>
            </div>
            <div className="flex items-center gap-1">
              <Building className="w-3 h-3" />
              <span className="truncate">{job.type}</span>
            </div>
            <div className="flex items-center gap-1">
              <DollarSign className="w-3 h-3" />
              <span className="truncate">{job.salary}</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              <span className="truncate">{job.posted}</span>
            </div>
          </div>

          <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed">
            {job.description}
          </p>

          <div className="flex flex-wrap gap-1">
            {job.requirements.slice(0, 3).map((req, index) => (
              <Badge key={index} variant="outline" className="text-xs">
                {req}
              </Badge>
            ))}
            {job.requirements.length > 3 && (
              <Badge variant="outline" className="text-xs">
                +{job.requirements.length - 3} more
              </Badge>
            )}
          </div>
        </div>

        <div className="flex gap-2 mt-4 pt-4 border-t">
          <Button
            variant="outline"
            size="sm"
            onClick={onViewDetails}
            className="flex-1 text-xs"
          >
            <Eye className="w-3 h-3 mr-1" />
            View Details
          </Button>
          <Button
            size="sm"
            onClick={onQuickApply}
            className="flex-1 text-xs bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90"
          >
            <Zap className="w-3 h-3 mr-1" />
            Apply Now
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
