"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { useRouter } from "next/navigation"
import { Loader2, Brain } from "lucide-react"
import { useAuth } from "@/lib/auth-context"
import { useEffect } from "react"

export default function LoginPage() {
  const [formLoading, setFormLoading] = useState(false)
  const { toast } = useToast()
  const router = useRouter()
  const { signIn, signUp, user, loading: authLoading } = useAuth()

  useEffect(() => {
    
    if (!authLoading && user) {
      
      const searchParams = new URLSearchParams(window.location.search)
      const redirectUrl = searchParams.get("redirect") || "/"
      router.push(redirectUrl)
    }
  }, [user, authLoading, router])

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setFormLoading(true)

    const formData = new FormData(e.currentTarget)
    const email = formData.get("email") as string
    const password = formData.get("password") as string

    const { error } = await signIn(email, password)

    if (error) {
      toast({
        title: "Login failed",
        description: error.message,
        variant: "destructive",
      })
    } else {
      toast({
        title: "Login successful",
        description: "Welcome back!",
      })
      router.push("/")
    }
    setFormLoading(false)
  }

  const handleSignup = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setFormLoading(true)

    const formData = new FormData(e.currentTarget)
    const email = formData.get("email") as string
    const password = formData.get("password") as string
    const confirmPassword = formData.get("confirmPassword") as string
    const jobSearchEmail = formData.get("jobSearchEmail") as string
    const jobSearchPassword = formData.get("jobSearchPassword") as string
    const preferredLocation = formData.get("preferredLocation") as string

    if (password !== confirmPassword) {
      toast({
        title: "Passwords don't match",
        description: "Please make sure your passwords match",
        variant: "destructive",
      })
      setFormLoading(false)
      return
    }

    const { error } = await signUp(email, password, {
      jobSearchEmail,
      jobSearchPassword,
      preferredLocation,
    })

    if (error) {
      toast({
        title: "Signup failed",
        description: error.message,
        variant: "destructive",
      })
    } else {
      toast({
        title: "Signup successful",
        description: "Please check your email to verify your account",
      })
    }
    setFormLoading(false)
  }

  return (
    <div className="container mx-auto py-12 px-4">
      <div className="max-w-md mx-auto">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
              <Brain className="w-6 h-6 text-primary" />
            </div>
          </div>
          <h1 className="text-2xl font-bold">Welcome to Resume AI</h1>
          <p className="text-muted-foreground">Sign in to access your account</p>
        </div>

        <Tabs defaultValue="login" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="login">Login</TabsTrigger>
            <TabsTrigger value="signup">Sign Up</TabsTrigger>
          </TabsList>

          <TabsContent value="login">
            <Card>
              <CardHeader>
                <CardTitle>Login</CardTitle>
                <CardDescription>Enter your credentials to access your account</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="login-email">Email</Label>
                    <Input id="login-email" name="email" type="email" placeholder="Enter your email" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="login-password">Password</Label>
                    <Input
                      id="login-password"
                      name="password"
                      type="password"
                      placeholder="Enter your password"
                      required
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={formLoading || authLoading}>
                    {formLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Login
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="signup">
            <Card>
              <CardHeader>
                <CardTitle>Sign Up</CardTitle>
                <CardDescription>Create a new account to get started</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSignup} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="signup-email">Email</Label>
                    <Input id="signup-email" name="email" type="email" placeholder="Enter your email" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="signup-password">Password</Label>
                    <Input
                      id="signup-password"
                      name="password"
                      type="password"
                      placeholder="Create a password"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirm-password">Confirm Password</Label>
                    <Input
                      id="confirm-password"
                      name="confirmPassword"
                      type="password"
                      placeholder="Confirm your password"
                      required
                    />
                  </div>

                  <div className="pt-4 border-t">
                    <h4 className="text-sm font-medium mb-3 text-muted-foreground">Job Search Credentials</h4>
                    <div className="space-y-3">
                      <div className="space-y-2">
                        <Label htmlFor="job-search-email">LinkedIn/Job Search Email</Label>
                        <Input
                          id="job-search-email"
                          name="jobSearchEmail"
                          type="email"
                          placeholder="Enter your LinkedIn email"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="job-search-password">LinkedIn/Job Search Password</Label>
                        <Input
                          id="job-search-password"
                          name="jobSearchPassword"
                          type="password"
                          placeholder="Enter your LinkedIn password"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="preferred-location">Preferred Job Location</Label>
                        <Input
                          id="preferred-location"
                          name="preferredLocation"
                          type="text"
                          placeholder="e.g., Tunisia, Remote, New York"
                          defaultValue="Tunisia"
                          required
                        />
                      </div>
                    </div>
                  </div>

                  <Button type="submit" className="w-full" disabled={formLoading || authLoading}>
                    {formLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Sign Up
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
