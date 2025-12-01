"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  BarChart3,
  TrendingUp,
  Users,
  Target,
  AlertTriangle,
  CheckCircle,
  PieChart,
  Activity,
  Lightbulb,
  Plus,
  X,
  ArrowLeft,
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

interface SkillAnalysisData {
  totalCandidates: number
  skillGapAnalysis: {
    candidateSkills: string[]
    jobRequiredSkills: string[]
    skillGaps: string[]
    overSuppliedSkills: string[]
    matchPercentage: number
  }
  experienceDistribution: Array<{
    level: string
    count: number
    percentage: number
  }>
  topSkills: Array<{
    skill: string
    count: number
    percentage: number
  }>
  averageSkillsPerCandidate: number
}

export default function SkillAnalysisPage() {
  const [analysisData, setAnalysisData] = useState<SkillAnalysisData | null>(null)
  const [loading, setLoading] = useState(true)
  const [jobRequirements, setJobRequirements] = useState<string[]>([])
  const [newSkill, setNewSkill] = useState("")
  const [analyzing, setAnalyzing] = useState(false)
  const [resumeData, setResumeData] = useState<ResumeData[]>([])

  useEffect(() => {
    loadResumeData()
  }, [])

  const loadResumeData = () => {
    const storedData = localStorage.getItem("resumeData")
    if (storedData) {
      const data = JSON.parse(storedData)
      setResumeData(data)
      loadAnalysis([], data)
    } else {
      setLoading(false)
    }
  }

  const loadAnalysis = async (jobSkills: string[] = [], candidates: ResumeData[] = resumeData) => {
    try {
      setAnalyzing(true)
      await new Promise((resolve) => setTimeout(resolve, 1000))

      if (candidates.length === 0) {
        setAnalysisData(null)
        setLoading(false)
        setAnalyzing(false)
        return
      }

      // Extract all skills from candidates
      const allSkills = candidates.flatMap((candidate) => candidate.hardSkills)
      const skillCounts = allSkills.reduce(
        (acc, skill) => {
          acc[skill] = (acc[skill] || 0) + 1
          return acc
        },
        {} as Record<string, number>,
      )

      const uniqueSkills = Object.keys(skillCounts)
      const topSkills = Object.entries(skillCounts)
        .map(([skill, count]) => ({
          skill,
          count,
          percentage: Math.round((count / candidates.length) * 100),
        }))
        .sort((a, b) => b.count - a.count)

      // Experience distribution
      const experienceGroups = candidates.reduce(
        (acc, candidate) => {
          const exp = candidate.experience.toLowerCase()
          let level = "Entry Level (0-1 years)"

          if (exp.includes("2") || exp.includes("3")) {
            level = "Junior (1-3 years)"
          } else if (exp.includes("4") || exp.includes("5")) {
            level = "Mid-level (3-5 years)"
          } else if (
            exp.includes("6") ||
            exp.includes("7") ||
            exp.includes("8") ||
            exp.includes("9") ||
            exp.includes("10")
          ) {
            level = "Senior (5+ years)"
          }

          acc[level] = (acc[level] || 0) + 1
          return acc
        },
        {} as Record<string, number>,
      )

      const experienceDistribution = Object.entries(experienceGroups).map(([level, count]) => ({
        level,
        count,
        percentage: Math.round((count / candidates.length) * 100),
      }))

      // Skill gap analysis
      const skillGaps = jobSkills.filter((skill) => !uniqueSkills.includes(skill))
      const matchPercentage =
        jobSkills.length > 0 ? Math.round(((jobSkills.length - skillGaps.length) / jobSkills.length) * 100) : 0

      const mockData: SkillAnalysisData = {
        totalCandidates: candidates.length,
        skillGapAnalysis: {
          candidateSkills: uniqueSkills,
          jobRequiredSkills: jobSkills,
          skillGaps: skillGaps,
          overSuppliedSkills: topSkills.slice(0, 3).map((s) => s.skill),
          matchPercentage: matchPercentage,
        },
        experienceDistribution: experienceDistribution,
        topSkills: topSkills,
        averageSkillsPerCandidate: Math.round((allSkills.length / candidates.length) * 10) / 10,
      }

      setAnalysisData(mockData)
    } catch (error) {
      console.error("Error loading skill analysis:", error)
    } finally {
      setLoading(false)
      setAnalyzing(false)
    }
  }

  const addJobSkill = () => {
    if (newSkill.trim() && !jobRequirements.includes(newSkill.trim())) {
      const updatedSkills = [...jobRequirements, newSkill.trim()]
      setJobRequirements(updatedSkills)
      setNewSkill("")
      loadAnalysis(updatedSkills, resumeData)
    }
  }

  const removeJobSkill = (skillToRemove: string) => {
    const updatedSkills = jobRequirements.filter((skill) => skill !== skillToRemove)
    setJobRequirements(updatedSkills)
    loadAnalysis(updatedSkills, resumeData)
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      addJobSkill()
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-100">
        <div className="container mx-auto p-6 max-w-6xl">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading skill analysis...</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!analysisData || resumeData.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-100">
        <div className="container mx-auto p-6 max-w-6xl">
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <Button variant="outline" size="sm" asChild>
                <Link href="/">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back
                </Link>
              </Button>
              <div className="text-center">
                <h1 className="text-3xl font-bold flex items-center gap-2">
                  <BarChart3 className="h-8 w-8 text-blue-600" />
                  Skill Gap Analysis
                </h1>
                <p className="text-muted-foreground">
                  Analyze skill gaps between candidate profiles and job market requirements
                </p>
              </div>
            </div>

            <Card className="text-center py-12">
              <CardContent>
                <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Resume Data Available</h3>
                <p className="text-muted-foreground mb-4">
                  Please upload some resumes first to perform skill gap analysis.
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
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-100">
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
              <div className="text-center">
                <h1 className="text-3xl font-bold flex items-center gap-2">
                  <BarChart3 className="h-8 w-8 text-blue-600" />
                  Skill Gap Analysis
                </h1>
                <p className="text-muted-foreground">
                  Analyze skill gaps between candidate profiles and job market requirements
                </p>
              </div>
            </div>
          </div>

          {/* Job Requirements Input */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5 text-green-600" />
                Job Requirements Analysis
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  placeholder="Enter a required skill (e.g., React, Python, SQL)"
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  onKeyPress={handleKeyPress}
                  className="flex-1"
                />
                <Button onClick={addJobSkill} disabled={!newSkill.trim() || analyzing}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Skill
                </Button>
              </div>

              {jobRequirements.length > 0 && (
                <div className="space-y-2">
                  <p className="text-sm font-medium">Required Skills ({jobRequirements.length}):</p>
                  <div className="flex flex-wrap gap-2">
                    {jobRequirements.map((skill, index) => (
                      <Badge key={index} variant="secondary" className="flex items-center gap-1">
                        {skill}
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-4 w-4 p-0 hover:bg-red-100"
                          onClick={() => removeJobSkill(skill)}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Overview Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <Users className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                  <p className="text-2xl font-bold">{analysisData.totalCandidates}</p>
                  <p className="text-sm text-muted-foreground">Total Candidates</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <Activity className="h-8 w-8 mx-auto mb-2 text-green-600" />
                  <p className="text-2xl font-bold">{analysisData.topSkills.length}</p>
                  <p className="text-sm text-muted-foreground">Unique Skills</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <TrendingUp className="h-8 w-8 mx-auto mb-2 text-purple-600" />
                  <p className="text-2xl font-bold">{analysisData.averageSkillsPerCandidate}</p>
                  <p className="text-sm text-muted-foreground">Avg Skills/Candidate</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <Target className="h-8 w-8 mx-auto mb-2 text-orange-600" />
                  <p className="text-2xl font-bold">{analysisData.skillGapAnalysis.matchPercentage}%</p>
                  <p className="text-sm text-muted-foreground">Skill Match Rate</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Skill Gap Analysis */}
          {jobRequirements.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-red-600">
                    <AlertTriangle className="h-5 w-5" />
                    Skill Gaps ({analysisData.skillGapAnalysis.skillGaps.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {analysisData.skillGapAnalysis.skillGaps.length > 0 ? (
                    <div className="space-y-2">
                      {analysisData.skillGapAnalysis.skillGaps.map((skill, index) => (
                        <div key={index} className="flex items-center justify-between p-2 bg-red-50 rounded">
                          <span className="text-sm font-medium">{skill}</span>
                          <Badge variant="destructive" className="text-xs">
                            Missing
                          </Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-4">
                      <CheckCircle className="h-12 w-12 mx-auto mb-2 text-green-600" />
                      <p className="text-sm text-muted-foreground">No skill gaps found!</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-green-600">
                    <CheckCircle className="h-5 w-5" />
                    Available Skills ({analysisData.skillGapAnalysis.candidateSkills.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {analysisData.skillGapAnalysis.candidateSkills.map((skill, index) => (
                      <div key={index} className="flex items-center justify-between p-2 bg-green-50 rounded">
                        <span className="text-sm font-medium">{skill}</span>
                        <Badge variant="secondary" className="text-xs bg-green-100 text-green-800">
                          Available
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Top Skills Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-blue-600" />
                Most Common Skills in Candidate Pool
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analysisData.topSkills.slice(0, 10).map((skillData, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">
                        #{index + 1} {skillData.skill}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">
                          {skillData.count} candidates ({skillData.percentage}%)
                        </span>
                      </div>
                    </div>
                    <Progress value={skillData.percentage} className="h-2" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Experience Distribution */}
          {analysisData.experienceDistribution.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PieChart className="h-5 w-5 text-purple-600" />
                  Experience Level Distribution
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {analysisData.experienceDistribution.map((expData, index) => (
                    <div key={index} className="text-center p-4 bg-gray-50 rounded-lg">
                      <p className="text-2xl font-bold text-purple-600">{expData.count}</p>
                      <p className="text-sm font-medium">{expData.level}</p>
                      <p className="text-xs text-muted-foreground">{expData.percentage}% of total</p>
                      <Progress value={expData.percentage} className="h-2 mt-2" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Recommendations */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-yellow-600" />
                AI Recommendations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analysisData.skillGapAnalysis.skillGaps.length > 0 && (
                  <Alert>
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      <strong>Skill Gaps Identified:</strong> Consider organizing training programs for{" "}
                      {analysisData.skillGapAnalysis.skillGaps.slice(0, 3).join(", ")}
                      {analysisData.skillGapAnalysis.skillGaps.length > 3 && " and others"}.
                    </AlertDescription>
                  </Alert>
                )}

                <Alert>
                  <TrendingUp className="h-4 w-4" />
                  <AlertDescription>
                    <strong>Top Skills:</strong> Your candidate pool is strongest in{" "}
                    {analysisData.topSkills
                      .slice(0, 3)
                      .map((s) => s.skill)
                      .join(", ")}
                    . Consider leveraging these strengths for project assignments.
                  </AlertDescription>
                </Alert>

                {analysisData.experienceDistribution.length > 0 && (
                  <Alert>
                    <Users className="h-4 w-4" />
                    <AlertDescription>
                      <strong>Experience Distribution:</strong> Most candidates are at the{" "}
                      {analysisData.experienceDistribution.sort((a, b) => b.count - a.count)[0]?.level} level. Plan
                      mentorship programs accordingly.
                    </AlertDescription>
                  </Alert>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
