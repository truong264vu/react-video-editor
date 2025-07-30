import { NextRequest, NextResponse } from "next/server";
import { cacheManager, cacheHelpers } from "@/lib/cache-manager";

// Industry analysis for better context
const analyzeIndustry = (prompt: string) => {
  const lowerPrompt = prompt.toLowerCase();
  
  if (lowerPrompt.includes('fashion') || lowerPrompt.includes('style') || lowerPrompt.includes('outfit') || lowerPrompt.includes('clothing')) {
    return {
      industry: 'fashion',
      tone: 'aspirational',
      hashtags: ['#fashion', '#style', '#ootd', '#fashionista', '#trending'],
      emojis: ['👗', '💃', '✨', '🔥', '💅'],
      style: 'trendy and aspirational'
    };
  }
  
  if (lowerPrompt.includes('tech') || lowerPrompt.includes('ai') || lowerPrompt.includes('software') || lowerPrompt.includes('app')) {
    return {
      industry: 'tech',
      tone: 'informative',
      hashtags: ['#tech', '#innovation', '#ai', '#future', '#technology'],
      emojis: ['🤖', '💻', '🚀', '⚡', '🔮'],
      style: 'professional yet engaging'
    };
  }
  
  if (lowerPrompt.includes('food') || lowerPrompt.includes('recipe') || lowerPrompt.includes('cooking') || lowerPrompt.includes('meal')) {
    return {
      industry: 'food',
      tone: 'appetizing',
      hashtags: ['#foodie', '#recipe', '#delicious', '#cooking', '#food'],
      emojis: ['🍕', '👨‍🍳', '😋', '🔥', '💯'],
      style: 'mouth-watering and inviting'
    };
  }
  
  if (lowerPrompt.includes('fitness') || lowerPrompt.includes('workout') || lowerPrompt.includes('gym') || lowerPrompt.includes('exercise')) {
    return {
      industry: 'fitness',
      tone: 'motivational',
      hashtags: ['#fitness', '#workout', '#gym', '#motivation', '#health'],
      emojis: ['💪', '🔥', '🏋️', '💯', '🎯'],
      style: 'energetic and motivating'
    };
  }
  
  if (lowerPrompt.includes('business') || lowerPrompt.includes('entrepreneur') || lowerPrompt.includes('startup') || lowerPrompt.includes('money')) {
    return {
      industry: 'business',
      tone: 'professional',
      hashtags: ['#business', '#entrepreneur', '#success', '#money', '#startup'],
      emojis: ['💰', '📈', '💼', '🚀', '🎯'],
      style: 'professional and authoritative'
    };
  }
  
  // Default
  return {
    industry: 'general',
    tone: 'engaging',
    hashtags: ['#viral', '#trending', '#fyp', '#foryou', '#tiktok'],
    emojis: ['🔥', '💯', '👀', '✨', '🎯'],
    style: 'viral and engaging'
  };
};

// Advanced prompt engineering
const createAdvancedPrompt = (userPrompt: string, industry: any) => {
  return `You are a TikTok content creator expert specializing in ${industry.industry} content.

Context:
- Industry: ${industry.industry}
- Tone: ${industry.tone}
- Style: ${industry.style}
- Target audience: Gen Z and Millennials
- Platform: TikTok (short-form, vertical video)

User request: "${userPrompt}"

Create a compelling TikTok caption that:
1. Hooks the viewer in the first 3 seconds
2. Uses ${industry.tone} tone
3. Incorporates relevant emojis naturally
4. Includes 2-3 industry-specific hashtags
5. Encourages engagement (like, comment, share)
6. Stays under 150 characters
7. Feels authentic and not overly promotional

Format: [Caption with emojis] [2-3 hashtags]`;
};

export async function POST(request: NextRequest) {
  try {
    const { prompt } = await request.json();
    
    // Check cache first
    const cachedResult = cacheHelpers.getCachedAIContent('text', prompt);
    if (cachedResult) {
      return NextResponse.json(cachedResult);
    }
    
    // Analyze industry and context
    const industry = analyzeIndustry(prompt);
    const advancedPrompt = createAdvancedPrompt(prompt, industry);
    
    // Use Groq API for fast text generation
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
              content: "You are a TikTok content creator expert. Generate engaging, viral captions that are trendy and use emojis appropriately."
            },
            {
              role: "user",
              content: advancedPrompt
            }
          ],
          max_tokens: 200,
          temperature: 0.8,
          top_p: 0.9
        })
      });
      
      if (response.ok) {
        const data = await response.json();
        const generatedText = data.choices[0].message.content.trim();
        
        // Extract hashtags and clean up text
        const hashtagRegex = /#\w+/g;
        const hashtags = generatedText.match(hashtagRegex) || [];
        const cleanText = generatedText.replace(hashtagRegex, '').trim();
        
        const result = {
          text: cleanText,
          hashtags: hashtags,
          industry: industry.industry,
          tone: industry.tone
        };
        
        // Cache the result
        cacheHelpers.cacheAIContent('text', prompt, result);
        
        return NextResponse.json(result);
      }
    } catch (error) {
      console.warn("Groq API failed, trying fallback");
    }
    
    // Enhanced fallback with industry context
    const industryTemplates = {
      fashion: [
        "👗 {topic} - This look is everything! ✨ #fashion #style #ootd",
        "💃 {topic} - Serving looks that slay! 🔥 #fashionista #trending #style",
        "✨ {topic} - Fashion goals achieved! 💅 #fashion #ootd #style"
      ],
      tech: [
        "🤖 {topic} - The future is now! 💻 #tech #innovation #future",
        "🚀 {topic} - Game-changing technology! ⚡ #tech #ai #innovation",
        "💻 {topic} - This will revolutionize everything! 🔮 #technology #future #tech"
      ],
      food: [
        "🍕 {topic} - Food coma incoming! 😋 #foodie #delicious #recipe",
        "👨‍🍳 {topic} - Kitchen magic happening! 🔥 #cooking #food #delicious",
        "😋 {topic} - Taste buds are dancing! 💯 #foodie #recipe #delicious"
      ],
      fitness: [
        "💪 {topic} - Gains don't wait! 🔥 #fitness #workout #motivation",
        "🏋️ {topic} - Strength goals unlocked! 💯 #gym #fitness #motivation",
        "🔥 {topic} - Sweat is success! 💪 #workout #fitness #health"
      ],
      business: [
        "💰 {topic} - Money moves only! 📈 #business #success #entrepreneur",
        "💼 {topic} - Boss energy activated! 🚀 #entrepreneur #business #success",
        "📈 {topic} - Success blueprint revealed! 💰 #startup #business #money"
      ],
      general: [
        "🔥 {topic} - This will blow your mind! 💯 #viral #trending #fyp",
        "👀 {topic} - You won't believe what happens next! ✨ #viral #fyp #trending",
        "💯 {topic} - Game changer alert! 🚀 #viral #trending #fyp"
      ]
    };
    
    const templates = industryTemplates[industry.industry as keyof typeof industryTemplates] || industryTemplates.general;
    const randomTemplate = templates[Math.floor(Math.random() * templates.length)];
    const text = randomTemplate.replace("{topic}", prompt.split("for: ")[1]?.split("\n")[0] || "this content");
    
    // Extract hashtags from template
    const hashtagRegex = /#\w+/g;
    const hashtags = text.match(hashtagRegex) || [];
    const cleanText = text.replace(hashtagRegex, '').trim();
    
    const result = { 
      text: cleanText,
      hashtags: hashtags,
      industry: industry.industry,
      tone: industry.tone
    };
    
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