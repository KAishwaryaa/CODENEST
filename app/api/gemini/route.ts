import { NextRequest, NextResponse } from "next/server";
import { Groq } from "groq-sdk";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

const FALLBACK_RESUME = `
# JOHN DOE
Software Engineer | [Location] | [Email]

## PROFESSIONAL SUMMARY
Dedicated and innovative Software Engineer with 5+ years of experience in building scalable web applications. Expert in React, Next.js, and TypeScript.

## SKILLS
- Languages: TypeScript, JavaScript, Python, Go
- Frameworks: React, Next.js, Node.js, Express
- Tools: Docker, AWS, Git, CI/CD

## EXPERIENCE
### Senior Developer | TechCorp | 2020 - Present
- Led the migration from monolithic architecture to microservices.
- Improved application performance by 40% using Next.js App Router.
`;

const FALLBACK_PREP = {
  aptitude: [
    { q: "What is the next number in the sequence: 2, 6, 12, 20, ...?", a: "30 (Pattern: n^2 + n)" },
    { q: "If a train travels at 60km/h, how far does it go in 45 minutes?", a: "45km" }
  ],
  technical: [
    { q: "Explain the difference between Virtual DOM and Shadow DOM.", a: "Virtual DOM is a React concept for performance, Shadow DOM is a web standard for encapsulation." },
    { q: "What are React Hooks and why were they introduced?", a: "Hooks allow using state and lifecycle features in functional components." }
  ],
  hr: [
    { q: "Tell me about yourself.", a: "Focus on professional achievements and current goals." },
    { q: "Where do you see yourself in 5 years?", a: "Demonstrate ambition and alignment with company growth." }
  ]
};

export async function POST(req: NextRequest) {
  try {
    const { prompt, type } = await req.json();

    if (!process.env.GROQ_API_KEY) {
      return NextResponse.json({
        content: type === "resume" ? FALLBACK_RESUME : JSON.stringify(FALLBACK_PREP),
        fallback: true
      });
    }

    const systemPrompt = type === "resume" 
      ? "You are an expert ATS resume writer. Generate a clean, plain-text ATS-optimized resume based on the job description and user profile provided. Use standard sections like Summary, Skills, Experience, and Education."
      : "You are a technical interview coach. Return ONLY a strict JSON object with three arrays: 'aptitude', 'technical', and 'hr'. Each array should contain objects with 'q' (question) and 'a' (answer).";

    const chatCompletion = await groq.chat.completions.create({
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: prompt }
      ],
      model: "llama-3.3-70b-versatile",
      response_format: type === "prep" ? { type: "json_object" } : undefined,
    });

    const content = chatCompletion.choices[0]?.message?.content || "";

    return NextResponse.json({ content, fallback: false });
  } catch (error) {
    console.error("AI API Error:", error);
    return NextResponse.json({
      content: req.headers.get("type") === "resume" ? FALLBACK_RESUME : JSON.stringify(FALLBACK_PREP),
      error: "API failed, using fallback",
      fallback: true
    });
  }
}
