"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Map, Target, Clock, CheckCircle, ArrowRight, ArrowLeft, Plus, Filter, User, ExternalLink } from "lucide-react"
import Link from "next/link"

interface ResumeData {
  id: string
  name: string
  email: string
  phone: string
  degree: string
  experience: string
  hardSkills: string[]
  softSkills: string[]
  projects: string[]
}

interface RoadmapStep {
  id: string
  title: string
  description: string
  duration: string
  resources: Array<{
    title: string
    url: string
    platform: string
  }>
  completed: boolean
  difficulty: "Beginner" | "Intermediate" | "Advanced"
}

interface Roadmap {
  id: string
  title: string
  description: string
  studentName: string
  targetRole: string
  currentLevel: string
  estimatedDuration: string
  progress: number
  steps: RoadmapStep[]
  createdAt: Date
  skills: string[]
  candidateId: string
}

export default function RoadmapsPage() {
  const [roadmaps, setRoadmaps] = useState<Roadmap[]>([])
  const [candidates, setCandidates] = useState<ResumeData[]>([])
  const [selectedRoadmap, setSelectedRoadmap] = useState<Roadmap | null>(null)
  const [selectedCandidate, setSelectedCandidate] = useState<string>("")
  const [targetRole, setTargetRole] = useState<string>("")
  const [isGenerating, setIsGenerating] = useState(false)
  const [filter, setFilter] = useState<"all" | "in-progress" | "completed">("all")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = () => {
    const resumeData = JSON.parse(localStorage.getItem("resumeData") || "[]") as ResumeData[]
    const roadmapData = JSON.parse(localStorage.getItem("roadmapData") || "[]") as Roadmap[]

    setCandidates(resumeData)
    setRoadmaps(roadmapData)
    setLoading(false)
  }

  const generateRoadmap = async (candidateId: string, role: string): Promise<Roadmap> => {
    const candidate = candidates.find((c) => c.id === candidateId)!

    // Generate roadmap based on candidate's current skills and target role
    const roadmapTemplates: Record<string, Partial<Roadmap>> = {
      "Frontend Developer": {
        title: `Frontend Developer Roadmap for ${candidate.name}`,
        description: `Personalized path to become a professional frontend developer based on current skills: ${candidate.hardSkills.slice(0, 3).join(", ")}`,
        estimatedDuration: "4-6 months",
        steps: [
          {
            id: "1",
            title: "Strengthen Core Web Technologies",
            description: `Build upon your existing skills in ${candidate.hardSkills.filter((s) => ["HTML", "CSS", "JavaScript"].includes(s)).join(", ") || "web fundamentals"}`,
            duration: "3-4 weeks",
            resources: [
              { title: "Advanced JavaScript Concepts", url: "https://javascript.info", platform: "JavaScript.info" },
              { title: "CSS Grid and Flexbox Mastery", url: "https://cssgrid.io", platform: "CSS Grid" },
              { title: "Modern HTML5 Features", url: "https://developer.mozilla.org", platform: "MDN" },
            ],
            completed: false,
            difficulty: "Intermediate" as const,
          },
          {
            id: "2",
            title: "Master React Development",
            description: candidate.hardSkills.includes("React")
              ? "Advance your React skills with hooks, context, and performance optimization"
              : "Learn React from fundamentals to advanced concepts",
            duration: "4-5 weeks",
            resources: [
              { title: "React - The Complete Guide", url: "https://react.dev", platform: "React.dev" },
              { title: "React Hooks in Depth", url: "https://usehooks.com", platform: "useHooks" },
              { title: "React Performance Optimization", url: "https://kentcdodds.com", platform: "Kent C. Dodds" },
            ],
            completed: false,
            difficulty: "Advanced" as const,
          },
          {
            id: "3",
            title: "Build Portfolio Projects",
            description: `Create 2-3 impressive projects showcasing your ${candidate.hardSkills.slice(0, 4).join(", ")} skills`,
            duration: "6-8 weeks",
            resources: [
              { title: "Frontend Mentor Challenges", url: "https://frontendmentor.io", platform: "Frontend Mentor" },
              { title: "React Project Ideas", url: "https://github.com", platform: "GitHub" },
              { title: "Portfolio Inspiration", url: "https://dribbble.com", platform: "Dribbble" },
            ],
            completed: false,
            difficulty: "Intermediate" as const,
          },
          {
            id: "4",
            title: "Deployment and DevOps Basics",
            description: "Learn modern deployment strategies and basic DevOps practices",
            duration: "2-3 weeks",
            resources: [
              { title: "Vercel Deployment Guide", url: "https://vercel.com", platform: "Vercel" },
              { title: "GitHub Actions CI/CD", url: "https://github.com", platform: "GitHub" },
              { title: "Docker for Frontend Developers", url: "https://docker.com", platform: "Docker" },
            ],
            completed: false,
            difficulty: "Intermediate" as const,
          },
        ],
      },
      "Full Stack Developer": {
        title: `Full Stack Developer Roadmap for ${candidate.name}`,
        description: `Comprehensive path covering frontend, backend, and databases based on your ${candidate.hardSkills.slice(0, 3).join(", ")} background`,
        estimatedDuration: "6-8 months",
        steps: [
          {
            id: "1",
            title: "Frontend Mastery",
            description: `Enhance your frontend skills beyond ${candidate.hardSkills.filter((s) => ["React", "JavaScript", "HTML", "CSS"].includes(s)).join(", ") || "basic web technologies"}`,
            duration: "6-8 weeks",
            resources: [
              { title: "Advanced React Patterns", url: "https://react.dev", platform: "React.dev" },
              { title: "TypeScript for React", url: "https://typescriptlang.org", platform: "TypeScript" },
              { title: "State Management with Redux", url: "https://redux.js.org", platform: "Redux" },
            ],
            completed: false,
            difficulty: "Intermediate" as const,
          },
          {
            id: "2",
            title: "Backend Development",
            description: candidate.hardSkills.includes("Node.js")
              ? "Advance your Node.js skills with Express, databases, and API design"
              : "Learn backend development with Node.js and Express",
            duration: "6-8 weeks",
            resources: [
              { title: "Node.js Complete Guide", url: "https://nodejs.org", platform: "Node.js" },
              { title: "Express.js Fundamentals", url: "https://expressjs.com", platform: "Express" },
              { title: "RESTful API Design", url: "https://restfulapi.net", platform: "REST API" },
            ],
            completed: false,
            difficulty: "Intermediate" as const,
          },
          {
            id: "3",
            title: "Database Design and Management",
            description:
              candidate.hardSkills.includes("SQL") || candidate.hardSkills.includes("MongoDB")
                ? "Advanced database concepts and optimization"
                : "Learn database fundamentals and design principles",
            duration: "4-6 weeks",
            resources: [
              { title: "Database Design Course", url: "https://coursera.org", platform: "Coursera" },
              { title: "MongoDB University", url: "https://university.mongodb.com", platform: "MongoDB" },
              { title: "PostgreSQL Tutorial", url: "https://postgresql.org", platform: "PostgreSQL" },
            ],
            completed: false,
            difficulty: "Advanced" as const,
          },
          {
            id: "4",
            title: "Full Stack Project",
            description: "Build a complete full-stack application showcasing all your skills",
            duration: "8-10 weeks",
            resources: [
              { title: "MERN Stack Tutorial", url: "https://mongodb.com", platform: "MongoDB" },
              { title: "Full Stack Open", url: "https://fullstackopen.com", platform: "University of Helsinki" },
              { title: "Deployment Strategies", url: "https://heroku.com", platform: "Heroku" },
            ],
            completed: false,
            difficulty: "Advanced" as const,
          },
        ],
      },
      "Backend Developer": {
        title: `Backend Developer Roadmap for ${candidate.name}`,
        description: `Server-side development path leveraging your ${candidate.hardSkills.slice(0, 3).join(", ")} experience`,
        estimatedDuration: "5-7 months",
        steps: [
          {
            id: "1",
            title: "Server-Side Programming",
            description:
              candidate.hardSkills.includes("Node.js") || candidate.hardSkills.includes("Python")
                ? "Advanced server-side concepts and frameworks"
                : "Learn server-side programming fundamentals",
            duration: "4-6 weeks",
            resources: [
              { title: "Node.js Advanced Concepts", url: "https://nodejs.org", platform: "Node.js" },
              { title: "Python for Backend", url: "https://python.org", platform: "Python" },
              { title: "Java Spring Boot", url: "https://spring.io", platform: "Spring" },
            ],
            completed: false,
            difficulty: "Intermediate" as const,
          },
          {
            id: "2",
            title: "API Development and Design",
            description: "Master RESTful APIs, GraphQL, and API security",
            duration: "4-5 weeks",
            resources: [
              { title: "API Design Best Practices", url: "https://restfulapi.net", platform: "REST API" },
              { title: "GraphQL Complete Guide", url: "https://graphql.org", platform: "GraphQL" },
              { title: "API Security Fundamentals", url: "https://owasp.org", platform: "OWASP" },
            ],
            completed: false,
            difficulty: "Advanced" as const,
          },
          {
            id: "3",
            title: "Database Architecture",
            description: "Advanced database design, optimization, and scaling",
            duration: "5-6 weeks",
            resources: [
              { title: "Database System Concepts", url: "https://db-book.com", platform: "Academic" },
              { title: "Redis for Caching", url: "https://redis.io", platform: "Redis" },
              {
                title: "Database Scaling Strategies",
                url: "https://highscalability.com",
                platform: "High Scalability",
              },
            ],
            completed: false,
            difficulty: "Advanced" as const,
          },
          {
            id: "4",
            title: "DevOps and Deployment",
            description: "Learn containerization, CI/CD, and cloud deployment",
            duration: "4-5 weeks",
            resources: [
              { title: "Docker Mastery", url: "https://docker.com", platform: "Docker" },
              { title: "Kubernetes Basics", url: "https://kubernetes.io", platform: "Kubernetes" },
              { title: "AWS for Developers", url: "https://aws.amazon.com", platform: "AWS" },
            ],
            completed: false,
            difficulty: "Advanced" as const,
          },
        ],
      },
    }

    const template = roadmapTemplates[role] || roadmapTemplates["Frontend Developer"]

    return {
      id: Date.now().toString(),
      title: template.title!,
      description: template.description!,
      studentName: candidate.name,
      targetRole: role,
      currentLevel: candidate.experience,
      estimatedDuration: template.estimatedDuration!,
      progress: 0,
      steps: template.steps!,
      createdAt: new Date(),
      skills: candidate.hardSkills,
      candidateId: candidate.id,
    }
  }

  const filteredRoadmaps = roadmaps.filter((roadmap) => {
    if (filter === "in-progress") return roadmap.progress > 0 && roadmap.progress < 100
    if (filter === "completed") return roadmap.progress === 100
    return true
  })

  const handleGenerateRoadmap = async () => {
    if (!selectedCandidate || !targetRole) {
      alert("Please select a candidate and target role")
      return
    }

    setIsGenerating(true)
    try {
      await new Promise((resolve) => setTimeout(resolve, 2000))
      const newRoadmap = await generateRoadmap(selectedCandidate, targetRole)

      const updatedRoadmaps = [...roadmaps, newRoadmap]
      setRoadmaps(updatedRoadmaps)
      localStorage.setItem("roadmapData", JSON.stringify(updatedRoadmaps))

      setSelectedCandidate("")
      setTargetRole("")
    } catch (error) {
      console.error("Failed to generate roadmap:", error)
    } finally {
      setIsGenerating(false)
    }
  }

  const toggleStepCompletion = (roadmapId: string, stepId: string) => {
    const updatedRoadmaps = roadmaps.map((roadmap) => {
      if (roadmap.id === roadmapId) {
        const updatedSteps = roadmap.steps.map((step) =>
          step.id === stepId ? { ...step, completed: !step.completed } : step,
        )
        const completedSteps = updatedSteps.filter((step) => step.completed).length
        const progress = Math.round((completedSteps / updatedSteps.length) * 100)

        return { ...roadmap, steps: updatedSteps, progress }
      }
      return roadmap
    })

    setRoadmaps(updatedRoadmaps)
    localStorage.setItem("roadmapData", JSON.stringify(updatedRoadmaps))
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100 flex items-center justify-center">
        <div className="text-center">
          <Map className="h-12 w-12 text-purple-600 animate-pulse mx-auto mb-4" />
          <p className="text-lg text-gray-600">Loading roadmaps...</p>
        </div>
      </div>
    )
  }

  if (selectedRoadmap) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100">
        <div className="container mx-auto p-6 max-w-4xl">
          <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
              <Button variant="outline" onClick={() => setSelectedRoadmap(null)}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Roadmaps
              </Button>
              <div className="flex items-center gap-2">
                <Badge variant="secondary">{selectedRoadmap.progress}% Complete</Badge>
              </div>
            </div>

            {/* Roadmap Details */}
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <CardTitle className="text-2xl">{selectedRoadmap.title}</CardTitle>
                    <p className="text-muted-foreground">{selectedRoadmap.description}</p>
                    <div className="flex items-center gap-4 text-sm">
                      <span className="flex items-center gap-1">
                        <User className="h-4 w-4" />
                        {selectedRoadmap.studentName}
                      </span>
                      <span className="flex items-center gap-1">
                        <Target className="h-4 w-4" />
                        {selectedRoadmap.targetRole}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        {selectedRoadmap.estimatedDuration}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-primary">{selectedRoadmap.progress}%</div>
                    <Progress value={selectedRoadmap.progress} className="w-32 mt-2" />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <p className="text-sm font-medium">Based on current skills:</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedRoadmap.skills.map((skill, index) => (
                      <Badge key={index} variant="outline">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Steps */}
            <div className="space-y-4">
              {selectedRoadmap.steps.map((step, index) => (
                <Card
                  key={step.id}
                  className={`transition-all ${step.completed ? "bg-green-50 border-green-200" : ""}`}
                >
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0">
                        <button
                          onClick={() => toggleStepCompletion(selectedRoadmap.id, step.id)}
                          className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-colors ${
                            step.completed
                              ? "bg-green-500 border-green-500 text-white"
                              : "border-gray-300 hover:border-green-500"
                          }`}
                        >
                          {step.completed && <CheckCircle className="h-4 w-4" />}
                        </button>
                      </div>

                      <div className="flex-1 space-y-3">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3
                              className={`font-semibold ${step.completed ? "line-through text-muted-foreground" : ""}`}
                            >
                              {step.title}
                            </h3>
                            <p className="text-muted-foreground text-sm">{step.description}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge
                              variant={
                                step.difficulty === "Beginner"
                                  ? "secondary"
                                  : step.difficulty === "Intermediate"
                                    ? "default"
                                    : "destructive"
                              }
                            >
                              {step.difficulty}
                            </Badge>
                            <span className="text-sm text-muted-foreground">{step.duration}</span>
                          </div>
                        </div>

                        <div>
                          <p className="text-sm font-medium mb-2">Recommended Resources:</p>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                            {step.resources.map((resource, idx) => (
                              <div key={idx} className="flex items-center gap-2 p-2 bg-blue-50 rounded text-sm">
                                <ExternalLink className="h-3 w-3 text-blue-600" />
                                <span className="font-medium flex-1">{resource.title}</span>
                                <Badge variant="outline" className="text-xs">
                                  {resource.platform}
                                </Badge>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (candidates.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100">
        <div className="container mx-auto p-6 max-w-6xl">
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Button variant="outline" size="sm" asChild>
                  <Link href="/">
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back
                  </Link>
                </Button>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-gradient-to-r from-purple-500 to-pink-600 rounded-full">
                    <Map className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold">Learning Roadmaps</h1>
                    <p className="text-muted-foreground">
                      Personalized career development paths with course recommendations
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <Card className="text-center py-12">
              <CardContent>
                <Map className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No candidates available</h3>
                <p className="text-muted-foreground mb-4">
                  Upload some resumes first to generate personalized roadmaps
                </p>
                <Button asChild>
                  <Link href="/upload-resumes">Upload Resumes</Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100">
      <div className="container mx-auto p-6 max-w-6xl">
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm" asChild>
                <Link href="/">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back
                </Link>
              </Button>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-r from-purple-500 to-pink-600 rounded-full">
                  <Map className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold">Learning Roadmaps</h1>
                  <p className="text-muted-foreground">
                    Personalized career development paths with course recommendations
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Generate New Roadmap */}
          <Card>
            <CardHeader>
              <CardTitle>Generate New Roadmap</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Select Candidate</label>
                  <Select value={selectedCandidate} onValueChange={setSelectedCandidate}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose a candidate..." />
                    </SelectTrigger>
                    <SelectContent>
                      {candidates.map((candidate) => (
                        <SelectItem key={candidate.id} value={candidate.id}>
                          {candidate.name} - {candidate.experience}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Target Role</label>
                  <Select value={targetRole} onValueChange={setTargetRole}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose target role..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Frontend Developer">Frontend Developer</SelectItem>
                      <SelectItem value="Backend Developer">Backend Developer</SelectItem>
                      <SelectItem value="Full Stack Developer">Full Stack Developer</SelectItem>
                      <SelectItem value="Data Scientist">Data Scientist</SelectItem>
                      <SelectItem value="DevOps Engineer">DevOps Engineer</SelectItem>
                      <SelectItem value="Mobile Developer">Mobile Developer</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              {selectedCandidate && (
                <div className="p-4 bg-blue-50 rounded-lg">
                  <p className="text-sm font-medium mb-2">Candidate Skills:</p>
                  <div className="flex flex-wrap gap-1">
                    {candidates
                      .find((c) => c.id === selectedCandidate)
                      ?.hardSkills.slice(0, 8)
                      .map((skill, index) => (
                        <Badge key={index} variant="secondary" className="text-xs">
                          {skill}
                        </Badge>
                      ))}
                  </div>
                </div>
              )}
              <Button onClick={handleGenerateRoadmap} disabled={isGenerating || !selectedCandidate || !targetRole}>
                <Plus className="h-4 w-4 mr-2" />
                {isGenerating ? "Generating..." : "Generate Roadmap"}
              </Button>
            </CardContent>
          </Card>

          {/* Filters */}
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <Button variant={filter === "all" ? "default" : "outline"} size="sm" onClick={() => setFilter("all")}>
              All Roadmaps
            </Button>
            <Button
              variant={filter === "in-progress" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter("in-progress")}
            >
              In Progress
            </Button>
            <Button
              variant={filter === "completed" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter("completed")}
            >
              Completed
            </Button>
          </div>

          {/* Roadmaps Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRoadmaps.map((roadmap) => (
              <Card key={roadmap.id} className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <CardTitle className="text-lg line-clamp-2">{roadmap.title}</CardTitle>
                      <p className="text-sm text-muted-foreground">for {roadmap.studentName}</p>
                    </div>
                    <Badge variant={roadmap.progress === 100 ? "default" : "secondary"}>{roadmap.progress}%</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Progress value={roadmap.progress} className="w-full" />

                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm">
                      <Target className="h-4 w-4 text-muted-foreground" />
                      <span>{roadmap.targetRole}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span>{roadmap.estimatedDuration}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {roadmap.skills.slice(0, 3).map((skill, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {skill}
                      </Badge>
                    ))}
                    {roadmap.skills.length > 3 && (
                      <Badge variant="outline" className="text-xs">
                        +{roadmap.skills.length - 3} more
                      </Badge>
                    )}
                  </div>

                  <Button className="w-full group-hover:bg-primary" onClick={() => setSelectedRoadmap(roadmap)}>
                    View Roadmap
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          {filteredRoadmaps.length === 0 && roadmaps.length > 0 && (
            <Card className="text-center py-12">
              <CardContent>
                <Map className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No roadmaps found</h3>
                <p className="text-muted-foreground mb-4">No {filter.replace("-", " ")} roadmaps available</p>
              </CardContent>
            </Card>
          )}

          {roadmaps.length === 0 && (
            <Card className="text-center py-12">
              <CardContent>
                <Map className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No roadmaps yet</h3>
                <p className="text-muted-foreground mb-4">Generate your first personalized learning roadmap</p>
                <Button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
                  <Plus className="h-4 w-4 mr-2" />
                  Generate Roadmap
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
