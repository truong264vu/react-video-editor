import { NextRequest, NextResponse } from "next/server";
import { cacheManager, cacheHelpers } from "@/lib/cache-manager";

export async function POST(request: NextRequest) {
  try {
    const { prompt } = await request.json();
    
    // Check cache first
    const cachedResult = cacheHelpers.getCachedAIContent('text', prompt);
    if (cachedResult) {
      return NextResponse.json(cachedResult);
    }
    
    // Use Groq API for fast text generation
    try {
      const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "llama3-8b-8192", // Fast and cost-effective
          messages: [
            {
              role: "system",
              content: "You are a TikTok content creator expert. Generate engaging, viral captions that are trendy and use emojis appropriately."
            },
            {
              role: "user",
              content: prompt
            }
          ],
          max_tokens: 150,
          temperature: 0.8,
          top_p: 0.9
        })
      });
      
      if (response.ok) {
        const data = await response.json();
        const result = {
          text: data.choices[0].message.content.trim()
        };
        
        // Cache the result
        cacheHelpers.cacheAIContent('text', prompt, result);
        
        return NextResponse.json(result);
      }
    } catch (error) {
      console.warn("Groq API failed, trying fallback");
    }
    
    // Fallback to template-based generation
    const templates = [
      "🔥 {topic} - This will blow your mind! 💯",
      "You won't believe what happens next! {topic} 👀",
      "POV: {topic} - Like and follow for more! 👆",
      "The secret to {topic} revealed! 🎯",
      "{topic} - Game changer! 💪"
    ];
    
    const randomTemplate = templates[Math.floor(Math.random() * templates.length)];
    const text = randomTemplate.replace("{topic}", prompt.split("for: ")[1]?.split("\n")[0] || "this content");
    
    const result = { text };
    
    // Cache the fallback result too
    cacheHelpers.cacheAIContent('text', prompt, result);
    
    return NextResponse.json(result);
    
  } catch (error) {
    console.error("Text generation error:", error);
    return NextResponse.json(
      { error: "Failed to generate text" },
      { status: 500 }
    );
  }
} 