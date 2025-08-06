import React, { useRef, useState } from "react";
import Scene from "./scene";
import { SceneRef } from "./scene.types";
import StateManager from "@designcombo/state";
import useStore from "../store/use-store";
import { Button } from "@/components/ui/button";
import { Plus, ChevronLeft, ChevronRight, Trash2, Download, Video, Type, Image, Camera } from "lucide-react";
import { cn, proxyImageUrl } from "@/lib/utils";
import { dispatch } from "@designcombo/events";
import { HISTORY_UNDO, HISTORY_REDO, ADD_TEXT, ADD_ITEMS } from "@designcombo/state";
import { TEXT_ADD_PAYLOAD } from "../constants/payload";
import { nanoid } from "nanoid";
import { generateId } from "@designcombo/timeline";
import { ImageSelectorPopup } from "../components/image-selector-popup";
import { useDomToImageExport } from "@/hooks/use-html2canvas-export";
const SceneHorizontalList: React.FC = () => {
	const {
		sceneStates,
		currentSceneId,
		switchScene,
		addScene,
		removeScene,
		getCurrentSceneState,
		saveCurrentSceneState,
		size
	} = useStore();
	// Get scene IDs from sceneStates
	const sceneIds = Object.keys(sceneStates);
	// Removed thumbnail-related refs and state
	// Get current scene index
	const currentIndex = sceneIds.indexOf(currentSceneId);
	const totalScenes = sceneIds.length;
	const containerRef = useRef<HTMLDivElement>(null);
	const [containerWidth, setContainerWidth] = useState(0);
	const [imagePopupOpen, setImagePopupOpen] = useState(false);
	const [targetSceneId, setTargetSceneId] = useState<string | null>(null);
	const { downloadFrame: downloadDomToImageFrame, isExporting: isDomToImageExporting } = useDomToImageExport();

	// Calculate container width for responsive height
	React.useEffect(() => {
		const updateContainerWidth = () => {
			if (containerRef.current) {
				setContainerWidth(containerRef.current.clientWidth);
			}
		};

		updateContainerWidth();
		window.addEventListener('resize', updateContainerWidth);
		return () => window.removeEventListener('resize', updateContainerWidth);
	}, []);

	const handleAddScene = () => {
		try {
			// Save current state for undo
			const currentState = {
				sceneStates: useStore.getState().sceneStates,
				currentSceneId: useStore.getState().currentSceneId,
				trackItemsMap: useStore.getState().trackItemsMap,
				activeIds: useStore.getState().activeIds
			};
			// Add scene
			addScene();
			// Force a small delay to ensure state is updated
			setTimeout(() => {
				// Get new state after adding
				const newState = useStore.getState();
				// Don't dispatch undo action immediately - let the state settle
				// The undo/redo will be handled by the hook when needed
			}, 100);
		} catch (error) {
		}
	};
	const handleRemoveScene = (sceneId: string) => {
		try {
			console.log('🗑️ handleRemoveScene called for scene:', sceneId);
			
			// Save current scene state before removing
			saveCurrentSceneState();
			
			// Remove the scene
			removeScene(sceneId);
			
			console.log('✅ Scene removed successfully:', sceneId);
		} catch (error) {
			console.error('❌ Error removing scene:', error);
		}
	};

	const handleAddText = (sceneId: string) => {
		// Switch to the target scene first
		switchScene(sceneId);
		
		// Wait for scene switch to complete, then add text
		setTimeout(() => {
			console.log('🎯 Adding text to scene:', sceneId);
			
			// Add text to the scene (same logic as sidebar)
			dispatch(ADD_TEXT, {
				payload: { ...TEXT_ADD_PAYLOAD, id: nanoid() },
				options: {},
			});
			
			// Save current scene state after adding text
			setTimeout(() => {
				saveCurrentSceneState();
			}, 100);
		}, 200);
	};

	const handleAddImage = (sceneId: string) => {
		// Switch to the target scene first
		switchScene(sceneId);
		
		// Open image selector popup
		setTargetSceneId(sceneId);
		setImagePopupOpen(true);
	};

	const handleExportFrame = async (sceneId: string) => {
		// Switch to the target scene first
		switchScene(sceneId);
		
		// Wait for scene switch to complete, then export
		setTimeout(async () => {
			console.log('📸 Exporting frame from scene:', sceneId);
			
			await downloadDomToImageFrame({
				format: 'png',
				quality: 0.9,
				scale: 2,
				filename: `scene-${sceneId}-frame`
			});
		}, 200);
	};

	const handleImageSelect = (imageUrl: string) => {
		if (!targetSceneId) return;
		
		// Switch to the target scene first
		switchScene(targetSceneId);
		
		// Wait for scene switch to complete, then add image
		setTimeout(() => {
			console.log('🎯 Adding image to scene:', targetSceneId);
			
			// Add image to the scene (same logic as sidebar)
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
								src: proxyImageUrl(imageUrl),
							},
							metadata: {},
						},
					],
				},
			});
			
			// Close popup
			setImagePopupOpen(false);
			setTargetSceneId(null);
		}, 200);
	};



	// Auto-scroll to active scene when it changes
	React.useEffect(() => {
		if (!containerRef.current || totalScenes <= 1) return;
		
		setTimeout(() => {
			if (containerRef.current) {
				const containerWidth = containerRef.current.clientWidth;
				const sceneWidth = Math.min(400, containerWidth / sceneIds.length);
				const scrollPosition = currentIndex * sceneWidth - (containerWidth - sceneWidth) / 2;
				
				containerRef.current.scrollTo({
					left: Math.max(0, scrollPosition),
					behavior: 'smooth'
				});
			}
		}, 100);
	}, [currentSceneId, totalScenes, currentIndex, sceneIds.length, size.width, size.height]);

	// Listen for scene switch events from child scenes
	React.useEffect(() => {
		const handleSceneSwitch = (event: CustomEvent) => {
			const { sceneId } = event.detail;
			if (sceneId && sceneId !== currentSceneId) {
				switchScene(sceneId);
			}
		};

		// Add event listener to container
		const container = containerRef.current;
		if (container) {
			container.addEventListener('sceneSwitch', handleSceneSwitch as EventListener);
		}

		return () => {
			if (container) {
				container.removeEventListener('sceneSwitch', handleSceneSwitch as EventListener);
			}
		};
	}, [currentSceneId, switchScene]);

	// Debug info - removed to prevent infinite re-renders

	// Removed auto-add text functionality

	return (
		<div className="flex flex-col h-full bg-transparent">
			{/* Multiple Main Scenes Display - Horizontal Layout */}
			<div className="flex-1 relative overflow-x-auto scrollbar-hide bg-transparent" ref={containerRef}>
				<div className="flex gap-4 px-4 py-4 bg-transparent" style={{ minWidth: `${sceneIds.length * 300}px` }}>
					{sceneIds.map((sceneId: string, index: number) => {
						const isActive = sceneId === currentSceneId;
						return (
							<div
								key={sceneId}
								className={cn(
									"flex-shrink-0 transition-all duration-200",
									isActive ? "cursor-default" : "cursor-pointer hover:scale-105"
								)}
								style={{ 
									width: '300px',
									height: '533px', // 300 * 16/9 = 533.33
								}}
								onClick={() => {
									if (!isActive) {
										switchScene(sceneId);
									}
								}}
							>
								<div className="relative w-full h-full flex items-center justify-center bg-transparent">
									{/* Clean Scene Container - No borders, just content */}
									<div className="relative w-full h-full flex items-center justify-center bg-transparent">
										<Scene
											sceneId={sceneId}
											isActive={isActive}
											disableInteractions={!isActive}
										/>
									</div>
								</div>
								{/* Scene Controls - Text, Image, Export, and Delete buttons */}
								<div className="grid grid-cols-2 gap-1 mt-2 w-full">
									<Button
										size="sm"
										variant="outline"
										className="h-7 px-2 text-xs"
										onClick={() => handleAddText(sceneId)}
									>
										<Type className="h-3 w-3 mr-1" />
										Text
									</Button>
									<Button
										size="sm"
										variant="outline"
										className="h-7 px-2 text-xs"
										onClick={() => handleAddImage(sceneId)}
									>
										<Image className="h-3 w-3 mr-1" />
										Image
									</Button>
									<Button
										size="sm"
										variant="outline"
										className="h-7 px-2 text-xs"
										onClick={() => handleExportFrame(sceneId)}
										disabled={isDomToImageExporting}
									>
										<Camera className="h-3 w-3 mr-1" />
										{isDomToImageExporting ? '...' : 'Export'}
									</Button>
									{/* Delete Scene Button */}
									{totalScenes > 1 ? (
										<Button
											size="sm"
											variant="outline"
											className="h-7 px-2 text-xs text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200 hover:border-red-300"
											onClick={(e) => {
												e.stopPropagation();
												handleRemoveScene(sceneId);
											}}
											title="Delete Scene"
										>
											<Trash2 className="h-3 w-3 mr-1" />
											Delete
										</Button>
									) : (
										<div className="h-7" /> // Empty space to maintain grid
									)}
								</div>
							</div>
						);
					})}
				</div>
			</div>
			{/* Control Bar */}
			<div className="flex items-center justify-center gap-2 p-3 bg-background/50 backdrop-blur-sm border-t border-border/80">
				{/* Scene Navigation - Only show when multiple scenes exist */}
				{totalScenes > 1 && (
					<>
						<Button
							size="sm"
							variant="ghost"
							className="h-8 w-8 p-0"
							onClick={() => {
								const prevIndex = Math.max(currentIndex - 1, 0);
								switchScene(sceneIds[prevIndex]);
								// Scroll to scene with proper centering for smaller scenes
								setTimeout(() => {
									if (containerRef.current) {
										const containerWidth = containerRef.current.clientWidth;
										const sceneWidth = Math.min(400, containerWidth / sceneIds.length); // Use smaller scene width
										const scrollPosition = prevIndex * sceneWidth - (containerWidth - sceneWidth) / 2;
										
										containerRef.current.scrollTo({
											left: Math.max(0, scrollPosition),
											behavior: 'smooth'
										});
									}
								}, 100);
							}}
							disabled={currentIndex === 0}
							title="Previous Scene"
						>
							<ChevronLeft className="h-4 w-4" />
						</Button>
						<div className="text-xs text-muted-foreground px-2 min-w-[60px] text-center">
							{currentIndex + 1} / {totalScenes}
						</div>
						<Button
							size="sm"
							variant="ghost"
							className="h-8 w-8 p-0"
							onClick={() => {
								const nextIndex = Math.min(currentIndex + 1, totalScenes - 1);
								switchScene(sceneIds[nextIndex]);
								// Scroll to scene with proper centering for smaller scenes
								setTimeout(() => {
									if (containerRef.current) {
										const containerWidth = containerRef.current.clientWidth;
										const sceneWidth = Math.min(400, containerWidth / sceneIds.length); // Use smaller scene width
										const scrollPosition = nextIndex * sceneWidth - (containerWidth - sceneWidth) / 2;
										
										containerRef.current.scrollTo({
											left: Math.max(0, scrollPosition),
											behavior: 'smooth'
										});
									}
								}, 100);
							}}
							disabled={currentIndex === totalScenes - 1}
							title="Next Scene"
						>
							<ChevronRight className="h-4 w-4" />
						</Button>
						<div className="w-px h-4 bg-border mx-2" />
					</>
				)}
				{/* Add Scene Button */}
				<Button
					size="sm"
					variant="ghost"
					className="h-8 w-8 p-0 hover:bg-accent"
					onClick={(e) => {
						e.preventDefault();
						e.stopPropagation();
						handleAddScene();
					}}
					title="Add Scene"
					disabled={false}
				>
					<Plus className="h-4 w-4" />
				</Button>
				{/* Delete Current Scene Button */}
				<>
					<div className="w-px h-4 bg-border mx-2" />
					<Button
						size="sm"
						variant="ghost"
						className={cn(
							"h-8 w-8 p-0",
							totalScenes > 1 
								? "text-white hover:text-red-400 hover:bg-red-400/10" 
								: "text-gray-500 cursor-not-allowed"
						)}
						onClick={() => {
							if (totalScenes > 1) {
								handleRemoveScene(currentSceneId);
							}
						}}
						disabled={totalScenes <= 1}
						title={totalScenes > 1 ? "Delete Current Scene" : "Cannot delete last scene"}
					>
						<Trash2 className="h-4 w-4" />
					</Button>
				</>
				<div className="w-px h-4 bg-border mx-2" />
				{/* Export Video Button */}
				<Button
					size="sm"
					variant="ghost"
					className="h-8 w-8 p-0"
					title="Export Video"
				>
					<Video className="h-4 w-4" />
				</Button>
			</div>
			
			{/* Image Selector Popup */}
			<ImageSelectorPopup
				isOpen={imagePopupOpen}
				onClose={() => {
					setImagePopupOpen(false);
					setTargetSceneId(null);
				}}
				onImageSelect={handleImageSelect}
			/>


		</div>
	);
};
export default SceneHorizontalList; 