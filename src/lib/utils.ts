import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function proxyImageUrl(originalUrl: string): string {
  // If it's already a local URL or our proxy URL, return as is
  if (originalUrl.startsWith('/') || originalUrl.startsWith('http://localhost') || originalUrl.includes('/api/proxy/')) {
    return originalUrl;
  }
  
  // Proxy external images through our API
  return `/api/proxy/image?url=${encodeURIComponent(originalUrl)}`;
}
