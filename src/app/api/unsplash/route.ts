import { NextRequest, NextResponse } from "next/server";
import { cacheManager, cacheHelpers } from "@/lib/cache-manager";

const UNSPLASH_API_BASE_URL = "https://api.unsplash.com";

interface UnsplashPhoto {
	id: string;
	width: number;
	height: number;
	urls: {
		raw: string;
		full: string;
		regular: string;
		small: string;
		thumb: string;
	};
	alt_description: string;
	description: string;
	user: {
		name: string;
		username: string;
	};
}

interface UnsplashSearchResponse {
	results: UnsplashPhoto[];
	total: number;
	total_pages: number;
}

export async function GET(request: NextRequest) {
	const { searchParams } = new URL(request.url);
	const query = searchParams.get("query");
	const count = searchParams.get("count") || "4";

	const apiKey = process.env.UNSPLASH_API_KEY;

	if (!apiKey) {
		return NextResponse.json(
			{ error: "Unsplash API key not configured" },
			{ status: 500 }
		);
	}

	try {
		// Check cache first
		const cacheParams = {
			query: query || 'random',
			count: Number.parseInt(count, 10)
		};
		
		const cachedData = cacheHelpers.getCachedUnsplashData(cacheParams);
		
		if (cachedData) {
			return NextResponse.json(cachedData);
		}

		let url: string;

		if (query) {
			// Search for specific images
			url = `${UNSPLASH_API_BASE_URL}/search/photos?query=${encodeURIComponent(query)}&per_page=${count}&orientation=portrait`;
		} else {
			// Get random images
			url = `${UNSPLASH_API_BASE_URL}/photos/random?count=${count}&orientation=portrait`;
		}

		const response = await fetch(url, {
			headers: {
				"Authorization": `Client-ID ${apiKey}`,
			},
		});

		if (!response.ok) {
			throw new Error(`Unsplash API error: ${response.status}`);
		}

		const data: UnsplashSearchResponse | UnsplashPhoto[] = await response.json();

		// Transform the data to match the expected format
		const photos = Array.isArray(data) ? data : data.results;
		const transformedPhotos = photos.map((photo) => ({
			id: `unsplash_${photo.id}`,
			details: {
				src: photo.urls.full,
				width: photo.width,
				height: photo.height,
				alt: photo.alt_description || photo.description || "Unsplash image",
			},
			preview: photo.urls.regular,
			type: "image" as const,
			metadata: {
				unsplash_id: photo.id,
				photographer: photo.user.name,
				username: photo.user.username,
				original_url: photo.urls.raw,
			},
		}));

		const result = {
			images: transformedPhotos,
			total_results: Array.isArray(data) ? photos.length : data.total,
		};

		// Cache the result
		cacheHelpers.cacheUnsplashData(cacheParams, result);

		return NextResponse.json(result);
	} catch (error) {
		console.error("Unsplash API error:", error);
		return NextResponse.json(
			{ error: "Failed to fetch images from Unsplash" },
			{ status: 500 }
		);
	}
} 