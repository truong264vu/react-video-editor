import React, { useRef, useState } from "react";
import Scene from "./scene";
import { SceneRef } from "./scene.types";
import StateManager from "@designcombo/state";
import useStore from "../store/use-store";
import { Button } from "@/components/ui/button";
import { Plus, ChevronLeft, ChevronRight, Trash2, Download, Video } from "lucide-react";
import { cn } from "@/lib/utils";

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

	const containerRef = useRef<HTMLDivElement>(null);
	const [showAllScenes, setShowAllScenes] = useState(false);
	const [scrollPosition, setScrollPosition] = useState(0);

	// Get current scene index
	const currentIndex = sceneIds.indexOf(currentSceneId);
	const totalScenes = sceneIds.length;

	// Calculate visible scenes
	const getVisibleScenes = () => {
		if (showAllScenes) {
			return sceneIds;
		}
		// Default: only show current scene
		return [currentSceneId];
	};

	const visibleSceneIds = getVisibleScenes();

	const handleAddScene = () => {
		addScene();
		// Auto-expand to show all scenes when adding new one (if more than 1 scene)
		if (totalScenes >= 1) {
			setShowAllScenes(true);
		}
	};

	const handleRemoveScene = (sceneId: string) => {
		removeScene(sceneId);
		// If we're removing and only have 1 scene left, collapse back to single view
		if (totalScenes <= 2) {
			setShowAllScenes(false);
		}
	};

	const handleScroll = (direction: 'left' | 'right') => {
		if (!containerRef.current) return;
		
		const container = containerRef.current;
		const scrollAmount = container.clientWidth * 0.8;
		
		if (direction === 'left') {
			container.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
		} else {
			container.scrollBy({ left: scrollAmount, behavior: 'smooth' });
		}
	};

	const handleSceneClick = (sceneId: string) => {
		switchScene(sceneId);
	};

	return (
		<div className="flex flex-col h-full">
			{/* Scene Container */}
			<div className="flex-1 relative overflow-hidden">
				<div
					ref={containerRef}
					className={cn(
						"flex h-full transition-all duration-300 ease-in-out",
						showAllScenes ? "gap-4 px-4" : "justify-center"
					)}
					style={{
						scrollBehavior: showAllScenes ? 'smooth' : 'auto'
					}}
				>
					{visibleSceneIds.map((sceneId: string, index: number) => {
						const sceneState = sceneStates[sceneId];
						const isActive = sceneId === currentSceneId;
						
						return (
							<div
								key={sceneId}
								className={cn(
									"relative flex-shrink-0 transition-all duration-300",
									showAllScenes 
										? "w-[300px] h-full" 
										: isActive 
											? "w-full h-full" 
											: "w-0 h-full overflow-hidden"
								)}
							>
								{/* Scene Header */}
								{showAllScenes && totalScenes > 1 && (
									<div className="absolute top-2 left-2 right-2 z-10 flex items-center justify-between bg-background/80 backdrop-blur-sm rounded-md p-2 border border-border/50">
										<span className="text-xs font-medium text-foreground">
											Scene {index + 1}
										</span>
										<div className="flex items-center gap-1">
											<Button
												size="sm"
												variant="ghost"
												className="h-6 w-6 p-0"
												onClick={() => handleRemoveScene(sceneId)}
												disabled={totalScenes <= 1}
												title="Remove Scene"
											>
												<Trash2 className="h-3 w-3" />
											</Button>
										</div>
									</div>
								)}

								{/* Scene Content */}
								<div
									className={cn(
										"h-full transition-all duration-300",
										totalScenes > 1 ? "cursor-pointer" : "",
										totalScenes > 1 && isActive 
											? "ring-2 ring-primary ring-offset-2" 
											: totalScenes > 1
												? "ring-1 ring-border/50 hover:ring-primary/50"
												: ""
									)}
									onClick={totalScenes > 1 ? () => handleSceneClick(sceneId) : undefined}
								>
																	<Scene
									key={sceneId}
									sceneId={sceneId}
									stateManager={sceneState?.stateManager || stateManager}
									isActive={isActive}
									disableInteractions={!isActive}
								/>
								</div>

								{/* Scene Overlay for non-active scenes */}
								{showAllScenes && totalScenes > 1 && !isActive && (
									<div className="absolute inset-0 bg-background/20 backdrop-blur-[1px] pointer-events-none" />
								)}
							</div>
						);
					})}
				</div>

				{/* Scroll Controls - Only show when multiple scenes are visible and more than 2 scenes */}
				{showAllScenes && totalScenes > 2 && (
					<>
						<Button
							size="sm"
							variant="secondary"
							className="absolute left-2 top-1/2 -translate-y-1/2 h-8 w-8 p-0 rounded-full shadow-lg z-20"
							onClick={() => handleScroll('left')}
							title="Scroll Left"
						>
							<ChevronLeft className="h-4 w-4" />
						</Button>
						<Button
							size="sm"
							variant="secondary"
							className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 p-0 rounded-full shadow-lg z-20"
							onClick={() => handleScroll('right')}
							title="Scroll Right"
						>
							<ChevronRight className="h-4 w-4" />
						</Button>
					</>
				)}
			</div>

			{/* Control Bar */}
			<div className="flex items-center justify-center gap-2 p-3 bg-background/50 backdrop-blur-sm border-t border-border/80">
				{/* Toggle View Button - Only show when multiple scenes exist */}
				{totalScenes > 1 && (
					<>
						<Button
							size="sm"
							variant="ghost"
							className="h-8 px-3"
							onClick={() => setShowAllScenes(!showAllScenes)}
							title={showAllScenes ? "Show Single Scene" : "Show All Scenes"}
						>
							{showAllScenes ? "Single View" : "Multi View"}
						</Button>

						<div className="w-px h-4 bg-border mx-2" />
					</>
				)}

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
					className="h-8 w-8 p-0"
					onClick={handleAddScene}
					title="Add Scene"
				>
					<Plus className="h-4 w-4" />
				</Button>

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