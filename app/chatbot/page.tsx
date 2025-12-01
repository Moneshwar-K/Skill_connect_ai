"use client"

import type React from "react"
import { useState, useRef, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Bot,
  User,
  Send,
  Sparkles,
  BookOpen,
  Target,
  TrendingUp,
  MessageSquare,
  Lightbulb,
  ArrowLeft,
  ExternalLink,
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

interface Message {
  id: string
  type: "user" | "bot"
  content: string
  timestamp: Date
  suggestions?: string[]
  resources?: Array<{
    title: string
    url: string
    platform: string
  }>
}

const quickQuestions = [
  "What skills should I learn for web development?",
  "How can I improve my resume?",
  "What career paths are available in tech?",
  "How do I prepare for technical interviews?",
  "What programming language should I start with?",
  "How can I build a strong portfolio?",
]

const careerTopics = [
  { icon: BookOpen, label: "Learning Path", color: "bg-blue-500" },
  { icon: Target, label: "Career Goals", color: "bg-green-500" },
  { icon: TrendingUp, label: "Skill Development", color: "bg-purple-500" },
  { icon: Lightbulb, label: "Project Ideas", color: "bg-orange-500" },
]

export default function ChatbotPage() {
  const [messages, setMessages] = useState<Message[]>([])
  const [inputMessage, setInputMessage] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [resumeData, setResumeData] = useState<ResumeData[]>([])
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    loadResumeData()
    initializeChat()
  }, [])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const loadResumeData = () => {
    const storedData = localStorage.getItem("resumeData")
    if (storedData) {
      setResumeData(JSON.parse(storedData))
    }
  }

  const initializeChat = () => {
    const storedData = localStorage.getItem("resumeData")
    const candidates = storedData ? JSON.parse(storedData) : []

    let welcomeMessage = ""
    if (candidates.length > 0) {
      const candidateNames = candidates.map((c: ResumeData) => c.name).join(", ")
      const allSkills = [...new Set(candidates.flatMap((c: ResumeData) => c.hardSkills))]

      welcomeMessage = `Hello! I'm your AI career assistant. I can see you have ${candidates.length} candidate${candidates.length > 1 ? "s" : ""} in the system: ${candidateNames}.

Based on the uploaded resumes, I can help with:
• **Personalized Career Guidance** - Tailored advice for each candidate's skills (${allSkills.slice(0, 5).join(", ")}${allSkills.length > 5 ? ` and ${allSkills.length - 5} more` : ""})
• **Skill Development** - Recommendations based on current skill gaps
• **Interview Preparation** - Technical and behavioral interview strategies
• **Learning Roadmaps** - Step-by-step career development plans
• **Job Matching** - Find suitable roles based on candidate profiles

What would you like to know about career development for your candidates?`
    } else {
      welcomeMessage = `Hello! I'm your AI career assistant. I can help you with career guidance, but I notice you haven't uploaded any resumes yet.

I can still assist with:
• **General Career Advice** - Industry trends and career paths
• **Skill Development** - Learning recommendations for various roles
• **Interview Preparation** - Tips and strategies
• **Resume Building** - Best practices and optimization

Upload some resumes first to get personalized guidance, or ask me any general career questions!`
    }

    setMessages([
      {
        id: "1",
        type: "bot",
        content: welcomeMessage,
        timestamp: new Date(),
        suggestions:
          candidates.length > 0
            ? [`Analyze skills for ${candidates[0]?.name}`, "Create learning roadmap", "Interview preparation tips"]
            : quickQuestions.slice(0, 3),
      },
    ])
  }

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  const generateAIResponse = async (userMessage: string): Promise<Message> => {
    await new Promise((resolve) => setTimeout(resolve, 1500))

    const lowerMessage = userMessage.toLowerCase()

    // Check if asking about specific candidate
    const mentionedCandidate = resumeData.find((candidate) => lowerMessage.includes(candidate.name.toLowerCase()))

    if (mentionedCandidate) {
      return {
        id: Date.now().toString(),
        type: "bot",
        content: `Great! Let me provide personalized guidance for **${mentionedCandidate.name}**.

**Current Profile:**
• **Skills:** ${mentionedCandidate.hardSkills.join(", ")}
• **Experience:** ${mentionedCandidate.experience}
• **Education:** ${mentionedCandidate.degree}
• **Projects:** ${mentionedCandidate.projects.length} projects

**Personalized Recommendations:**
Based on ${mentionedCandidate.name}'s current skills in ${mentionedCandidate.hardSkills.slice(0, 3).join(", ")}, I recommend:

1. **Skill Enhancement:** Focus on advanced concepts in ${mentionedCandidate.hardSkills[0] || "your strongest skill"}
2. **Portfolio Projects:** Build 2-3 projects showcasing ${mentionedCandidate.hardSkills.slice(0, 2).join(" and ")} integration
3. **Interview Prep:** Practice coding challenges and system design questions
4. **Networking:** Connect with professionals in companies that value ${mentionedCandidate.hardSkills[0]} skills

Would you like me to create a detailed roadmap or analyze specific aspects of ${mentionedCandidate.name}'s profile?`,
        timestamp: new Date(),
        suggestions: [
          `Create roadmap for ${mentionedCandidate.name}`,
          `Skill gap analysis for ${mentionedCandidate.name}`,
          `Interview prep for ${mentionedCandidate.name}`,
        ],
      }
    }

    // Skill analysis for all candidates
    if (lowerMessage.includes("skill") && lowerMessage.includes("analysis") && resumeData.length > 0) {
      const allSkills = resumeData.flatMap((candidate) => candidate.hardSkills)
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

      return {
        id: Date.now().toString(),
        type: "bot",
        content: `Here's the skill analysis for your ${resumeData.length} candidates:

**Most Common Skills:**
${topSkills
  .map(
    ([skill, count], index) =>
      `${index + 1}. **${skill}** - ${count} candidate${count > 1 ? "s" : ""} (${Math.round((count / resumeData.length) * 100)}%)`,
  )
  .join("\n")}

**Skill Distribution Insights:**
• **Strong Areas:** Your candidate pool excels in ${topSkills
          .slice(0, 2)
          .map(([skill]) => skill)
          .join(" and ")}
• **Diversity:** ${Object.keys(skillCounts).length} unique skills across all candidates
• **Experience Levels:** ${resumeData.map((c) => c.experience).join(", ")}

**Recommendations:**
• Leverage the strong ${topSkills[0][0]} skills for immediate placements
• Consider upskilling programs for emerging technologies
• Create specialized teams based on skill clusters

Would you like detailed analysis for specific candidates or skill gap recommendations?`,
        timestamp: new Date(),
        suggestions: ["Show skill gaps", "Recommend training programs", "Create skill-based teams"],
      }
    }

    // Career guidance responses based on uploaded data
    if (
      lowerMessage.includes("web development") ||
      lowerMessage.includes("frontend") ||
      lowerMessage.includes("backend")
    ) {
      const webDevCandidates = resumeData.filter((candidate) =>
        candidate.hardSkills.some((skill) =>
          ["JavaScript", "React", "HTML", "CSS", "Node.js", "Angular", "Vue"].includes(skill),
        ),
      )

      let response = `Great question about web development! `

      if (webDevCandidates.length > 0) {
        response += `I can see you have ${webDevCandidates.length} candidate${webDevCandidates.length > 1 ? "s" : ""} with web development skills: ${webDevCandidates.map((c) => c.name).join(", ")}.

**Personalized Web Development Roadmap:**`

        webDevCandidates.forEach((candidate) => {
          const hasReact = candidate.hardSkills.includes("React")
          const hasNode = candidate.hardSkills.includes("Node.js")

          response += `\n\n**For ${candidate.name}:**`
          if (hasReact && hasNode) {
            response += `\n• **Advanced Full-Stack:** Focus on TypeScript, testing, and deployment`
          } else if (hasReact) {
            response += `\n• **Backend Integration:** Learn Node.js and databases to become full-stack`
          } else {
            response += `\n• **Modern Frontend:** Start with React, then add backend skills`
          }
        })
      } else {
        response += `Here's a comprehensive web development roadmap:

**Frontend Development Path:**
1. **HTML & CSS Fundamentals** (2-3 weeks)
2. **JavaScript Essentials** (4-6 weeks)
3. **React.js Framework** (6-8 weeks)
4. **State Management** (2-3 weeks)

**Backend Development Path:**
1. **Node.js & Express** (4-6 weeks)
2. **Database Design** (3-4 weeks)
3. **API Development** (3-4 weeks)
4. **Authentication & Security** (2-3 weeks)`
      }

      return {
        id: Date.now().toString(),
        type: "bot",
        content: response,
        timestamp: new Date(),
        suggestions:
          webDevCandidates.length > 0
            ? [`Create roadmap for ${webDevCandidates[0].name}`, "Show project ideas", "Interview preparation"]
            : ["Show me specific courses", "What projects should I build?", "How long to become job-ready?"],
        resources: [
          { title: "The Complete Web Developer Course", url: "https://udemy.com", platform: "Udemy" },
          { title: "React - The Complete Guide", url: "https://udemy.com", platform: "Udemy" },
          { title: "freeCodeCamp Web Development", url: "https://freecodecamp.org", platform: "freeCodeCamp" },
        ],
      }
    }

    if (lowerMessage.includes("resume") || lowerMessage.includes("cv")) {
      let response = `Here are key tips to improve resumes`

      if (resumeData.length > 0) {
        response += ` for your ${resumeData.length} candidates:

**Specific Recommendations:**`

        resumeData.forEach((candidate) => {
          response += `\n\n**${candidate.name}:**`
          response += `\n• **Skills Section:** Highlight ${candidate.hardSkills.slice(0, 3).join(", ")} prominently`
          if (candidate.projects.length > 0) {
            response += `\n• **Projects:** Expand on "${candidate.projects[0]}" with metrics and technologies`
          }
          response += `\n• **Experience:** Quantify achievements in ${candidate.experience} role`
        })

        response += `\n\n**General Improvements for All Candidates:**`
      } else {
        response += `:

**Technical Resume Structure:**`
      }

      response += `
• **Header:** Name, email, phone, LinkedIn, GitHub
• **Technical Skills:** Categorized by languages, frameworks, tools
• **Projects:** 3-4 relevant projects with tech stack and links
• **Experience:** Focus on achievements with metrics
• **ATS Optimization:** Use standard headings and relevant keywords`

      return {
        id: Date.now().toString(),
        type: "bot",
        content: response,
        timestamp: new Date(),
        suggestions:
          resumeData.length > 0
            ? [`Analyze ${resumeData[0].name}'s resume`, "Project showcase tips", "ATS optimization"]
            : ["How to showcase projects?", "Technical skills formatting", "ATS optimization guide"],
      }
    }

    // Default response with context
    let contextualResponse = `I understand you're asking about "${userMessage}". `

    if (resumeData.length > 0) {
      const allSkills = [...new Set(resumeData.flatMap((c) => c.hardSkills))]
      contextualResponse += `Based on your candidates' skills in ${allSkills.slice(0, 3).join(", ")}, here's my advice:

**Personalized Guidance:**
• **Skill Development:** Focus on advancing current strengths while filling gaps
• **Career Paths:** Multiple opportunities in ${allSkills.includes("React") ? "frontend" : allSkills.includes("Python") ? "backend/data science" : "software development"}
• **Market Positioning:** Leverage the strong foundation in ${allSkills[0] || "technical skills"}

**Next Steps:**
1. Identify specific career goals for each candidate
2. Create targeted learning plans
3. Build portfolio projects showcasing skills
4. Practice technical interviews`
    } else {
      contextualResponse += `Here are some key career development areas to consider:

**Essential Focus Areas:**
• **Skill Development:** Choose technologies based on market demand
• **Portfolio Building:** Create projects that demonstrate capabilities
• **Networking:** Connect with industry professionals
• **Continuous Learning:** Stay updated with technology trends`
    }

    return {
      id: Date.now().toString(),
      type: "bot",
      content: contextualResponse,
      timestamp: new Date(),
      suggestions:
        resumeData.length > 0
          ? ["Create personalized roadmap", "Analyze skill gaps", "Job matching advice"]
          : ["Upload resumes for personalized advice", "General career guidance", "Industry trends"],
    }
  }

  const sendMessage = async (message: string) => {
    if (!message.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      type: "user",
      content: message,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInputMessage("")
    setIsLoading(true)

    try {
      const botResponse = await generateAIResponse(message)
      setMessages((prev) => [...prev, botResponse])
    } catch (error) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: "bot",
        content: "I apologize, but I'm having trouble processing your request right now. Please try again in a moment.",
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    sendMessage(inputMessage)
  }

  const handleSuggestionClick = (suggestion: string) => {
    sendMessage(suggestion)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto p-6 max-w-4xl">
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
                <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full">
                  <Bot className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold">AI Career Assistant</h1>
                  <p className="text-muted-foreground">Get personalized career guidance based on uploaded resumes</p>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Topics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {careerTopics.map((topic, index) => (
              <Card key={index} className="cursor-pointer hover:shadow-md transition-shadow">
                <CardContent className="p-4 text-center">
                  <div
                    className={`w-10 h-10 ${topic.color} rounded-full flex items-center justify-center mx-auto mb-2`}
                  >
                    <topic.icon className="h-5 w-5 text-white" />
                  </div>
                  <p className="text-sm font-medium">{topic.label}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Candidate Summary */}
          {resumeData.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Loaded Candidates ({resumeData.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {resumeData.slice(0, 4).map((candidate, index) => (
                    <div key={index} className="p-3 bg-gray-50 rounded-lg">
                      <p className="font-medium">{candidate.name}</p>
                      <p className="text-sm text-muted-foreground">{candidate.experience}</p>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {candidate.hardSkills.slice(0, 3).map((skill, skillIndex) => (
                          <Badge key={skillIndex} variant="outline" className="text-xs">
                            {skill}
                          </Badge>
                        ))}
                        {candidate.hardSkills.length > 3 && (
                          <Badge variant="outline" className="text-xs">
                            +{candidate.hardSkills.length - 3}
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Chat Interface */}
          <Card className="h-[600px] flex flex-col">
            <CardHeader className="border-b">
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                Chat with AI Assistant
                <Badge variant="secondary" className="ml-auto">
                  <Sparkles className="h-3 w-3 mr-1" />
                  {resumeData.length > 0 ? "Personalized" : "General"} Mode
                </Badge>
              </CardTitle>
            </CardHeader>

            <CardContent className="flex-1 flex flex-col p-0 min-h-0">
              {/* Messages */}
              <ScrollArea className="flex-1 min-h-0 p-4">
                <div className="space-y-4">
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex gap-3 ${message.type === "user" ? "justify-end" : "justify-start"}`}
                    >
                      {message.type === "bot" && (
                        <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
                          <Bot className="h-4 w-4 text-white" />
                        </div>
                      )}

                      <div className={`max-w-[80%] space-y-2 ${message.type === "user" ? "order-first" : ""}`}>
                        <div
                          className={`p-3 rounded-lg ${
                            message.type === "user" ? "bg-primary text-primary-foreground ml-auto" : "bg-muted"
                          }`}
                        >
                          <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                        </div>

                        {message.resources && (
                          <div className="space-y-2">
                            <p className="text-xs font-medium text-muted-foreground">Recommended Resources:</p>
                            <div className="grid grid-cols-1 gap-2">
                              {message.resources.map((resource, index) => (
                                <div key={index} className="flex items-center gap-2 p-2 bg-blue-50 rounded text-xs">
                                  <ExternalLink className="h-3 w-3 text-blue-600" />
                                  <span className="font-medium">{resource.title}</span>
                                  <Badge variant="outline" className="text-xs">
                                    {resource.platform}
                                  </Badge>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {message.suggestions && (
                          <div className="flex flex-wrap gap-2">
                            {message.suggestions.map((suggestion, index) => (
                              <Button
                                key={index}
                                variant="outline"
                                size="sm"
                                className="text-xs h-7 bg-transparent"
                                onClick={() => handleSuggestionClick(suggestion)}
                              >
                                {suggestion}
                              </Button>
                            ))}
                          </div>
                        )}

                        <p className="text-xs text-muted-foreground">{message.timestamp.toLocaleTimeString()}</p>
                      </div>

                      {message.type === "user" && (
                        <div className="w-8 h-8 bg-gray-500 rounded-full flex items-center justify-center flex-shrink-0">
                          <User className="h-4 w-4 text-white" />
                        </div>
                      )}
                    </div>
                  ))}

                  {isLoading && (
                    <div className="flex gap-3">
                      <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                        <Bot className="h-4 w-4 text-white" />
                      </div>
                      <div className="bg-muted p-3 rounded-lg">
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
                      </div>
                    </div>
                  )}
                </div>
                <div ref={messagesEndRef} />
              </ScrollArea>

              {/* Input */}
              <div className="border-t p-4">
                <form onSubmit={handleSubmit} className="flex gap-2">
                  <Input
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    placeholder={
                      resumeData.length > 0
                        ? "Ask about your candidates' career development..."
                        : "Ask me anything about career development..."
                    }
                    disabled={isLoading}
                    className="flex-1"
                  />
                  <Button type="submit" disabled={isLoading || !inputMessage.trim()}>
                    <Send className="h-4 w-4" />
                  </Button>
                </form>

                {/* Quick Questions */}
                <div className="mt-3">
                  <p className="text-xs text-muted-foreground mb-2">
                    {resumeData.length > 0 ? "Personalized questions:" : "Quick questions:"}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {(resumeData.length > 0
                      ? [`Analyze ${resumeData[0]?.name}'s skills`, "Create learning roadmap", "Job matching advice"]
                      : quickQuestions.slice(0, 3)
                    ).map((question, index) => (
                      <Button
                        key={index}
                        variant="ghost"
                        size="sm"
                        className="text-xs h-6 px-2"
                        onClick={() => handleSuggestionClick(question)}
                        disabled={isLoading}
                      >
                        {question}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
