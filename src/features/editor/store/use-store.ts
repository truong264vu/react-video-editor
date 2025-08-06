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
import { TEXT_ADD_PAYLOAD } from "../constants/payload";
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
	// Internal flag to prevent conflicts during scene switching
	_isSceneSwitch?: boolean;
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
					
					console.log('🔄 setState auto-sync check:', {
						sceneId: currentSceneId,
						trackItemsChanged,
						activeIdsChanged,
						oldTrackItemsCount: Object.keys(currentSceneState.trackItemsMap).length,
						newTrackItemsCount: Object.keys(newTrackItemsMap).length
					});
					
					if (trackItemsChanged || activeIdsChanged) {
						console.log('💾 Auto-syncing scene state');
						updatedState.sceneStates = {
							...sceneStates,
							[currentSceneId]: {
								...currentSceneState,
								trackItemsMap: newTrackItemsMap,
								activeIds: newActiveIds,
							}
						};
						
						// Chỉ sync StateManager khi không phải đang chuyển scene
						// (tránh conflict với switchScene)
						if (!state._isSceneSwitch) {
							const { stateManager } = currentState;
							stateManager.updateState({
								trackItemsMap: newTrackItemsMap,
								activeIds: newActiveIds,
							});
						}
					}
				}
			}
			return updatedState;
		});
	},
	// Override setState to handle scene-specific logic
	updateSceneState: (newState: any) => {
		return set((currentState) => {
			console.log('🔄 updateSceneState called:', {
				sceneId: currentState.currentSceneId,
				newStateKeys: Object.keys(newState),
				hasTrackItemsMap: !!newState.trackItemsMap,
				hasActiveIds: !!newState.activeIds
			});
			
			// Update global state
			const updatedState = { ...currentState, ...newState };
			// Also update current scene state
			const { currentSceneId, sceneStates, stateManager } = currentState;
			if (sceneStates[currentSceneId]) {
				const newTrackItemsMap = newState.trackItemsMap || sceneStates[currentSceneId].trackItemsMap;
				const newActiveIds = newState.activeIds || sceneStates[currentSceneId].activeIds;
				
				console.log('💾 Updating scene state:', {
					sceneId: currentSceneId,
					oldTrackItemsCount: Object.keys(sceneStates[currentSceneId].trackItemsMap).length,
					newTrackItemsCount: Object.keys(newTrackItemsMap).length,
					oldActiveIds: sceneStates[currentSceneId].activeIds,
					newActiveIds,
					oldTexts: Object.keys(sceneStates[currentSceneId].trackItemsMap).map(id => ({
						id,
						text: sceneStates[currentSceneId].trackItemsMap[id]?.details?.text
					})),
					newTexts: Object.keys(newTrackItemsMap).map(id => ({
						id,
						text: newTrackItemsMap[id]?.details?.text
					}))
				});
				
				const updatedSceneStates = {
					...sceneStates,
					[currentSceneId]: {
						...sceneStates[currentSceneId],
						trackItemsMap: newTrackItemsMap,
						activeIds: newActiveIds,
					}
				};
				
				// Sync StateManager với scene state mới
				stateManager.updateState({
					trackItemsMap: newTrackItemsMap,
					activeIds: newActiveIds,
				});
				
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
		const { sceneStates, stateManager, currentSceneId, trackItemsMap, activeIds } = get();
		
		console.log('🔄 switchScene called:', {
			fromScene: currentSceneId,
			toScene: sceneId,
			currentTrackItemsCount: Object.keys(trackItemsMap).length,
			currentActiveIds: activeIds
		});
		
		// 1. Lưu state của scene hiện tại trước khi chuyển
		if (currentSceneId && sceneStates[currentSceneId]) {
			console.log('💾 Saving current scene state:', {
				sceneId: currentSceneId,
				trackItemsCount: Object.keys(trackItemsMap).length,
				activeIds
			});
			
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
		}
		
		// 2. Load state của scene mới
		const newSceneState = sceneStates[sceneId];
		if (newSceneState) {
			console.log('📂 Loading new scene state:', {
				sceneId,
				trackItemsCount: Object.keys(newSceneState.trackItemsMap).length,
				activeIds: newSceneState.activeIds,
				trackItems: Object.keys(newSceneState.trackItemsMap).map(id => ({
					id,
					type: newSceneState.trackItemsMap[id]?.type,
					hasText: !!newSceneState.trackItemsMap[id]?.details?.text,
					textContent: newSceneState.trackItemsMap[id]?.details?.text || 'NO_TEXT',
					details: newSceneState.trackItemsMap[id]?.details
				}))
			});
			
			// Cập nhật store với state của scene mới TRƯỚC
			set({
				currentSceneId: sceneId,
				trackItemsMap: newSceneState.trackItemsMap,
				activeIds: newSceneState.activeIds,
				_isSceneSwitch: true // Đánh dấu đang chuyển scene
			});
			
			// Force sync StateManager với scene state để đảm bảo text content được giữ nguyên
			console.log('🔄 Force syncing StateManager with scene state to preserve text content');
			console.log('📋 Scene state to be loaded:', {
				trackItemsCount: Object.keys(newSceneState.trackItemsMap).length,
				trackItems: Object.keys(newSceneState.trackItemsMap).map(id => ({
					id,
					type: newSceneState.trackItemsMap[id]?.type,
					hasText: !!newSceneState.trackItemsMap[id]?.details?.text,
					textContent: newSceneState.trackItemsMap[id]?.details?.text || 'NO_TEXT',
					detailsKeys: Object.keys(newSceneState.trackItemsMap[id]?.details || {}),
					fullDetails: newSceneState.trackItemsMap[id]?.details
				}))
			});
			
			// Force update StateManager với scene state
			setTimeout(() => {
				// Log StateManager state trước khi update
				const beforeState = stateManager.getState();
				console.log('🔍 StateManager state BEFORE update:', {
					trackItemsCount: Object.keys(beforeState.trackItemsMap).length,
					trackItems: Object.keys(beforeState.trackItemsMap).map(id => ({
						id,
						type: beforeState.trackItemsMap[id]?.type,
						hasText: !!beforeState.trackItemsMap[id]?.details?.text,
						textContent: beforeState.trackItemsMap[id]?.details?.text || 'NO_TEXT',
						detailsKeys: Object.keys(beforeState.trackItemsMap[id]?.details || {}),
						fullDetails: beforeState.trackItemsMap[id]?.details
					}))
				});
				
				stateManager.updateState({
					trackItemsMap: newSceneState.trackItemsMap,
					activeIds: newSceneState.activeIds,
				});
				
				// Log StateManager state sau khi update
				const afterState = stateManager.getState();
				console.log('🔍 StateManager state AFTER update:', {
					trackItemsCount: Object.keys(afterState.trackItemsMap).length,
					trackItems: Object.keys(afterState.trackItemsMap).map(id => ({
						id,
						type: afterState.trackItemsMap[id]?.type,
						hasText: !!afterState.trackItemsMap[id]?.details?.text,
						textContent: afterState.trackItemsMap[id]?.details?.text || 'NO_TEXT',
						detailsKeys: Object.keys(afterState.trackItemsMap[id]?.details || {}),
						fullDetails: afterState.trackItemsMap[id]?.details
					}))
				});
				
				// Reset flag sau khi sync xong
				setTimeout(() => {
					console.log('✅ Scene switch completed, enabling StateManager events');
					set({ _isSceneSwitch: false });
				}, 100);
			}, 50);
		}
	},
	saveCurrentSceneState: () => {
		const { currentSceneId, trackItemsMap, activeIds, stateManager } = get();
		
		console.log('💾 saveCurrentSceneState called:', {
			sceneId: currentSceneId,
			trackItemsCount: Object.keys(trackItemsMap).length,
			activeIds,
			trackItemIds: Object.keys(trackItemsMap)
		});
		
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
		
		console.log('✅ Scene state saved successfully');
	},
	addScene: () => {
		const { sceneStates, currentSceneId, trackItemsMap, activeIds, stateManager } = get();
		
		console.log('➕ addScene called:', {
			currentSceneId,
			currentTrackItemsCount: Object.keys(trackItemsMap).length,
			existingScenes: Object.keys(sceneStates)
		});
		
		// 1. Lưu state của scene hiện tại trước khi tạo scene mới
		if (currentSceneId && sceneStates[currentSceneId]) {
			console.log('💾 Saving current scene before adding new one:', {
				sceneId: currentSceneId,
				trackItemsCount: Object.keys(trackItemsMap).length
			});
			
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
		}
		
		// 2. Generate unique scene ID
		const existingIds = Object.keys(sceneStates);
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
		
		console.log('🆕 Creating new scene:', newSceneId);
		
		// 3. Create new scene state
		const newSceneState: ISceneState = {
			trackItemsMap: {},
			activeIds: [],
		};
		
		// 4. Add new scene and switch to it
		set((state) => {
			const updatedState = {
				...state,
				sceneStates: {
					...state.sceneStates,
					[newSceneId]: newSceneState
				},
				currentSceneId: newSceneId,
				trackItemsMap: newSceneState.trackItemsMap,
				activeIds: newSceneState.activeIds
			};
			return updatedState;
		});
		
		// 5. Set scene switch flag and clear StateManager cho scene mới
		set({ _isSceneSwitch: true });
		setTimeout(() => {
			console.log('🔄 Clearing StateManager for new scene:', newSceneId);
			stateManager.updateState({
				trackItemsMap: {},
				activeIds: [],
			});
			// Reset flag after a delay
			setTimeout(() => {
				console.log('✅ Scene switch completed, enabling StateManager events for:', newSceneId);
				set({ _isSceneSwitch: false });
			}, 100);
		}, 50);
		
		console.log('✅ New scene added and switched to:', newSceneId);
	},
	removeScene: (sceneId: string) => {
		const { sceneStates, currentSceneId, trackItemsMap, activeIds, stateManager } = get();
		const sceneIds = Object.keys(sceneStates);
		
		console.log('🗑️ Removing scene:', sceneId, 'Current scene:', currentSceneId);
		
		if (sceneIds.length <= 1) {
			console.warn('⚠️ Cannot remove the last scene');
			return;
		}
		
		// 1. Save current scene state before removing
		console.log('💾 Saving current scene state before removal');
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
		
		// 2. Create new scene states without the removed scene
		const newSceneStates = { ...sceneStates };
		delete newSceneStates[sceneId];
		
		// 3. Determine which scene to switch to
		const remainingScenes = Object.keys(newSceneStates);
		let newCurrentSceneId: string;
		
		if (currentSceneId === sceneId) {
			// If we're removing the current scene, switch to the first remaining scene
			newCurrentSceneId = remainingScenes[0];
			console.log('🔄 Switching to first remaining scene:', newCurrentSceneId);
		} else {
			// If we're removing a different scene, stay on current scene
			newCurrentSceneId = currentSceneId;
			console.log('📍 Staying on current scene:', newCurrentSceneId);
		}
		
		// 4. Get the state of the scene we're switching to
		const newCurrentSceneState = newSceneStates[newCurrentSceneId];
		
		// 5. Set scene switch flag to prevent conflicts
		set({ _isSceneSwitch: true });
		
		// 6. Update StateManager with the new scene's data
		console.log('🔄 Loading scene data into StateManager:', newCurrentSceneId);
		stateManager.updateState({
			trackItemsMap: newCurrentSceneState.trackItemsMap,
			activeIds: newCurrentSceneState.activeIds,
		});
		
		// 7. Update store state
		set({
			sceneStates: newSceneStates,
			currentSceneId: newCurrentSceneId,
			trackItemsMap: newCurrentSceneState.trackItemsMap,
			activeIds: newCurrentSceneState.activeIds
		});
		
		// 8. Clear scene switch flag after a delay
		setTimeout(() => {
			console.log('✅ Scene removal completed, enabling StateManager events for:', newCurrentSceneId);
			set({ _isSceneSwitch: false });
		}, 100);
		
		console.log('✅ Scene removed successfully:', sceneId, 'New current scene:', newCurrentSceneId);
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
