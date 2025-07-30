import { PlayerRef } from "@remotion/player";
import { RefObject, useEffect, useState } from "react";
import useStore from "../store/use-store";
import { dispatch } from "@designcombo/events";
import { ENTER_EDIT_MODE } from "@designcombo/state";
import { getTargetById, getTypeFromClassName } from "../utils/target";

export default function useUpdateAnsestors({
	playing,
	playerRef,
}: {
	playing: boolean;
	playerRef: RefObject<PlayerRef> | null;
}) {
	const { trackItemIds, activeIds, currentSceneId, getCurrentSceneState } = useStore();
	const [isInEditMode, setIsInEditMode] = useState(false);
	
	// Get scene-specific state
	const currentSceneState = getCurrentSceneState();
	const sceneActiveIds = currentSceneState?.activeIds || activeIds;

	useEffect(() => {
		if (!playing) {
			updateAnsestorsPointerEvents();
		}
	}, [playing, trackItemIds, sceneActiveIds]);

	useEffect(() => {
		if (playerRef?.current) {
			playerRef.current.addEventListener(
				"seeked",
				updateAnsestorsPointerEvents,
			);
		}
		return () => {
			if (playerRef?.current) {
				playerRef.current.removeEventListener(
					"seeked",
					updateAnsestorsPointerEvents,
				);
			}
		};
	}, [playerRef]);

	useEffect(() => {
		console.log('useUpdateAnsestors - sceneActiveIds:', sceneActiveIds);
		
		// Only clear edit mode if we're not currently editing and selection changes
		if (sceneActiveIds.length !== 1 && !isInEditMode) {
			console.log('Clearing edit mode - multiple or no selections');
			dispatch(ENTER_EDIT_MODE, {
				payload: {
					id: null,
				},
			});
			return;
		}
		
		// Use event delegation instead of direct element binding
		const handleDoubleClick = (e: MouseEvent) => {
			const target = e.target as HTMLElement;
			const sceneItem = target.closest('.designcombo-scene-item');
			
			if (sceneItem && sceneItem.id === sceneActiveIds[0]) {
				const type = getTypeFromClassName(sceneItem.className);
				console.log('Double-click detected:', { type, elementId: sceneActiveIds[0] });
				if (type === "text") {
					console.log('Dispatching ENTER_EDIT_MODE for text element');
					setIsInEditMode(true);
					dispatch(ENTER_EDIT_MODE, {
						payload: {
							id: sceneActiveIds[0],
						},
					});
					e.stopPropagation();
				}
			}
		};
		
		// Add event listener to document for event delegation
		document.addEventListener("dblclick", handleDoubleClick);
		
		// Listen for blur events to exit edit mode
		const handleBlur = (e: FocusEvent) => {
			const target = e.target as HTMLElement;
			if (target.classList.contains('designcombo_textLayer') && isInEditMode) {
				setIsInEditMode(false);
			}
		};
		
		document.addEventListener("blur", handleBlur, true);
		
		return () => {
			document.removeEventListener("dblclick", handleDoubleClick);
			document.removeEventListener("blur", handleBlur, true);
		};
	}, [sceneActiveIds, isInEditMode]);

	const updateAnsestorsPointerEvents = () => {
		const elements = document.querySelectorAll(
			'[data-track-item="transition-element"]',
		);

		for (const element of elements) {
			let currentElement = element;
			// Traverse up the DOM tree and collect the ancestors
			while (currentElement.parentElement?.className !== "__remotion-player") {
				const parentElement = currentElement.parentElement;
				if (parentElement) {
					currentElement = parentElement;
					parentElement.style.pointerEvents = "none";
					// if (parentElement.parentElement?.className !== "__remotion-player") {
					//   console.log("parentElement", parentElement);
					// }
				}
			}
		}
	};
}
