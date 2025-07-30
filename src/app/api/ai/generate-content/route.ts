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
      style: 'trendy and aspirational',
      backgroundKeywords: ['fashion', 'style', 'aesthetic', 'trendy', 'modern', 'lifestyle']
    };
  }
  
  if (lowerPrompt.includes('tech') || lowerPrompt.includes('ai') || lowerPrompt.includes('software') || lowerPrompt.includes('app')) {
    return {
      industry: 'tech',
      tone: 'informative',
      hashtags: ['#tech', '#innovation', '#ai', '#future', '#technology'],
      emojis: ['🤖', '💻', '🚀', '⚡', '🔮'],
      style: 'professional yet engaging',
      backgroundKeywords: ['technology', 'digital', 'innovation', 'modern', 'futuristic', 'workspace']
    };
  }
  
  if (lowerPrompt.includes('food') || lowerPrompt.includes('recipe') || lowerPrompt.includes('cooking') || lowerPrompt.includes('meal')) {
    return {
      industry: 'food',
      tone: 'appetizing',
      hashtags: ['#foodie', '#recipe', '#delicious', '#cooking', '#food'],
      emojis: ['🍕', '👨‍🍳', '😋', '🔥', '💯'],
      style: 'mouth-watering and inviting',
      backgroundKeywords: ['food', 'delicious', 'cooking', 'recipe', 'culinary', 'kitchen']
    };
  }
  
  if (lowerPrompt.includes('fitness') || lowerPrompt.includes('workout') || lowerPrompt.includes('gym') || lowerPrompt.includes('exercise')) {
    return {
      industry: 'fitness',
      tone: 'motivational',
      hashtags: ['#fitness', '#workout', '#gym', '#motivation', '#health'],
      emojis: ['💪', '🔥', '🏋️', '💯', '🎯'],
      style: 'energetic and motivating',
      backgroundKeywords: ['fitness', 'workout', 'gym', 'motivation', 'healthy', 'lifestyle']
    };
  }
  
  if (lowerPrompt.includes('business') || lowerPrompt.includes('entrepreneur') || lowerPrompt.includes('startup') || lowerPrompt.includes('money')) {
    return {
      industry: 'business',
      tone: 'professional',
      hashtags: ['#business', '#entrepreneur', '#success', '#money', '#startup'],
      emojis: ['💰', '📈', '💼', '🚀', '🎯'],
      style: 'professional and authoritative',
      backgroundKeywords: ['business', 'professional', 'success', 'entrepreneur', 'modern', 'office']
    };
  }
  
  // Default
  return {
    industry: 'general',
    tone: 'engaging',
    hashtags: ['#viral', '#trending', '#fyp', '#foryou', '#tiktok'],
    emojis: ['🔥', '💯', '👀', '✨', '🎯'],
    style: 'viral and engaging',
    backgroundKeywords: ['trending', 'viral', 'modern', 'lifestyle']
  };
};

// Advanced prompt engineering for text generation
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

// Generate story structure based on industry and content type
const generateStoryStructure = (prompt: string, industry: any) => {
  const lowerPrompt = prompt.toLowerCase();
  
  // Determine content type
  let contentType = 'general';
  if (lowerPrompt.includes('tutorial') || lowerPrompt.includes('how to') || lowerPrompt.includes('guide')) {
    contentType = 'tutorial';
  } else if (lowerPrompt.includes('story') || lowerPrompt.includes('journey') || lowerPrompt.includes('experience')) {
    contentType = 'story';
  } else if (lowerPrompt.includes('tips') || lowerPrompt.includes('advice') || lowerPrompt.includes('hacks')) {
    contentType = 'tips';
  } else if (lowerPrompt.includes('before') || lowerPrompt.includes('after') || lowerPrompt.includes('transformation')) {
    contentType = 'transformation';
  }
  
  // Define story structures
  const structures = {
    tutorial: [
      { type: 'hook', description: 'Grab attention with a compelling question or statement' },
      { type: 'problem', description: 'Identify the problem or challenge' },
      { type: 'solution', description: 'Present the solution step by step' },
      { type: 'result', description: 'Show the outcome or benefit' },
      { type: 'cta', description: 'Encourage engagement and follow' }
    ],
    story: [
      { type: 'hook', description: 'Start with an intriguing opening' },
      { type: 'setup', description: 'Set the scene and context' },
      { type: 'conflict', description: 'Present the challenge or obstacle' },
      { type: 'resolution', description: 'Show how it was resolved' },
      { type: 'lesson', description: 'Share the key takeaway' }
    ],
    tips: [
      { type: 'hook', description: 'Hook with a bold statement' },
      { type: 'tip1', description: 'First valuable tip' },
      { type: 'tip2', description: 'Second valuable tip' },
      { type: 'tip3', description: 'Third valuable tip' },
      { type: 'cta', description: 'Call to action' }
    ],
    transformation: [
      { type: 'hook', description: 'Start with the transformation promise' },
      { type: 'before', description: 'Show the before state' },
      { type: 'process', description: 'Show the transformation process' },
      { type: 'after', description: 'Show the amazing after result' },
      { type: 'cta', description: 'Encourage others to try' }
    ],
    general: [
      { type: 'hook', description: 'Grab attention immediately' },
      { type: 'content', description: 'Share the main value or insight' },
      { type: 'proof', description: 'Provide proof or examples' },
      { type: 'benefit', description: 'Highlight the benefits' },
      { type: 'cta', description: 'Call to action' }
    ]
  };
  
  return structures[contentType as keyof typeof structures] || structures.general;
};

