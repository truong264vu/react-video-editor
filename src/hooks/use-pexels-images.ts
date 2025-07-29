import { useState, useCallback } from "react";
import { IImage } from "@designcombo/types";

interface PexelsImage extends Partial<IImage> {
	metadata?: {
		pexels_id: number;
		avg_color: string;
		original_url: string;
	};
}

interface PexelsResponse {
	photos: PexelsImage[];
	total_results: number;
	page: number;
	per_page: number;
	next_page?: string;
	prev_page?: string;
}

interface UsePexelsImagesReturn {
	images: PexelsImage[];
	loading: boolean;
	error: string | null;
	totalResults: number;
	currentPage: number;
	hasNextPage: boolean;
	hasPrevPage: boolean;
	searchImages: (query: string, page?: number) => Promise<void>;
	loadCuratedImages: (page?: number) => Promise<void>;
	searchImagesAppend: (query: string, page?: number) => Promise<void>;
	loadCuratedImagesAppend: (page?: number) => Promise<void>;
	clearImages: () => void;
	refreshCuratedImages: (page?: number) => Promise<void>;
}

// Enhanced cache system for both curated and search results
interface ImageCache {
	data: PexelsResponse | null;
	timestamp: number;
	page: number;
}

interface CacheStore {
	curated: Map<number, ImageCache>;
	search: Map<string, ImageCache>;
}

const imageCache: CacheStore = {
	curated: new Map(),
	search: new Map(),
};

// Cache duration: 10 minutes for better performance
const CACHE_DURATION = 10 * 60 * 1000;

// Function to clear all caches
const clearAllCaches = () => {
	imageCache.curated.clear();
	imageCache.search.clear();
};

// Function to clear specific cache
const clearCache = (type: 'curated' | 'search', key?: string | number) => {
	if (type === 'curated') {
		if (key) {
			imageCache.curated.delete(key as number);
		} else {
			imageCache.curated.clear();
		}
	} else {
		if (key) {
			imageCache.search.delete(key as string);
		} else {
			imageCache.search.clear();
		}
	}
};

// Function to get cached data
const getCachedData = (type: 'curated' | 'search', key: string | number): PexelsResponse | null => {
	if (type === 'curated') {
		const cached = imageCache.curated.get(key as number);
		
		if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
			return cached.data;
		}
		
		// Remove expired cache
		if (cached) {
			imageCache.curated.delete(key as number);
		}
	} else {
		const cached = imageCache.search.get(key as string);
		
		if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
			return cached.data;
		}
		
		// Remove expired cache
		if (cached) {
			imageCache.search.delete(key as string);
		}
	}
	
	return null;
};

// Function to set cached data
const setCachedData = (type: 'curated' | 'search', key: string | number, data: PexelsResponse) => {
	if (type === 'curated') {
		imageCache.curated.set(key as number, {
			data,
			timestamp: Date.now(),
			page: data.page,
		});
	} else {
		imageCache.search.set(key as string, {
			data,
			timestamp: Date.now(),
			page: data.page,
		});
	}
};

/**
 * Hook for fetching and managing Pexels images with enhanced caching support.
 *
 * Features:
 * - Caches both curated and search results for 10 minutes
 * - Separate cache for different pages and search queries
 * - Automatic cache cleanup for expired entries
 * - Memory-efficient cache management
 * - Supports search functionality with cached results
 * - Provides pagination for browsing large result sets
 * - Includes error handling and loading states
 *
 * Cache Behavior:
 * - Curated images are cached per page for 10 minutes
 * - Search results are cached per query and page for 10 minutes
 * - Cache is automatically cleaned up when expired
 * - Manual cache refresh available via refreshCuratedImages()
 * - Cache can be cleared selectively or entirely
 */
