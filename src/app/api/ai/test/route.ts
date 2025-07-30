import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const { prompt, type = 'complete' } = await request.json();
    
    console.log("🧪 Testing AI generation:", { prompt, type });
    
    // Call the unified API
    const response = await fetch(`${request.nextUrl.origin}/api/ai/generate-content`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ prompt, type }),
    });
    
    if (!response.ok) {
      throw new Error("Failed to generate content");
    }
    
    const data = await response.json();
    
    return NextResponse.json({
      success: true,
      type: type,
      prompt: prompt,
      result: data,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error("Test API error:", error);
    return NextResponse.json(
      { 
        success: false,
        error: "Failed to test AI generation",
        details: error instanceof Error ? error.message : "Unknown error"
      },
      { status: 500 }
    );
  }
} 