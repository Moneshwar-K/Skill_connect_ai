"use client"

import { useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  User,
  Brain,
  Target,
  BookOpen,
  Download,
  Mail,
  TrendingUp,
  CheckCircle,
  Clock,
  ExternalLink,
  MessageCircle,
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import ChatBot from "@/components/chat-bot"

interface ResumeData {
  id: string
  name: string
  email: string
  phone: string
  skills: string[]
  experience: string[]
  education: string[]
  projects: string[]
}

interface Analysis {
  strengths: string[]
  weaknesses: string[]
  idealRoles: string[]
  readinessScore: number
}

interface RoadmapItem {
  week: number
  title: string
  description: string
  tasks: string[]
  completed: boolean
}

interface Course {
  title: string
  provider: string
  url: string
  duration: string
  level: string
  category: string
}

export default function Dashboard() {
  const searchParams = useSearchParams()
  const resumeId = searchParams.get("id")
  const { toast } = useToast()

  const [resumeData, setResumeData] = useState<ResumeData | null>(null)
  const [analysis, setAnalysis] = useState<Analysis | null>(null)
  const [roadmap, setRoadmap] = useState<RoadmapItem[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [dreamCompany, setDreamCompany] = useState("")
  const [loading, setLoading] = useState(true)
  const [showChat, setShowChat] = useState(false)

  useEffect(() => {
    if (resumeId) {
      fetchDashboardData()
    }
  }, [resumeId])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)

      // Fetch resume data
      const resumeResponse = await fetch(`/api/resume/${resumeId}`)
      const resumeResult = await resumeResponse.json()
      setResumeData(resumeResult)

      // Fetch analysis
      const analysisResponse = await fetch(`/api/analyze/${resumeId}`)
      const analysisResult = await analysisResponse.json()
      setAnalysis(analysisResult)

      // Fetch roadmap
      const roadmapResponse = await fetch(`/api/roadmap/${resumeId}`)
      const roadmapResult = await roadmapResponse.json()
      setRoadmap(roadmapResult)

      // Fetch courses
      const coursesResponse = await fetch(`/api/courses/${resumeId}`)
      const coursesResult = await coursesResponse.json()
      setCourses(coursesResult)
    } catch (error) {
      toast({
        title: "Error loading dashboard",
        description: "Please try refreshing the page.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const generateRoadmap = async () => {
    if (!dreamCompany.trim()) {
      toast({
        title: "Please enter a dream company",
        description: "We need to know your target company to create a personalized roadmap.",
        variant: "destructive",
      })
      return
    }

    try {
      const response = await fetch("/api/generate-roadmap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resumeId,
          dreamCompany,
          skills: resumeData?.skills || [],
          experience: resumeData?.experience || [],
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to generate roadmap")
      }

      const result = await response.json()
      setRoadmap(result.roadmap || [])
      setCourses(result.courses || [])

      toast({
        title: "Roadmap generated!",
        description: `Personalized roadmap for ${dreamCompany} is ready.`,
      })
    } catch (error) {
      console.error("Roadmap generation error:", error)
      toast({
        title: "Error generating roadmap",
        description: "Please try again later.",
        variant: "destructive",
      })
    }
  }

  const exportToPDF = async () => {
    try {
      const response = await fetch("/api/export-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumeId, roadmap, analysis }),
      })

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `${resumeData?.name || "career"}-roadmap.pdf`
      a.click()

      toast({
        title: "PDF exported successfully!",
        description: "Your career roadmap has been downloaded.",
      })
    } catch (error) {
      toast({
        title: "Export failed",
        description: "Please try again later.",
        variant: "destructive",
      })
    }
  }

  const emailRoadmap = async () => {
    try {
      await fetch("/api/email-roadmap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: resumeData?.email,
          name: resumeData?.name,
          roadmap,
          analysis,
        }),
      })

      toast({
        title: "Email sent!",
        description: "Your career roadmap has been sent to your email.",
      })
    } catch (error) {
      toast({
        title: "Email failed",
        description: "Please try again later.",
        variant: "destructive",
      })
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Brain className="h-12 w-12 text-blue-600 animate-pulse mx-auto mb-4" />
          <p className="text-lg text-gray-600">Analyzing your resume...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Brain className="h-6 w-6 text-blue-600" />
              <h1 className="text-xl font-bold">SkillConnect AI</h1>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="outline" size="sm" onClick={exportToPDF}>
                <Download className="h-4 w-4 mr-2" />
                Export PDF
              </Button>
              <Button variant="outline" size="sm" onClick={emailRoadmap}>
                <Mail className="h-4 w-4 mr-2" />
                Email Roadmap
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Welcome back, {resumeData?.name || "Student"}!</h2>
          <p className="text-gray-600">Here's your personalized career analysis and roadmap</p>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="analysis">Analysis</TabsTrigger>
            <TabsTrigger value="roadmap">Roadmap</TabsTrigger>
            <TabsTrigger value="courses">Courses</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Profile Card */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <User className="h-5 w-5" />
                    <span>Profile</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <p>
                    <strong>Name:</strong> {resumeData?.name}
                  </p>
                  <p>
                    <strong>Email:</strong> {resumeData?.email}
                  </p>
                  <p>
                    <strong>Phone:</strong> {resumeData?.phone}
                  </p>
                </CardContent>
              </Card>

              {/* Readiness Score */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <TrendingUp className="h-5 w-5" />
                    <span>Career Readiness</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-blue-600 mb-2">{analysis?.readinessScore || 0}%</div>
                    <Progress value={analysis?.readinessScore || 0} className="mb-2" />
                    <p className="text-sm text-gray-600">
                      {(analysis?.readinessScore || 0) >= 80
                        ? "Excellent!"
                        : (analysis?.readinessScore || 0) >= 60
                          ? "Good progress"
                          : "Keep improving"}
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Dream Company Input */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Target className="h-5 w-5" />
                    <span>Dream Company</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="company">Target Company</Label>
                    <Input
                      id="company"
                      value={dreamCompany}
                      onChange={(e) => setDreamCompany(e.target.value)}
                      placeholder="e.g., Google, Microsoft"
                    />
                  </div>
                  <Button onClick={generateRoadmap} className="w-full">
                    Generate Roadmap
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Skills Overview */}
            <Card>
              <CardHeader>
                <CardTitle>Skills Overview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {(resumeData?.skills || []).map((skill, index) => (
                    <Badge key={index} variant="secondary">
                      {skill}
                    </Badge>
                  ))}
                  {(!resumeData?.skills || resumeData.skills.length === 0) && (
                    <p className="text-gray-500">No skills data available</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analysis Tab */}
          <TabsContent value="analysis" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-green-600">Strengths</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {(analysis?.strengths || []).map((strength, index) => (
                      <li key={index} className="flex items-start space-x-2">
                        <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                        <span>{strength}</span>
                      </li>
                    ))}
                    {(!analysis?.strengths || analysis.strengths.length === 0) && (
                      <li className="text-gray-500">No strengths analysis available yet</li>
                    )}
                  </ul>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-orange-600">Areas to Improve</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {(analysis?.weaknesses || []).map((weakness, index) => (
                      <li key={index} className="flex items-start space-x-2">
                        <Clock className="h-4 w-4 text-orange-600 mt-0.5 flex-shrink-0" />
                        <span>{weakness}</span>
                      </li>
                    ))}
                    {(!analysis?.weaknesses || analysis.weaknesses.length === 0) && (
                      <li className="text-gray-500">No improvement areas identified yet</li>
                    )}
                  </ul>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Ideal Roles for You</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-3 gap-4">
                  {(analysis?.idealRoles || []).map((role, index) => (
                    <div key={index} className="p-4 bg-blue-50 rounded-lg text-center">
                      <h4 className="font-semibold text-blue-900">{role}</h4>
                    </div>
                  ))}
                  {(!analysis?.idealRoles || analysis.idealRoles.length === 0) && (
                    <div className="col-span-3 text-center text-gray-500 py-8">
                      No ideal roles identified yet. Complete your analysis first.
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Roadmap Tab */}
          <TabsContent value="roadmap" className="space-y-6">
            {(roadmap || []).length > 0 ? (
              <div className="space-y-4">
                {roadmap.map((item, index) => (
                  <Card key={index} className={item.completed ? "bg-green-50 border-green-200" : ""}>
                    <CardHeader>
                      <CardTitle className="flex items-center justify-between">
                        <span>
                          Week {item.week}: {item.title}
                        </span>
                        {item.completed && <CheckCircle className="h-5 w-5 text-green-600" />}
                      </CardTitle>
                      <CardDescription>{item.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-1">
                        {(item.tasks || []).map((task, taskIndex) => (
                          <li key={taskIndex} className="flex items-center space-x-2">
                            <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                            <span>{task}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="text-center py-12">
                  <Target className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Roadmap Yet</h3>
                  <p className="text-gray-600 mb-4">
                    Enter your dream company in the Overview tab to generate a personalized roadmap.
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Courses Tab */}
          <TabsContent value="courses" className="space-y-6">
            {(courses || []).length > 0 ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {courses.map((course, index) => (
                  <Card key={index} className="hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <CardTitle className="text-lg">{course.title}</CardTitle>
                      <CardDescription>
                        <Badge variant="outline" className="mr-2">
                          {course.provider}
                        </Badge>
                        <Badge variant="secondary">{course.level}</Badge>
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2 mb-4">
                        <p className="text-sm text-gray-600">
                          <strong>Duration:</strong> {course.duration}
                        </p>
                        <p className="text-sm text-gray-600">
                          <strong>Category:</strong> {course.category}
                        </p>
                      </div>
                      <Button asChild className="w-full">
                        <a href={course.url} target="_blank" rel="noopener noreferrer">
                          <ExternalLink className="h-4 w-4 mr-2" />
                          Start Course
                        </a>
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="text-center py-12">
                  <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Courses Yet</h3>
                  <p className="text-gray-600 mb-4">Generate a roadmap to get personalized course recommendations.</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Floating Chat Button */}
      <Button
        onClick={() => setShowChat(true)}
        className="fixed bottom-6 right-6 rounded-full w-14 h-14 shadow-lg"
        size="lg"
      >
        <MessageCircle className="h-6 w-6" />
      </Button>

      {/* Chat Bot */}
      {showChat && <ChatBot onClose={() => setShowChat(false)} resumeData={resumeData} analysis={analysis} />}
    </div>
  )
}
