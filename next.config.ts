import type { NextConfig } from "next";

const nextConfig: NextConfig = {
	/* config options here */
	reactStrictMode: false,
	
	// Experimental features
	experimental: {
		esmExternals: 'loose',
	},
};

export default nextConfig;
