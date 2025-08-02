import { NextRequest, NextResponse } from "next/server";

// Industry analysis for better context
const analyzeIndustry = (prompt: string) => {
  const lowerPrompt = prompt.toLowerCase();
  
  if (lowerPrompt.includes('fashion') || lowerPrompt.includes('style') || lowerPrompt.includes('outfit') || lowerPrompt.includes('clothing') || lowerPrompt.includes('beauty')) {
    return {
      industry: 'fashion',
      tone: 'aspirational',
      hashtags: ['#fashion', '#style', '#ootd', '#fashionista', '#trending', '#beauty'],
      emojis: ['👗', '💃', '✨', '🔥', '💅', '💄', '👠'],
      style: 'trendy and aspirational',
      backgroundKeywords: ['fashion', 'style', 'aesthetic', 'trendy', 'modern', 'lifestyle']
    };
  }
  
  if (lowerPrompt.includes('tech') || lowerPrompt.includes('ai') || lowerPrompt.includes('software') || lowerPrompt.includes('app') || lowerPrompt.includes('coding') || lowerPrompt.includes('programming')) {
    return {
      industry: 'tech',
      tone: 'informative',
      hashtags: ['#tech', '#innovation', '#ai', '#future', '#technology', '#coding', '#programming'],
      emojis: ['🤖', '💻', '🚀', '⚡', '🔮', '👨‍💻', '💡'],
      style: 'professional yet engaging',
      backgroundKeywords: ['technology', 'digital', 'innovation', 'modern', 'futuristic', 'workspace']
    };
  }
  
  if (lowerPrompt.includes('food') || lowerPrompt.includes('recipe') || lowerPrompt.includes('cooking') || lowerPrompt.includes('meal') || lowerPrompt.includes('restaurant') || lowerPrompt.includes('chef')) {
    return {
      industry: 'food',
      tone: 'appetizing',
      hashtags: ['#foodie', '#recipe', '#delicious', '#cooking', '#food', '#chef', '#restaurant'],
      emojis: ['🍕', '👨‍🍳', '😋', '🔥', '💯', '🍽️', '🥘'],
      style: 'mouth-watering and inviting',
      backgroundKeywords: ['food', 'delicious', 'cooking', 'recipe', 'culinary', 'kitchen']
    };
  }
  
  if (lowerPrompt.includes('fitness') || lowerPrompt.includes('workout') || lowerPrompt.includes('gym') || lowerPrompt.includes('exercise') || lowerPrompt.includes('health') || lowerPrompt.includes('weight loss')) {
    return {
      industry: 'fitness',
      tone: 'motivational',
      hashtags: ['#fitness', '#workout', '#gym', '#motivation', '#health', '#weightloss', '#transformation'],
      emojis: ['💪', '🔥', '🏋️', '💯', '🎯', '🏃‍♀️', '🥗'],
      style: 'energetic and motivating',
      backgroundKeywords: ['fitness', 'workout', 'gym', 'motivation', 'healthy', 'lifestyle']
    };
  }
  
  if (lowerPrompt.includes('business') || lowerPrompt.includes('entrepreneur') || lowerPrompt.includes('startup') || lowerPrompt.includes('money') || lowerPrompt.includes('success') || lowerPrompt.includes('career')) {
    return {
      industry: 'business',
      tone: 'professional',
      hashtags: ['#business', '#entrepreneur', '#success', '#money', '#startup', '#career', '#leadership'],
      emojis: ['💰', '📈', '💼', '🚀', '🎯', '👔', '📊'],
      style: 'professional and authoritative',
      backgroundKeywords: ['business', 'professional', 'success', 'entrepreneur', 'modern', 'office']
    };
  }

  if (lowerPrompt.includes('travel') || lowerPrompt.includes('vacation') || lowerPrompt.includes('trip') || lowerPrompt.includes('destination') || lowerPrompt.includes('adventure')) {
    return {
      industry: 'travel',
      tone: 'adventurous',
      hashtags: ['#travel', '#vacation', '#adventure', '#wanderlust', '#explore', '#destination', '#trip'],
      emojis: ['✈️', '🌍', '🗺️', '🏖️', '🏔️', '📸', '🎒'],
      style: 'adventurous and inspiring',
      backgroundKeywords: ['travel', 'vacation', 'adventure', 'explore', 'destination', 'wanderlust']
    };
  }

  if (lowerPrompt.includes('funny') || lowerPrompt.includes('humor') || lowerPrompt.includes('comedy') || lowerPrompt.includes('joke') || lowerPrompt.includes('meme')) {
    return {
      industry: 'comedy',
      tone: 'humorous',
      hashtags: ['#funny', '#comedy', '#humor', '#meme', '#lol', '#joke', '#viral'],
      emojis: ['😂', '🤣', '😅', '😆', '🤪', '😜', '🎭'],
      style: 'funny and entertaining',
      backgroundKeywords: ['funny', 'comedy', 'humor', 'entertainment', 'meme', 'viral']
    };
  }
  
  // Default
  return {
    industry: 'general',
    tone: 'engaging',
    hashtags: ['#viral', '#trending', '#fyp', '#foryou', '#tiktok', '#content', '#socialmedia'],
    emojis: ['🔥', '💯', '👀', '✨', '🎯', '📱', '🎬'],
    style: 'viral and engaging',
    backgroundKeywords: ['trending', 'viral', 'modern', 'lifestyle']
  };
};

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

