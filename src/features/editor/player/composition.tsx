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

const Composition = () => {
	const [editableTextId, setEditableTextId] = useState<string | null>(null);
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
		getCurrentSceneState,
	} = useStore();
	
	// Get scene-specific state
	const currentSceneState = getCurrentSceneState();
	const sceneTrackItemIds = currentSceneState 
		? Object.keys(currentSceneState.trackItemsMap)
		: trackItemIds;
	const sceneTrackItemsMap = currentSceneState 
		? currentSceneState.trackItemsMap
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

	const handleTextChange = (id: string, _: string) => {
		const elRef = document.querySelector(`.id-${id}`) as HTMLDivElement;
		const textDiv = elRef.firstElementChild?.firstElementChild
			?.firstElementChild as HTMLDivElement;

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
		if (!elRef.innerText) return;
		const newHeight = calculateTextHeight({
			family: fontFamily,
			fontSize,
			fontWeight,
			letterSpacing,
			lineHeight,
			text: elRef.innerText || "",
			textShadow: textShadow,
			webkitTextStroke,
			width,
			id: id,
			textTransform,
		});
		elRef.style.height = `${newHeight}px`;
		sceneMoveableRef?.current?.moveable.updateRect();
		sceneMoveableRef?.current?.moveable.forceUpdate();
	};

	const onTextBlur = (id: string, _: string) => {
		const elRef = document.querySelector(`.id-${id}`) as HTMLDivElement;
		const textDiv = elRef.firstElementChild?.firstElementChild
			?.firstElementChild as HTMLDivElement;
		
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
		if (!elRef.innerText) return;
		const newHeight = calculateTextHeight({
			family: fontFamily,
			fontSize,
			fontWeight,
			letterSpacing,
			lineHeight,
			text: elRef.innerText || "",
			textShadow: textShadow,
			webkitTextStroke,
			width,
			id: id,
			textTransform,
		});
		dispatch(EDIT_OBJECT, {
			payload: {
				[id]: {
					details: {
						height: newHeight,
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
				if (editableTextId) {
					// get element by  data-text-id={id}
					const element = document.querySelector(
						`[data-text-id="${editableTextId}"]`,
					);
					if (sceneTrackItemIds.includes(editableTextId)) {
						dispatch(EDIT_OBJECT, {
							payload: {
								[editableTextId]: {
									details: {
										text: element?.innerHTML || "",
									},
								},
							},
						});
					} else {
						dispatch(EDIT_TEMPLATE_ITEM, {
							payload: {
								[editableTextId]: {
									details: {
										text: element?.textContent || "",
									},
								},
							},
						});
					}
				}
				setEditableTextId(obj.value?.payload.id);
			}
		});
		return () => subscription.unsubscribe();
	}, [editableTextId]);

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
