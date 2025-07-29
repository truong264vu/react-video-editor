# AI Content Generator Setup Guide

## Environment Variables

Create a `.env.local` file in the project root and add the following:

```env
# AI APIs
GROQ_API_KEY=your_groq_api_key_here

# Image APIs  
UNSPLASH_API_KEY=your_unsplash_api_key_here
PEXELS_API_KEY=your_pexels_api_key_here

# Existing APIs
COMBO_SH_JWT=cb_bYQbTtE7Yb7R
```

## API Keys Setup

### 1. Groq API Key
1. Go to https://console.groq.com/
2. Sign up for a free account
3. Get your API key from the dashboard
4. Add it to `GROQ_API_KEY` in `.env.local`

### 2. Unsplash API Key
1. Go to https://unsplash.com/developers
2. Create a new application
3. Get your Access Key
4. Add it to `UNSPLASH_API_KEY` in `.env.local`

### 3. Pexels API Key
1. Go to https://www.pexels.com/api/
2. Sign up and get your API key
3. Add it to `PEXELS_API_KEY` in `.env.local`

## Features

### AI Content Generator
- **Text Generation**: Uses Groq API for fast, cost-effective text generation
- **Image Search**: Searches Unsplash and Pexels for relevant images
- **Hashtag Generation**: Creates trending hashtags for TikTok content
- **Content Types**: Trending, Educational, Entertainment, Lifestyle

### Caching System
- **Smart Caching**: All API responses are cached to avoid repeated calls
- **Cache Duration**: 
  - Images: 10 minutes
  - AI Content: 30 minutes
- **Auto Cleanup**: Expired cache entries are automatically removed
- **Memory Efficient**: Uses Map-based storage with TTL
- **Cache Statistics**: Real-time cache monitoring (development only)

### Cost Analysis
- **Groq API**: ~$0.05 per 1000 requests (very cheap)
- **Unsplash**: Free (5000 requests/hour)
- **Pexels**: Free (200 requests/hour)
- **Total monthly cost**: ~$5-10 for 1000 users

## Usage

1. Click on the "AI Content" icon in the left sidebar
2. Select content type (Trending, Educational, etc.)
3. Enter your topic description
4. Choose duration, niche, and target audience
5. Click "Generate Content"
6. Review generated caption, hashtags, and images
7. Click "Add" to add content to your scene

## Technical Details

### API Endpoints
- `/api/ai/generate-text` - Generate TikTok captions (cached)
- `/api/ai/generate-hashtags` - Generate hashtags (cached)
- `/api/unsplash` - Search Unsplash images (cached)
- `/api/pexels` - Search Pexels images (cached)

### Models Used
- **Groq**: llama3-8b-8192 (fast, cost-effective)
- **Fallback**: Template-based generation if API fails

### Image Optimization
- Filters for 9:16 aspect ratio (TikTok vertical format)
- High-quality images from professional photographers
- Automatic fallback to multiple sources

### Cache Management
- **Global Cache Manager**: Centralized cache management
- **TTL Support**: Automatic expiration of cached data
- **Memory Cleanup**: Periodic cleanup of expired entries
- **Cache Keys**: Structured cache keys for different data types
- **Statistics**: Real-time cache performance monitoring

### Performance Benefits
- **Reduced API Calls**: Cache hits avoid external API requests
- **Faster Loading**: Cached data loads instantly
- **Cost Savings**: Fewer API calls = lower costs
- **Better UX**: No loading delays for cached content
- **Offline Support**: Cached content works without internet

## Development Features

### Cache Statistics Component
The `CacheStats` component provides real-time cache monitoring:
- Total cache entries
- Valid vs expired entries
- Manual cache cleanup
- Clear all cache functionality

To enable in development:
```tsx
import { CacheStats } from "@/components/cache-stats";

// Add to your layout or page
<CacheStats />
``` 