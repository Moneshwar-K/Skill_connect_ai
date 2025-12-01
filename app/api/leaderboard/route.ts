import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    // In production, fetch from database
    // const leaderboard = await getLeaderboardFromDatabase()

    // Mock data for demo
    const mockLeaderboard = [
      {
        id: "user_1",
        name: "Alice Johnson",
        readinessScore: 92,
        dreamCompany: "Google",
        topSkills: ["React", "Node.js", "Python", "AWS", "System Design"],
        completedWeeks: 4,
        rank: 1,
      },
      {
        id: "user_2",
        name: "Bob Smith",
        readinessScore: 88,
        dreamCompany: "Microsoft",
        topSkills: ["JavaScript", "C#", ".NET", "Azure", "SQL"],
        completedWeeks: 3,
        rank: 2,
      },
      {
        id: "user_3",
        name: "Carol Davis",
        readinessScore: 85,
        dreamCompany: "Amazon",
        topSkills: ["Java", "Spring", "Docker", "Kubernetes", "MongoDB"],
        completedWeeks: 4,
        rank: 3,
      },
      {
        id: "user_4",
        name: "David Wilson",
        readinessScore: 82,
        dreamCompany: "Meta",
        topSkills: ["React", "GraphQL", "TypeScript", "Redis"],
        completedWeeks: 2,
        rank: 4,
      },
      {
        id: "user_5",
        name: "Eva Martinez",
        readinessScore: 79,
        dreamCompany: "Apple",
        topSkills: ["Swift", "iOS", "Objective-C", "Core Data"],
        completedWeeks: 3,
        rank: 5,
      },
      {
        id: "user_6",
        name: "Frank Brown",
        readinessScore: 76,
        dreamCompany: "Netflix",
        topSkills: ["Python", "Django", "PostgreSQL", "Docker"],
        completedWeeks: 2,
        rank: 6,
      },
    ]

    return NextResponse.json(mockLeaderboard)
  } catch (error) {
    console.error("Leaderboard error:", error)
    return NextResponse.json({ error: "Failed to fetch leaderboard" }, { status: 500 })
  }
}
