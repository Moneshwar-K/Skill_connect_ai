import { type NextRequest, NextResponse } from "next/server"
import { generateText } from "ai"
import { openai } from "@ai-sdk/openai"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params

    // Mock resume data (in production, fetch from database)
    const resumeData = {
      skills: ["JavaScript", "React", "Node.js", "Python", "SQL", "Git", "AWS", "Docker"],
      experience: [
        "Software Developer Intern at TechCorp (6 months)",
        "Frontend Developer at StartupXYZ (1 year)",
        "Freelance Web Developer (2 years)",
      ],
      projects: [
        "E-commerce Website using MERN Stack",
        "Task Management App with React Native",
        "Data Analysis Project using Python",
        "Real-time Chat Application",
      ],
    }

    // Fallback analysis data (used when API fails or quota exceeded)
    const fallbackAnalysis = {
      strengths: [
        "Strong full-stack development skills with MERN stack",
        "Good experience with modern JavaScript frameworks like React",
        "Hands-on project experience with real-world applications",
        "Familiarity with cloud technologies and containerization (AWS, Docker)",
        "Version control proficiency and collaborative development skills",
      ],
      weaknesses: [
        "Limited experience with system design and scalable architecture",
        "Could benefit from more backend optimization and database design knowledge",
        "Missing experience with automated testing frameworks and TDD practices",
        "Limited exposure to DevOps practices and CI/CD pipeline management",
        "Could strengthen data structures and algorithms for technical interviews",
      ],
      idealRoles: ["Full Stack Developer", "Frontend Developer", "Software Engineer"],
      readinessScore: 75,
    }

    // Check if OpenAI API key is available and try AI analysis
    if (process.env.OPENAI_API_KEY) {
      try {
        const { text } = await generateText({
          model: openai("gpt-4o-mini"), // Using cheaper model to reduce quota usage
          system: `You are an expert career counselor and technical recruiter. Analyze the given resume data and provide insights in JSON format with the following structure:
          {
            "strengths": ["strength1", "strength2", "strength3", "strength4", "strength5"],
            "weaknesses": ["weakness1", "weakness2", "weakness3", "weakness4", "weakness5"],
            "idealRoles": ["role1", "role2", "role3"],
            "readinessScore": number (0-100)
          }
          
          Be specific and actionable. Provide exactly 5 strengths, 5 weaknesses, and 3 ideal roles.`,
          prompt: `Analyze this resume data:
          
          Skills: ${resumeData.skills.join(", ")}
          Experience: ${resumeData.experience.join("; ")}
          Projects: ${resumeData.projects.join("; ")}
          
          Provide analysis focusing on strengths, areas for improvement, ideal roles, and career readiness score.`,
        })

        // Try to parse AI response
        const analysis = JSON.parse(text)

        // Validate structure
        const validatedAnalysis = {
          strengths: Array.isArray(analysis.strengths) ? analysis.strengths : fallbackAnalysis.strengths,
          weaknesses: Array.isArray(analysis.weaknesses) ? analysis.weaknesses : fallbackAnalysis.weaknesses,
          idealRoles: Array.isArray(analysis.idealRoles) ? analysis.idealRoles : fallbackAnalysis.idealRoles,
          readinessScore:
            typeof analysis.readinessScore === "number" ? analysis.readinessScore : fallbackAnalysis.readinessScore,
        }

        return NextResponse.json(validatedAnalysis)
      } catch (aiError) {
        console.warn("AI analysis failed, using fallback:", aiError)
        // Fall through to return fallback data
      }
    }

    // Return fallback analysis when AI is unavailable or fails
    return NextResponse.json(fallbackAnalysis)
  } catch (error) {
    console.error("Analysis error:", error)

    // Always return fallback data instead of error
    const fallbackAnalysis = {
      strengths: [
        "Strong technical foundation with modern web technologies",
        "Practical experience with full-stack development",
        "Good project portfolio demonstrating real-world applications",
        "Familiarity with industry-standard tools and practices",
        "Continuous learning and skill development mindset",
      ],
      weaknesses: [
        "Could benefit from more advanced system design knowledge",
        "Limited experience with large-scale application architecture",
        "Missing automated testing and quality assurance practices",
        "Could strengthen algorithmic problem-solving skills",
        "Limited exposure to enterprise-level development practices",
      ],
      idealRoles: ["Software Developer", "Full Stack Engineer", "Web Developer"],
      readinessScore: 70,
    }

    return NextResponse.json(fallbackAnalysis)
  }
}
