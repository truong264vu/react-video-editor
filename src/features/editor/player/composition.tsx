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
		// Use the newText parameter directly instead of extracting from DOM
		const textContent = newText;
		if (!textContent) return;
		const elRef = document.querySelector(`.id-${id}`) as HTMLDivElement;
		// Tìm text div bằng data-text-id attribute
		const textDiv = elRef?.querySelector(`[data-text-id="${id}"]`) as HTMLDivElement;
		// Check if textDiv exists and has style
		if (!textDiv || !textDiv.style) {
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
