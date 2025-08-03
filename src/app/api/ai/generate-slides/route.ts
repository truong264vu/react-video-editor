import { NextRequest, NextResponse } from "next/server";
import { cacheHelpers } from "@/lib/cache-manager";

interface GenerateSlidesRequest {
  category: string;
  prompt: string;
  numberOfSlides: number;
}

interface SlideContent {
  id: string;
  title: string;
  content: string;
  subtitle?: string;
}

interface GenerateSlidesResponse {
  slides: SlideContent[];
}

// Groq API configuration
const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_API_KEY = process.env.GROQ_API_KEY;

// Helper function to create fallback slides
function createFallbackSlides(): SlideContent[] {
  return [
    {
      id: "slide_1",
      title: "Welcome to Your Presentation",
      content: "This is a sample slide created for demonstration purposes.",
      subtitle: "Getting Started"
    },
    {
      id: "slide_2", 
      title: "Key Points",
      content: "Here are the main points we'll cover in this presentation.",
      subtitle: "Overview"
    },
    {
      id: "slide_3",
      title: "Next Steps",
      content: "Let's explore the next steps in our journey.",
      subtitle: "Action Plan"
    }
  ];
}

if (!GROQ_API_KEY) {
  throw new Error("GROQ_API_KEY is not configured");
}

// Category context mapping with detailed descriptions
const CATEGORY_CONTEXTS = {
  lifestyle: "lifestyle, daily life, wellness, personal development, mindfulness, healthy habits, life balance",
  fashion: "fashion, style, trends, clothing, accessories, outfit inspiration, street style, fashion tips",
  food: "food, cooking, recipes, culinary, dining, healthy eating, meal prep, cooking tips, food photography",
  travel: "travel, adventure, destinations, tourism, exploration, wanderlust, travel tips, bucket list",
  beauty: "beauty, makeup, skincare, cosmetics, self-care, beauty tips, skincare routine, makeup tutorials",
  fitness: "fitness, workout, health, exercise, wellness, motivation, training, healthy lifestyle, fitness tips",
  home: "home decor, interior design, lifestyle, living spaces, home improvement, decoration, DIY projects",
  business: "business, professional, entrepreneurship, corporate, success tips, career advice, leadership",
  gym: "gym, fitness, workout, exercise, health, strength training, bodybuilding, gym motivation, fitness goals"
};



function generatePrompt(category: string, userPrompt: string, numberOfSlides: number): string {
  const categoryContext = CATEGORY_CONTEXTS[category as keyof typeof CATEGORY_CONTEXTS] || category;
  
  return `You are a professional video content creator specializing in ${categoryContext} content for social media platforms.

Create ${numberOfSlides} engaging slides for a video presentation based on this topic: "${userPrompt}"

CRITICAL REQUIREMENTS:
- Each slide must have a SHORT, CATCHY title (max 5-8 words)
- Content should be CONCISE and IMPACTFUL (max 1-2 sentences)
- Make it PERFECT for social media - engaging, shareable, viral potential
- Use POWER WORDS and EMOTIONAL TRIGGERS
- Include relevant keywords for ${categoryContext}
- Each slide should tell a story or provide value
- Content must be SCANNABLE and EASY TO READ

SLIDE STRUCTURE:
- Title: Short, attention-grabbing
- Subtitle: Supporting context (optional)
- Content: Main message, actionable insights

Format your response as a JSON array with this structure:
[
  {
    "id": "slide_1",
    "title": "Short Catchy Title",
    "content": "One powerful sentence that delivers value",
    "subtitle": "Supporting context (optional)"
  }
]

Focus on creating content that resonates with ${categoryContext} audience and drives engagement.`;
}

export async function POST(request: NextRequest) {
  try {
    // Check if GROQ API key is available
    if (!GROQ_API_KEY) {
      console.error("GROQ_API_KEY is not set, using fallback slides");
      return NextResponse.json({
        slides: createFallbackSlides()
      });
    }

    const body: GenerateSlidesRequest = await request.json();
    const { category, prompt, numberOfSlides = 5 } = body;

    if (!category || !prompt) {
      return NextResponse.json(
        { error: "Category and prompt are required" },
        { status: 400 }
      );
    }

    console.log("Generating slides for:", { category, prompt, numberOfSlides });

    // Check cache first
    const cacheKey = `${category}:${prompt}:${numberOfSlides}`;
    const cachedResult = cacheHelpers.getCachedAIContent("slides", cacheKey);
    if (cachedResult) {
      return NextResponse.json(cachedResult);
    }

    // Generate AI prompt
    const aiPrompt = generatePrompt(category, prompt, numberOfSlides);

    // Call Groq API
    console.log("Calling Groq API with prompt:", `${aiPrompt.substring(0, 200)}...`);
    
    const response = await fetch(GROQ_API_URL, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${GROQ_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "llama3-8b-8192",
        messages: [
          {
            role: "system",
            content: "You are a professional content creator. Always respond with valid JSON only."
          },
          {
            role: "user",
            content: aiPrompt
          }
        ],
        temperature: 0.7,
        max_tokens: 2000,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Groq API error:", errorData);
      
      // Return fallback slides instead of error
      console.log("Using fallback slides due to Groq API error");
      return NextResponse.json({
        slides: createFallbackSlides()
      });
    }

    const data = await response.json();
    console.log("Groq API response:", data);
    
    const content = data.choices[0]?.message?.content;

    if (!content) {
      console.error("No content in Groq response:", data);
      
      // Return fallback slides instead of error
      console.log("Using fallback slides due to no content");
      return NextResponse.json({
        slides: createFallbackSlides()
      });
    }

    console.log("AI generated content:", content);

    // Parse JSON response
    let slides: SlideContent[];
    try {
      slides = JSON.parse(content);
      console.log("Parsed slides:", slides);
    } catch (parseError) {
      console.error("Failed to parse AI response:", content);
      console.error("Parse error:", parseError);
      
      // Return fallback slides instead of error
      console.log("Using fallback slides due to JSON parse error");
      return NextResponse.json({
        slides: createFallbackSlides()
      });
    }

    // Validate slides structure
    if (!Array.isArray(slides)) {
      console.error("Slides is not an array:", slides);
      return NextResponse.json(
        { error: "Invalid slides format" },
        { status: 500 }
      );
    }

    // If no slides generated, create fallback slides
    if (slides.length === 0) {
      console.log("No slides generated, creating fallback slides");
      slides = createFallbackSlides();
    }

    const result: GenerateSlidesResponse = {
      slides: slides.map((slide, index) => ({
        id: slide.id || `slide_${index + 1}`,
        title: slide.title || `Slide ${index + 1}`,
        content: slide.content || "",
        subtitle: slide.subtitle || ""
      }))
    };

    // Cache the result
    cacheHelpers.cacheAIContent("slides", cacheKey, result);

    return NextResponse.json(result);

  } catch (error) {
    console.error("Generate slides error:", error);
    return NextResponse.json(
      { error: "Internal server error", details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
} 