import { ADD_ITEMS } from "@designcombo/state";
import { dispatch } from "@designcombo/events";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card } from "@/components/ui/card";
import {
	Image as ImageIcon,
	Loader2,
	UploadIcon,
} from "lucide-react";
import { generateId } from "@designcombo/timeline";
import { Button } from "@/components/ui/button";
import useUploadStore from "../store/use-upload-store";
import ModalUpload from "@/components/modal-upload";
import useStore from "../store/use-store"; // Import local useStore

export const Uploads = () => {
	const { setShowUploadModal, uploads, pendingUploads, activeUploads } =
		useUploadStore();

	// Group completed uploads by type - chỉ giữ images
	const images = uploads.filter(
		(upload) => upload.type?.startsWith("image/") || upload.type === "image",
	);

	const handleAddImage = (image: any) => {
		const srcImage = image.metadata?.uploadedUrl || image.url;

		console.log("Adding image:", srcImage);

		// Get current scene state
		const { currentSceneId, getCurrentSceneState, saveCurrentSceneState } = useStore.getState();
		const currentSceneState = getCurrentSceneState();
		
		// Dispatch to global store (scene-specific logic is handled in store)
		dispatch(ADD_ITEMS, {
			payload: {
				trackItems: [
					{
						id: generateId(),
						type: "image",
						display: {
							from: 0,
							to: 5000,
						},
						details: {
							src: srcImage,
						},
						metadata: {},
					},
				],
			},
		});

		// Debug: Kiểm tra state sau khi dispatch
		setTimeout(() => {
			const { trackItemsMap, trackItemIds } = useStore.getState();
			console.log("After dispatch - trackItemsMap:", trackItemsMap);
			console.log("After dispatch - trackItemIds:", trackItemIds);
		}, 100);
	};

	const UploadPrompt = () => (
		<div className="flex items-center justify-center px-4">
			<Button
				className="w-full cursor-pointer"
				onClick={() => setShowUploadModal(true)}
			>
				<UploadIcon className="w-4 h-4" />
				<span className="ml-2">Upload</span>
			</Button>
		</div>
	);

	return (
		<div className="flex flex-1 flex-col">
			<div className="text-text-primary flex h-12 flex-none items-center px-4 text-sm font-medium">
				Your uploads
			</div>
			<ModalUpload />
			<UploadPrompt />

			{/* Uploads in Progress Section */}
			{(pendingUploads.length > 0 || activeUploads.length > 0) && (
				<div className="p-4">
					<div className="font-medium text-sm mb-2 flex items-center gap-2">
						<Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
						Uploads in Progress
					</div>
					<div className="flex flex-col gap-2">
						{pendingUploads.map((upload) => (
							<div key={upload.id} className="flex items-center gap-2">
								<span className="truncate text-xs flex-1">
									{upload.file?.name || upload.url || "Unknown"}
								</span>
								<span className="text-xs text-muted-foreground">Pending</span>
							</div>
						))}
						{activeUploads.map((upload) => (
							<div key={upload.id} className="flex items-center gap-2">
								<span className="truncate text-xs flex-1">
									{upload.file?.name || upload.url || "Unknown"}
								</span>
								<div className="flex items-center gap-1">
									<Loader2 className="w-3 h-3 animate-spin text-muted-foreground" />
									<span className="text-xs">{upload.progress ?? 0}%</span>
									<span className="text-xs text-muted-foreground ml-2">
										{upload.status}
									</span>
								</div>
							</div>
						))}
					</div>
				</div>
			)}

			<div className="flex flex-col gap-10 p-4">
				{/* Images Section */}
				{images.length > 0 && (
					<div>
						<div className="flex items-center gap-2 mb-2">
							<ImageIcon className="w-4 h-4 text-muted-foreground" />
							<span className="font-medium text-sm">Images</span>
						</div>
						<ScrollArea className="max-h-32">
							<div className="grid grid-cols-3 gap-2 max-w-full">
								{images.map((image, idx) => (
									<div
										className="flex items-center gap-2 flex-col w-full"
										key={image.id || idx}
									>
										<Card
											className="w-16 h-16 flex items-center justify-center overflow-hidden relative cursor-pointer"
											onClick={() => handleAddImage(image)}
										>
											{/* Hiển thị ảnh thực tế thay vì icon */}
											{image.metadata?.uploadedUrl || image.url ? (
												<img
													src={image.metadata?.uploadedUrl || image.url}
													alt={image.file?.name || "Uploaded image"}
													className="w-full h-full object-cover"
												/>
											) : (
												<ImageIcon className="w-8 h-8 text-muted-foreground" />
											)}
										</Card>
										<div className="text-xs text-muted-foreground truncate w-full text-center">
											{image.file?.name || image.url || "Image"}
										</div>
									</div>
								))}
							</div>
						</ScrollArea>
					</div>
				)}
			</div>
		</div>
	);
};
