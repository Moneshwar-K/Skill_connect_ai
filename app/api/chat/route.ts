import { type NextRequest, NextResponse } from "next/server"
import { generateText } from "ai"
import { openai } from "@ai-sdk/openai"

export async function POST(request: NextRequest) {
  try {
    const { message, resumeData, analysis, chatHistory } = await request.json()

    // Predefined responses for common questions
    const commonResponses = {
      "how to become an sde at google": `To become a Software Development Engineer at Google, focus on these key areas:

1. **Technical Skills**: Master data structures, algorithms, and system design. Practice on LeetCode and HackerRank regularly.

2. **Programming Languages**: Be proficient in at least one language (Python, Java, C++, or Go are popular at Google).

3. **Projects**: Build impressive projects that demonstrate scalability, clean code, and problem-solving skills.

4. **Interview Preparation**: Practice coding interviews, system design questions, and behavioral questions using the STAR method.

5. **Networking**: Connect with Google employees, attend tech meetups, and contribute to open source projects.

Based on your current skills in ${resumeData?.skills?.slice(0, 3).join(", ") || "web development"}, I'd recommend focusing on algorithms and system design first.`,

      "which skills do i lack": `Based on your profile analysis, here are the key skills you should focus on:

**Priority Skills to Develop:**
${
  analysis?.weaknesses
    ?.slice(0, 3)
    .map((w: string, i: number) => `${i + 1}. ${w}`)
    .join("\n") ||
  "1. System design and architecture\n2. Advanced algorithms and data structures\n3. Testing and quality assurance"
}

**Recommended Learning Path:**
- Start with data structures and algorithms (LeetCode daily practice)
- Learn system design patterns and scalability concepts
- Practice with testing frameworks like Jest or PyTest
- Explore cloud technologies and DevOps practices

Your strengths in ${resumeData?.skills?.slice(0, 2).join(" and ") || "web development"} provide a solid foundation to build upon!`,

      "suggest projects for my resume": `Here are some impressive project ideas based on your current skill set:

**Full-Stack Projects:**
1. **Real-time Collaboration Tool** - Like Google Docs with live editing, user authentication, and real-time sync
2. **Microservices E-commerce Platform** - With separate services for users, products, orders, and payments
3. **Social Media Analytics Dashboard** - Aggregate data from multiple platforms with data visualization

**System Design Projects:**
4. **URL Shortener** - Like bit.ly with analytics, custom domains, and rate limiting
5. **Chat Application** - With message queues, real-time notifications, and file sharing
6. **Task Scheduler** - Distributed system for running background jobs at scale

Choose projects that showcase skills relevant to your target companies and demonstrate scalability, clean architecture, and real-world problem-solving.`,

      "what are my career strengths": `Based on your analysis, here are your top career strengths:

${analysis?.strengths?.map((s: string, i: number) => `✅ **${i + 1}. ${s}**`).join("\n\n") || "✅ **Strong technical foundation**\n✅ **Practical project experience**\n✅ **Modern technology stack knowledge"}

**How to Leverage These Strengths:**
- Highlight these in your resume and interviews
- Build projects that showcase these capabilities
- Seek roles that align with your strongest skills
- Mentor others in areas where you excel

Your current readiness score of ${analysis?.readinessScore || 75}% shows you're on a strong path. Focus on addressing the improvement areas while continuing to build on these strengths!`,

      "how can i improve my readiness score": `To improve your career readiness score from ${analysis?.readinessScore || 75}% to 90%+, focus on these areas:

**Immediate Actions (Next 2 weeks):**
- Complete 20 LeetCode problems (mix of easy/medium)
- Update your LinkedIn with recent projects and skills
- Create a compelling GitHub README for your top 3 projects

**Short-term Goals (Next month):**
- Learn system design fundamentals
- Build one impressive full-stack project
- Practice behavioral interview questions
- Network with professionals in your target companies

**Areas Needing Attention:**
${
  analysis?.weaknesses
    ?.slice(0, 3)
    .map((w: string, i: number) => `${i + 1}. ${w}`)
    .join("\n") || "1. System design knowledge\n2. Algorithm proficiency\n3. Testing practices"
}

Consistent daily practice and focusing on these gaps will significantly boost your readiness score!`,
    }

    // Check for common questions first
    const lowerMessage = message.toLowerCase()
    for (const [key, response] of Object.entries(commonResponses)) {
      if (lowerMessage.includes(key)) {
        return NextResponse.json({ response })
      }
    }

    // Try AI response if API key is available and quota allows
    if (process.env.OPENAI_API_KEY) {
      try {
        const context = `
        User Profile:
        - Name: ${resumeData?.name || "Student"}
        - Skills: ${resumeData?.skills?.join(", ") || "Not specified"}
        - Experience: ${resumeData?.experience?.join("; ") || "Not specified"}
        - Projects: ${resumeData?.projects?.join("; ") || "Not specified"}
        
        Career Analysis:
        - Strengths: ${analysis?.strengths?.join(", ") || "Not analyzed yet"}
        - Areas to improve: ${analysis?.weaknesses?.join(", ") || "Not analyzed yet"}
        - Ideal roles: ${analysis?.idealRoles?.join(", ") || "Not specified"}
        - Career readiness score: ${analysis?.readinessScore || "Not calculated"}%
        `

        const { text } = await generateText({
          model: openai("gpt-4o-mini"), // Using cheaper model
          system: `You are an expert AI career advisor. Provide helpful, specific, and actionable career advice. Keep responses concise (2-3 paragraphs max). Be encouraging and professional.`,
          prompt: `User context: ${context}

          User question: ${message}

          Provide personalized career advice based on their profile.`,
        })

        return NextResponse.json({ response: text })
      } catch (aiError) {
        console.warn("AI chat failed, using fallback response:", aiError)
        // Fall through to fallback response
      }
    }

    // Fallback response when AI is unavailable
    const fallbackResponse = `I understand you're asking about "${message}". While I'm having trouble accessing my AI capabilities right now, I can still help you with career guidance!

Based on your profile, I'd recommend focusing on:
- Strengthening your technical skills through consistent practice
- Building impressive projects that showcase your abilities  
- Preparing for technical interviews with coding challenges
- Networking with professionals in your target industry

Feel free to ask me specific questions about career paths, skill development, or interview preparation, and I'll do my best to provide helpful guidance!`

    return NextResponse.json({ response: fallbackResponse })
  } catch (error) {
    console.error("Chat error:", error)

    return NextResponse.json({
      response:
        "I'm having some technical difficulties right now, but I'm still here to help! Could you please rephrase your question or try asking about specific career topics like interview preparation, skill development, or job search strategies?",
    })
  }
}
