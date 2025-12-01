import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params

    // In production, fetch personalized courses from database
    // const courses = await getCoursesFromDatabase(id)

    // Mock course recommendations
    const mockCourses = [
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
        title: "React - The Complete Guide",
        provider: "YouTube",
        url: "https://youtube.com/watch?v=bMknfKXIFA8",
        duration: "12 hours",
        level: "Intermediate",
        category: "Frontend",
      },
      {
        title: "Node.js Tutorial for Beginners",
        provider: "YouTube",
        url: "https://youtube.com/watch?v=TlB_eWDSMt4",
        duration: "3 hours",
        level: "Beginner",
        category: "Backend",
      },
      {
        title: "AWS Cloud Practitioner",
        provider: "Coursera",
        url: "https://www.coursera.org/learn/aws-cloud-practitioner-essentials",
        duration: "4 weeks",
        level: "Beginner",
        category: "Cloud",
      },
      {
        title: "Database Management Systems",
        provider: "NPTEL",
        url: "https://nptel.ac.in/courses/106/105/106105175/",
        duration: "8 weeks",
        level: "Intermediate",
        category: "Database",
      },
      {
        title: "Git and GitHub for Beginners",
        provider: "YouTube",
        url: "https://youtube.com/watch?v=RGOj5yH7evk",
        duration: "1 hour",
        level: "Beginner",
        category: "Tools",
      },
      {
        title: "Python for Data Science",
        provider: "Coursera",
        url: "https://www.coursera.org/learn/python-data-analysis",
        duration: "6 weeks",
        level: "Intermediate",
        category: "Data Science",
      },
    ]

    return NextResponse.json(mockCourses)
  } catch (error) {
    console.error("Error fetching courses:", error)
    return NextResponse.json({ error: "Failed to fetch courses" }, { status: 500 })
  }
}
