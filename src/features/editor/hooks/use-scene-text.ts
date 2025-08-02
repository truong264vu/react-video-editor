import { useCallback, useEffect, useState } from "react";
import useStore from "../store/use-store";
import { dispatch } from "@designcombo/events";
import { EDIT_OBJECT } from "@designcombo/state";

export const useSceneText = () => {
	const { currentSceneId, sceneStates, updateSceneState } = useStore();
	const [editableTextId, setEditableTextId] = useState<string | null>(null);

	// Get current scene's text items
	const getCurrentSceneTextItems = useCallback(() => {
		const currentScene = sceneStates[currentSceneId];
		if (!currentScene?.trackItemsMap) return [];

		return Object.keys(currentScene.trackItemsMap)
			.filter(id => currentScene.trackItemsMap[id]?.type === 'text')
			.map(id => ({
				id,
				text: currentScene.trackItemsMap[id]?.details?.text || '',
				details: currentScene.trackItemsMap[id]?.details
			}));
	}, [currentSceneId, sceneStates]);

	// Enter edit mode for a text item
	const enterEditMode = useCallback((textId: string) => {
		console.log('[useSceneText] Entering edit mode:', { textId, currentSceneId });
		setEditableTextId(textId);
	}, [currentSceneId]);

	// Exit edit mode
	const exitEditMode = useCallback(() => {
		console.log('[useSceneText] Exiting edit mode:', { editableTextId });
		setEditableTextId(null);
	}, [editableTextId]);

	// Update text content with debouncing
	const updateTextContent = useCallback((textId: string, newText: string) => {
		console.log('[useSceneText] Updating text content:', { textId, newText, currentSceneId });
		
		// Update in scene state
		const currentScene = sceneStates[currentSceneId];
		if (currentScene?.trackItemsMap?.[textId]) {
			const updatedTrackItemsMap = {
				...currentScene.trackItemsMap,
				[textId]: {
					...currentScene.trackItemsMap[textId],
					details: {
						...currentScene.trackItemsMap[textId].details,
						text: newText
					}
				}
			};

			// Debounce the StateManager dispatch to avoid too many updates during typing
			clearTimeout((updateTextContent as any).timeoutId);
			(updateTextContent as any).timeoutId = setTimeout(() => {
				// Also dispatch to StateManager for consistency
				dispatch(EDIT_OBJECT, {
					payload: {
						[textId]: {
							details: {
								text: newText,
							},
						},
					},
				});
			}, 100); // 100ms debounce

			updateSceneState({
				trackItemsMap: updatedTrackItemsMap
			});
		}
	}, [currentSceneId, sceneStates, updateSceneState]);

	// Clear edit mode when switching scenes
	useEffect(() => {
		if (editableTextId) {
			console.log('[useSceneText] Clearing edit mode due to scene switch');
			setEditableTextId(null);
		}
	}, [currentSceneId]);

	return {
		editableTextId,
		enterEditMode,
		exitEditMode,
		updateTextContent,
		getCurrentSceneTextItems,
		isEditing: (textId: string) => editableTextId === textId
	};
}; 