export function usePexelsImages(): UsePexelsImagesReturn {
	const [images, setImages] = useState<PexelsImage[]>([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [totalResults, setTotalResults] = useState(0);
	const [currentPage, setCurrentPage] = useState(1);
	const [hasNextPage, setHasNextPage] = useState(false);
	const [hasPrevPage, setHasPrevPage] = useState(false);

	const fetchImages = useCallback(async (url: string) => {
		setLoading(true);
		setError(null);

		try {
			const response = await fetch(url);

			if (!response.ok) {
				throw new Error(`HTTP error! status: ${response.status}`);
			}

			const data: PexelsResponse = await response.json();

			setImages(data.photos);
			setTotalResults(data.total_results);
			setCurrentPage(data.page);
			setHasNextPage(!!data.next_page);
			setHasPrevPage(!!data.prev_page);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to fetch images");
			setImages([]);
		} finally {
			setLoading(false);
		}
	}, []);

	const searchImages = useCallback(
		async (query: string, page = 1) => {
			// Check cache first
			const cacheKey = `${query}_${page}`;
			const cachedData = getCachedData('search', cacheKey);
			
			if (cachedData) {
				setImages(cachedData.photos);
				setTotalResults(cachedData.total_results);
				setCurrentPage(cachedData.page);
				setHasNextPage(!!cachedData.next_page);
				setHasPrevPage(!!cachedData.prev_page);
				setError(null);
				return;
			}

			// Fetch from API if not cached
			const url = `/api/pexels?query=${encodeURIComponent(query)}&page=${page}&per_page=20`;
			const response = await fetch(url);

			if (!response.ok) {
				throw new Error(`HTTP error! status: ${response.status}`);
			}

			const data: PexelsResponse = await response.json();
			
			// Cache the result
			setCachedData('search', cacheKey, data);

			setImages(data.photos);
			setTotalResults(data.total_results);
			setCurrentPage(data.page);
			setHasNextPage(!!data.next_page);
			setHasPrevPage(!!data.prev_page);
		},
		[],
	);

	const searchImagesAppend = useCallback(async (query: string, page = 1) => {
		setLoading(true);
		setError(null);

		try {
			const url = `/api/pexels?query=${encodeURIComponent(query)}&page=${page}&per_page=20`;
			const response = await fetch(url);

			if (!response.ok) {
				throw new Error(`HTTP error! status: ${response.status}`);
			}

			const data: PexelsResponse = await response.json();

			setImages((prevImages) => [...prevImages, ...data.photos]);
			setTotalResults(data.total_results);
			setCurrentPage(data.page);
			setHasNextPage(!!data.next_page);
			setHasPrevPage(!!data.prev_page);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to fetch images");
		} finally {
			setLoading(false);
		}
	}, []);

	const loadCuratedImages = useCallback(async (page = 1) => {
		// Check cache first
		const cachedData = getCachedData('curated', page);
		
		if (cachedData) {
			setImages(cachedData.photos);
			setTotalResults(cachedData.total_results);
			setCurrentPage(cachedData.page);
			setHasNextPage(!!cachedData.next_page);
			setHasPrevPage(!!cachedData.prev_page);
			setError(null);
			return;
		}

		// Fetch fresh data if not cached
		const url = `/api/pexels?page=${page}&per_page=20`;
		setLoading(true);
		setError(null);

		try {
			const response = await fetch(url);

			if (!response.ok) {
				throw new Error(`HTTP error! status: ${response.status}`);
			}

			const data: PexelsResponse = await response.json();

			// Cache the data
			setCachedData('curated', page, data);

			setImages(data.photos);
			setTotalResults(data.total_results);
			setCurrentPage(data.page);
			setHasNextPage(!!data.next_page);
			setHasPrevPage(!!data.prev_page);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to fetch images");
			setImages([]);
		} finally {
			setLoading(false);
		}
	}, []);

	const loadCuratedImagesAppend = useCallback(async (page = 1) => {
		setLoading(true);
		setError(null);

		try {
			const url = `/api/pexels?page=${page}&per_page=20`;
			const response = await fetch(url);

			if (!response.ok) {
				throw new Error(`HTTP error! status: ${response.status}`);
			}

			const data: PexelsResponse = await response.json();

			setImages((prevImages) => [...prevImages, ...data.photos]);
			setTotalResults(data.total_results);
			setCurrentPage(data.page);
			setHasNextPage(!!data.next_page);
			setHasPrevPage(!!data.prev_page);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to fetch images");
		} finally {
			setLoading(false);
		}
	}, []);

	const clearImages = useCallback(() => {
		setImages([]);
		setError(null);
		setTotalResults(0);
		setCurrentPage(1);
		setHasNextPage(false);
		setHasPrevPage(false);
		// Clear all caches when clearing images
		clearAllCaches();
	}, []);

	const refreshCuratedImages = useCallback(
		async (page = 1) => {
			// Clear cache and fetch fresh data
			clearCache('curated', page);
			await loadCuratedImages(page);
		},
		[loadCuratedImages],
	);

	return {
		images,
		loading,
		error,
		totalResults,
		currentPage,
		hasNextPage,
		hasPrevPage,
		searchImages,
		loadCuratedImages,
		searchImagesAppend,
		loadCuratedImagesAppend,
		clearImages,
		refreshCuratedImages,
	};
}
