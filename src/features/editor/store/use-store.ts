import Timeline from "@designcombo/timeline";
import {
	IComposition,
	ISize,
	ITimelineScaleState,
	ITimelineScrollState,
	ITrack,
	ITrackItem,
	ITransition,
	ItemStructure,
} from "@designcombo/types";
import { Moveable } from "@interactify/toolkit";
import { PlayerRef } from "@remotion/player";
import { create } from "zustand";
import StateManager from "@designcombo/state";
import { generateId } from "@designcombo/timeline";
import { dispatch, filter, subject } from "@designcombo/events";
import { HISTORY_UNDO, HISTORY_REDO } from "@designcombo/state";

interface ISceneState {
	trackItemsMap: Record<string, ITrackItem>;
	activeIds: string[];
}

interface ITimelineStore {
	duration: number;
	fps: number;
	scale: ITimelineScaleState;
	scroll: ITimelineScrollState;
	size: ISize;
	tracks: ITrack[];
	trackItemIds: string[];
	transitionIds: string[];
	transitionsMap: Record<string, ITransition>;
	trackItemsMap: Record<string, ITrackItem>;
	structure: ItemStructure[];
	activeIds: string[];
	timeline: Timeline | null;
	setTimeline: (timeline: Timeline) => void;
	setScale: (scale: ITimelineScaleState) => void;
	setScroll: (scroll: ITimelineScrollState) => void;
	playerRef: React.RefObject<PlayerRef> | null;
	setPlayerRef: (playerRef: React.RefObject<PlayerRef> | null) => void;

	sceneMoveableRef: React.RefObject<Moveable> | null;
	setSceneMoveableRef: (ref: React.RefObject<Moveable>) => void;
	setState: (state: any) => Promise<void>;
	updateSceneState: (newState: any) => void;
	compositions: Partial<IComposition>[];
	setCompositions: (compositions: Partial<IComposition>[]) => void;

	background: {
		type: "color" | "image";
		value: string;
	};
	viewTimeline: boolean;
	setViewTimeline: (viewTimeline: boolean) => void;
	
	// 1 StateManager chính cho tất cả scenes
	stateManager: StateManager;
	
	// NEW: Scene isolation
	currentSceneId: string;
	sceneStates: Record<string, ISceneState>;
	
	// NEW: Scene actions
	switchScene: (sceneId: string) => void;
	saveCurrentSceneState: () => void;
	addScene: () => void;
	removeScene: (sceneId: string) => void;
	getCurrentSceneState: () => ISceneState | null;
	
	// NEW: Undo/Redo for scene operations
	undoSceneOperation: () => void;
	redoSceneOperation: () => void;
}

