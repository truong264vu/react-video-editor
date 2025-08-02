# AI Text Generation Setup

## Environment Variables

Create a `.env.local` file in the project root and add the following:

```env
GROQ_API_KEY="your_groq_api_key_here"
```

## Getting GROQ API Key

1. Go to [Groq Console](https://console.groq.com/)
2. Sign up or log in
3. Navigate to API Keys section
4. Create a new API key
5. Copy the key and add it to your `.env.local` file

## Features

### AI Text Generation
- **Industry Analysis**: Auto-detects industry from prompt (fashion, tech, food, fitness, business)
- **Text Types**: Hook, Caption, Call-to-Action, Hashtags, General
- **Multiple Options**: Generates 4 different text variations
- **Fallback System**: Works even when AI API is down

### Usage
1. Click "AI Generate Text" button in the Texts panel
2. Enter your content description
3. Select industry (optional, auto-detects if not selected)
4. Choose text type
5. Click "Generate Text Options"
6. Select and add your preferred text to the slide

### Supported Industries
- **Fashion**: Trendy, aspirational content
- **Technology**: Professional, informative content  
- **Food**: Appetizing, inviting content
- **Fitness**: Motivational, energetic content
- **Business**: Professional, authoritative content
- **General**: Viral, engaging content

### Text Types
- **Hook**: Attention-grabbing opening lines
- **Caption**: Story-style content
- **Call-to-Action**: Engagement prompts
- **Hashtags**: Trending hashtag combinations
- **General**: All-purpose content

## API Endpoints

- `POST /api/ai/generate-text` - Generate AI text options

## Error Handling

The system includes fallback text generation when:
- AI API is unavailable
- Rate limits are exceeded
- Network errors occur

Fallback texts use industry-specific emojis and hashtags. 