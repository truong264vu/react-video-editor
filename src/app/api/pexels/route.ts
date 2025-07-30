import { NextRequest, NextResponse } from "next/server";
import { cacheManager, cacheHelpers } from "@/lib/cache-manager";

const PEXELS_API_BASE_URL = "https://api.pexels.com/v1";

interface PexelsPhoto {
	id: number;
	width: number;
	height: number;
	url: string;
	photographer: string;
	photographer_url: string;
	photographer_id: number;
	avg_color: string;
	src: {
		original: string;
		large2x: string;
		large: string;
		medium: string;
		small: string;
		portrait: string;
		landscape: string;
		tiny: string;
	};
	liked: boolean;
	alt: string;
}

interface PexelsSearchResponse {
	total_results: number;
	page: number;
	per_page: number;
	photos: PexelsPhoto[];
	next_page?: string;
	prev_page?: string;
}

interface PexelsCuratedResponse {
	page: number;
	per_page: number;
	photos: PexelsPhoto[];
	next_page?: string;
	prev_page?: string;
}

// Enhanced semantic search keywords
const enhanceSearchQuery = (query: string) => {
  const lowerQuery = query.toLowerCase();
  
  // Fashion industry enhancements
  if (lowerQuery.includes('fashion') || lowerQuery.includes('style') || lowerQuery.includes('outfit')) {
    return `${query} aesthetic trendy modern lifestyle`;
  }
  
  // Tech industry enhancements
  if (lowerQuery.includes('tech') || lowerQuery.includes('ai') || lowerQuery.includes('software')) {
    return `${query} modern technology digital innovation`;
  }
  
  // Food industry enhancements
  if (lowerQuery.includes('food') || lowerQuery.includes('recipe') || lowerQuery.includes('cooking')) {
    return `${query} delicious appetizing culinary`;
  }
  
  // Fitness industry enhancements
  if (lowerQuery.includes('fitness') || lowerQuery.includes('workout') || lowerQuery.includes('gym')) {
    return `${query} fitness motivation healthy lifestyle`;
  }
  
  // Business industry enhancements
  if (lowerQuery.includes('business') || lowerQuery.includes('entrepreneur') || lowerQuery.includes('startup')) {
    return `${query} professional business modern office`;
  }
  
  // Default enhancement
  return `${query} high quality professional`;
};

// Smart image filtering and ranking
const rankImages = (photos: PexelsPhoto[], query: string) => {
  const lowerQuery = query.toLowerCase();
  
  return photos.map(photo => {
    let score = 0;
    
    // Quality score based on image dimensions
    const aspectRatio = photo.width / photo.height;
    if (aspectRatio >= 0.5 && aspectRatio <= 2) score += 20; // Good aspect ratio
    if (photo.width >= 1920 && photo.height >= 1080) score += 30; // High resolution
    
    // Relevance score based on alt text
    const altText = photo.alt.toLowerCase();
    if (altText.includes(lowerQuery.split(' ')[0])) score += 25;
    if (altText.includes(lowerQuery.split(' ')[1])) score += 15;
    
    // Color harmony score
    if (photo.avg_color) {
      const color = photo.avg_color;
      // Prefer warm, vibrant colors for social media
      if (color.includes('ff') || color.includes('f0') || color.includes('e0')) score += 10;
    }
    
    // Professional photographer score
    if (photo.photographer && photo.photographer.length > 0) score += 5;
    
    // Popularity score (if available)
    if (photo.liked) score += 10;
    
    return { ...photo, relevanceScore: score };
  }).sort((a, b) => (b as any).relevanceScore - (a as any).relevanceScore);
};

// Generate multiple search queries for better results
const generateSearchQueries = (query: string) => {
  const baseQuery = query.trim();
  const queries = [baseQuery];
  
  // Add industry-specific variations
  const lowerQuery = baseQuery.toLowerCase();
  
  if (lowerQuery.includes('fashion') || lowerQuery.includes('style')) {
    queries.push(`${baseQuery} aesthetic`, `${baseQuery} trendy`, `${baseQuery} modern`);
  }
  
  if (lowerQuery.includes('tech') || lowerQuery.includes('ai')) {
    queries.push(`${baseQuery} modern`, `${baseQuery} digital`, `${baseQuery} innovation`);
  }
  
  if (lowerQuery.includes('food') || lowerQuery.includes('recipe')) {
    queries.push(`${baseQuery} delicious`, `${baseQuery} appetizing`, `${baseQuery} culinary`);
  }
  
  if (lowerQuery.includes('fitness') || lowerQuery.includes('workout')) {
    queries.push(`${baseQuery} motivation`, `${baseQuery} healthy`, `${baseQuery} lifestyle`);
  }
  
  if (lowerQuery.includes('business') || lowerQuery.includes('entrepreneur')) {
    queries.push(`${baseQuery} professional`, `${baseQuery} modern`, `${baseQuery} success`);
  }
  
  return queries.slice(0, 3); // Limit to 3 queries
};

