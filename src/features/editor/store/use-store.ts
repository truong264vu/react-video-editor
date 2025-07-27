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

interface ISceneState {
	trackItemsMap: Record<string, ITrackItem>;
	activeIds: string[];
	stateManager: StateManager;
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
	
	// NEW: Scene isolation
	currentSceneId: string;
	sceneStates: Record<string, ISceneState>;
	
	// NEW: Scene actions
	switchScene: (sceneId: string) => void;
	saveCurrentSceneState: () => void;
	addScene: () => void;
	removeScene: (sceneId: string) => void;
	getCurrentSceneState: () => ISceneState | null;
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
			console.log('setState called with:', state);
			console.log('currentState before:', { 
				trackItemsMap: currentState.trackItemsMap, 
				activeIds: currentState.activeIds,
				currentSceneId: currentState.currentSceneId 
			});
			
			const updatedState = { ...currentState, ...state };
			
			// Auto-sync to current scene state when trackItemsMap or activeIds change
			// Only sync if the values are actually different to prevent infinite loops
			if (state.trackItemsMap || state.activeIds) {
				const { currentSceneId, sceneStates } = updatedState;
				if (sceneStates[currentSceneId]) {
					const currentSceneState = sceneStates[currentSceneId];
					const newTrackItemsMap = state.trackItemsMap || currentSceneState.trackItemsMap;
					const newActiveIds = state.activeIds || currentSceneState.activeIds;
					
					// Only update if values are different
					if (JSON.stringify(newTrackItemsMap) !== JSON.stringify(currentSceneState.trackItemsMap) ||
						JSON.stringify(newActiveIds) !== JSON.stringify(currentSceneState.activeIds)) {
						
						updatedState.sceneStates = {
							...sceneStates,
							[currentSceneId]: {
								...currentSceneState,
								trackItemsMap: newTrackItemsMap,
								activeIds: newActiveIds,
							}
						};
						console.log('Updated scene state for', currentSceneId, ':', updatedState.sceneStates[currentSceneId]);
					}
				}
			}
			
			console.log('updatedState after:', { 
				trackItemsMap: updatedState.trackItemsMap, 
				activeIds: updatedState.activeIds 
			});
			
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
	
	// NEW: Scene isolation
	currentSceneId: 'scene-1',
	sceneStates: {
		'scene-1': {
			trackItemsMap: {},
			activeIds: [],
			stateManager: new StateManager({ size: { width: 1080, height: 1920 } })
		}
	},
	
	// NEW: Scene actions
	switchScene: (sceneId: string) => {
		const { sceneStates, currentSceneId, trackItemsMap, activeIds } = get();
		if (sceneStates[sceneId]) {
			console.log(`Switching from ${currentSceneId} to ${sceneId}`);
			console.log('Current global state:', { trackItemsMap, activeIds });
			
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
			
			// Clear global state first to prevent conflicts
			set({
				trackItemsMap: {},
				activeIds: []
			});
			
			// Load new scene state
			const newSceneState = sceneStates[sceneId];
			console.log('Loading new scene state:', newSceneState);
			set({
				currentSceneId: sceneId,
				trackItemsMap: newSceneState.trackItemsMap,
				activeIds: newSceneState.activeIds
			});
		}
	},
	
	saveCurrentSceneState: () => {
		const { currentSceneId, trackItemsMap, activeIds } = get();
		console.log(`Saving scene ${currentSceneId}:`, { trackItemsMap, activeIds });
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
	},
	
	addScene: () => {
		const { sceneStates, currentSceneId, trackItemsMap, activeIds } = get();
		
		// Save current scene state before adding new one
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
		
		// Generate unique scene ID
		const existingIds = Object.keys(sceneStates);
		const maxId = Math.max(...existingIds.map(id => Number.parseInt(id.split('-')[1]) || 0));
		const newSceneId = `scene-${maxId + 1}`;
		
		console.log(`Adding new scene: ${newSceneId}`);
		
		const newSceneState: ISceneState = {
			trackItemsMap: {},
			activeIds: [],
			stateManager: new StateManager({ size: { width: 1080, height: 1920 } })
		};
		
		set((state) => ({
			sceneStates: {
				...state.sceneStates,
				[newSceneId]: newSceneState
			},
			currentSceneId: newSceneId,
			trackItemsMap: newSceneState.trackItemsMap,
			activeIds: newSceneState.activeIds
		}));
	},
	
	removeScene: (sceneId: string) => {
		const { sceneStates, currentSceneId, trackItemsMap, activeIds } = get();
		const sceneIds = Object.keys(sceneStates);
		
		if (sceneIds.length > 1) {
			console.log(`Removing scene ${sceneId}`);
			console.log('Current state before remove:', { trackItemsMap, activeIds });
			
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
			console.log('New current scene state:', newCurrentSceneState);
			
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
}));

export default useStore;
