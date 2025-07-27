"use client";
import useStore from "./store/use-store";
import Navbar from "./navbar";
import Scene from "./scene";
import { SceneRef } from "./scene/scene.types";
import StateManager, { DESIGN_LOAD } from "@designcombo/state";
import { useEffect, useRef, useState } from "react";
import {
	ResizableHandle,
	ResizablePanel,
	ResizablePanelGroup,
} from "@/components/ui/resizable";
import { ImperativePanelHandle } from "react-resizable-panels";
import { getCompactFontData, loadFonts } from "./utils/fonts";
import { SECONDARY_FONT, SECONDARY_FONT_URL } from "./constants/constants";
import MenuList from "./menu-list";
import { MenuItem } from "./menu-item";
import { ControlItem } from "./control-item";
import CropModal from "./crop-modal/crop-modal";
import useDataState from "./store/use-data-state";
import { FONTS } from "./data/fonts";
import FloatingControl from "./control-item/floating-controls/floating-control";

import { dispatch } from "@designcombo/events";
import MenuListHorizontal from "./menu-list-horizontal";
import { useIsLargeScreen } from "@/hooks/use-media-query";
import { ITrackItem } from "@designcombo/types";
import useLayoutStore from "./store/use-layout-store";
import ControlItemHorizontal from "./control-item-horizontal";
import { ChevronLeft, ChevronRight, Download, Video, Plus, Trash2 } from "lucide-react"; // Thêm icons
import { Button } from "@/components/ui/button";
import useUpdateAnsestors from "./hooks/use-update-ansestors";

const stateManager = new StateManager({
	size: {
		width: 1080,
		height: 1920,
	},
});

