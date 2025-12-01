"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import {
  Brain,
  Upload,
  Users,
  Building,
  BarChart3,
  Target,
  Map,
  MessageCircle,
  TrendingUp,
  CheckCircle,
  ArrowRight,
  FileText,
  Briefcase,
  User,
} from "lucide-react"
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

interface JobRequirement {
  id: string
  title: string
  company: string
  requiredSkills: string[]
  experienceLevel: string
  location: string
  salary: string
}

interface DashboardStats {
  totalCandidates: number
  totalJobs: number
  totalSkills: number
  totalMatches: number
  topSkills: Array<{ skill: string; count: number }>
  recentCandidates: ResumeData[]
  recentJobs: JobRequirement[]
}

export default function HomePage() {
  const [stats, setStats] = useState<DashboardStats>({
    totalCandidates: 0,
    totalJobs: 0,
    totalSkills: 0,
    totalMatches: 0,
    topSkills: [],
    recentCandidates: [],
    recentJobs: [],
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDashboardStats()
  }, [])

  const loadDashboardStats = () => {
    try {
      const resumeData: ResumeData[] = JSON.parse(localStorage.getItem("resumeData") || "[]")
      const jobData: JobRequirement[] = JSON.parse(localStorage.getItem("jobRequirements") || "[]")

      // Calculate skills statistics
      const allSkills = resumeData.flatMap((candidate) => candidate.hardSkills)
      const skillCounts = allSkills.reduce(
        (acc, skill) => {
          acc[skill] = (acc[skill] || 0) + 1
          return acc
        },
        {} as Record<string, number>,
      )

      const topSkills = Object.entries(skillCounts)
        .map(([skill, count]) => ({ skill, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5)

      const uniqueSkills = new Set(allSkills).size
      const totalMatches = resumeData.length * jobData.length

      setStats({
        totalCandidates: resumeData.length,
        totalJobs: jobData.length,
        totalSkills: uniqueSkills,
        totalMatches: totalMatches,
        topSkills: topSkills,
        recentCandidates: resumeData.slice(-3),
        recentJobs: jobData.slice(-3),
      })
    } catch (error) {
      console.error("Error loading dashboard stats:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <Brain className="h-12 w-12 text-blue-600 animate-pulse mx-auto mb-4" />
          <p className="text-lg text-gray-600">Loading SkillConnect AI...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full">
                <Brain className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">SkillConnect AI</h1>
                <p className="text-sm text-gray-600">AI-Powered Career Guidance Platform</p>
              </div>
            </div>

            {/* Dynamic Navigation */}
            <nav className="hidden md:flex items-center space-x-4">
              <Button variant="ghost" size="sm" asChild>
                <Link href="/upload-resumes" className="flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  <span>Candidates ({stats.totalCandidates})</span>
                </Link>
              </Button>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/skill-analysis" className="flex items-center gap-2">
                  <BarChart3 className="h-4 w-4" />
                  <span>Skills Analysis</span>
                </Link>
              </Button>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/matches" className="flex items-center gap-2">
                  <Target className="h-4 w-4" />
                  <span>Job Matches ({stats.totalMatches})</span>
                </Link>
              </Button>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/roadmaps" className="flex items-center gap-2">
                  <Map className="h-4 w-4" />
                  <span>Roadmaps</span>
                </Link>
              </Button>
            </nav>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">Transform Your Career with AI-Powered Insights</h2>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Upload resumes, analyze skills, match candidates with jobs, and create personalized learning roadmaps using
            advanced AI technology.
          </p>

          {stats.totalCandidates === 0 ? (
            <Button
              size="lg"
              asChild
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
            >
              <Link href="/upload-resumes">
                <Upload className="h-5 w-5 mr-2" />
                Get Started - Upload Resumes
              </Link>
            </Button>
          ) : (
            <div className="flex justify-center gap-4">
              <Button size="lg" asChild>
                <Link href="/matches">
                  <Target className="h-5 w-5 mr-2" />
                  View Job Matches
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/chatbot">
                  <MessageCircle className="h-5 w-5 mr-2" />
                  AI Career Advisor
                </Link>
              </Button>
            </div>
          )}
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100">Total Candidates</p>
                  <p className="text-3xl font-bold">{stats.totalCandidates}</p>
                </div>
                <Users className="h-8 w-8 text-blue-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-100">Job Requirements</p>
                  <p className="text-3xl font-bold">{stats.totalJobs}</p>
                </div>
                <Building className="h-8 w-8 text-green-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-100">Unique Skills</p>
                  <p className="text-3xl font-bold">{stats.totalSkills}</p>
                </div>
                <BarChart3 className="h-8 w-8 text-purple-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-orange-100">Potential Matches</p>
                  <p className="text-3xl font-bold">{stats.totalMatches}</p>
                </div>
                <Target className="h-8 w-8 text-orange-200" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Features */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-blue-600" />
                Quick Actions
              </CardTitle>
              <CardDescription>Get started with key platform features</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button asChild className="w-full justify-start h-auto p-4">
                <Link href="/upload-resumes">
                  <div className="flex items-center gap-3">
                    <Upload className="h-6 w-6" />
                    <div className="text-left">
                      <p className="font-medium">Upload Resumes</p>
                      <p className="text-sm opacity-75">AI-powered resume parsing and skill extraction</p>
                    </div>
                  </div>
                </Link>
              </Button>

              <Button asChild variant="outline" className="w-full justify-start h-auto p-4 bg-transparent">
                <Link href="/job-requirements">
                  <div className="flex items-center gap-3">
                    <Building className="h-6 w-6" />
                    <div className="text-left">
                      <p className="font-medium">Add Job Requirements</p>
                      <p className="text-sm opacity-75">Manual entry or PDF upload for job postings</p>
                    </div>
                  </div>
                </Link>
              </Button>

              <Button asChild variant="outline" className="w-full justify-start h-auto p-4 bg-transparent">
                <Link href="/skill-analysis">
                  <div className="flex items-center gap-3">
                    <BarChart3 className="h-6 w-6" />
                    <div className="text-left">
                      <p className="font-medium">Skill Gap Analysis</p>
                      <p className="text-sm opacity-75">Identify training opportunities and market trends</p>
                    </div>
                  </div>
                </Link>
              </Button>

              <Button asChild variant="outline" className="w-full justify-start h-auto p-4 bg-transparent">
                <Link href="/chatbot">
                  <div className="flex items-center gap-3">
                    <MessageCircle className="h-6 w-6" />
                    <div className="text-left">
                      <p className="font-medium">AI Career Advisor</p>
                      <p className="text-sm opacity-75">Get personalized career guidance and insights</p>
                    </div>
                  </div>
                </Link>
              </Button>
            </CardContent>
          </Card>

          {/* Top Skills */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-green-600" />
                Top Skills in Candidate Pool
              </CardTitle>
              <CardDescription>Most common skills across all uploaded resumes</CardDescription>
            </CardHeader>
            <CardContent>
              {stats.topSkills.length > 0 ? (
                <div className="space-y-4">
                  {stats.topSkills.map((skillData, index) => (
                    <div key={index} className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="font-medium">
                          #{index + 1} {skillData.skill}
                        </span>
                        <span className="text-sm text-muted-foreground">{skillData.count} candidates</span>
                      </div>
                      <Progress value={(skillData.count / stats.totalCandidates) * 100} className="h-2" />
                    </div>
                  ))}
                  <Button asChild variant="outline" className="w-full mt-4 bg-transparent">
                    <Link href="/skill-analysis">
                      View Detailed Analysis
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </Link>
                  </Button>
                </div>
              ) : (
                <div className="text-center py-8">
                  <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground mb-4">No skill data available yet</p>
                  <Button asChild>
                    <Link href="/upload-resumes">Upload Resumes to See Skills</Link>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Candidates */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-blue-600" />
                Recent Candidates
              </CardTitle>
              <CardDescription>Latest uploaded resumes</CardDescription>
            </CardHeader>
            <CardContent>
              {stats.recentCandidates.length > 0 ? (
                <div className="space-y-4">
                  {stats.recentCandidates.map((candidate) => (
                    <div key={candidate.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <User className="h-5 w-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="font-medium">{candidate.name}</p>
                          <p className="text-sm text-muted-foreground">{candidate.experience}</p>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {candidate.hardSkills.slice(0, 2).map((skill, index) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            {skill}
                          </Badge>
                        ))}
                        {candidate.hardSkills.length > 2 && (
                          <Badge variant="outline" className="text-xs">
                            +{candidate.hardSkills.length - 2}
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))}
                  <Button asChild variant="outline" className="w-full bg-transparent">
                    <Link href="/upload-resumes">
                      View All Candidates
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </Link>
                  </Button>
                </div>
              ) : (
                <div className="text-center py-8">
                  <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground mb-4">No candidates uploaded yet</p>
                  <Button asChild>
                    <Link href="/upload-resumes">Upload First Resume</Link>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent Jobs */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="h-5 w-5 text-green-600" />
                Recent Job Requirements
              </CardTitle>
              <CardDescription>Latest job postings added</CardDescription>
            </CardHeader>
            <CardContent>
              {stats.recentJobs.length > 0 ? (
                <div className="space-y-4">
                  {stats.recentJobs.map((job) => (
                    <div key={job.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                          <Building className="h-5 w-5 text-green-600" />
                        </div>
                        <div>
                          <p className="font-medium">{job.title}</p>
                          <p className="text-sm text-muted-foreground">{job.company}</p>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {job.requiredSkills.slice(0, 2).map((skill, index) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            {skill}
                          </Badge>
                        ))}
                        {job.requiredSkills.length > 2 && (
                          <Badge variant="outline" className="text-xs">
                            +{job.requiredSkills.length - 2}
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))}
                  <Button asChild variant="outline" className="w-full bg-transparent">
                    <Link href="/job-requirements">
                      View All Jobs
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </Link>
                  </Button>
                </div>
              ) : (
                <div className="text-center py-8">
                  <Building className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground mb-4">No job requirements added yet</p>
                  <Button asChild>
                    <Link href="/job-requirements">Add First Job</Link>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Platform Features */}
        <div className="mt-16">
          <div className="text-center mb-12">
            <h3 className="text-3xl font-bold text-gray-900 mb-4">Platform Features</h3>
            <p className="text-lg text-gray-600">Everything you need for AI-powered career guidance</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="text-center hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Brain className="h-6 w-6 text-blue-600" />
                </div>
                <h4 className="text-xl font-semibold mb-2">AI Resume Parsing</h4>
                <p className="text-gray-600 mb-4">
                  Automatically extract skills, experience, and education from PDF resumes using advanced AI.
                </p>
                <Button asChild variant="outline">
                  <Link href="/upload-resumes">Try Now</Link>
                </Button>
              </CardContent>
            </Card>

            <Card className="text-center hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Target className="h-6 w-6 text-green-600" />
                </div>
                <h4 className="text-xl font-semibold mb-2">Smart Job Matching</h4>
                <p className="text-gray-600 mb-4">
                  Match candidates with job requirements using AI-powered compatibility scoring.
                </p>
                <Button asChild variant="outline">
                  <Link href="/matches">View Matches</Link>
                </Button>
              </CardContent>
            </Card>

            <Card className="text-center hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Map className="h-6 w-6 text-purple-600" />
                </div>
                <h4 className="text-xl font-semibold mb-2">Learning Roadmaps</h4>
                <p className="text-gray-600 mb-4">
                  Generate personalized career development paths with curated learning resources.
                </p>
                <Button asChild variant="outline">
                  <Link href="/roadmaps">Create Roadmap</Link>
                </Button>
              </CardContent>
            </Card>

            <Card className="text-center hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <BarChart3 className="h-6 w-6 text-orange-600" />
                </div>
                <h4 className="text-xl font-semibold mb-2">Skill Gap Analysis</h4>
                <p className="text-gray-600 mb-4">
                  Identify skill gaps between candidates and job market demands for training insights.
                </p>
                <Button asChild variant="outline">
                  <Link href="/skill-analysis">Analyze Skills</Link>
                </Button>
              </CardContent>
            </Card>

            <Card className="text-center hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <MessageCircle className="h-6 w-6 text-red-600" />
                </div>
                <h4 className="text-xl font-semibold mb-2">AI Career Advisor</h4>
                <p className="text-gray-600 mb-4">
                  Get personalized career guidance and insights from our intelligent chatbot.
                </p>
                <Button asChild variant="outline">
                  <Link href="/chatbot">Chat Now</Link>
                </Button>
              </CardContent>
            </Card>

            <Card className="text-center hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="h-6 w-6 text-indigo-600" />
                </div>
                <h4 className="text-xl font-semibold mb-2">Progress Tracking</h4>
                <p className="text-gray-600 mb-4">
                  Monitor learning progress and career development milestones with detailed analytics.
                </p>
                <Button asChild variant="outline">
                  <Link href="/dashboard">View Progress</Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
