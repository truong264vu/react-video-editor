import { NextRequest, NextResponse } from "next/server";

// Analyze prompt to determine number of content pieces
const analyzePrompt = (prompt: string) => {
  const lowerPrompt = prompt.toLowerCase();
  
  // Check for number in prompt
  const numberMatch = prompt.match(/(\d+)/);
  if (numberMatch) {
    const num = Number.parseInt(numberMatch[1], 10);
    return Math.min(Math.max(num, 1), 15); // Limit between 1-15
  }
  
  // Check for keywords that suggest multiple content
  if (lowerPrompt.includes('list') || lowerPrompt.includes('tips') || 
      lowerPrompt.includes('ways') || lowerPrompt.includes('steps') ||
      lowerPrompt.includes('ideas') || lowerPrompt.includes('content')) {
    return 8; // Default to 8 for list-type requests
  }
  
  return 4; // Default to 4
};

const createAdvancedPrompt = (userPrompt: string, numContent: number) => {
  const basePrompt = `You are a TikTok content creator expert. Generate ${numContent} different viral text options for slide content.

User request: "${userPrompt}"

IMPORTANT: Return EXACTLY ${numContent} different text options, each on a separate line. Do NOT include any explanations, numbering, or extra text.

Requirements for each text:
1. Under 80 characters for optimal slide readability
2. High engagement potential (likes, comments, shares, saves)
3. Authentic and not overly promotional
4. Viral-worthy and shareable
5. Work well as standalone slide text
6. Include call-to-actions when appropriate
7. Use trending language and expressions
8. Include relevant emojis naturally
9. Match the tone and style of the user's request

Format: Return only the ${numContent} text options, one per line, nothing else.`;

  return basePrompt;
};

// Generate text using AI
const generateTextWithAI = async (prompt: string, numContent: number) => {
  try {
    const advancedPrompt = createAdvancedPrompt(prompt, numContent);
    
    console.log('🌐 Calling Groq API with prompt:', prompt);
    console.log('🎯 Number of content pieces:', numContent);
    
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
            content: "You are a TikTok content creator expert. Generate viral text options for slide content based on the user's request. Each text should be under 80 characters, include relevant emojis, and be optimized for engagement. Return ONLY the requested number of text options, one per line, with no explanations, numbering, or extra text."
          },
          {
            role: "user",
            content: advancedPrompt
          }
        ],
        max_tokens: 400,
        temperature: 0.9,
        top_p: 0.95
      })
    });
    
    console.log('📡 API Response status:', response.status);
    
    if (response.ok) {
      const data = await response.json();
      console.log('✅ API Response data:', data);
      
      const generatedText = data.choices[0].message.content.trim();
      console.log('📝 Generated text:', generatedText);
      
      // Split into individual text options and clean up
      const textOptions = generatedText
        .split('\n')
        .map((text: string) => text.trim())
        .filter((text: string) => {
          // Remove common prefixes and clean up
          const cleaned = text
            .replace(/^\d+\.\s*/, '') // Remove numbering like "1. "
            .replace(/^[-*]\s*/, '') // Remove bullet points
            .replace(/^["']|["']$/g, '') // Remove quotes
            .trim();
          
          return cleaned.length > 0 && 
                 cleaned.length <= 100 && 
                 !cleaned.toLowerCase().includes('here are') &&
                 !cleaned.toLowerCase().includes('options:') &&
                 !cleaned.toLowerCase().includes('generated');
        })
        .slice(0, numContent); // Ensure we only get the requested number of options
      
      console.log('🎯 Final text options:', textOptions);
      
      // If we don't have enough options, use fallback
      if (textOptions.length < 2) {
        console.log('⚠️ Not enough valid options, using fallback');
        return generateFallbackTexts(prompt, numContent);
      }
      
      return textOptions;
    }
    
    const errorText = await response.text();
    console.error('❌ AI API error:', response.status, response.statusText);
    console.error('❌ Error details:', errorText);
    return generateFallbackTexts(prompt, numContent);
  } catch (error) {
    console.error('💥 Failed to generate AI text:', error);
    return generateFallbackTexts(prompt, numContent);
  }
};

// Fallback text generation when AI fails
const generateFallbackTexts = (prompt: string, numContent: number) => {
  // Create more engaging fallback texts based on the prompt
  const fallbackTemplates = [
    `🔥 ${prompt} - This will blow your mind!`,
    `💡 Stop scrolling! ${prompt} is everything you need`,
    `⚡ ${prompt} - The secret nobody tells you`,
    `🎯 ${prompt} - Drop a ❤️ if you agree!`,
    `🚀 ${prompt} - Game changer alert!`,
    `💪 ${prompt} - Level up your life!`,
    `✨ ${prompt} - The ultimate guide`,
    `🎉 ${prompt} - You won't believe this!`,
    `🌟 ${prompt} - The hidden truth`,
    `💎 ${prompt} - Pure gold content!`,
    `🔥 ${prompt} - Must see!`,
    `⚡ ${prompt} - Life changing tips`,
    `🎯 ${prompt} - The real deal`,
    `💡 ${prompt} - Mind blown!`,
    `🚀 ${prompt} - Next level stuff!`
  ];
  
  return fallbackTemplates.slice(0, numContent);
};

export async function POST(request: NextRequest) {
  try {
    const { prompt } = await request.json();
    
    console.log('🚀 API called with prompt:', prompt);
    console.log('🔑 GROQ_API_KEY exists:', !!process.env.GROQ_API_KEY);
    
    if (!prompt || typeof prompt !== 'string') {
      console.log('❌ Invalid prompt provided');
      return NextResponse.json(
        { error: 'Prompt is required and must be a string' },
        { status: 400 }
      );
    }

    // Check if API key exists
    if (!process.env.GROQ_API_KEY) {
      console.log('🎭 No GROQ_API_KEY found, returning demo data');
      return NextResponse.json({
        success: true,
        texts: [
          `🎯 ${prompt} - The secret you need to know!`,
          `💡 Stop scrolling! ${prompt} will change everything`,
          `🔥 ${prompt} - This is going viral!`,
          `⚡ ${prompt} - The truth will shock you!`
        ],
        industry: "general",
        tone: "engaging",
        hashtags: ["#viral", "#trending", "#content"],
        emojis: ["🎯", "💡", "🔥", "⚡"]
      });
    }

    // Analyze industry from prompt automatically
    const numContent = analyzePrompt(prompt);
    const textOptions = await generateTextWithAI(prompt, numContent);
    
    console.log('🎉 Final response with', textOptions.length, 'options');
    
    return NextResponse.json({
      success: true,
      texts: textOptions,
      industry: "general", // No longer analyzing industry, so default
      tone: "engaging", // No longer analyzing industry, so default
      hashtags: ["#viral", "#trending", "#content"], // No longer analyzing industry, so default
      emojis: ["🎯", "💡", "🔥", "⚡"] // No longer analyzing industry, so default
    });
    
  } catch (error) {
    console.error('💥 Error in generate-text API:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 