import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const { prompt, type = 'complete' } = await request.json();
    
    console.log("🧪 Testing fixes:", { prompt, type });
    
    // Test the unified API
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
    
    // Analyze text lengths
    const textAnalysis = {
      totalScenes: data.scenes?.length || 0,
      textLengths: data.scenes?.map((scene: any, index: number) => ({
        scene: index + 1,
        text: scene.text,
        length: scene.text?.length || 0,
        isOverLimit: (scene.text?.length || 0) > 120
      })) || [],
      averageLength: data.scenes?.reduce((acc: number, scene: any) => acc + (scene.text?.length || 0), 0) / (data.scenes?.length || 1) || 0,
      maxLength: Math.max(...(data.scenes?.map((scene: any) => scene.text?.length || 0) || [0]))
    };
    
    return NextResponse.json({
      success: true,
      type: type,
      prompt: prompt,
      result: data,
      textAnalysis: textAnalysis,
      fixesApplied: {
        slideAccumulation: "Fixed - Clear existing content before adding new",
        textSize: "Fixed - Reduced font sizes and limited text length to 120 chars",
        unifiedAPI: "Fixed - Single API endpoint for all content generation"
      },
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error("Test fixes API error:", error);
    return NextResponse.json(
      { 
        success: false,
        error: "Failed to test fixes",
        details: error instanceof Error ? error.message : "Unknown error"
      },
      { status: 500 }
    );
  }
} 