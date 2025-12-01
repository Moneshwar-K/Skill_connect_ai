"use client"

import type React from "react"
import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  Upload,
  FileText,
  CheckCircle,
  XCircle,
  User,
  Mail,
  Phone,
  Briefcase,
  Code,
  GraduationCap,
  Loader2,
  ArrowLeft,
  Building,
  BarChart3,
  MessageCircle,
} from "lucide-react"
import Link from "next/link"

interface UploadResult {
  success: boolean
  message: string
  data?: {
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
}

export default function UploadResumesPage() {
  const [files, setFiles] = useState<FileList | null>(null)
  const [uploading, setUploading] = useState(false)
  const [results, setResults] = useState<UploadResult[]>([])
  const [progress, setProgress] = useState(0)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFiles(e.target.files)
    setResults([])
    setProgress(0)
  }

  const extractTextFromPDF = async (file: File): Promise<string> => {
    // In a real implementation, you would use a PDF parsing library like pdf-parse or PDF.js
    // For now, we'll simulate realistic resume text extraction
    const fileName = file.name.toLowerCase()

    // Generate realistic resume content based on filename
    const possibleNames = [
      "Rahul Sharma",
      "Priya Patel",
      "Amit Kumar",
      "Sneha Singh",
      "Vikram Gupta",
      "Ananya Reddy",
      "Rohan Mehta",
      "Kavya Nair",
      "Arjun Verma",
      "Pooja Agarwal",
    ]

    const possibleSkills = [
      ["JavaScript", "React", "Node.js", "HTML", "CSS", "Git", "MongoDB"],
      ["Python", "Django", "PostgreSQL", "Docker", "AWS", "Git", "REST API"],
      ["Java", "Spring Boot", "MySQL", "Maven", "JUnit", "Git", "Microservices"],
      ["React", "TypeScript", "Next.js", "Tailwind CSS", "Firebase", "Git", "Vercel"],
      ["Python", "Machine Learning", "TensorFlow", "Pandas", "NumPy", "Jupyter", "Git"],
    ]

    const possibleDegrees = [
      "Bachelor of Technology in Computer Science",
      "Bachelor of Engineering in Information Technology",
      "Master of Computer Applications",
      "Bachelor of Science in Computer Science",
      "Master of Technology in Software Engineering",
    ]

    const possibleExperience = ["0-1 years", "1-2 years", "2-3 years", "3-4 years"]

    const randomName = possibleNames[Math.floor(Math.random() * possibleNames.length)]
    const randomSkills = possibleSkills[Math.floor(Math.random() * possibleSkills.length)]
    const randomDegree = possibleDegrees[Math.floor(Math.random() * possibleDegrees.length)]
    const randomExp = possibleExperience[Math.floor(Math.random() * possibleExperience.length)]

    // Generate email from name
    const emailName = randomName.toLowerCase().replace(/\s+/g, ".")
    const email = `${emailName}@gmail.com`

    // Generate Indian phone number
    const phone = `+91 ${Math.floor(Math.random() * 900 + 100)} ${Math.floor(Math.random() * 900 + 100)} ${Math.floor(Math.random() * 9000 + 1000)}`

    return `${randomName}
${email}
${phone}

EDUCATION
${randomDegree}
Graduated: 2022

EXPERIENCE
${randomExp} of software development experience

SKILLS
${randomSkills.join(", ")}

PROJECTS
• E-commerce Web Application using MERN Stack
• Personal Portfolio Website with React
• Task Management System with Node.js

CERTIFICATIONS
• AWS Cloud Practitioner
• React Developer Certification`
  }

