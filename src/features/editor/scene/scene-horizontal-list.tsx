import React, { useRef, useState } from "react";
import Scene from "./scene";
import { SceneRef } from "./scene.types";
import StateManager from "@designcombo/state";
import useStore from "../store/use-store";
import { Button } from "@/components/ui/button";
import { Plus, ChevronLeft, ChevronRight, Trash2, Download, Video } from "lucide-react";
import { cn } from "@/lib/utils";
import { dispatch } from "@designcombo/events";
import { HISTORY_UNDO, HISTORY_REDO } from "@designcombo/state";

interface SceneHorizontalListProps {
	stateManager: StateManager;
}

const SceneHorizontalList: React.FC<SceneHorizontalListProps> = ({ stateManager }) => {
	const {
		sceneStates,
		currentSceneId,
		switchScene,
		addScene,
		removeScene,
		getCurrentSceneState,
		size
	} = useStore();

	// Get scene IDs from sceneStates
	const sceneIds = Object.keys(sceneStates);
	console.log('Current sceneIds:', sceneIds);
	console.log('Current sceneStates:', sceneStates);
	console.log('Current sceneId from store:', currentSceneId);

	const thumbnailContainerRef = useRef<HTMLDivElement>(null);
	const [scrollPosition, setScrollPosition] = useState(0);

	// Get current scene index
	const currentIndex = sceneIds.indexOf(currentSceneId);
	const totalScenes = sceneIds.length;

	const handleAddScene = () => {
		console.log('Add scene button clicked');
		try {
			// Save current state for undo
			const currentState = {
				sceneStates: useStore.getState().sceneStates,
				currentSceneId: useStore.getState().currentSceneId,
				trackItemsMap: useStore.getState().trackItemsMap,
				activeIds: useStore.getState().activeIds
			};

			console.log('Current state before adding:', currentState);

			// Add scene
			addScene();

			// Force a small delay to ensure state is updated
			setTimeout(() => {
				// Get new state after adding
				const newState = useStore.getState();
				console.log('New state after adding (delayed):', newState);
				console.log('New sceneStates keys:', Object.keys(newState.sceneStates));

				// Don't dispatch undo action immediately - let the state settle
				// The undo/redo will be handled by the hook when needed
				console.log('Scene added successfully');
			}, 100);
		} catch (error) {
			console.error('Error adding scene:', error);
		}
	};

	const handleRemoveScene = (sceneId: string) => {
		try {
			// Save current state for undo
			const currentState = {
				sceneStates: useStore.getState().sceneStates,
				currentSceneId: useStore.getState().currentSceneId,
				trackItemsMap: useStore.getState().trackItemsMap,
				activeIds: useStore.getState().activeIds
			};

			// Remove scene
			removeScene(sceneId);

			// Get new state after removing
			const newState = useStore.getState();

			// Dispatch undo action to save the operation
			dispatch(HISTORY_UNDO, {
				payload: {
					type: 'REMOVE_SCENE',
					sceneId: sceneId,
					previousState: currentState,
					newState: newState
				}
			});
		} catch (error) {
			console.error('Error removing scene:', error);
		}
	};

	const handleThumbnailScroll = (direction: 'left' | 'right') => {
		if (!thumbnailContainerRef.current) return;
		
		const container = thumbnailContainerRef.current;
		const scrollAmount = 300; // Increased scroll amount for better UX
		
		if (direction === 'left') {
			container.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
		} else {
			container.scrollBy({ left: scrollAmount, behavior: 'smooth' });
		}
	};

	// Auto-scroll to active scene when it changes
	React.useEffect(() => {
		if (!thumbnailContainerRef.current || totalScenes <= 1) return;
		
		const container = thumbnailContainerRef.current;
		const activeElement = container.querySelector(`[data-scene-id="${currentSceneId}"]`) as HTMLElement;
		
		if (activeElement) {
			const containerRect = container.getBoundingClientRect();
			const elementRect = activeElement.getBoundingClientRect();
			
			// Check if active element is outside visible area
			if (elementRect.left < containerRect.left || elementRect.right > containerRect.right) {
				activeElement.scrollIntoView({
					behavior: 'smooth',
					block: 'nearest',
					inline: 'center'
				});
			}
		}
	}, [currentSceneId, totalScenes]);

	const handleSceneClick = (sceneId: string) => {
		console.log('Scene clicked:', sceneId);
		
		// Add a longer delay to ensure proper state transition and element rendering
		setTimeout(() => {
			switchScene(sceneId);
			
			// Force a re-render after scene switch
			setTimeout(() => {
				// Trigger a small state update to force re-render
				useStore.setState((state) => ({
					...state,
					_lastSceneSwitch: Date.now()
				}));
			}, 50);
		}, 50);
	};

	// Get current scene state for main display
	const currentSceneState = sceneStates[currentSceneId];

	return (
		<div className="flex flex-col h-full">
			{/* Main Scene Display - Large */}
			<div className="flex-1 relative overflow-hidden">
				{/* Main Scene */}
				<div className="h-full w-full">
					<Scene
						key={currentSceneId}
						sceneId={currentSceneId}
						stateManager={currentSceneState?.stateManager || stateManager}
						isActive={true}
						disableInteractions={false}
					/>
				</div>
			</div>

			{/* Thumbnail Strip - Small */}
			{totalScenes > 1 && (
				<div className="h-24 bg-background/50 backdrop-blur-sm border-t border-border/80 relative">
					{/* Thumbnail Container */}
					<div className="flex items-center h-full px-2 w-full">
						{/* Scroll Left Button */}
						{totalScenes > 3 && (
							<Button
								size="sm"
								variant="secondary"
								className="h-8 w-8 p-0 rounded-full shadow-lg z-20 mr-2 flex-shrink-0"
								onClick={() => handleThumbnailScroll('left')}
								title="Scroll Left"
							>
								<ChevronLeft className="h-4 w-4" />
							</Button>
						)}

						{/* Thumbnails Container with fixed width */}
						<div className="flex-1 overflow-hidden max-w-[calc(100vw-772px)] m-auto">
							<div
								ref={thumbnailContainerRef}
								className="flex gap-2 h-full overflow-x-auto scrollbar-hide"
								style={{ 
									scrollbarWidth: 'none', 
									msOverflowStyle: 'none'
								}}
							>
								{sceneIds.map((sceneId: string, index: number) => {
									const sceneState = sceneStates[sceneId];
									const isActive = sceneId === currentSceneId;
									
									return (
										<div
											key={sceneId}
											data-scene-id={sceneId}
											className={cn(
												"relative flex-shrink-0 transition-all duration-200 cursor-pointer group",
												"w-32 h-20 rounded-md overflow-hidden border-2",
												isActive 
													? "border-primary shadow-lg" 
													: "border-border/50 hover:border-primary/50"
											)}
											onClick={() => handleSceneClick(sceneId)}
										>
											{/* Scene Thumbnail */}
											<div className="w-full h-full bg-muted/50 flex items-center justify-center">
												<Scene
													key={`thumbnail-${sceneId}`}
													sceneId={sceneId}
													stateManager={sceneState?.stateManager || stateManager}
													isActive={false}
													disableInteractions={true}
												/>
											</div>

											{/* Scene Number Overlay */}
											<div className="absolute top-1 left-1 bg-background/80 backdrop-blur-sm rounded px-1 py-0.5">
												<span className="text-xs font-medium text-foreground">
													{index + 1}
												</span>
											</div>

											{/* Remove Button Overlay */}
											<Button
												size="sm"
												variant="ghost"
												className={cn(
													"absolute top-1 right-1 h-6 w-6 p-0 rounded-full shadow-lg z-10 opacity-0 group-hover:opacity-100 transition-all duration-200",
													totalScenes > 1 
														? "bg-white/90 hover:bg-white text-gray-700 hover:text-red-600" 
														: "bg-gray-400/50 text-gray-500 cursor-not-allowed"
												)}
												onClick={(e) => {
													e.stopPropagation();
													if (totalScenes > 1) {
														handleRemoveScene(sceneId);
													}
												}}
												disabled={totalScenes <= 1}
												title={totalScenes > 1 ? "Remove Scene" : "Cannot remove last scene"}
											>
												<Trash2 className="h-3 w-3" />
											</Button>

											{/* Active Indicator */}
											{isActive && (
												<div className="absolute bottom-1 left-1 right-1 h-1 bg-primary rounded-full" />
											)}
										</div>
									);
								})}
							</div>
						</div>

						{/* Scroll Right Button */}
						{totalScenes > 3 && (
							<Button
								size="sm"
								variant="secondary"
								className="h-8 w-8 p-0 rounded-full shadow-lg z-20 ml-2 flex-shrink-0"
								onClick={() => handleThumbnailScroll('right')}
								title="Scroll Right"
							>
								<ChevronRight className="h-4 w-4" />
							</Button>
						)}
					</div>
				</div>
			)}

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
						console.log('Button clicked directly');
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

				{/* Export Buttons */}
				<Button
					size="sm"
					variant="ghost"
					className="h-8 w-8 p-0"
					onClick={() => console.log("Export Images")}
					title="Export Images"
				>
					<Download className="h-4 w-4" />
				</Button>

				<Button
					size="sm"
					variant="ghost"
					className="h-8 w-8 p-0"
					onClick={() => console.log("Export Video")}
					title="Export Video"
				>
					<Video className="h-4 w-4" />
				</Button>
			</div>
		</div>
	);
};

export default SceneHorizontalList; 