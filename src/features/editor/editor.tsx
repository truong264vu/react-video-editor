"use client";
import useStore from "./store/use-store";
import Navbar from "./navbar";
import Scene from "./scene";
import SceneHorizontalList from "./scene/scene-horizontal-list";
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

import useUpdateAnsestors from "./hooks/use-update-ansestors";
import { useSceneUndoRedo } from "./hooks/use-scene-undo-redo";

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

	// Ensure StateManager is properly initialized for current scene
	useEffect(() => {
		if (currentSceneState && !currentSceneState.stateManager) {
			console.log('Initializing StateManager for scene:', currentSceneId);
			// Update scene state with StateManager if missing
			const updatedSceneStates = {
				...sceneStates,
				[currentSceneId]: {
					...currentSceneState,
					stateManager: new StateManager({
						size: {
							width: 1080,
							height: 1920,
						},
					})
				}
			};
			
			// Update store with new scene states
			useStore.setState((state) => ({
				...state,
				sceneStates: updatedSceneStates
			}));
		}
	}, [currentSceneId, currentSceneState, sceneStates]);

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
		if (currentSceneState && playerRef) {
			// Load scene state from timeline store
			const sceneData = {
				trackItemsMap: currentSceneState.trackItemsMap,
				activeIds: currentSceneState.activeIds,
			};
			dispatch(DESIGN_LOAD, { payload: sceneData });
		}
	}, [currentSceneId, playerRef, currentSceneState]);

	// Load current scene state when switching scenes
	const prevSceneIdRef = useRef(currentSceneId);
	useEffect(() => {
		if (currentSceneId !== prevSceneIdRef.current && currentSceneState && currentStateManager) {
			const { setState } = useStore.getState();
			setState({
				trackItemsMap: currentSceneState.trackItemsMap,
				activeIds: currentSceneState.activeIds,
			});
			prevSceneIdRef.current = currentSceneId;
		}
	}, [currentSceneId, currentSceneState, currentStateManager]);
	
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
			} else if (transitionsMap[id]) {
				// Handle transition item if needed
			}
		} else {
			setTrackItem(null);
			setLayoutTrackItem(null);
		}
	}, [activeIds, trackItemsMap, transitionsMap]);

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

	// Add scene undo/redo hook
	useSceneUndoRedo();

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
				{/* Main content area with horizontal scene list */}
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
									<SceneHorizontalList
										stateManager={currentStateManager || stateManager}
									/>
								)}
							</div>
						</div>
					</div>
				</div>
				{!isLargeScreen && !trackItem && loaded && <MenuListHorizontal />}
				{!isLargeScreen && trackItem && <ControlItemHorizontal />}
				<ControlItem />
			</div>
		</div>
	);
};

export default Editor;