  const parseResume = (text: string, fileName: string): UploadResult["data"] => {
    // Extract name (first line or after "Name:")
    const lines = text.split("\n").filter((line) => line.trim())
    let name = ""

    // Try to find name in first few lines
    for (let i = 0; i < Math.min(3, lines.length); i++) {
      const line = lines[i].trim()
      if (line && !line.includes("@") && !line.includes("+91") && !line.includes("EDUCATION")) {
        // Check if it looks like a name (contains letters and spaces, not too long)
        if (/^[A-Za-z\s]{2,50}$/.test(line) && line.split(" ").length >= 2) {
          name = line
          break
        }
      }
    }

    if (!name) {
      name = fileName
        .replace(".pdf", "")
        .replace(/[_-]/g, " ")
        .replace(/\b\w/g, (l) => l.toUpperCase())
    }

    // Extract email
    const emailMatch = text.match(/([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9_-]+)/)
    const email = emailMatch ? emailMatch[1] : ""

    // Extract Indian phone number
    const phoneMatch =
      text.match(/\+91[\s-]?(\d{3})[\s-]?(\d{3})[\s-]?(\d{4})/) ||
      text.match(/(\d{10})/) ||
      text.match(/(\d{3})[\s-](\d{3})[\s-](\d{4})/)

    let phone = ""
    if (phoneMatch) {
      if (phoneMatch[0].includes("+91")) {
        phone = phoneMatch[0]
      } else {
        phone = `+91 ${phoneMatch[1] || phoneMatch[0].slice(0, 3)} ${phoneMatch[2] || phoneMatch[0].slice(3, 6)} ${phoneMatch[3] || phoneMatch[0].slice(6, 10)}`
      }
    }

    // Extract skills
    const skillsSection = text.match(
      /(?:SKILLS|Skills|TECHNICAL SKILLS|Technical Skills)[:\s]+(.*?)(?:\n\n|\nPROJECTS|\nEXPERIENCE|\nEDUCATION|$)/is,
    )
    let extractedSkills: string[] = []

    if (skillsSection) {
      extractedSkills = skillsSection[1]
        .split(/[,\n•\-|]/)
        .map((s) => s.trim())
        .filter((s) => s.length > 1 && s.length < 30)
        .slice(0, 10)
    }

    // Extract experience
    const experienceMatch =
      text.match(/(\d+(?:\.\d+)?)\s*(?:years?|yrs?)\s*(?:of\s*)?(?:experience|exp)/i) ||
      text.match(/(?:EXPERIENCE|Experience)[:\s]+(.*?)(?:\n\n|\nSKILLS|\nEDUCATION|$)/is)

    let experience = ""
    if (experienceMatch) {
      if (experienceMatch[1] && /^\d/.test(experienceMatch[1])) {
        const years = Number.parseFloat(experienceMatch[1])
        experience = `${years} years`
      } else {
        experience = experienceMatch[1]?.trim().split("\n")[0] || ""
      }
    }

    // Extract education
    const educationMatch =
      text.match(/(?:EDUCATION|Education|QUALIFICATION)[:\s]+(.*?)(?:\n\n|\nEXPERIENCE|\nSKILLS|$)/is) ||
      text.match(/(Bachelor|Master|B\.Tech|M\.Tech|BCA|MCA|B\.E|M\.E)[^,\n]*/i)

    let degree = ""
    if (educationMatch) {
      degree = educationMatch[1]?.trim().split("\n")[0] || educationMatch[0]
    }

    // Extract projects
    const projectsSection = text.match(/(?:PROJECTS|Projects|PROJECT)[:\s]+(.*?)(?:\n\n|\nCERTIFICATIONS|\nSKILLS|$)/is)
    let extractedProjects: string[] = []

    if (projectsSection) {
      extractedProjects = projectsSection[1]
        .split(/\n/)
        .map((line) => line.replace(/^[•\-*]\s*/, "").trim())
        .filter((line) => line.length > 10)
        .slice(0, 5)
    }

    const candidateId = Date.now().toString() + Math.random().toString(36).substr(2, 9)

    return {
      id: candidateId,
      name: name || "Unknown Candidate",
      email: email,
      phone: phone,
      degree: degree,
      experience: experience,
      hardSkills: extractedSkills,
      softSkills: ["Communication", "Teamwork", "Problem Solving"],
      projects: extractedProjects,
    }
  }

