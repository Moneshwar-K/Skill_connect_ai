import { type NextRequest, NextResponse } from "next/server"
import { generateText } from "ai"
import { openai } from "@ai-sdk/openai"

export async function POST(request: NextRequest) {
  try {
    const { resumeId, dreamCompany, skills, experience } = await request.json()

    // Validate input
    if (!dreamCompany || !skills || !experience) {
      return NextResponse.json({ error: "Missing required data" }, { status: 400 })
    }

    // Fallback roadmap data
    const fallbackRoadmap = {
      roadmap: [
        {
          week: 1,
          title: "Foundation & Company Research",
          description: `Deep dive into ${dreamCompany} requirements and assess your current skills`,
          tasks: [
            `Research ${dreamCompany} job postings, culture, and recent news`,
            "Complete a comprehensive skills assessment",
            "Update your LinkedIn profile with relevant keywords",
            "Audit and improve your GitHub repositories",
            "Create a detailed 4-week study schedule",
          ],
          completed: false,
        },
        {
          week: 2,
          title: "Technical Skills Enhancement",
          description: "Focus on core technical skills and coding proficiency",
          tasks: [
            "Complete 25 coding problems on LeetCode (Easy to Medium)",
            "Study system design fundamentals and common patterns",
            "Build or improve a portfolio project relevant to your target role",
            "Practice coding interviews with mock sessions",
            "Review and strengthen your primary programming language skills",
          ],
          completed: false,
        },
        {
          week: 3,
          title: "Advanced Preparation & Networking",
          description: "Advanced topics, behavioral prep, and professional networking",
          tasks: [
            "Complete advanced system design scenarios and case studies",
            "Practice behavioral interview questions using the STAR method",
            "Contribute to relevant open source projects",
            `Network with current ${dreamCompany} employees on LinkedIn`,
            "Prepare thoughtful questions about the company and role",
          ],
          completed: false,
        },
        {
          week: 4,
          title: "Application & Final Interview Prep",
          description: "Submit applications and prepare for the interview process",
          tasks: [
            `Submit tailored application to ${dreamCompany} with optimized resume`,
            "Complete comprehensive mock interviews (technical and behavioral)",
            "Research your potential interviewers and team structure",
            "Prepare a 30-60-90 day plan for your target role",
            "Review all projects and prepare to discuss technical decisions",
          ],
          completed: false,
        },
      ],
      courses: [
        {
          title: "Data Structures and Algorithms",
          provider: "NPTEL",
          url: "https://nptel.ac.in/courses/106/102/106102064/",
          duration: "12 weeks",
          level: "Intermediate",
          category: "Programming",
        },
        {
          title: "System Design Interview Preparation",
          provider: "YouTube",
          url: "https://youtube.com/playlist?list=PLMCXHnjXnTnvo6alSjVkgxV-VH6EPyvoX",
          duration: "10 hours",
          level: "Advanced",
          category: "System Design",
        },
        {
          title: "JavaScript Algorithms and Data Structures",
          provider: "freeCodeCamp",
          url: "https://www.freecodecamp.org/learn/javascript-algorithms-and-data-structures/",
          duration: "300 hours",
          level: "Intermediate",
          category: "Programming",
        },
        {
          title: "React Complete Course",
          provider: "YouTube",
          url: "https://youtube.com/watch?v=bMknfKXIFA8",
          duration: "12 hours",
          level: "Intermediate",
          category: "Frontend",
        },
        {
          title: "Node.js Complete Guide",
          provider: "YouTube",
          url: "https://youtube.com/watch?v=TlB_eWDSMt4",
          duration: "8 hours",
          level: "Intermediate",
          category: "Backend",
        },
        {
          title: "AWS Cloud Practitioner Essentials",
          provider: "Coursera",
          url: "https://www.coursera.org/learn/aws-cloud-practitioner-essentials",
          duration: "4 weeks",
          level: "Beginner",
          category: "Cloud",
        },
      ],
    }

    // Try AI generation if API key is available
    if (process.env.OPENAI_API_KEY) {
      try {
        const { text } = await generateText({
          model: openai("gpt-4o-mini"), // Using cheaper model
          system: `Create a 4-week career roadmap in JSON format. Focus on practical, actionable steps for landing a job at the target company.`,
          prompt: `Create a roadmap for ${dreamCompany} with skills: ${skills.join(", ")} and experience: ${experience.join("; ")}`,
        })

        const aiResult = JSON.parse(text)

        // Validate and merge with fallback
        const result = {
          roadmap: Array.isArray(aiResult.roadmap) ? aiResult.roadmap : fallbackRoadmap.roadmap,
          courses: Array.isArray(aiResult.courses) ? aiResult.courses : fallbackRoadmap.courses,
        }

        return NextResponse.json(result)
      } catch (aiError) {
        console.warn("AI roadmap generation failed, using fallback:", aiError)
        // Fall through to return fallback data
      }
    }

    // Return fallback roadmap
    return NextResponse.json(fallbackRoadmap)
  } catch (error) {
    console.error("Roadmap generation error:", error)

    // Always return fallback data
    const fallbackRoadmap = {
      roadmap: [
        {
          week: 1,
          title: "Assessment & Planning",
          description: "Evaluate current skills and create a learning plan",
          tasks: [
            "Complete skills assessment",
            "Research target company requirements",
            "Create study schedule",
            "Update professional profiles",
          ],
          completed: false,
        },
        {
          week: 2,
          title: "Skill Development",
          description: "Focus on core technical skills",
          tasks: [
            "Practice coding problems",
            "Study system design basics",
            "Build portfolio projects",
            "Practice interviews",
          ],
          completed: false,
        },
        {
          week: 3,
          title: "Advanced Preparation",
          description: "Advanced topics and networking",
          tasks: [
            "Advanced system design",
            "Behavioral interview prep",
            "Open source contributions",
            "Professional networking",
          ],
          completed: false,
        },
        {
          week: 4,
          title: "Application & Interviews",
          description: "Apply and prepare for interviews",
          tasks: ["Submit applications", "Mock interviews", "Research interviewers", "Final preparations"],
          completed: false,
        },
      ],
      courses: [
        {
          title: "Programming Fundamentals",
          provider: "freeCodeCamp",
          url: "https://www.freecodecamp.org/",
          duration: "Variable",
          level: "Beginner",
          category: "Programming",
        },
      ],
    }

    return NextResponse.json(fallbackRoadmap)
  }
}