// Generate intelligent prompts for each scene
const generateScenePrompts = (prompt: string, industry: any, structure: any[]) => {
  return structure.map((scene, index) => {
    const sceneType = scene.type;
    let scenePrompt = '';
    
    switch (sceneType) {
      case 'hook':
        scenePrompt = `Create a compelling hook for a ${industry.industry} TikTok video about "${prompt}". Make it attention-grabbing and viral-worthy. Use ${industry.tone} tone. Keep it under 100 characters.`;
        break;
      case 'problem':
        scenePrompt = `Describe the main problem or challenge related to "${prompt}" in the ${industry.industry} industry. Make it relatable and engaging. Use ${industry.tone} tone. Keep it under 120 characters.`;
        break;
      case 'solution':
        scenePrompt = `Present the solution or answer related to "${prompt}" in the ${industry.industry} context. Make it clear and actionable. Use ${industry.tone} tone. Keep it under 120 characters.`;
        break;
      case 'result':
        scenePrompt = `Show the positive outcome or benefit of "${prompt}" in the ${industry.industry} industry. Make it inspiring and motivating. Use ${industry.tone} tone. Keep it under 120 characters.`;
        break;
      case 'cta':
        scenePrompt = `Create a call-to-action for "${prompt}" in the ${industry.industry} niche that encourages engagement (like, follow, comment, save). Use ${industry.tone} tone. Keep it under 100 characters.`;
        break;
      case 'content':
        scenePrompt = `Share the main value or insight about "${prompt}" in the ${industry.industry} industry. Make it engaging and valuable. Use ${industry.tone} tone. Keep it under 120 characters.`;
        break;
      case 'proof':
        scenePrompt = `Provide proof or examples related to "${prompt}" in the ${industry.industry} context. Make it convincing and credible. Use ${industry.tone} tone. Keep it under 120 characters.`;
        break;
      case 'benefit':
        scenePrompt = `Highlight the key benefits of "${prompt}" in the ${industry.industry} industry. Make it compelling and desirable. Use ${industry.tone} tone. Keep it under 120 characters.`;
        break;
      default:
        scenePrompt = `Create engaging content about "${prompt}" for scene ${index + 1} in the ${industry.industry} industry. Use ${industry.tone} tone. Keep it under 120 characters.`;
    }
    
    return {
      type: sceneType,
      prompt: scenePrompt,
      description: scene.description
    };
  });
};

// Select best background image query
const selectBestBackgroundQuery = (prompt: string, industry: any) => {
  const baseKeywords = industry.backgroundKeywords.join(' ');
  return `${baseKeywords} ${prompt} background aesthetic`;
};

// Search for background image and related images
const searchBackgroundImages = async (query: string) => {
  try {
    const pexelsApiKey = process.env.PEXELS_API_KEY;
    if (!pexelsApiKey) {
      throw new Error('Pexels API key not configured');
    }

    // Search for background images
    const pexelsUrl = `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=15&orientation=portrait`;
    const pexelsResponse = await fetch(pexelsUrl, {
      headers: {
        Authorization: pexelsApiKey,
      },
    });
    
    if (!pexelsResponse.ok) {
      throw new Error('Failed to fetch from Pexels API');
    }

    const pexelsData = await pexelsResponse.json();
    
    if (!pexelsData.photos || pexelsData.photos.length === 0) {
      throw new Error('No images found');
    }

    // Transform photos to our format
    const transformedPhotos = pexelsData.photos.map((photo: any) => ({
      id: `pexels_${photo.id}`,
      details: {
        src: photo.src.large2x,
        width: photo.width,
        height: photo.height,
        photographer: photo.photographer,
        photographer_url: photo.photographer_url,
        alt: photo.alt,
      },
      preview: photo.src.medium,
      type: "image",
      metadata: {
        pexels_id: photo.id,
        avg_color: photo.avg_color,
        original_url: photo.src.original,
      },
    }));

    return {
      selectedBackground: transformedPhotos[0], // Best ranked image
      relatedImages: transformedPhotos.slice(1, 12), // Next 11 images for selection
      totalFound: pexelsData.total_results
    };

  } catch (error) {
    console.error('Failed to search background images:', error);
    return {
      selectedBackground: null,
      relatedImages: [],
      totalFound: 0
    };
  }
};