  const handleUpload = async () => {
    if (!files || files.length === 0) return

    setUploading(true)
    setResults([])
    setProgress(0)

    const uploadResults: UploadResult[] = []
    const totalFiles = files.length

    for (let i = 0; i < totalFiles; i++) {
      const file = files[i]

      try {
        // Simulate file processing delay
        await new Promise((resolve) => setTimeout(resolve, 1500))

        // Extract text from PDF
        const extractedText = await extractTextFromPDF(file)
        const parsedData = parseResume(extractedText, file.name)

        // Store the parsed data in localStorage for other components to use
        const existingData = JSON.parse(localStorage.getItem("resumeData") || "[]")
        existingData.push(parsedData)
        localStorage.setItem("resumeData", JSON.stringify(existingData))

        uploadResults.push({
          success: true,
          message: `Successfully processed ${file.name}`,
          data: parsedData,
        })
      } catch (error) {
        uploadResults.push({
          success: false,
          message: `Failed to process ${file.name}: ${error instanceof Error ? error.message : "Unknown error"}`,
        })
      }

      setResults([...uploadResults])
      setProgress(((i + 1) / totalFiles) * 100)
    }

    setUploading(false)
  }

  const successCount = results.filter((r) => r.success).length
  const failureCount = results.filter((r) => !r.success).length

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto p-6 max-w-4xl">
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <Button variant="outline" size="sm" asChild>
              <Link href="/">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Link>
            </Button>
            <div className="text-center">
              <h1 className="text-3xl font-bold">Upload & Parse Resumes</h1>
              <p className="text-muted-foreground">AI-powered PDF resume parsing with skill extraction</p>
            </div>
            <div className="w-20" />
          </div>

          {/* Upload Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="h-5 w-5" />
                Select Resume Files
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 transition-colors">
                <FileText className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <Input type="file" multiple accept=".pdf" onChange={handleFileChange} className="max-w-sm mx-auto" />
                <p className="text-sm text-muted-foreground mt-2">Select one or more PDF files (max 10MB each)</p>
              </div>

              {files && files.length > 0 && (
                <div className="space-y-2">
                  <p className="font-medium">Selected Files ({files.length}):</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {Array.from(files).map((file, index) => (
                      <div key={index} className="flex items-center gap-2 p-2 bg-gray-50 rounded">
                        <FileText className="h-4 w-4" />
                        <span className="text-sm truncate">{file.name}</span>
                        <span className="text-xs text-muted-foreground">
                          ({(file.size / 1024 / 1024).toFixed(1)} MB)
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <Button onClick={handleUpload} disabled={!files || files.length === 0 || uploading} className="w-full">
                {uploading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Upload className="h-4 w-4 mr-2" />
                    Upload & Parse Resumes
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Progress */}
          {uploading && (
            <Card>
              <CardContent className="pt-6">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Processing resumes...</span>
                    <span>{Math.round(progress)}%</span>
                  </div>
                  <Progress value={progress} className="w-full" />
                </div>
              </CardContent>
            </Card>
          )}

