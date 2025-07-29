import { NextRequest, NextResponse } from "next/server";
import { cacheManager, cacheHelpers } from "@/lib/cache-manager";

export async function POST(request: NextRequest) {
  try {
    const { prompt } = await request.json();
    
    // Check cache first
    const cachedResult = cacheHelpers.getCachedAIContent('hashtags', prompt);
    if (cachedResult) {
      return NextResponse.json(cachedResult);
    }
    
    // Use Groq API for hashtag generation
    try {
      const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "llama3-8b-8192",
          messages: [
            {
              role: "system",
              content: "Generate TikTok hashtags. Return only hashtags separated by spaces. Use trending, niche, and branded hashtags."
            },
            {
              role: "user",
              content: prompt
            }
          ],
          max_tokens: 100,
          temperature: 0.7,
          top_p: 0.9
        })
      });
      
      if (response.ok) {
        const data = await response.json();
        const hashtags = data.choices[0].message.content
          .trim()
          .split(/\s+/)
          .filter((tag: string) => tag.startsWith("#"));
        
        const result = { hashtags };
        
        // Cache the result
        cacheHelpers.cacheAIContent('hashtags', prompt, result);
        
        return NextResponse.json(result);
      }
    } catch (error) {
      console.warn("Groq API failed, using template hashtags");
    }
    
    // Fallback hashtags based on niche
    const nicheHashtags = {
      general: ["#viral", "#trending", "#fyp", "#foryou", "#tiktok"],
      fashion: ["#fashion", "#style", "#outfit", "#trending", "#fyp"],
      food: ["#food", "#recipe", "#cooking", "#delicious", "#foodie"],
      fitness: ["#fitness", "#workout", "#gym", "#health", "#motivation"],
      tech: ["#tech", "#technology", "#gadgets", "#innovation", "#trending"],
      comedy: ["#comedy", "#funny", "#humor", "#laugh", "#viral"]
    };
    
    const niche = prompt.toLowerCase().includes("fashion") ? "fashion" :
                  prompt.toLowerCase().includes("food") ? "food" :
                  prompt.toLowerCase().includes("fitness") ? "fitness" :
                  prompt.toLowerCase().includes("tech") ? "tech" :
                  prompt.toLowerCase().includes("comedy") ? "comedy" : "general";
    
    const fallbackHashtags = [
      ...nicheHashtags[niche as keyof typeof nicheHashtags],
      "#content", "#creator", "#viralvideo", "#trendingnow", "#fypシ"
    ];
    
    const result = { hashtags: fallbackHashtags };
    
    // Cache the fallback result too
    cacheHelpers.cacheAIContent('hashtags', prompt, result);
    
    return NextResponse.json(result);
    
  } catch (error) {
    console.error("Hashtag generation error:", error);
    return NextResponse.json(
      { error: "Failed to generate hashtags" },
      { status: 500 }
    );
  }
} 