// Generate text using AI
const generateTextWithAI = async (prompt: string, industry: any) => {
  try {
    const advancedPrompt = createAdvancedPrompt(prompt, industry);
    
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
      
      return {
        text: cleanText,
        hashtags: hashtags,
        industry: industry.industry,
        tone: industry.tone
      };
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
  
  return { 
    text: cleanText,
    hashtags: hashtags,
    industry: industry.industry,
    tone: industry.tone
  };
};

export async function POST(request: NextRequest) {
  try {
    const { prompt, type = 'complete' } = await request.json();
    
    // Check cache first
    const cacheKey = type === 'text' ? 'text' : 'complete';
    const cachedResult = cacheHelpers.getCachedAIContent(cacheKey, prompt);
    if (cachedResult) {
      return NextResponse.json(cachedResult);
    }
    
    // Analyze industry and context
    const industry = analyzeIndustry(prompt);
    
    console.log("🎬 Generating content for:", prompt);
    console.log("📊 Industry:", industry.industry, "Tone:", industry.tone);
    console.log("🎯 Type:", type);
    
    // Handle text-only generation
    if (type === 'text') {
      const result = await generateTextWithAI(prompt, industry);
      
      // Cache the result
      cacheHelpers.cacheAIContent('text', prompt, result);
      
      return NextResponse.json(result);
    }
    
    // Handle complete content generation
    const storyStructure = generateStoryStructure(prompt, industry);
    const scenePrompts = generateScenePrompts(prompt, industry, storyStructure);
    const backgroundQuery = selectBestBackgroundQuery(prompt, industry);
    
    console.log("📝 Story structure:", storyStructure.length, "scenes");
    console.log("🖼️ Background query:", backgroundQuery);
    
    // Search for background images
    const backgroundResult = await searchBackgroundImages(backgroundQuery);
    
    if (!backgroundResult.selectedBackground) {
      throw new Error('Failed to find suitable background image');
    }
    
    console.log("✅ Found background image and", backgroundResult.relatedImages.length, "related images");
    
    // Generate text for each scene
    const scenes = [];
    for (let i = 0; i < scenePrompts.length; i++) {
      const scenePrompt = scenePrompts[i];
      
      try {
        // Generate text using AI
        const textResponse = await fetch("https://api.groq.com/openai/v1/chat/completions", {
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
                content: `You are a TikTok content creator expert specializing in ${industry.industry} content. Generate engaging, viral captions that are trendy and use emojis appropriately.`
              },
              {
                role: "user",
                content: scenePrompt.prompt
              }
            ],
            max_tokens: 150,
            temperature: 0.8,
            top_p: 0.9
          })
        });
        
        let sceneText = `Scene ${i + 1}: ${prompt} - Amazing content! 💯`;
        if (textResponse.ok) {
          const textData = await textResponse.json();
          const rawText = textData.choices[0].message.content.trim();
          
          // Limit text length to prevent UI overflow
          if (rawText.length > 120) {
            sceneText = `${rawText.substring(0, 120)}...`;
          } else {
            sceneText = rawText;
          }
        }
        
        scenes.push({
          id: `scene_${i + 1}`,
          type: scenePrompt.type,
          text: sceneText,
          image: backgroundResult.selectedBackground, // Same background for all scenes
          description: scenePrompt.description,
          startTime: i * 3000,
          duration: 3000
        });
        
      } catch (error) {
        console.error(`Failed to generate scene ${i + 1}:`, error);
        // Add fallback scene
        scenes.push({
          id: `scene_${i + 1}`,
          type: scenePrompt.type,
          text: `Scene ${i + 1}: ${prompt} - Amazing content! 💯`,
          image: backgroundResult.selectedBackground,
          description: scenePrompt.description,
          startTime: i * 3000,
          duration: 3000
        });
      }
    }
    
    const result = {
      prompt: prompt,
      industry: industry.industry,
      tone: industry.tone,
      hashtags: industry.hashtags,
      backgroundImage: backgroundResult.selectedBackground,
      relatedImages: backgroundResult.relatedImages,
      scenes: scenes,
      totalScenes: scenes.length,
      storyStructure: storyStructure.map(s => s.type),
      backgroundQuery: backgroundQuery
    };
    
    // Cache the result
    cacheHelpers.cacheAIContent('complete', prompt, result);
    
    return NextResponse.json(result);
    
  } catch (error) {
    console.error("Content generation error:", error);
    return NextResponse.json(
      { error: "Failed to generate content" },
      { status: 500 }
    );
  }
} 