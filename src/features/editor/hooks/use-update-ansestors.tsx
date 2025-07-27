import { PlayerRef } from "@remotion/player";
import { RefObject, useEffect } from "react";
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
		if (sceneActiveIds.length !== 1) {
			console.log('Clearing edit mode - multiple or no selections');
			dispatch(ENTER_EDIT_MODE, {
				payload: {
					id: null,
				},
			});
			return;
		}
		const element = getTargetById(sceneActiveIds[0]);
		console.log('Found element for editing:', element);
		console.log('Element className:', element?.className);
		console.log('Element tagName:', element?.tagName);
		console.log('Looking for element with ID:', sceneActiveIds[0]);
		console.log('All elements with designcombo-scene-item class:', document.querySelectorAll('.designcombo-scene-item'));
		if (!element) {
			console.log('No element found for ID:', sceneActiveIds[0]);
			return;
		}
		const handleDoubleClick = (e: MouseEvent) => {
			const type = getTypeFromClassName(element.className);
			console.log('Double-click detected:', { type, elementId: sceneActiveIds[0] });
			if (type === "text") {
				console.log('Dispatching ENTER_EDIT_MODE for text element');
				dispatch(ENTER_EDIT_MODE, {
					payload: {
						id: sceneActiveIds[0],
					},
				});
				e.stopPropagation();
			}
		};
		element.addEventListener("dblclick", handleDoubleClick);
		return () => {
			element.removeEventListener("dblclick", handleDoubleClick);
		};
	}, [sceneActiveIds]);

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
