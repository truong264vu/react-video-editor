import { ScrollArea } from "@/components/ui/scroll-area";
import { dispatch } from "@designcombo/events";
import { generateId } from "@designcombo/timeline";
import Draggable from "@/components/shared/draggable";
import { IImage } from "@designcombo/types";
import React, { useState, useEffect } from "react";
// import { useIsDraggingOverTimeline } from "../hooks/is-dragging-over-timeline"; // XÓA
import { ADD_ITEMS } from "@designcombo/state";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Loader2 } from "lucide-react";
// Removed Pexels import
import { ImageLoading } from "@/components/ui/image-loading";
import { proxyImageUrl } from "@/lib/utils";
export const Images = () => {
	const isDraggingOverTimeline = false;
	const [searchQuery, setSearchQuery] = useState("");
	const [images, setImages] = useState<any[]>([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	// Load system images from JSON
	useEffect(() => {
		const loadImages = async () => {
			setLoading(true);
			try {
				const response = await fetch('/api/images');
				const data = await response.json();
				setImages(data);
			} catch (err) {
				setError('Failed to load images');
				console.error('Failed to load images:', err);
			} finally {
				setLoading(false);
			}
		};

		loadImages();
	}, []);
	const handleAddImage = (payload: Partial<IImage>) => {
		const id = generateId();
		dispatch(ADD_ITEMS, {
			payload: {
				trackItems: [
					{
						id,
						type: "image",
						display: {
							from: 0,
							to: 5000,
						},
						details: {
							src: payload.details?.src,
						},
						metadata: {},
					},
				],
			},
		});
	};
	const handleSearch = () => {
		// Filter images based on search query
		// This is now handled by the filtered images logic below
	};
	const handleKeyPress = (e: React.KeyboardEvent) => {
		if (e.key === "Enter") {
			handleSearch();
		}
	};
	const handleLoadMore = () => {
		// No pagination needed for local images
	};
	const handleClearSearch = () => {
		setSearchQuery("");
	};

	// Filter images based on search query
	const filteredImages = images.filter(image =>
		image.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
		image.category?.toLowerCase().includes(searchQuery.toLowerCase()) ||
		image.fileName?.toLowerCase().includes(searchQuery.toLowerCase())
	);
	return (
		<div className="flex flex-1 flex-col">
			<div className="text-text-primary flex h-12 flex-none items-center px-4 text-sm font-medium">
				Photos
			</div>
			<div className="flex items-center gap-2 px-4 pb-4">
				<div className="relative flex-1">
					<Input
						placeholder="Search images..."
						value={searchQuery}
						onChange={(e) => setSearchQuery(e.target.value)}
						onKeyPress={handleKeyPress}
						className="pr-10"
					/>
					<Button
						size="sm"
						variant="ghost"
						className="absolute right-1 top-1/2 h-6 w-6 -translate-y-1/2 p-0"
						onClick={handleSearch}
						disabled={loading}
					>
						{loading ? (
							<Loader2 className="h-3 w-3 animate-spin" />
						) : (
							<Search className="h-3 w-3" />
						)}
					</Button>
				</div>
				{searchQuery && (
					<Button
						size="sm"
						variant="outline"
						onClick={handleClearSearch}
						disabled={loading}
					>
						Clear
					</Button>
				)}
			</div>
			{error && (
				<div className="px-4 pb-2">
					<div className="text-sm text-red-500 bg-red-50 dark:bg-red-950/20 p-2 rounded">
						{error}
					</div>
				</div>
			)}
			<ScrollArea className="flex-1 lg:max-h-[calc(100%-125px)] max-h-[500px]">
				<div className="masonry-sm px-4">
					{filteredImages.map((image: any, index: number) => {
						return (
							<ImageItem
								key={image.id || index}
								image={image}
								shouldDisplayPreview={!isDraggingOverTimeline}
								handleAddImage={handleAddImage}
							/>
						);
					})}
				</div>
				{loading && <ImageLoading message="Loading images..." />}
			</ScrollArea>
		</div>
	);
};
const ImageItem = ({
	handleAddImage,
	image,
	shouldDisplayPreview,
}: {
	handleAddImage: (payload: Partial<IImage>) => void;
	image: Partial<IImage>;
	shouldDisplayPreview: boolean;
}) => {
	const imageUrl = (image as any).url || image.details?.src;
	const style = React.useMemo(
		() => ({
			backgroundImage: `url(${proxyImageUrl(imageUrl)})`,
			backgroundSize: "cover",
			width: "80px",
			height: "80px",
		}),
		[imageUrl],
	);
	return (
		<Draggable
			data={image}
			renderCustomPreview={<div style={style} />}
			shouldDisplayPreview={shouldDisplayPreview}
		>
			<div
				onClick={() =>
					handleAddImage({
						id: generateId(),
						details: {
							src: proxyImageUrl((image as any).url || image.details?.src),
						},
					} as IImage)
				}
				className="flex w-full items-center justify-center overflow-hidden bg-background pb-2 cursor-pointer"
			>
				<img
					draggable={false}
					src={proxyImageUrl((image as any).url || image.preview)}
					className="h-full w-full rounded-md object-cover"
					alt="Visual content"
				/>
			</div>
		</Draggable>
	);
};