export async function GET(request: NextRequest) {
	const { searchParams } = new URL(request.url);
	const query = searchParams.get("query");
	const page = searchParams.get("page") || "1";
	const perPage = searchParams.get("per_page") || "20";

	const apiKey = process.env.PEXELS_API_KEY;

	if (!apiKey) {
		return NextResponse.json(
			{ error: "Pexels API key not configured" },
			{ status: 500 },
		);
	}

	try {
		// Check cache first
		const cacheParams = {
			query: query || 'curated',
			page: Number.parseInt(page, 10),
			perPage: Number.parseInt(perPage, 10)
		};
		
		const cachedData = cacheHelpers.getCachedPexelsData(
			query ? 'search' : 'curated',
			cacheParams
		);
		
		if (cachedData) {
			return NextResponse.json(cachedData);
		}

		let allPhotos: PexelsPhoto[] = [];

		if (query) {
			// Enhanced search with multiple queries
			const searchQueries = generateSearchQueries(query);
			console.log("🔍 Searching with queries:", searchQueries);
			
			// Search with multiple queries and combine results
			for (const searchQuery of searchQueries) {
				const enhancedQuery = enhanceSearchQuery(searchQuery);
				const url = `${PEXELS_API_BASE_URL}/search?query=${encodeURIComponent(enhancedQuery)}&page=${page}&per_page=${Math.ceil(Number.parseInt(perPage, 10) / searchQueries.length)}`;
				
				try {
					const response = await fetch(url, {
						headers: {
							Authorization: apiKey,
						},
					});

					if (response.ok) {
						const data: PexelsSearchResponse = await response.json();
						allPhotos = [...allPhotos, ...data.photos];
					}
				} catch (error) {
					console.warn(`Failed to search with query: ${enhancedQuery}`, error);
				}
			}
			
			// Remove duplicates and rank images
			const uniquePhotos = allPhotos.filter((photo, index, self) => 
				index === self.findIndex(p => p.id === photo.id)
			);
			
			// Rank and sort images by relevance
			const rankedPhotos = rankImages(uniquePhotos, query);
			
			// Take top results
			allPhotos = rankedPhotos.slice(0, Number.parseInt(perPage, 10));
		} else {
			// Get curated images
			const url = `${PEXELS_API_BASE_URL}/curated?page=${page}&per_page=${perPage}`;
			const response = await fetch(url, {
				headers: {
					Authorization: apiKey,
				},
			});

			if (!response.ok) {
				throw new Error(`Pexels API error: ${response.status}`);
			}

			const data: PexelsCuratedResponse = await response.json();
			allPhotos = data.photos;
		}

		// Transform the data to match the expected format for the video editor
		const transformedPhotos = allPhotos.map((photo) => ({
			id: `pexels_${photo.id}`,
			details: {
				src: photo.src.large2x, // Use large2x for better quality
				width: photo.width,
				height: photo.height,
				photographer: photo.photographer,
				photographer_url: photo.photographer_url,
				alt: photo.alt,
			},
			preview: photo.src.medium, // Use medium for preview
			type: "image" as const,
			metadata: {
				pexels_id: photo.id,
				avg_color: photo.avg_color,
				original_url: photo.src.original,
				relevance_score: (photo as any).relevanceScore || 0,
			},
		}));

		const result = {
			photos: transformedPhotos,
			total_results: allPhotos.length,
			page: Number.parseInt(page, 10),
			per_page: Number.parseInt(perPage, 10),
			search_queries: query ? generateSearchQueries(query) : [],
		};

		// Cache the result
		cacheHelpers.cachePexelsData(
			query ? 'search' : 'curated',
			cacheParams,
			result
		);

		return NextResponse.json(result);
	} catch (error) {
		console.error("Pexels API error:", error);
		return NextResponse.json(
			{ error: "Failed to fetch images from Pexels" },
			{ status: 500 },
		);
	}
}
