"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Target,
  Users,
  TrendingUp,
  ArrowLeft,
  Filter,
  Star,
  CheckCircle,
  AlertTriangle,
  User,
  Building,
  Mail,
  Phone,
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

interface Match {
  id: string
  candidateId: string
  candidateName: string
  candidateEmail: string
  candidatePhone: string
  jobTitle: string
  companyName: string
  overallScore: number
  skillsMatch: number
  experienceMatch: number
  educationMatch: number
  matchedSkills: string[]
  missingSkills: string[]
  recommendation: string
  candidateSkills: string[]
  experience: string
}

export default function MatchesPage() {
  const [matches, setMatches] = useState<Match[]>([])
  const [filteredMatches, setFilteredMatches] = useState<Match[]>([])
  const [filter, setFilter] = useState<"all" | "excellent" | "good" | "potential">("all")
  const [sortBy, setSortBy] = useState<"score" | "skills" | "experience">("score")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadMatches()
  }, [])

  useEffect(() => {
    let filtered = matches

    // Apply filter
    if (filter === "excellent") {
      filtered = matches.filter((match) => match.overallScore >= 85)
    } else if (filter === "good") {
      filtered = matches.filter((match) => match.overallScore >= 70 && match.overallScore < 85)
    } else if (filter === "potential") {
      filtered = matches.filter((match) => match.overallScore < 70)
    }

    // Apply sorting
    filtered.sort((a, b) => {
      if (sortBy === "score") return b.overallScore - a.overallScore
      if (sortBy === "skills") return b.skillsMatch - a.skillsMatch
      if (sortBy === "experience") return b.experienceMatch - a.experienceMatch
      return 0
    })

    setFilteredMatches(filtered)
  }, [matches, filter, sortBy])

  const loadMatches = async () => {
    try {
      const resumeData = JSON.parse(localStorage.getItem("resumeData") || "[]") as ResumeData[]
      const jobData = JSON.parse(localStorage.getItem("jobRequirements") || "[]") as JobRequirement[]

      if (resumeData.length === 0 || jobData.length === 0) {
        setLoading(false)
        return
      }

      const generatedMatches: Match[] = []

      resumeData.forEach((candidate) => {
        jobData.forEach((job) => {
          const matchedSkills = candidate.hardSkills.filter((skill) =>
            job.requiredSkills.some(
              (reqSkill) =>
                reqSkill.toLowerCase().includes(skill.toLowerCase()) ||
                skill.toLowerCase().includes(reqSkill.toLowerCase()),
            ),
          )

          const missingSkills = job.requiredSkills.filter(
            (reqSkill) =>
              !candidate.hardSkills.some(
                (skill) =>
                  skill.toLowerCase().includes(reqSkill.toLowerCase()) ||
                  reqSkill.toLowerCase().includes(skill.toLowerCase()),
              ),
          )

          const skillsMatch =
            job.requiredSkills.length > 0 ? Math.round((matchedSkills.length / job.requiredSkills.length) * 100) : 0

          // Experience matching logic
          const candidateExpYears = Number.parseInt(candidate.experience.match(/\d+/)?.[0] || "0")
          const jobExpYears = Number.parseInt(job.experienceLevel.match(/\d+/)?.[0] || "0")
          const experienceMatch = Math.max(0, 100 - Math.abs(candidateExpYears - jobExpYears) * 20)

          // Education matching (basic)
          const educationMatch = candidate.degree ? 85 : 50

          const overallScore = Math.round(skillsMatch * 0.5 + experienceMatch * 0.3 + educationMatch * 0.2)

          let recommendation = ""
          if (overallScore >= 85) {
            recommendation = "Excellent match - Highly recommended for interview"
          } else if (overallScore >= 70) {
            recommendation = "Good match - Recommended with minor skill gaps to address"
          } else {
            recommendation = "Potential match - Significant skill development needed"
          }

          generatedMatches.push({
            id: `${candidate.id}-${job.id}`,
            candidateId: candidate.id,
            candidateName: candidate.name,
            candidateEmail: candidate.email,
            candidatePhone: candidate.phone,
            jobTitle: job.title,
            companyName: job.company,
            overallScore,
            skillsMatch,
            experienceMatch,
            educationMatch,
            matchedSkills,
            missingSkills,
            recommendation,
            candidateSkills: candidate.hardSkills,
            experience: candidate.experience,
          })
        })
      })

      setMatches(generatedMatches)
    } catch (error) {
      console.error("Error loading matches:", error)
    } finally {
      setLoading(false)
    }
  }

  const getScoreColor = (score: number) => {
    if (score >= 85) return "text-green-600"
    if (score >= 70) return "text-yellow-600"
    return "text-red-600"
  }

  const getScoreBadge = (score: number) => {
    if (score >= 85) return { variant: "default" as const, label: "Excellent" }
    if (score >= 70) return { variant: "secondary" as const, label: "Good" }
    return { variant: "destructive" as const, label: "Needs Work" }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-100 flex items-center justify-center">
        <div className="text-center">
          <Target className="h-12 w-12 text-blue-600 animate-pulse mx-auto mb-4" />
          <p className="text-lg text-gray-600">Loading matches...</p>
        </div>
      </div>
    )
  }

  if (matches.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-100">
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
                <div>
                  <h1 className="text-3xl font-bold">Job Matches</h1>
                  <p className="text-muted-foreground">AI-powered candidate-job matching with detailed analysis</p>
                </div>
              </div>
            </div>

            <Card className="text-center py-12">
              <CardContent>
                <Target className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No matches available</h3>
                <p className="text-muted-foreground mb-4">Upload resumes and add job requirements to see matches</p>
                <div className="flex gap-2 justify-center">
                  <Button asChild>
                    <Link href="/upload-resumes">Upload Resumes</Link>
                  </Button>
                  <Button asChild variant="outline">
                    <Link href="/job-requirements">Add Jobs</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-100">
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
              <div>
                <h1 className="text-3xl font-bold">Job Matches</h1>
                <p className="text-muted-foreground">AI-powered candidate-job matching with detailed analysis</p>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <Users className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                  <p className="text-2xl font-bold">{matches.length}</p>
                  <p className="text-sm text-muted-foreground">Total Matches</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <Star className="h-8 w-8 mx-auto mb-2 text-green-600" />
                  <p className="text-2xl font-bold">{matches.filter((m) => m.overallScore >= 85).length}</p>
                  <p className="text-sm text-muted-foreground">Excellent Matches</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <CheckCircle className="h-8 w-8 mx-auto mb-2 text-yellow-600" />
                  <p className="text-2xl font-bold">
                    {matches.filter((m) => m.overallScore >= 70 && m.overallScore < 85).length}
                  </p>
                  <p className="text-sm text-muted-foreground">Good Matches</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <TrendingUp className="h-8 w-8 mx-auto mb-2 text-purple-600" />
                  <p className="text-2xl font-bold">
                    {Math.round(matches.reduce((acc, m) => acc + m.overallScore, 0) / matches.length)}%
                  </p>
                  <p className="text-sm text-muted-foreground">Avg Match Score</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Filters and Sorting */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <Select value={filter} onValueChange={(value: any) => setFilter(value)}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Matches</SelectItem>
                  <SelectItem value="excellent">Excellent (85%+)</SelectItem>
                  <SelectItem value="good">Good (70-84%)</SelectItem>
                  <SelectItem value="potential">Potential (&lt;70%)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Sort by:</span>
              <Select value={sortBy} onValueChange={(value: any) => setSortBy(value)}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="score">Overall Score</SelectItem>
                  <SelectItem value="skills">Skills Match</SelectItem>
                  <SelectItem value="experience">Experience</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Matches List */}
          <div className="space-y-4">
            {filteredMatches.map((match) => (
              <Card key={match.id} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="space-y-4">
                    {/* Header */}
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-3">
                          <h3 className="text-lg font-semibold">{match.candidateName}</h3>
                          <Badge {...getScoreBadge(match.overallScore)}>
                            {getScoreBadge(match.overallScore).label}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Mail className="h-3 w-3" />
                            {match.candidateEmail}
                          </span>
                          {match.candidatePhone && (
                            <span className="flex items-center gap-1">
                              <Phone className="h-3 w-3" />
                              {match.candidatePhone}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <Building className="h-4 w-4 text-blue-600" />
                          <span className="font-medium">{match.jobTitle}</span>
                          <span className="text-muted-foreground">at {match.companyName}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`text-3xl font-bold ${getScoreColor(match.overallScore)}`}>
                          {match.overallScore}%
                        </div>
                        <p className="text-sm text-muted-foreground">Overall Match</p>
                      </div>
                    </div>

                    {/* Score Breakdown */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Skills Match</span>
                          <span className="font-medium">{match.skillsMatch}%</span>
                        </div>
                        <Progress value={match.skillsMatch} className="h-2" />
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Experience Match</span>
                          <span className="font-medium">{match.experienceMatch}%</span>
                        </div>
                        <Progress value={match.experienceMatch} className="h-2" />
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Education Match</span>
                          <span className="font-medium">{match.educationMatch}%</span>
                        </div>
                        <Progress value={match.educationMatch} className="h-2" />
                      </div>
                    </div>

                    {/* Skills Analysis */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <p className="text-sm font-medium text-green-700">
                          Matched Skills ({match.matchedSkills.length})
                        </p>
                        <div className="flex flex-wrap gap-1">
                          {match.matchedSkills.map((skill, index) => (
                            <Badge key={index} variant="secondary" className="text-xs bg-green-100 text-green-800">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      {match.missingSkills.length > 0 && (
                        <div className="space-y-2">
                          <p className="text-sm font-medium text-red-700">
                            Missing Skills ({match.missingSkills.length})
                          </p>
                          <div className="flex flex-wrap gap-1">
                            {match.missingSkills.map((skill, index) => (
                              <Badge key={index} variant="destructive" className="text-xs">
                                {skill}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Recommendation */}
                    <div className="p-3 bg-blue-50 rounded-lg">
                      <div className="flex items-start gap-2">
                        {match.overallScore >= 85 ? (
                          <CheckCircle className="h-4 w-4 text-green-600 mt-0.5" />
                        ) : match.overallScore >= 70 ? (
                          <Star className="h-4 w-4 text-yellow-600 mt-0.5" />
                        ) : (
                          <AlertTriangle className="h-4 w-4 text-red-600 mt-0.5" />
                        )}
                        <div>
                          <p className="text-sm font-medium">AI Recommendation</p>
                          <p className="text-sm text-muted-foreground">{match.recommendation}</p>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2 pt-2">
                      <Button size="sm">
                        <User className="h-4 w-4 mr-2" />
                        View Profile
                      </Button>
                      <Button size="sm" variant="outline">
                        <Target className="h-4 w-4 mr-2" />
                        Generate Roadmap
                      </Button>
                      {match.missingSkills.length > 0 && (
                        <Button size="sm" variant="outline">
                          <TrendingUp className="h-4 w-4 mr-2" />
                          Skill Gap Analysis
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {filteredMatches.length === 0 && matches.length > 0 && (
            <Card className="text-center py-12">
              <CardContent>
                <Target className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No matches found</h3>
                <p className="text-muted-foreground mb-4">No {filter} matches available with current criteria</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