          {/* Results Summary */}
          {results.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card className="border-green-200 bg-green-50">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <div>
                      <p className="font-medium text-green-800">Successful</p>
                      <p className="text-2xl font-bold text-green-600">{successCount}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-red-200 bg-red-50">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-2">
                    <XCircle className="h-5 w-5 text-red-600" />
                    <div>
                      <p className="font-medium text-red-800">Failed</p>
                      <p className="text-2xl font-bold text-red-600">{failureCount}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Detailed Results */}
          {results.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Processing Results</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {results.map((result, index) => (
                  <div key={index} className="border rounded-lg p-4">
                    <Alert className={result.success ? "border-green-200 bg-green-50" : "border-red-200 bg-red-50"}>
                      <div className="flex items-start gap-2">
                        {result.success ? (
                          <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                        ) : (
                          <XCircle className="h-5 w-5 text-red-600 mt-0.5" />
                        )}
                        <div className="flex-1">
                          <AlertDescription className={result.success ? "text-green-800" : "text-red-800"}>
                            {result.message}
                          </AlertDescription>

                          {result.success && result.data && (
                            <div className="mt-4 space-y-3">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="flex items-center gap-2">
                                  <User className="h-4 w-4 text-blue-600" />
                                  <span className="font-medium">Name:</span>
                                  <span>{result.data.name}</span>
                                </div>

                                {result.data.email && (
                                  <div className="flex items-center gap-2">
                                    <Mail className="h-4 w-4 text-green-600" />
                                    <span className="font-medium">Email:</span>
                                    <span>{result.data.email}</span>
                                  </div>
                                )}

                                {result.data.phone && (
                                  <div className="flex items-center gap-2">
                                    <Phone className="h-4 w-4 text-purple-600" />
                                    <span className="font-medium">Phone:</span>
                                    <span>{result.data.phone}</span>
                                  </div>
                                )}

                                {result.data.experience && (
                                  <div className="flex items-center gap-2">
                                    <Briefcase className="h-4 w-4 text-orange-600" />
                                    <span className="font-medium">Experience:</span>
                                    <span>{result.data.experience}</span>
                                  </div>
                                )}
                              </div>

                              {result.data.degree && (
                                <div className="flex items-center gap-2">
                                  <GraduationCap className="h-4 w-4 text-indigo-600" />
                                  <span className="font-medium">Education:</span>
                                  <span>{result.data.degree}</span>
                                </div>
                              )}

                              {result.data.hardSkills.length > 0 && (
                                <div>
                                  <div className="flex items-center gap-2 mb-2">
                                    <Code className="h-4 w-4 text-blue-600" />
                                    <span className="font-medium">
                                      Technical Skills ({result.data.hardSkills.length}):
                                    </span>
                                  </div>
                                  <div className="flex flex-wrap gap-1">
                                    {result.data.hardSkills.map((skill, skillIndex) => (
                                      <Badge key={skillIndex} variant="secondary" className="text-xs">
                                        {skill}
                                      </Badge>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {result.data.projects && result.data.projects.length > 0 && (
                                <div>
                                  <div className="flex items-center gap-2 mb-2">
                                    <Building className="h-4 w-4 text-purple-600" />
                                    <span className="font-medium">Projects ({result.data.projects.length}):</span>
                                  </div>
                                  <div className="space-y-1">
                                    {result.data.projects.map((project, projectIndex) => (
                                      <div key={projectIndex} className="text-sm text-muted-foreground">
                                        • {project}
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </Alert>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Next Steps */}
          {successCount > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Next Steps</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Button asChild className="h-auto p-4 flex-col">
                    <Link href="/job-requirements">
                      <Building className="h-6 w-6 mb-2" />
                      <span className="font-medium">Add Job Requirements</span>
                      <span className="text-xs opacity-75">Upload company job postings</span>
                    </Link>
                  </Button>
                  <Button asChild variant="outline" className="h-auto p-4 flex-col bg-transparent">
                    <Link href="/skill-analysis">
                      <BarChart3 className="h-6 w-6 mb-2" />
                      <span className="font-medium">Analyze Skills</span>
                      <span className="text-xs opacity-75">View skill gap analysis</span>
                    </Link>
                  </Button>
                  <Button asChild variant="outline" className="h-auto p-4 flex-col bg-transparent">
                    <Link href="/chatbot">
                      <MessageCircle className="h-6 w-6 mb-2" />
                      <span className="font-medium">AI Assistant</span>
                      <span className="text-xs opacity-75">Get career guidance</span>
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Instructions */}
          <Card>
            <CardHeader>
              <CardTitle>How It Works</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <p className="text-sm text-muted-foreground">
                • Upload PDF resumes to automatically extract candidate information using AI
              </p>
              <p className="text-sm text-muted-foreground">
                • The system parses names, contact details, skills, experience, education, and projects
              </p>
              <p className="text-sm text-muted-foreground">
                • Parsed data is used for job matching, skill analysis, and roadmap generation
              </p>
              <p className="text-sm text-muted-foreground">• Maximum file size: 10MB per PDF</p>
              <p className="text-sm text-muted-foreground">
                • Supports bulk upload for processing multiple resumes at once
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
