"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Building,
  Plus,
  X,
  MapPin,
  DollarSign,
  Clock,
  Users,
  Briefcase,
  ArrowLeft,
  Edit,
  Trash2,
  Upload,
  FileText,
} from "lucide-react"
import Link from "next/link"

interface JobRequirement {
  id: string
  title: string
  company: string
  location: string
  salary: string
  experienceLevel: string
  jobType: string
  description: string
  requiredSkills: string[]
  preferredSkills: string[]
  createdAt: Date
}

export default function JobRequirementsPage() {
  const [jobs, setJobs] = useState<JobRequirement[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editingJob, setEditingJob] = useState<JobRequirement | null>(null)
  const [formData, setFormData] = useState({
    title: "",
    company: "",
    location: "",
    salary: "",
    experienceLevel: "",
    jobType: "",
    description: "",
    requiredSkills: [] as string[],
    preferredSkills: [] as string[],
  })
  const [newSkill, setNewSkill] = useState("")
  const [skillType, setSkillType] = useState<"required" | "preferred">("required")
  const [uploadingPDF, setUploadingPDF] = useState(false)
  const [pdfFiles, setPdfFiles] = useState<FileList | null>(null)

  useEffect(() => {
    loadJobs()
  }, [])

  const loadJobs = () => {
    const storedJobs = localStorage.getItem("jobRequirements")
    if (storedJobs) {
      setJobs(JSON.parse(storedJobs))
    }
  }

  const saveJobs = (updatedJobs: JobRequirement[]) => {
    localStorage.setItem("jobRequirements", JSON.stringify(updatedJobs))
    setJobs(updatedJobs)
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const addSkill = () => {
    if (!newSkill.trim()) return

    const skillArray = skillType === "required" ? "requiredSkills" : "preferredSkills"
    if (!formData[skillArray].includes(newSkill.trim())) {
      setFormData((prev) => ({
        ...prev,
        [skillArray]: [...prev[skillArray], newSkill.trim()],
      }))
    }
    setNewSkill("")
  }

  const removeSkill = (skill: string, type: "required" | "preferred") => {
    const skillArray = type === "required" ? "requiredSkills" : "preferredSkills"
    setFormData((prev) => ({
      ...prev,
      [skillArray]: prev[skillArray].filter((s) => s !== skill),
    }))
  }

  const parseJobFromPDF = async (file: File): Promise<Partial<JobRequirement>> => {
    // Simulate PDF parsing - in real implementation, use PDF parsing library
    const fileName = file.name.toLowerCase()

    const companies = ["TechCorp", "InnovateSoft", "DataDriven Inc", "CloudTech Solutions", "AI Innovations"]
    const roles = [
      "Frontend Developer",
      "Backend Developer",
      "Full Stack Developer",
      "Data Scientist",
      "DevOps Engineer",
    ]
    const locations = ["Bangalore, India", "Mumbai, India", "Hyderabad, India", "Pune, India", "Chennai, India"]
    const skillSets = [
      ["React", "JavaScript", "TypeScript", "HTML", "CSS", "Git"],
      ["Node.js", "Express", "MongoDB", "PostgreSQL", "Docker", "AWS"],
      ["Python", "Django", "FastAPI", "PostgreSQL", "Redis", "Kubernetes"],
      ["Java", "Spring Boot", "MySQL", "Maven", "JUnit", "Jenkins"],
      ["React", "Node.js", "MongoDB", "Express", "TypeScript", "AWS"],
    ]

    const randomCompany = companies[Math.floor(Math.random() * companies.length)]
    const randomRole = roles[Math.floor(Math.random() * roles.length)]
    const randomLocation = locations[Math.floor(Math.random() * locations.length)]
    const randomSkills = skillSets[Math.floor(Math.random() * skillSets.length)]
    const experienceLevels = ["0-1 years", "1-3 years", "3-5 years", "5+ years"]
    const randomExp = experienceLevels[Math.floor(Math.random() * experienceLevels.length)]

    return {
      title: randomRole,
      company: randomCompany,
      location: randomLocation,
      salary: "₹8-15 LPA",
      experienceLevel: randomExp,
      jobType: "Full-time",
      description: `We are looking for a skilled ${randomRole} to join our dynamic team. The ideal candidate will have experience with modern technologies and a passion for building scalable applications.

Key Responsibilities:
• Develop and maintain high-quality software applications
• Collaborate with cross-functional teams
• Write clean, maintainable code
• Participate in code reviews and technical discussions
• Stay updated with latest technology trends

Requirements:
• ${randomExp} of relevant experience
• Strong problem-solving skills
• Excellent communication abilities
• Team player with leadership qualities`,
      requiredSkills: randomSkills.slice(0, 4),
      preferredSkills: randomSkills.slice(4),
    }
  }

  const handlePDFUpload = async () => {
    if (!pdfFiles || pdfFiles.length === 0) return

    setUploadingPDF(true)
    const newJobs: JobRequirement[] = []

    for (let i = 0; i < pdfFiles.length; i++) {
      const file = pdfFiles[i]
      try {
        await new Promise((resolve) => setTimeout(resolve, 1000)) // Simulate processing
        const parsedJob = await parseJobFromPDF(file)

        const jobData: JobRequirement = {
          id: Date.now().toString() + i,
          title: parsedJob.title || "Software Developer",
          company: parsedJob.company || "Tech Company",
          location: parsedJob.location || "India",
          salary: parsedJob.salary || "Competitive",
          experienceLevel: parsedJob.experienceLevel || "1-3 years",
          jobType: parsedJob.jobType || "Full-time",
          description: parsedJob.description || "Job description not available",
          requiredSkills: parsedJob.requiredSkills || [],
          preferredSkills: parsedJob.preferredSkills || [],
          createdAt: new Date(),
        }

        newJobs.push(jobData)
      } catch (error) {
        console.error(`Error processing ${file.name}:`, error)
      }
    }

    const updatedJobs = [...jobs, ...newJobs]
    saveJobs(updatedJobs)
    setPdfFiles(null)
    setUploadingPDF(false)

    if (newJobs.length > 0) {
      alert(`Successfully processed ${newJobs.length} job requirement(s) from PDF!`)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.title || !formData.company || formData.requiredSkills.length === 0) {
      alert("Please fill in all required fields")
      return
    }

    const jobData: JobRequirement = {
      id: editingJob?.id || Date.now().toString(),
      ...formData,
      createdAt: editingJob?.createdAt || new Date(),
    }

    let updatedJobs
    if (editingJob) {
      updatedJobs = jobs.map((job) => (job.id === editingJob.id ? jobData : job))
    } else {
      updatedJobs = [...jobs, jobData]
    }

    saveJobs(updatedJobs)
    resetForm()
  }

  const resetForm = () => {
    setFormData({
      title: "",
      company: "",
      location: "",
      salary: "",
      experienceLevel: "",
      jobType: "",
      description: "",
      requiredSkills: [],
      preferredSkills: [],
    })
    setShowForm(false)
    setEditingJob(null)
  }

  const editJob = (job: JobRequirement) => {
    setFormData({
      title: job.title,
      company: job.company,
      location: job.location,
      salary: job.salary,
      experienceLevel: job.experienceLevel,
      jobType: job.jobType,
      description: job.description,
      requiredSkills: job.requiredSkills,
      preferredSkills: job.preferredSkills,
    })
    setEditingJob(job)
    setShowForm(true)
  }

  const deleteJob = (jobId: string) => {
    if (confirm("Are you sure you want to delete this job requirement?")) {
      const updatedJobs = jobs.filter((job) => job.id !== jobId)
      saveJobs(updatedJobs)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault()
      addSkill()
    }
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
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-r from-green-500 to-blue-600 rounded-full">
                  <Building className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold">Job Requirements</h1>
                  <p className="text-muted-foreground">Add and manage job postings for candidate matching</p>
                </div>
              </div>
            </div>
            <Button onClick={() => setShowForm(true)} disabled={showForm}>
              <Plus className="h-4 w-4 mr-2" />
              Add Job
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <Briefcase className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                  <p className="text-2xl font-bold">{jobs.length}</p>
                  <p className="text-sm text-muted-foreground">Total Jobs</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <Users className="h-8 w-8 mx-auto mb-2 text-green-600" />
                  <p className="text-2xl font-bold">{new Set(jobs.map((j) => j.company)).size}</p>
                  <p className="text-sm text-muted-foreground">Companies</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <MapPin className="h-8 w-8 mx-auto mb-2 text-purple-600" />
                  <p className="text-2xl font-bold">{new Set(jobs.map((j) => j.location)).size}</p>
                  <p className="text-sm text-muted-foreground">Locations</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Add/Edit Job Form */}
          {showForm && (
            <Card>
              <CardHeader>
                <CardTitle>{editingJob ? "Edit Job Requirement" : "Add New Job Requirement"}</CardTitle>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="manual" className="space-y-4">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="manual">Manual Entry</TabsTrigger>
                    <TabsTrigger value="pdf">PDF Upload</TabsTrigger>
                  </TabsList>

                  <TabsContent value="manual" className="space-y-4">
                    <form onSubmit={handleSubmit} className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="title">Job Title *</Label>
                          <Input
                            id="title"
                            value={formData.title}
                            onChange={(e) => handleInputChange("title", e.target.value)}
                            placeholder="e.g., Frontend Developer"
                            required
                          />
                        </div>
                        <div>
                          <Label htmlFor="company">Company *</Label>
                          <Input
                            id="company"
                            value={formData.company}
                            onChange={(e) => handleInputChange("company", e.target.value)}
                            placeholder="e.g., TechCorp"
                            required
                          />
                        </div>
                        <div>
                          <Label htmlFor="location">Location</Label>
                          <Input
                            id="location"
                            value={formData.location}
                            onChange={(e) => handleInputChange("location", e.target.value)}
                            placeholder="e.g., Bangalore, India"
                          />
                        </div>
                        <div>
                          <Label htmlFor="salary">Salary Range</Label>
                          <Input
                            id="salary"
                            value={formData.salary}
                            onChange={(e) => handleInputChange("salary", e.target.value)}
                            placeholder="e.g., ₹8-12 LPA"
                          />
                        </div>
                        <div>
                          <Label htmlFor="experienceLevel">Experience Level</Label>
                          <Select
                            value={formData.experienceLevel}
                            onValueChange={(value) => handleInputChange("experienceLevel", value)}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select experience level" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="0-1 years">0-1 years</SelectItem>
                              <SelectItem value="1-3 years">1-3 years</SelectItem>
                              <SelectItem value="3-5 years">3-5 years</SelectItem>
                              <SelectItem value="5+ years">5+ years</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label htmlFor="jobType">Job Type</Label>
                          <Select
                            value={formData.jobType}
                            onValueChange={(value) => handleInputChange("jobType", value)}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select job type" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Full-time">Full-time</SelectItem>
                              <SelectItem value="Part-time">Part-time</SelectItem>
                              <SelectItem value="Contract">Contract</SelectItem>
                              <SelectItem value="Internship">Internship</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="description">Job Description</Label>
                        <Textarea
                          id="description"
                          value={formData.description}
                          onChange={(e) => handleInputChange("description", e.target.value)}
                          placeholder="Describe the role, responsibilities, and requirements..."
                          rows={4}
                        />
                      </div>

                      {/* Skills Section */}
                      <div className="space-y-4">
                        <div>
                          <Label>Add Skills</Label>
                          <div className="flex gap-2 mt-2">
                            <Select
                              value={skillType}
                              onValueChange={(value: "required" | "preferred") => setSkillType(value)}
                            >
                              <SelectTrigger className="w-32">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="required">Required</SelectItem>
                                <SelectItem value="preferred">Preferred</SelectItem>
                              </SelectContent>
                            </Select>
                            <Input
                              value={newSkill}
                              onChange={(e) => setNewSkill(e.target.value)}
                              onKeyPress={handleKeyPress}
                              placeholder="Enter a skill"
                              className="flex-1"
                            />
                            <Button type="button" onClick={addSkill}>
                              <Plus className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>

                        {/* Required Skills */}
                        {formData.requiredSkills.length > 0 && (
                          <div>
                            <Label>Required Skills ({formData.requiredSkills.length}) *</Label>
                            <div className="flex flex-wrap gap-2 mt-2">
                              {formData.requiredSkills.map((skill, index) => (
                                <Badge key={index} variant="default" className="flex items-center gap-1">
                                  {skill}
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    className="h-4 w-4 p-0 hover:bg-red-100"
                                    onClick={() => removeSkill(skill, "required")}
                                  >
                                    <X className="h-3 w-3" />
                                  </Button>
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Preferred Skills */}
                        {formData.preferredSkills.length > 0 && (
                          <div>
                            <Label>Preferred Skills ({formData.preferredSkills.length})</Label>
                            <div className="flex flex-wrap gap-2 mt-2">
                              {formData.preferredSkills.map((skill, index) => (
                                <Badge key={index} variant="secondary" className="flex items-center gap-1">
                                  {skill}
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    className="h-4 w-4 p-0 hover:bg-red-100"
                                    onClick={() => removeSkill(skill, "preferred")}
                                  >
                                    <X className="h-3 w-3" />
                                  </Button>
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="flex gap-2">
                        <Button type="submit">{editingJob ? "Update Job" : "Add Job"}</Button>
                        <Button type="button" variant="outline" onClick={resetForm}>
                          Cancel
                        </Button>
                      </div>
                    </form>
                  </TabsContent>

                  <TabsContent value="pdf" className="space-y-4">
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 transition-colors">
                      <Upload className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                      <Input
                        type="file"
                        multiple
                        accept=".pdf"
                        onChange={(e) => setPdfFiles(e.target.files)}
                        className="max-w-sm mx-auto"
                      />
                      <p className="text-sm text-muted-foreground mt-2">
                        Upload PDF job descriptions to automatically extract requirements
                      </p>
                    </div>

                    {pdfFiles && pdfFiles.length > 0 && (
                      <div className="space-y-2">
                        <p className="font-medium">Selected Files ({pdfFiles.length}):</p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          {Array.from(pdfFiles).map((file, index) => (
                            <div key={index} className="flex items-center gap-2 p-2 bg-gray-50 rounded">
                              <FileText className="h-4 w-4" />
                              <span className="text-sm truncate">{file.name}</span>
                              <span className="text-xs text-muted-foreground">
                                ({(file.size / 1024 / 1024).toFixed(1)} MB)
                              </span>
                            </div>
                          ))}
                        </div>
                        <Button onClick={handlePDFUpload} disabled={uploadingPDF} className="w-full">
                          {uploadingPDF ? (
                            <>
                              <Upload className="h-4 w-4 mr-2 animate-spin" />
                              Processing PDFs...
                            </>
                          ) : (
                            <>
                              <Upload className="h-4 w-4 mr-2" />
                              Process PDF Job Descriptions
                            </>
                          )}
                        </Button>
                      </div>
                    )}
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          )}

          {/* Jobs List */}
          {jobs.length > 0 ? (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold">Job Requirements ({jobs.length})</h2>
              {jobs.map((job) => (
                <Card key={job.id} className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="space-y-4">
                      {/* Header */}
                      <div className="flex items-start justify-between">
                        <div className="space-y-2">
                          <h3 className="text-xl font-semibold">{job.title}</h3>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Building className="h-4 w-4" />
                              {job.company}
                            </span>
                            {job.location && (
                              <span className="flex items-center gap-1">
                                <MapPin className="h-4 w-4" />
                                {job.location}
                              </span>
                            )}
                            {job.salary && (
                              <span className="flex items-center gap-1">
                                <DollarSign className="h-4 w-4" />
                                {job.salary}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            {job.experienceLevel && (
                              <Badge variant="outline">
                                <Clock className="h-3 w-3 mr-1" />
                                {job.experienceLevel}
                              </Badge>
                            )}
                            {job.jobType && <Badge variant="outline">{job.jobType}</Badge>}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" onClick={() => editJob(job)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => deleteJob(job.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>

                      {/* Description */}
                      {job.description && (
                        <div>
                          <p className="text-sm text-muted-foreground">{job.description}</p>
                        </div>
                      )}

                      {/* Skills */}
                      <div className="space-y-3">
                        {job.requiredSkills.length > 0 && (
                          <div>
                            <p className="text-sm font-medium mb-2">Required Skills ({job.requiredSkills.length}):</p>
                            <div className="flex flex-wrap gap-1">
                              {job.requiredSkills.map((skill, index) => (
                                <Badge key={index} variant="default" className="text-xs">
                                  {skill}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                        {job.preferredSkills.length > 0 && (
                          <div>
                            <p className="text-sm font-medium mb-2">Preferred Skills ({job.preferredSkills.length}):</p>
                            <div className="flex flex-wrap gap-1">
                              {job.preferredSkills.map((skill, index) => (
                                <Badge key={index} variant="secondary" className="text-xs">
                                  {skill}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Footer */}
                      <div className="flex items-center justify-between pt-2 border-t">
                        <p className="text-xs text-muted-foreground">Added on {job.createdAt.toLocaleDateString()}</p>
                        <div className="flex gap-2">
                          <Button size="sm" asChild>
                            <Link href="/matches">View Matches</Link>
                          </Button>
                          <Button size="sm" variant="outline" asChild>
                            <Link href="/skill-analysis">Skill Analysis</Link>
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="text-center py-12">
              <CardContent>
                <Building className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Job Requirements Yet</h3>
                <p className="text-muted-foreground mb-4">
                  Add job requirements to start matching with uploaded resumes
                </p>
                <Button onClick={() => setShowForm(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Your First Job
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Next Steps */}
          {jobs.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Next Steps</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Button asChild className="h-auto p-4 flex-col">
                    <Link href="/matches">
                      <Users className="h-6 w-6 mb-2" />
                      <span className="font-medium">View Matches</span>
                      <span className="text-xs opacity-75">See candidate-job compatibility</span>
                    </Link>
                  </Button>
                  <Button asChild variant="outline" className="h-auto p-4 flex-col bg-transparent">
                    <Link href="/skill-analysis">
                      <Building className="h-6 w-6 mb-2" />
                      <span className="font-medium">Skill Analysis</span>
                      <span className="text-xs opacity-75">Analyze skill gaps</span>
                    </Link>
                  </Button>
                  <Button asChild variant="outline" className="h-auto p-4 flex-col bg-transparent">
                    <Link href="/upload-resumes">
                      <Plus className="h-6 w-6 mb-2" />
                      <span className="font-medium">Upload Resumes</span>
                      <span className="text-xs opacity-75">Add more candidates</span>
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
