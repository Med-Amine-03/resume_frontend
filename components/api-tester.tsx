"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "resumeapi-beamgderc8aacwdr.canadacentral-01.azurewebsites.net"

export function ApiTester() {
  const [response, setResponse] = useState<string>("")
  const [loading, setLoading] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const { toast } = useToast()

  const testConnection = async () => {
    setLoading(true)
    try {
      const response = await fetch(`${API_BASE_URL}/health`)
      const data = await response.json()
      setResponse(JSON.stringify(data, null, 2))
      toast({
        title: "Connection successful",
        description: "Backend is responding",
      })
    } catch (error) {
      setResponse(`Connection failed: ${error}`)
      toast({
        title: "Connection failed",
        description: "Could not connect to backend",
        variant: "destructive",
      })
    }
    setLoading(false)
  }

  const testAnalyze = async () => {
    if (!file) {
      toast({
        title: "No file selected",
        description: "Please select a file first",
        variant: "destructive",
      })
      return
    }

    setLoading(true)
    const formData = new FormData()
    formData.append("file", file)

    try {
      console.log('Testing analyze endpoint with file:', file.name)
      const response = await fetch(`${API_BASE_URL}/analyze`, {
        method: "POST",
        body: formData,
      })

      console.log('Response status:', response.status)
      const data = await response.json()
      console.log('Response data:', data)
      
      setResponse(JSON.stringify(data, null, 2))
      
      if (response.ok) {
        toast({
          title: "Analysis successful",
          description: "Your backend returned data successfully",
        })
      } else {
        toast({
          title: "Analysis failed",
          description: `Backend returned error: ${response.status}`,
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error('Test analyze error:', error)
      setResponse(`Analysis failed: ${error}`)
      toast({
        title: "Analysis failed",
        description: "Could not analyze file",
        variant: "destructive",
      })
    }
    setLoading(false)
  }

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle>API Tester</CardTitle>
        <div className="flex items-center gap-2">
          <Badge variant="outline">Backend URL: {API_BASE_URL}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Button onClick={testConnection} disabled={loading}>
            Test Connection
          </Button>
          <div className="flex items-center gap-2">
            <input
              type="file"
              accept=".pdf,.doc,.docx"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="text-sm"
            />
            <Button onClick={testAnalyze} disabled={loading || !file}>
              Test Analyze
            </Button>
          </div>
        </div>
        
        <div>
          <label className="text-sm font-medium">Backend Response:</label>
          <Textarea
            value={response}
            readOnly
            className="mt-2 min-h-[300px] font-mono text-xs"
            placeholder="Response will appear here..."
          />
        </div>
      </CardContent>
    </Card>
  )
}
