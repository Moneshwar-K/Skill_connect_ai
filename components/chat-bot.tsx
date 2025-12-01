"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { X, Send, Bot, User, AlertCircle, Wifi, WifiOff } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface Message {
  id: string
  content: string
  sender: "user" | "bot"
  timestamp: Date
  error?: boolean
}

interface ChatBotProps {
  onClose: () => void
  resumeData: any
  analysis: any
}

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

export default function ChatBot({ onClose, resumeData, analysis }: ChatBotProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const [isOnline, setIsOnline] = useState(true)
  const scrollAreaRef = useRef<HTMLDivElement>(null)
  const [allCandidates, setAllCandidates] = useState<ResumeData[]>([])
  const [jobRequirements, setJobRequirements] = useState<JobRequirement[]>([])

  useEffect(() => {
    // Load all data from localStorage
    const candidates = JSON.parse(localStorage.getItem("resumeData") || "[]")
    const jobs = JSON.parse(localStorage.getItem("jobRequirements") || "[]")
    setAllCandidates(candidates)
    setJobRequirements(jobs)

    // Set initial welcome message
    const welcomeMessage: Message = {
      id: "1",
      content: `Hi ${resumeData?.name || "there"}! 👋 I'm your AI career advisor with access to all your platform data.

**I can help you with:**
• **Career Guidance** - Personalized advice based on your profile
• **Skill Analysis** - I know about ${candidates.length} candidates and their ${candidates.reduce((acc: number, c: ResumeData) => acc + c.hardSkills.length, 0)} total skills
• **Job Matching** - Access to ${jobs.length} job requirements for smart matching
• **Interview Prep** - Tips based on your skills: ${resumeData?.skills?.slice(0, 3).join(", ") || "your background"}
• **Roadmap Planning** - Personalized learning paths
• **Skill Gap Analysis** - Compare your skills with job market demands

**Current Platform Data:**
- ${candidates.length} uploaded resumes
- ${jobs.length} job requirements
- ${new Set(candidates.flatMap((c: ResumeData) => c.hardSkills)).size} unique skills tracked

What would you like to know about your career journey?`,
      sender: "bot",
      timestamp: new Date(),
    }
    setMessages([welcomeMessage])
  }, [resumeData])

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight
    }
  }, [messages])

  const generateResponse = (userMessage: string): string => {
    const message = userMessage.toLowerCase()

    // Skill gap analysis queries
    if (message.includes("skill gap") || message.includes("missing skill") || message.includes("skill analysis")) {
      const allSkills = allCandidates.flatMap((c) => c.hardSkills)
      const skillCounts = allSkills.reduce(
        (acc, skill) => {
          acc[skill] = (acc[skill] || 0) + 1
          return acc
        },
        {} as Record<string, number>,
      )

      const topSkills = Object.entries(skillCounts)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 5)
        .map(([skill, count]) => `${skill} (${count} candidates)`)

      const jobSkills = jobRequirements.flatMap((j) => j.requiredSkills)
      const missingSkills = jobSkills.filter((skill) => !allSkills.includes(skill))

      return `**Skill Gap Analysis:**

**Top Skills in Candidate Pool:**
${topSkills.map((skill) => `• ${skill}`).join("\n")}

**Skills in High Demand (from job requirements):**
${jobSkills
  .slice(0, 5)
  .map((skill) => `• ${skill}`)
  .join("\n")}

${
  missingSkills.length > 0
    ? `**Missing Skills (Training Opportunities):**
${missingSkills
  .slice(0, 5)
  .map((skill) => `• ${skill}`)
  .join("\n")}

**Recommendation:** Focus on learning ${missingSkills.slice(0, 2).join(" and ")} to improve job market competitiveness.`
    : "**Great news!** Your candidate pool covers most required skills."
}

**Next Steps:**
• Check detailed analysis at /skill-analysis
• Generate personalized roadmaps for skill development`
    }

    // Job matching queries
    if (message.includes("job match") || message.includes("job requirement") || message.includes("matching")) {
      if (jobRequirements.length === 0) {
        return `**Job Matching Status:**

Currently, there are no job requirements uploaded to the system.

**To enable job matching:**
1. Go to /job-requirements
2. Upload job descriptions or add manually
3. I'll then provide detailed matching analysis

**What I can do once jobs are added:**
• Match candidates to specific roles
• Calculate compatibility scores
• Identify skill gaps for each position
• Recommend best candidates for each job`
      }

      const totalMatches = allCandidates.length * jobRequirements.length
      const companies = [...new Set(jobRequirements.map((j) => j.company))]

      return `**Job Matching Analysis:**

**Current Data:**
• ${jobRequirements.length} job requirements from ${companies.length} companies
• ${allCandidates.length} candidates available for matching
• ${totalMatches} potential matches to analyze

**Top Job Roles:**
${jobRequirements
  .slice(0, 5)
  .map((job) => `• ${job.title} at ${job.company}`)
  .join("\n")}

**Companies Hiring:**
${companies
  .slice(0, 5)
  .map((company) => `• ${company}`)
  .join("\n")}

**Matching Insights:**
• Average skills per candidate: ${Math.round(allCandidates.reduce((acc, c) => acc + c.hardSkills.length, 0) / allCandidates.length)}
• Most common experience level: ${allCandidates.map((c) => c.experience).sort()[0]}

**View detailed matches at /matches**`
    }

    // Roadmap queries
    if (message.includes("roadmap") || message.includes("learning path") || message.includes("career path")) {
      const roadmaps = JSON.parse(localStorage.getItem("roadmapData") || "[]")

      return `**Learning Roadmaps:**

**Current Status:**
• ${roadmaps.length} personalized roadmaps generated
• ${allCandidates.length} candidates available for roadmap creation

**Popular Target Roles:**
• Frontend Developer
• Full Stack Developer  
• Backend Developer
• Data Scientist
• DevOps Engineer

**Roadmap Features:**
• Personalized based on current skills
• Step-by-step learning path
• Resource recommendations
• Progress tracking
• Duration estimates

${
  resumeData
    ? `**For ${resumeData.name}:**
Based on your skills (${resumeData.skills?.slice(0, 3).join(", ") || "your background"}), I recommend:
1. **Frontend Developer** - Good match for React/JavaScript skills
2. **Full Stack Developer** - Comprehensive growth path
3. **Backend Developer** - Server-side specialization

**Generate your roadmap at /roadmaps**`
    : "**Generate personalized roadmaps at /roadmaps**"
}`
    }

    // Candidate-specific queries
    if (message.includes("my skill") || message.includes("my profile") || message.includes("about me")) {
      if (!resumeData) {
        return `I don't have your specific profile loaded. However, I can see we have ${allCandidates.length} candidates in the system.

**To get personalized advice:**
1. Upload your resume at /upload-resumes
2. Or select your profile from the dashboard

**What I can tell you about our candidate pool:**
• Average experience: ${allCandidates.map((c) => c.experience).join(", ")}
• Top skills: ${[...new Set(allCandidates.flatMap((c) => c.hardSkills))].slice(0, 5).join(", ")}
• Education backgrounds: ${[...new Set(allCandidates.map((c) => c.degree))].slice(0, 3).join(", ")}`
      }

      return `**Your Profile Analysis:**

**Personal Details:**
• Name: ${resumeData.name}
• Experience: ${resumeData.experience || "Not specified"}
• Education: ${resumeData.degree || "Not specified"}

**Technical Skills (${resumeData.skills?.length || 0}):**
${resumeData.skills?.map((skill: string) => `• ${skill}`).join("\n") || "• No skills data available"}

**Strengths:**
${analysis?.strengths?.map((strength: string) => `• ${strength}`).join("\n") || "• Strong technical foundation\n• Good learning ability"}

**Areas for Improvement:**
${analysis?.weaknesses?.map((weakness: string) => `• ${weakness}`).join("\n") || "• Consider expanding skill set\n• Focus on practical projects"}

**Career Readiness Score:** ${analysis?.readinessScore || 75}%

**Recommended Next Steps:**
1. Build projects showcasing your ${resumeData.skills?.slice(0, 2).join(" and ") || "technical"} skills
2. Consider learning complementary technologies
3. Practice coding interviews and system design`
    }

    // General career advice
    if (message.includes("career advice") || message.includes("how to") || message.includes("tips")) {
      return `**Career Guidance Based on Platform Data:**

**Market Insights:**
• Most in-demand skills: ${[...new Set(allCandidates.flatMap((c) => c.hardSkills))].slice(0, 5).join(", ")}
• Average experience in our pool: ${allCandidates.map((c) => c.experience).join(", ")}
• ${jobRequirements.length} active job opportunities

**General Career Tips:**
1. **Skill Development**
   • Focus on trending technologies
   • Build a strong portfolio
   • Contribute to open source

2. **Job Search Strategy**
   • Tailor resume for each application
   • Network with industry professionals
   • Practice technical interviews

3. **Interview Preparation**
   • Master data structures & algorithms
   • Prepare system design basics
   • Practice behavioral questions

4. **Continuous Learning**
   • Stay updated with industry trends
   • Take online courses
   • Attend tech meetups/conferences

**Platform Resources:**
• Use /skill-analysis for gap identification
• Check /matches for job compatibility
• Generate learning paths at /roadmaps`
    }

    // Default response with platform context
    return `I understand you're asking about "${userMessage}". Let me help with that!

**Platform Overview:**
• **${allCandidates.length} Candidates** - Complete profiles with skills and experience
• **${jobRequirements.length} Job Requirements** - From various companies
• **${[...new Set(allCandidates.flatMap((c) => c.hardSkills))].size} Unique Skills** - Tracked across all profiles

**I can help you with:**
1. **Skill Analysis** - Compare skills across candidates and jobs
2. **Job Matching** - Find best candidate-job fits
3. **Career Roadmaps** - Personalized learning paths
4. **Interview Prep** - Based on job requirements
5. **Market Insights** - Trends from our data

**Try asking:**
• "What skills are missing in our candidate pool?"
• "Show me job matching insights"
• "How can I improve my career readiness?"
• "What roadmap should I follow for [role]?"

**Quick Actions:**
• Visit /skill-analysis for detailed insights
• Check /matches for compatibility scores
• Generate roadmaps at /roadmaps`
  }

  const sendMessage = async () => {
    if (!input.trim() || loading) return

    const userMessage: Message = {
      id: Date.now().toString(),
      content: input,
      sender: "user",
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    const currentInput = input
    setInput("")
    setLoading(true)

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: currentInput,
          resumeData,
          analysis,
          chatHistory: messages,
          allCandidates,
          jobRequirements,
        }),
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`)
      }

      const data = await response.json()

      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: data.response,
        sender: "bot",
        timestamp: new Date(),
      }

      setMessages((prev) => [...prev, botMessage])
      setIsOnline(true)
    } catch (error) {
      console.error("Chat error:", error)
      setIsOnline(false)

      // Use local intelligent response
      const intelligentResponse = generateResponse(currentInput)

      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: intelligentResponse,
        sender: "bot",
        timestamp: new Date(),
      }

      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const quickQuestions = [
    "What skills are missing in our candidates?",
    "Show me job matching insights",
    "How can I improve my readiness score?",
    "What roadmap should I follow?",
    "Which companies are hiring?",
    "What are the top skills in demand?",
  ]

  const handleQuickQuestion = (question: string) => {
    setInput(question)
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl h-[600px] flex flex-col">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle className="flex items-center space-x-2">
            <Bot className="h-5 w-5 text-blue-600" />
            <span>AI Career Advisor</span>
            <div className="flex items-center space-x-1">
              {isOnline ? <Wifi className="h-4 w-4 text-green-600" /> : <WifiOff className="h-4 w-4 text-orange-600" />}
              <span
                className={`text-xs px-2 py-1 rounded-full ${
                  isOnline ? "bg-green-100 text-green-800" : "bg-orange-100 text-orange-800"
                }`}
              >
                {isOnline ? "Smart Mode" : "Fallback Mode"}
              </span>
            </div>
          </CardTitle>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </CardHeader>

        <CardContent className="flex-1 flex flex-col space-y-4">
          {/* Status Alert */}
          {!isOnline && (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Running in fallback mode - I can still provide helpful career guidance based on your platform data!
              </AlertDescription>
            </Alert>
          )}

          {/* Messages */}
          <ScrollArea className="flex-1 pr-4" ref={scrollAreaRef}>
            <div className="space-y-4">
              {messages.map((message) => (
                <div key={message.id} className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[80%] rounded-lg p-3 ${
                      message.sender === "user"
                        ? "bg-blue-600 text-white"
                        : message.error
                          ? "bg-red-50 text-red-900 border border-red-200"
                          : "bg-gray-100 text-gray-900"
                    }`}
                  >
                    <div className="flex items-start space-x-2">
                      {message.sender === "bot" && (
                        <Bot className={`h-4 w-4 mt-0.5 flex-shrink-0 ${message.error ? "text-red-600" : ""}`} />
                      )}
                      {message.sender === "user" && <User className="h-4 w-4 mt-0.5 flex-shrink-0" />}
                      <div className="flex-1">
                        <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                        <p
                          className={`text-xs mt-1 ${
                            message.sender === "user"
                              ? "text-blue-100"
                              : message.error
                                ? "text-red-600"
                                : "text-gray-500"
                          }`}
                        >
                          {message.timestamp.toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-gray-100 rounded-lg p-3">
                    <div className="flex items-center space-x-2">
                      <Bot className="h-4 w-4" />
                      <div className="flex space-x-1">
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                        <div
                          className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                          style={{ animationDelay: "0.1s" }}
                        ></div>
                        <div
                          className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                          style={{ animationDelay: "0.2s" }}
                        ></div>
                      </div>
                      <span className="text-sm text-gray-600">Analyzing platform data...</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          {/* Quick Questions */}
          {messages.length === 1 && (
            <div className="space-y-2">
              <p className="text-sm text-gray-600">💡 Popular questions:</p>
              <div className="flex flex-wrap gap-2">
                {quickQuestions.map((question, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    size="sm"
                    onClick={() => handleQuickQuestion(question)}
                    className="text-xs hover:bg-blue-50"
                  >
                    {question}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {/* Input */}
          <div className="flex space-x-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask me about skills, jobs, roadmaps, or career advice..."
              disabled={loading}
              className="flex-1"
              maxLength={500}
            />
            <Button onClick={sendMessage} disabled={!input.trim() || loading}>
              <Send className="h-4 w-4" />
            </Button>
          </div>

          {/* Character count */}
          <div className="text-xs text-gray-500 text-right">{input.length}/500 characters</div>
        </CardContent>
      </Card>
    </div>
  )
}