const createAdvancedPrompt = (userPrompt: string, industry: any, numContent: number) => {
  const basePrompt = `You are a TikTok content creator expert. Generate ${numContent} different viral text options for slide content.

Context:
- Industry: ${industry.industry}
- Tone: ${industry.tone}
- Style: ${industry.style}
- Target audience: Gen Z and Millennials
- Platform: TikTok/Instagram (short-form, vertical content)
- Content type: Slide-based content (static slides, not video)

User request: "${userPrompt}"

IMPORTANT: Return EXACTLY ${numContent} different text options, each on a separate line. Do NOT include any explanations, numbering, or extra text.

Requirements for each text:
1. Under 80 characters for optimal slide readability
2. Use ${industry.tone} tone and ${industry.style} style
3. Include relevant emojis naturally (use: ${industry.emojis.join(', ')})
4. High engagement potential (likes, comments, shares, saves)
5. Authentic and not overly promotional
6. Viral-worthy and shareable
7. Work well as standalone slide text
8. Include call-to-actions when appropriate
9. Use trending language and expressions

Format: Return only the ${numContent} text options, one per line, nothing else.`;

  return basePrompt;
};

// Generate text using AI
const generateTextWithAI = async (prompt: string, industry: any, numContent: number) => {
  try {
    const advancedPrompt = createAdvancedPrompt(prompt, industry, numContent);
    
    console.log('🌐 Calling Groq API with prompt:', prompt);
    console.log('🏭 Industry detected:', industry.industry);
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
        return generateFallbackTexts(prompt, industry, numContent);
      }
      
      return textOptions;
    }
    
    const errorText = await response.text();
    console.error('❌ AI API error:', response.status, response.statusText);
    console.error('❌ Error details:', errorText);
    return generateFallbackTexts(prompt, industry, numContent);
  } catch (error) {
    console.error('💥 Failed to generate AI text:', error);
    return generateFallbackTexts(prompt, industry, numContent);
  }
};

// Fallback text generation when AI fails
const generateFallbackTexts = (prompt: string, industry: any, numContent: number) => {
  const emojis = industry.emojis;
  const hashtags = industry.hashtags;
  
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
    const industry = analyzeIndustry(prompt);
    console.log('🏭 Industry analysis result:', industry);
    
    // Generate text options
    const numContent = analyzePrompt(prompt);
    const textOptions = await generateTextWithAI(prompt, industry, numContent);
    
    console.log('🎉 Final response with', textOptions.length, 'options');
    
    return NextResponse.json({
      success: true,
      texts: textOptions,
      industry: industry.industry,
      tone: industry.tone,
      hashtags: industry.hashtags,
      emojis: industry.emojis
    });
    
  } catch (error) {
    console.error('💥 Error in generate-text API:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 