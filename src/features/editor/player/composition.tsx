import { SequenceItem } from "./sequence-item";
import { useCurrentFrame } from "remotion";
import useStore from "../store/use-store";
import { useSceneContext } from "../contexts/scene-context";
const Composition = () => {
	const { sceneId } = useSceneContext();
	const {
		trackItemIds,
		trackItemsMap,
		fps,
		sceneMoveableRef,
		size,
		transitionsMap,
		structure,
		activeIds,
		currentSceneId,
		sceneStates,
		updateSceneState,
	} = useStore();
	// Get scene-specific state based on context sceneId
	const targetSceneState = sceneStates[sceneId];
	const sceneTrackItemIds = targetSceneState 
		? Object.keys(targetSceneState.trackItemsMap)
		: trackItemIds;
	const sceneTrackItemsMap = targetSceneState 
		? targetSceneState.trackItemsMap
		: trackItemsMap;
	const frame = useCurrentFrame();
	// const groupedItems = groupTrackItems({ // XÓA
	// 	trackItemIds,
	// 	transitionsMap,
	// 	trackItemsMap: trackItemsMap,
	// });
	const groupedItems = sceneTrackItemIds.map(id => sceneTrackItemsMap[id]).filter(Boolean); // Đơn giản hóa
	const mediaItems = Object.values(sceneTrackItemsMap).filter((item) => {
		return item.type === "image" || item.type === "text"; // Chỉ giữ image và text
	});

	// Simple function to update text content in scene state
	const updateTextContent = (id: string, newText: string) => {
		console.log('[composition] updateTextContent called:', { id, newText, currentSceneId });
		const currentScene = sceneStates[currentSceneId];
		if (currentScene?.trackItemsMap?.[id]) {
			const updatedTrackItemsMap = {
				...currentScene.trackItemsMap,
				[id]: {
					...currentScene.trackItemsMap[id],
					details: {
						...currentScene.trackItemsMap[id].details,
						text: newText
					}
				}
			};
			updateSceneState({ trackItemsMap: updatedTrackItemsMap });
		}
	};

	const handleTextChange = (id: string, newText: string) => {
		console.log('[composition] handleTextChange called:', { id, newText });
		
		// Update text content
		updateTextContent(id, newText);
		
		// Update moveable controls
		sceneMoveableRef?.current?.moveable.updateRect();
		sceneMoveableRef?.current?.moveable.forceUpdate();
	};
	const onTextBlur = (id: string, newText: string) => {
		console.log('[composition] onTextBlur called:', { id, newText });
		
		// Update text content
		updateTextContent(id, newText);
	};
	// Render content for all scenes, but only allow interactions for active scene
	// This ensures all scenes show their content while maintaining proper interaction control
	return (
		<>
			{groupedItems.map((item, index) => {
				if (item) {
					return SequenceItem[item.type](item, {
						fps,
						// Only allow text changes for active scene
						handleTextChange: sceneId === currentSceneId ? handleTextChange : () => {},
						onTextBlur: sceneId === currentSceneId ? onTextBlur : () => {},
						frame,
						size,
						isTransition: false,
					});
				}
				return null;
			})}
		</>
	);
};
export default Composition;
