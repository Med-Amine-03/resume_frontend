import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { AlertCircle, CheckCircle, Lightbulb } from 'lucide-react'

interface AnalysisCardProps {
  analysis: {
    overall_score: number
    sections: {
      content: number
      formatting: number
      ats: number
      keywords: number
    }
    improvements: Array<{
      type: "critical" | "warning" | "suggestion"
      title: string
      description: string
      impact: "High" | "Medium" | "Low"
    }>
    summary: string
    skills: string[]
  }
}

export function AnalysisCard({ analysis }: AnalysisCardProps) {
  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600 dark:text-green-400"
    if (score >= 60) return "text-yellow-600 dark:text-yellow-400"
    return "text-red-600 dark:text-red-400"
  }

  const getImprovementIcon = (type: "critical" | "warning" | "suggestion") => {
    switch (type) {
      case "critical":
        return <AlertCircle className="w-4 h-4 text-red-500" />
      case "warning":
        return <AlertCircle className="w-4 h-4 text-yellow-500" />
      case "suggestion":
        return <Lightbulb className="w-4 h-4 text-blue-500" />
    }
  }

  return (
    <div className="space-y-4">
      {/* Overall Score */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Overall Score</span>
            <span className={`text-3xl font-bold ${getScoreColor(analysis.overall_score)}`}>
              {analysis.overall_score}%
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Progress value={analysis.overall_score} className="h-3" />
        </CardContent>
      </Card>

      {/* Section Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle>Section Breakdown</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {Object.entries(analysis.sections).map(([key, value]) => (
            <div key={key} className="flex items-center justify-between">
              <span className="capitalize text-sm font-medium">
                {key.replace(/_/g, ' ')}
              </span>
              <div className="flex items-center gap-2">
                <Progress value={value} className="w-20 h-2" />
                <span className="text-sm font-semibold w-8">{value}%</span>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Improvements */}
      <Card>
        <CardHeader>
          <CardTitle>Key Improvements</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {analysis.improvements.length > 0 ? (
            analysis.improvements.slice(0, 3).map((improvement, index) => (
              <div key={index} className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
                {getImprovementIcon(improvement.type)}
                <div className="flex-1">
                  <h4 className="font-semibold text-sm">{improvement.title}</h4>
                  <p className="text-xs text-muted-foreground mt-1">
                    {improvement.description}
                  </p>
                  <Badge variant="outline" className="mt-2 text-xs">
                    {improvement.impact} Impact
                  </Badge>
                </div>
              </div>
            ))
          ) : (
            <div className="flex items-center gap-2 text-green-600 dark:text-green-400">
              <CheckCircle className="w-4 h-4" />
              <span className="text-sm">No major improvements needed!</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Skills */}
      <Card>
        <CardHeader>
          <CardTitle>Extracted Skills</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {analysis.skills.slice(0, 10).map((skill, index) => (
              <Badge key={index} variant="secondary" className="text-xs">
                {skill}
              </Badge>
            ))}
            {analysis.skills.length > 10 && (
              <Badge variant="outline" className="text-xs">
                +{analysis.skills.length - 10} more
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
