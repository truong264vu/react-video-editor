import { SequenceItem } from "./sequence-item";
import { useEffect, useState } from "react";
import { dispatch, filter, subject } from "@designcombo/events";
import {
	EDIT_OBJECT,
	EDIT_TEMPLATE_ITEM,
	ENTER_EDIT_MODE,
} from "@designcombo/state";
// import { groupTrackItems } from "../utils/track-items"; // XÓA
import { calculateTextHeight } from "../utils/text";
import { useCurrentFrame } from "remotion";
import useStore from "../store/use-store";
import { useSceneContext } from "../contexts/scene-context";

const Composition = () => {
	const [editableTextId, setEditableTextId] = useState<string | null>(null);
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

	// Debug logging for editableTextId - only for current scene
	useEffect(() => {
		if (sceneId === currentSceneId) {
			console.log('Composition editableTextId changed:', {
				editableTextId,
				sceneId,
				sceneTrackItemIds
			});
		}
	}, [editableTextId, sceneId, sceneTrackItemIds, currentSceneId]);

	// const groupedItems = groupTrackItems({ // XÓA
	// 	trackItemIds,
	// 	transitionsMap,
	// 	trackItemsMap: trackItemsMap,
	// });
	const groupedItems = sceneTrackItemIds.map(id => sceneTrackItemsMap[id]).filter(Boolean); // Đơn giản hóa
	
	const mediaItems = Object.values(sceneTrackItemsMap).filter((item) => {
		return item.type === "image" || item.type === "text"; // Chỉ giữ image và text
	});

	const handleTextChange = (id: string, newText: string) => {
		console.log('handleTextChange called:', { id, text: newText });
		
		// Use the newText parameter directly instead of extracting from DOM
		const textContent = newText;
		if (!textContent) return;
		
		console.log('Using new text content:', { id, textContent });
		
		const elRef = document.querySelector(`.id-${id}`) as HTMLDivElement;
		// Tìm text div bằng data-text-id attribute
		const textDiv = elRef?.querySelector(`[data-text-id="${id}"]`) as HTMLDivElement;

		// Check if textDiv exists and has style
		if (!textDiv || !textDiv.style) {
			console.warn('TextDiv not found or has no style for ID:', id);
			// Still update the store even if DOM element is not found
		}

		if (textDiv) {
			const {
				fontFamily,
				fontSize,
				fontWeight,
				letterSpacing,
				lineHeight,
				textShadow,
				webkitTextStroke,
				textTransform,
			} = textDiv.style;
			const { width } = elRef.style;
			
			const newHeight = calculateTextHeight({
				family: fontFamily,
				fontSize,
				fontWeight,
				letterSpacing,
				lineHeight,
				text: textContent,
				textShadow: textShadow,
				webkitTextStroke,
				width,
				id: id,
				textTransform,
			});
			
			// Update container height
			elRef.style.height = `${newHeight}px`;
		}
		
		// Update text content in store
		console.log('Dispatching EDIT_OBJECT for text update:', { id, textContent });
		dispatch(EDIT_OBJECT, {
			payload: {
				[id]: {
					details: {
						text: textContent,
					},
				},
			},
		});
		
		// Update moveable controls
		sceneMoveableRef?.current?.moveable.updateRect();
		sceneMoveableRef?.current?.moveable.forceUpdate();
	};

	const onTextBlur = (id: string, _: string) => {
		const elRef = document.querySelector(`.id-${id}`) as HTMLDivElement;
		// Tìm text div bằng data-text-id attribute
		const textDiv = elRef.querySelector(`[data-text-id="${id}"]`) as HTMLDivElement;
		
		// Check if textDiv exists and has style
		if (!textDiv || !textDiv.style) {
			console.warn('TextDiv not found or has no style for ID:', id);
			return;
		}
		
		const {
			fontFamily,
			fontSize,
			fontWeight,
			letterSpacing,
			lineHeight,
			textShadow,
			webkitTextStroke,
			textTransform,
		} = textDiv.style;
		const { width } = elRef.style;
		
		// Get text content from the text div, not the container
		const textContent = textDiv.innerText || textDiv.textContent || "";
		if (!textContent) return;
		
		const newHeight = calculateTextHeight({
			family: fontFamily,
			fontSize,
			fontWeight,
			letterSpacing,
			lineHeight,
			text: textContent,
			textShadow: textShadow,
			webkitTextStroke,
			width,
			id: id,
			textTransform,
		});
		
		// Update store with final height and text content
		dispatch(EDIT_OBJECT, {
			payload: {
				[id]: {
					details: {
						height: newHeight,
						text: textContent,
					},
				},
			},
		});
	};

	//   handle track and track item events - updates
	useEffect(() => {
		const stateEvents = subject.pipe(
			filter(({ key }) => key.startsWith(ENTER_EDIT_MODE)),
		);

		const subscription = stateEvents.subscribe((obj) => {
			if (obj.key === ENTER_EDIT_MODE) {
				console.log('ENTER_EDIT_MODE received:', obj.value?.payload);
				
				const newEditableId = obj.value?.payload.id;
				
				// Clear previous edit mode
				if (editableTextId && editableTextId !== newEditableId) {
					// get element by  data-text-id={id}
					const element = document.querySelector(
						`[data-text-id="${editableTextId}"]`,
					);
					if (element && sceneTrackItemIds.includes(editableTextId)) {
						dispatch(EDIT_OBJECT, {
							payload: {
								[editableTextId]: {
									details: {
										text: (element as HTMLElement)?.innerText || element?.textContent || "",
									},
								},
							},
						});
					} else if (element) {
						dispatch(EDIT_TEMPLATE_ITEM, {
							payload: {
								[editableTextId]: {
									details: {
										text: (element as HTMLElement)?.innerText || element?.textContent || "",
									},
								},
							},
						});
					}
				}
				
				// Set new edit mode immediately if different
				if (newEditableId !== editableTextId) {
					console.log('Setting editableTextId to:', newEditableId);
					setEditableTextId(newEditableId);
				}
			}
		});

		return () => {
			subscription.unsubscribe();
		};
	}, [editableTextId, sceneTrackItemIds]); // Added sceneTrackItemIds dependency

	// Only render content for current scene
	if (sceneId !== currentSceneId) {
		return null;
	}

	return (
		<>
			{groupedItems.map((item, index) => {
				if (item) {
					return SequenceItem[item.type](item, {
						fps,
						handleTextChange,
						onTextBlur,
						editableTextId,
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