const useStore = create<ITimelineStore>((set, get) => ({
	compositions: [],
	structure: [],
	setCompositions: (compositions) => set({ compositions }),
	size: {
		width: 1080,
		height: 1920,
	},

	background: {
		type: "color",
		value: "transparent",
	},
	viewTimeline: true,
	setViewTimeline: (viewTimeline) => set({ viewTimeline }),

	timeline: null,
	duration: 1000,
	fps: 30,
	scale: {
		// 1x distance (second 0 to second 5, 5 segments).
		index: 7,
		unit: 300,
		zoom: 1 / 300,
		segments: 5,
	},
	scroll: {
		left: 0,
		top: 0,
	},
	playerRef: null,

	activeIds: [],
	targetIds: [],
	tracks: [],
	trackItemIds: [],
	transitionIds: [],
	transitionsMap: {},
	trackItemsMap: {},
	sceneMoveableRef: null,

	setTimeline: (timeline: Timeline) =>
		set(() => ({
			timeline: timeline,
		})),
	setScale: (scale: ITimelineScaleState) =>
		set(() => ({
			scale: scale,
		})),
	setScroll: (scroll: ITimelineScrollState) =>
		set(() => ({
			scroll: scroll,
		})),
	setState: async (state) => {
		return set((currentState) => {
			const updatedState = { ...currentState, ...state };
			
			// Auto-sync to current scene state when trackItemsMap or activeIds change
			// Only sync if the values are actually different to prevent infinite loops
			if (state.trackItemsMap || state.activeIds) {
				const { currentSceneId, sceneStates } = updatedState;
				if (sceneStates[currentSceneId]) {
					const currentSceneState = sceneStates[currentSceneId];
					const newTrackItemsMap = state.trackItemsMap || currentSceneState.trackItemsMap;
					const newActiveIds = state.activeIds || currentSceneState.activeIds;
					
					// Improved comparison to detect actual changes
					const trackItemsChanged = JSON.stringify(newTrackItemsMap) !== JSON.stringify(currentSceneState.trackItemsMap);
					const activeIdsChanged = JSON.stringify(newActiveIds) !== JSON.stringify(currentSceneState.activeIds);
					
					if (trackItemsChanged || activeIdsChanged) {
						updatedState.sceneStates = {
							...sceneStates,
							[currentSceneId]: {
								...currentSceneState,
								trackItemsMap: newTrackItemsMap,
								activeIds: newActiveIds,
							}
						};
					}
				}
			}
			
			return updatedState;
		});
	},
	
	// Override setState to handle scene-specific logic
	updateSceneState: (newState: any) => {
		return set((currentState) => {
			// Update global state
			const updatedState = { ...currentState, ...newState };
			
			// Also update current scene state
			const { currentSceneId, sceneStates } = currentState;
			if (sceneStates[currentSceneId]) {
				const updatedSceneStates = {
					...sceneStates,
					[currentSceneId]: {
						...sceneStates[currentSceneId],
						trackItemsMap: newState.trackItemsMap || sceneStates[currentSceneId].trackItemsMap,
						activeIds: newState.activeIds || sceneStates[currentSceneId].activeIds,
					}
				};
				
				return {
					...updatedState,
					sceneStates: updatedSceneStates
				};
			}
			
			return updatedState;
		});
	},
	setPlayerRef: (playerRef: React.RefObject<PlayerRef> | null) =>
		set({ playerRef }),
	setSceneMoveableRef: (ref) => set({ sceneMoveableRef: ref }),
	
	// 1 StateManager chính cho tất cả scenes
	stateManager: new StateManager({
		size: {
			width: 1080,
			height: 1920,
		},
	}),
	
	// Initialize with first scene
	currentSceneId: "scene-1",
	sceneStates: {
		"scene-1": {
			trackItemsMap: {},
			activeIds: [],
		}
	},
	
	// NEW: Scene actions
	switchScene: (sceneId: string) => {
		const { sceneStates, stateManager } = get();
		const newSceneState = sceneStates[sceneId];
		
		if (newSceneState) {
			console.log('Switching to scene:', sceneId);
			console.log('Scene state:', newSceneState);
			
			// Load scene data vào StateManager chính
			stateManager.updateState({
				trackItemsMap: newSceneState.trackItemsMap,
				activeIds: newSceneState.activeIds,
			});
			
			set({
				currentSceneId: sceneId,
				trackItemsMap: newSceneState.trackItemsMap,
				activeIds: newSceneState.activeIds
			});
		} else {
			console.warn(`Scene ${sceneId} not found in sceneStates`);
		}
	},
	
	saveCurrentSceneState: () => {
		const { currentSceneId, trackItemsMap, activeIds, stateManager } = get();
		
		// Save current scene state
		set((state) => ({
			sceneStates: {
				...state.sceneStates,
				[currentSceneId]: {
					...state.sceneStates[currentSceneId],
					trackItemsMap,
					activeIds
				}
			}
		}));
		
		// Sync với StateManager chính
		stateManager.updateState({
			trackItemsMap,
			activeIds,
		});
	},
	
	addScene: () => {
		console.log('addScene called');
		const { sceneStates, currentSceneId, trackItemsMap, activeIds, stateManager } = get();
		
		console.log('Current sceneStates:', sceneStates);
		console.log('Current sceneId:', currentSceneId);
		
		// Generate unique scene ID first
		const existingIds = Object.keys(sceneStates);
		console.log('Existing scene IDs:', existingIds);
		
		// Find the highest scene number
		let maxId = 0;
		for (const id of existingIds) {
			const match = id.match(/scene-(\d+)/);
			if (match) {
				const num = Number.parseInt(match[1], 10);
				if (num > maxId) {
					maxId = num;
				}
			}
		}
		
		const newSceneId = `scene-${maxId + 1}`;
		console.log('New scene ID will be:', newSceneId);
		
		// Save current scene state before switching
		const currentSceneState = sceneStates[currentSceneId];
		if (currentSceneState) {
			// First, save the current scene state
			const updatedSceneStates = {
				...sceneStates,
				[currentSceneId]: {
					...currentSceneState,
					trackItemsMap,
					activeIds
				}
			};
			
			// Create new scene
			const newSceneState: ISceneState = {
				trackItemsMap: {},
				activeIds: [],
			};
			
			// Add new scene to states
			const newSceneStates = {
				...updatedSceneStates,
				[newSceneId]: newSceneState
			};
			
			console.log('Updating state with new scene');
			console.log('Current state before update:', get());
			
			// Update state in one atomic operation
			set((state) => {
				const updatedState = {
					...state,
					sceneStates: newSceneStates,
					currentSceneId: newSceneId,
					trackItemsMap: newSceneState.trackItemsMap,
					activeIds: newSceneState.activeIds
				};
				
				console.log('Final updated state:', updatedState);
				console.log('Updated sceneStates keys:', Object.keys(updatedState.sceneStates));
				
				return updatedState;
			});
			
			// Clear StateManager cho scene mới
			stateManager.updateState({
				trackItemsMap: {},
				activeIds: [],
			});
			
			console.log('addScene completed');
		}
	},
	
	removeScene: (sceneId: string) => {
		const { sceneStates, currentSceneId, trackItemsMap, activeIds, stateManager } = get();
		const sceneIds = Object.keys(sceneStates);
		
		if (sceneIds.length > 1) {
			
			// Save current scene state before removing
			set((state) => ({
				sceneStates: {
					...state.sceneStates,
					[currentSceneId]: {
						...state.sceneStates[currentSceneId],
						trackItemsMap,
						activeIds
					}
				}
			}));
			
			const newSceneStates = { ...sceneStates };
			delete newSceneStates[sceneId];
			
			// Switch to first available scene if current scene is removed
			const remainingScenes = Object.keys(newSceneStates);
			const newCurrentSceneId = currentSceneId === sceneId 
				? remainingScenes[0] 
				: currentSceneId;
			
			const newCurrentSceneState = newSceneStates[newCurrentSceneId];
			
			// Load scene data vào StateManager chính
			stateManager.updateState({
				trackItemsMap: newCurrentSceneState.trackItemsMap,
				activeIds: newCurrentSceneState.activeIds,
			});
			
			set({
				sceneStates: newSceneStates,
				currentSceneId: newCurrentSceneId,
				trackItemsMap: newCurrentSceneState.trackItemsMap,
				activeIds: newCurrentSceneState.activeIds
			});
		}
	},
	
	getCurrentSceneState: () => {
		const { currentSceneId, sceneStates } = get();
		return sceneStates[currentSceneId] || null;
	},
	
	// NEW: Undo/Redo for scene operations
	undoSceneOperation: () => {
		// This will be handled by the global undo/redo system
		dispatch(HISTORY_UNDO);
	},
	
	redoSceneOperation: () => {
		// This will be handled by the global undo/redo system
		dispatch(HISTORY_REDO);
	},
}));

export default useStore;
