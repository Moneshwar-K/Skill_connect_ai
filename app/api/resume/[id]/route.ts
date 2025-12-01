import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params

    // In production, fetch from database
    // const resumeData = await getResumeFromDatabase(id)

    // Mock data for demo
    const mockResumeData = {
      id,
      name: "John Doe",
      email: "john.doe@email.com",
      phone: "+1-234-567-8900",
      skills: ["JavaScript", "React", "Node.js", "Python", "SQL", "Git", "AWS", "Docker"],
      experience: [
        "Software Developer Intern at TechCorp (6 months)",
        "Frontend Developer at StartupXYZ (1 year)",
        "Freelance Web Developer (2 years)",
      ],
      education: ["B.Tech Computer Science - ABC University (2020-2024)", "High School - XYZ School (2018-2020)"],
      projects: [
        "E-commerce Website using MERN Stack",
        "Task Management App with React Native",
        "Data Analysis Project using Python",
        "Real-time Chat Application",
      ],
    }

    return NextResponse.json(mockResumeData)
  } catch (error) {
    console.error("Error fetching resume:", error)
    return NextResponse.json({ error: "Failed to fetch resume" }, { status: 500 })
  }
}