const Editor = ({ tempId, id }: { tempId?: string; id?: string }) => {
	const [projectName, setProjectName] = useState<string>("Untitled video");
	
	// Multi-scene state from timeline store
	const { 
		playerRef,
		activeIds, 
		trackItemsMap, 
		transitionsMap,
		currentSceneId,
		sceneStates,
		switchScene,
		saveCurrentSceneState,
		addScene: addSceneToStore,
		removeScene: removeSceneFromStore,
		getCurrentSceneState
	} = useStore();
	
	const sceneRef = useRef<SceneRef>(null);
	const [loaded, setLoaded] = useState(false);
	const [trackItem, setTrackItem] = useState<ITrackItem | null>(null);
	const {
		setTrackItem: setLayoutTrackItem,
		setFloatingControl,
		setLabelControlItem,
		setTypeControlItem,
	} = useLayoutStore();
	const isLargeScreen = useIsLargeScreen();

	const { setCompactFonts, setFonts } = useDataState();
	
	// Get current scene data from timeline store
	const currentSceneState = getCurrentSceneState();
	const currentStateManager = currentSceneState?.stateManager || stateManager;
	
	// Get scene IDs for navigation
	const sceneIds = Object.keys(sceneStates);
	const timelineSceneIndex = sceneIds.indexOf(currentSceneId);
	
	// Slide navigation handlers
	const handleNextScene = () => {
		const nextIndex = Math.min(timelineSceneIndex + 1, sceneIds.length - 1);
		const nextSceneId = sceneIds[nextIndex];
		if (nextSceneId) {
			switchScene(nextSceneId);
		}
	};
	
	const handlePrevScene = () => {
		const prevIndex = Math.max(timelineSceneIndex - 1, 0);
		const prevSceneId = sceneIds[prevIndex];
		if (prevSceneId) {
			switchScene(prevSceneId);
		}
	};
	
	const handleAddScene = () => {
		addSceneToStore();
	};
	
	const handleRemoveScene = () => {
		if (sceneIds.length > 1) {
			removeSceneFromStore(currentSceneId);
		}
	};

	useEffect(() => {
		if (tempId) {
			const fetchVideoJson = async () => {
				try {
					const response = await fetch(
						`https://scheme.combo.sh/video-json/${id}`,
					);
					if (!response.ok) {
						throw new Error(`HTTP error! status: ${response.status}`);
					}
					const data = await response.json();

					const payload = data.videoJson.json;
					if (payload) {
						dispatch(DESIGN_LOAD, { payload });
					}
				} catch (error) {
					console.error("Error fetching video JSON:", error);
				}
			};
			fetchVideoJson();
		}

		if (id) {
			const fetchSceneById = async () => {
				try {
					const response = await fetch(`/api/scene/${id}`);
					if (!response.ok) {
						throw new Error(`HTTP error! status: ${response.status}`);
					}
					const data = await response.json();
					console.log("Fetched scene data:", data);

					if (data.success && data.scene) {
						// Set project name if available
						if (data.project?.name) {
							setProjectName(data.project.name);
						}

						// Load the scene content into the editor
						if (data.scene.content) {
							dispatch(DESIGN_LOAD, { payload: data.scene.content });
						}
					} else {
						console.error("Failed to fetch scene:", data.error);
					}
				} catch (error) {
					console.error("Error fetching scene by ID:", error);
				}
			};
			fetchSceneById();
		}
	}, [id, tempId]);

	useEffect(() => {
		console.log("currentSceneId", currentSceneId);
		console.log("timeline", playerRef);
		if (currentSceneState && playerRef) {
			console.log("currentSceneState", currentSceneState);
			// Load scene state from timeline store
			const sceneData = {
				trackItemsMap: currentSceneState.trackItemsMap,
				activeIds: currentSceneState.activeIds,
			};
			dispatch(DESIGN_LOAD, { payload: sceneData });
		}
	}, [currentSceneId, playerRef]);

	// Load current scene state when switching scenes
	const prevSceneIdRef = useRef(currentSceneId);
	useEffect(() => {
		if (currentSceneId !== prevSceneIdRef.current && currentSceneState && currentStateManager) {
			console.log("Loading scene state:", currentSceneId);
			const { setState } = useStore.getState();
			setState({
				trackItemsMap: currentSceneState.trackItemsMap,
				activeIds: currentSceneState.activeIds,
			});
			prevSceneIdRef.current = currentSceneId;
		}
	}, [currentSceneId, currentSceneState]);
	
	// Auto-save is now handled in store's setState method
	
	// Clear activeIds is now handled in scene switching logic

	useEffect(() => {
		setCompactFonts(getCompactFontData(FONTS));
		setFonts(FONTS);
	}, []);

	useEffect(() => {
		loadFonts([
			{
				name: SECONDARY_FONT,
				url: SECONDARY_FONT_URL,
			},
		]);
	}, []);

	useEffect(() => {
		if (activeIds.length === 1) {
			const [id] = activeIds;
			const trackItem = trackItemsMap[id];
			if (trackItem) {
				setTrackItem(trackItem);
				setLayoutTrackItem(trackItem);
			} else console.log(transitionsMap[id]);
		} else {
			setTrackItem(null);
			setLayoutTrackItem(null);
		}
	}, [activeIds, trackItemsMap]);

	useEffect(() => {
		setFloatingControl("");
		setLabelControlItem("");
		setTypeControlItem("");
	}, [isLargeScreen]);

	useEffect(() => {
		setLoaded(true);
	}, []);

	// Add text editing hook
	useUpdateAnsestors({
		playing: false, // We're not playing in edit mode
		playerRef: playerRef,
	});

	return (
		<div className="flex h-screen w-screen flex-col">
			<Navbar
				projectName={projectName}
				user={null}
				stateManager={currentStateManager || stateManager}
				setProjectName={setProjectName}
				currentSceneIndex={timelineSceneIndex}
				totalScenes={sceneIds.length}
			/>
			<div className="flex flex-1">
				{isLargeScreen && (
					<div className="bg-muted  flex flex-none border-r border-border/80 h-[calc(100vh-44px)]">
						<MenuList />
						<MenuItem />
					</div>
				)}
				{/* Thay ResizablePanelGroup bằng layout đơn giản */}
				<div className="flex flex-1">
					<div className="flex-1 relative">
						<FloatingControl />
						<div className="flex h-full flex-1 flex-col">
							<div
								style={{
									width: "100%",
									height: "100%",
									position: "relative",
									flex: 1,
									overflow: "hidden",
								}}
							>
								<CropModal />
											{currentSceneState && (
				<Scene
					key={currentSceneId} // Force re-render when scene changes
					ref={sceneRef}
					stateManager={currentStateManager || stateManager}
				/>
			)}
							</div>
							
							{/* Slide Navigation - Phía dưới ảnh slide */}
							<div className="hidden sm:flex items-center justify-center gap-2 p-3 bg-background/50 backdrop-blur-sm border-t border-border/80">
								<Button
									size="sm"
									variant="ghost"
									className="h-8 w-8 p-0"
									onClick={handlePrevScene}
									type="button"
									title="Previous Slide"
									disabled={timelineSceneIndex === 0}
								>
									<ChevronLeft className="h-4 w-4" />
								</Button>
								
								<div className="text-xs text-muted-foreground px-2 min-w-[60px] text-center">
									Slide {timelineSceneIndex + 1} / {sceneIds.length}
								</div>
								
								<Button
									size="sm"
									variant="ghost"
									className="h-8 w-8 p-0"
									onClick={handleNextScene}
									type="button"
									title="Next Slide"
									disabled={timelineSceneIndex === sceneIds.length - 1}
								>
									<ChevronRight className="h-4 w-4" />
								</Button>
								
								<div className="w-px h-4 bg-border mx-2" />
								
								<Button
									size="sm"
									variant="ghost"
									className="h-8 w-8 p-0"
									onClick={handleAddScene}
									type="button"
									title="Add Slide"
								>
									<Plus className="h-4 w-4" />
								</Button>
								
								<Button
									size="sm"
									variant="ghost"
									className="h-8 w-8 p-0"
									onClick={handleRemoveScene}
									type="button"
									title="Remove Slide"
									disabled={sceneIds.length <= 1}
								>
									<Trash2 className="h-4 w-4" />
								</Button>
								
								<div className="w-px h-4 bg-border mx-2" />
								
								<Button
									size="sm"
									variant="ghost"
									className="h-8 w-8 p-0"
									onClick={() => console.log("Export Images")}
									type="button"
									title="Export Images"
								>
									<Download className="h-4 w-4" />
								</Button>
								
								<Button
									size="sm"
									variant="ghost"
									className="h-8 w-8 p-0"
									onClick={() => console.log("Export Video")}
									type="button"
									title="Export Video"
								>
									<Video className="h-4 w-4" />
								</Button>
							</div>
							
							{/* Mobile Slide Navigation - Floating buttons */}
							<div className="sm:hidden fixed bottom-4 right-4 flex flex-col gap-2">
								<Button
									size="sm"
									variant="secondary"
									className="h-10 w-10 p-0 rounded-full shadow-lg"
									onClick={() => console.log("Export Images")}
									type="button"
									title="Export Images"
								>
									<Download className="h-5 w-5" />
								</Button>
								<Button
									size="sm"
									variant="secondary"
									className="h-10 w-10 p-0 rounded-full shadow-lg"
									onClick={() => console.log("Export Video")}
									type="button"
									title="Export Video"
								>
									<Video className="h-5 w-5" />
								</Button>
							</div>
						</div>
					</div>
					{/* Xóa slide navigation panel cũ */}
				</div>
				{!isLargeScreen && !trackItem && loaded && <MenuListHorizontal />}
				{!isLargeScreen && trackItem && <ControlItemHorizontal />}
				<ControlItem />
			</div>
		</div>
	);
};

export default Editor;
