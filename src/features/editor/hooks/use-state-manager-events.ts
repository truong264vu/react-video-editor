import { useEffect, useCallback, useRef } from "react";
import StateManager from "@designcombo/state";
import useStore from "../store/use-store";
import { IAudio, ITrackItem, IVideo } from "@designcombo/types";
import { audioDataManager } from "../player/lib/audio-data";
// Global registry to prevent duplicate subscriptions
const subscriptionRegistry = new WeakMap<StateManager, Set<string>>();
export const useStateManagerEvents = (stateManager: StateManager) => {
	const { setState, updateSceneState } = useStore();
	const isSubscribedRef = useRef(false);
	// Handle track item updates
	const handleTrackItemUpdate = useCallback(() => {
		const currentState = stateManager.getState();
		const { _isSceneSwitch } = useStore.getState();
		
		// Không xử lý khi đang chuyển scene
		if (_isSceneSwitch) {
			console.log('🚫 Skipping handleTrackItemUpdate during scene switch');
			return;
		}
		
		const mergedTrackItemsDeatilsMap = currentState.trackItemsMap;
		const filterTrakcItems = Object.values(mergedTrackItemsDeatilsMap).filter(
			(item) => {
				return item.type === "video" || item.type === "audio";
			},
		);
		audioDataManager.setItems(
			filterTrakcItems as (ITrackItem & (IVideo | IAudio))[],
		);
		audioDataManager.validateUpdateItems(
			filterTrakcItems as (ITrackItem & (IVideo | IAudio))[],
		);
		console.log('🎵 handleTrackItemUpdate called:', {
			trackItemsCount: Object.keys(currentState.trackItemsMap).length,
			audioVideoItemsCount: filterTrakcItems.length
		});
		
		updateSceneState({
			duration: currentState.duration,
			trackItemsMap: currentState.trackItemsMap,
		});
	}, [stateManager, updateSceneState]);
	const handleAddRemoveItems = useCallback(() => {
		const currentState = stateManager.getState();
		const { _isSceneSwitch } = useStore.getState();
		
		// Không xử lý khi đang chuyển scene
		if (_isSceneSwitch) {
			console.log('🚫 Skipping handleAddRemoveItems during scene switch');
			return;
		}
		
		const mergedTrackItemsDeatilsMap = currentState.trackItemsMap;
		const filterTrakcItems = Object.values(mergedTrackItemsDeatilsMap).filter(
			(item) => {
				return item.type === "video" || item.type === "audio";
			},
		);
		audioDataManager.validateUpdateItems(
			filterTrakcItems as (ITrackItem & (IVideo | IAudio))[],
		);
		console.log('➕➖ handleAddRemoveItems called:', {
			trackItemsCount: Object.keys(currentState.trackItemsMap).length,
			trackItemIdsCount: currentState.trackItemIds.length
		});
		
		updateSceneState({
			trackItemsMap: currentState.trackItemsMap,
			trackItemIds: currentState.trackItemIds,
			tracks: currentState.tracks,
		});
	}, [stateManager, updateSceneState]);
	const handleUpdateItemDetails = useCallback(() => {
		const currentState = stateManager.getState();
		const { _isSceneSwitch, currentSceneId, sceneStates } = useStore.getState();
		// Không xử lý khi đang chuyển scene
		if (_isSceneSwitch) {
			console.log('🚫 Skipping handleUpdateItemDetails during scene switch');
			return;
		}
		// Log chi tiết text content StateManager vs scene state
		const stateManagerTexts = Object.keys(currentState.trackItemsMap).map(id => ({
			id,
			text: currentState.trackItemsMap[id]?.details?.text || 'NO_TEXT'
		}));
		const sceneStateTexts = Object.keys(sceneStates?.[currentSceneId]?.trackItemsMap || {}).map(id => ({
			id,
			text: sceneStates[currentSceneId].trackItemsMap[id]?.details?.text || 'NO_TEXT'
		}));
		console.log('✏️ handleUpdateItemDetails called:', {
			trackItemsCount: Object.keys(currentState.trackItemsMap).length,
			stateManagerTexts,
			sceneStateTexts
		});
		
		// Log full text content for debugging
		const textItems = Object.keys(currentState.trackItemsMap).filter(id => 
			currentState.trackItemsMap[id]?.type === 'text'
		);
		console.log('📝 Text items in handleUpdateItemDetails:', textItems.map(id => ({
			id,
			text: currentState.trackItemsMap[id]?.details?.text || 'NO_TEXT',
			fullDetails: currentState.trackItemsMap[id]?.details
		})));
		// Luôn update đầy đủ trackItemsMap vào scene state
		updateSceneState({
			trackItemsMap: currentState.trackItemsMap,
		});
	}, [stateManager, updateSceneState]);
	useEffect(() => {
		// Check if we already have subscriptions for this stateManager
		if (!subscriptionRegistry.has(stateManager)) {
			subscriptionRegistry.set(stateManager, new Set());
		}
		const registry = subscriptionRegistry.get(stateManager);
		if (!registry) return;
		const hookId = "useStateManagerEvents";
		// Prevent duplicate subscriptions
		if (registry.has(hookId)) {
			return;
		}
		registry.add(hookId);
		isSubscribedRef.current = true;
		// Subscribe to state update details
		const resizeDesignSubscription = stateManager.subscribeToUpdateStateDetails(
			(newState) => {
				const { _isSceneSwitch } = useStore.getState();
				if (_isSceneSwitch) {
					console.log('🚫 Skipping State update details during scene switch');
					return;
				}
				console.log('📐 State update details:', Object.keys(newState));
				updateSceneState(newState);
			},
		);
		// Subscribe to scale changes
		const scaleSubscription = stateManager.subscribeToScale((newState) => {
			const { _isSceneSwitch } = useStore.getState();
			if (_isSceneSwitch) {
				console.log('🚫 Skipping Scale change during scene switch');
				return;
			}
			console.log('📏 Scale change:', Object.keys(newState));
			updateSceneState(newState);
		});
				// Subscribe to general state changes
		const tracksSubscription = stateManager.subscribeToState((newState) => {
			const { _isSceneSwitch } = useStore.getState();
			if (_isSceneSwitch) {
				console.log('🚫 Skipping General state change during scene switch');
				return;
			}
			console.log('🎯 General state change:', Object.keys(newState));
			
			// Only update scene state if there are actual changes
			const currentState = stateManager.getState();
			const { currentSceneId, sceneStates } = useStore.getState();
			const currentSceneState = sceneStates[currentSceneId];
			
			// Check if there are meaningful changes
			const hasTrackItemsChanges = JSON.stringify(currentState.trackItemsMap) !== JSON.stringify(currentSceneState?.trackItemsMap);
			const hasActiveIdsChanges = JSON.stringify(currentState.activeIds) !== JSON.stringify(currentSceneState?.activeIds);
			
			if (hasTrackItemsChanges || hasActiveIdsChanges) {
				// Log StateManager state khi có thay đổi
				console.log('🔍 StateManager state during change:', {
					trackItemsCount: Object.keys(currentState.trackItemsMap).length,
					trackItems: Object.keys(currentState.trackItemsMap).map(id => ({
						id,
						type: currentState.trackItemsMap[id]?.type,
						hasText: !!currentState.trackItemsMap[id]?.details?.text,
						textContent: currentState.trackItemsMap[id]?.details?.text || 'NO_TEXT',
						detailsKeys: Object.keys(currentState.trackItemsMap[id]?.details || {}),
						fullDetails: currentState.trackItemsMap[id]?.details
					}))
				});
				
				// Log full text content for debugging
				const textItems = Object.keys(currentState.trackItemsMap).filter(id => 
					currentState.trackItemsMap[id]?.type === 'text'
				);
				console.log('📝 Text items in StateManager:', textItems.map(id => ({
					id,
					text: currentState.trackItemsMap[id]?.details?.text || 'NO_TEXT',
					fullDetails: currentState.trackItemsMap[id]?.details
				})));
				
				// Also log scene state text items for comparison
				const sceneTextItems = Object.keys(sceneStates?.[currentSceneId]?.trackItemsMap || {}).filter(id => 
					sceneStates[currentSceneId].trackItemsMap[id]?.type === 'text'
				);
				console.log('📝 Text items in Scene State:', sceneTextItems.map(id => ({
					id,
					text: sceneStates[currentSceneId].trackItemsMap[id]?.details?.text || 'NO_TEXT',
					fullDetails: sceneStates[currentSceneId].trackItemsMap[id]?.details
				})));
				
				updateSceneState(newState);
			} else {
				console.log('🔄 Skipping updateSceneState - no meaningful changes');
			}
		});
		// Subscribe to duration changes
		const durationSubscription = stateManager.subscribeToDuration(
			(newState) => {
				const { _isSceneSwitch } = useStore.getState();
				if (_isSceneSwitch) {
					console.log('🚫 Skipping Duration change during scene switch');
					return;
				}
				console.log('⏱️ Duration change:', Object.keys(newState));
				updateSceneState(newState);
			},
		);
		// Subscribe to track item updates
		const updateTrackItemsMap = stateManager.subscribeToUpdateTrackItem(
			handleTrackItemUpdate,
		);
		// Subscribe to add/remove items
		const itemsDetailsSubscription =
			stateManager.subscribeToAddOrRemoveItems(handleAddRemoveItems);
		// Subscribe to item details updates
		const updateItemDetailsSubscription =
			stateManager.subscribeToUpdateItemDetails(handleUpdateItemDetails);
		// Cleanup function to unsubscribe from all events
		return () => {
			if (isSubscribedRef.current) {
				scaleSubscription.unsubscribe();
				tracksSubscription.unsubscribe();
				durationSubscription.unsubscribe();
				itemsDetailsSubscription.unsubscribe();
				updateTrackItemsMap.unsubscribe();
				updateItemDetailsSubscription.unsubscribe();
				resizeDesignSubscription.unsubscribe();
				// Remove from registry
				registry.delete(hookId);
				isSubscribedRef.current = false;
			}
		};
	}, [
		stateManager,
		setState,
		handleTrackItemUpdate,
		handleAddRemoveItems,
		handleUpdateItemDetails,
	]);
};
