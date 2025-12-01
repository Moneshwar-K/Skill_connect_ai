import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params

    // In production, fetch from database
    // const roadmap = await getRoadmapFromDatabase(id)

    // Mock roadmap data
    const mockRoadmap = [
      {
        week: 1,
        title: "Foundation & Assessment",
        description: "Assess current skills and understand target company requirements",
        tasks: [
          "Research target company job requirements and culture",
          "Complete coding assessment on HackerRank/LeetCode",
          "Update LinkedIn profile and GitHub repositories",
          "Create a study schedule for the next 4 weeks",
        ],
        completed: false,
      },
      {
        week: 2,
        title: "Technical Skills Enhancement",
        description: "Focus on core technical skills and data structures",
        tasks: [
          "Complete 20 LeetCode problems (Easy to Medium)",
          "Study system design fundamentals",
          "Build a portfolio project relevant to target role",
          "Practice coding interviews with peers",
        ],
        completed: false,
      },
      {
        week: 3,
        title: "Advanced Preparation",
        description: "Advanced topics and interview preparation",
        tasks: [
          "Complete system design course",
          "Practice behavioral interview questions",
          "Contribute to open source projects",
          "Network with current employees on LinkedIn",
        ],
        completed: false,
      },
      {
        week: 4,
        title: "Application & Final Prep",
        description: "Apply and prepare for interviews",
        tasks: [
          "Submit application to target company",
          "Complete mock interviews",
          "Prepare questions to ask interviewers",
          "Review and polish all projects",
        ],
        completed: false,
      },
    ]

    return NextResponse.json(mockRoadmap)
  } catch (error) {
    console.error("Error fetching roadmap:", error)
    return NextResponse.json({ error: "Failed to fetch roadmap" }, { status: 500 })
  }
}
