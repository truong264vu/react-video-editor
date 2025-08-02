import { useEffect, useState } from "react";
import { dispatch } from "@designcombo/events";
import { ENTER_EDIT_MODE } from "@designcombo/state";
import useStore from "../store/use-store";
import { PlayerRef } from "@remotion/player";

// Helper function to get type from className
const getTypeFromClassName = (className: string): string => {
	if (className.includes('designcombo-scene-item-type-text')) return 'text';
	if (className.includes('designcombo-scene-item-type-image')) return 'image';
	if (className.includes('designcombo-scene-item-type-audio')) return 'audio';
	return 'unknown';
};

export default function useUpdateAnsestors({
	playing,
	playerRef,
}: {
	playing: boolean;
	playerRef: React.RefObject<PlayerRef> | null;
}) {
	const { activeIds, trackItemsMap, currentSceneId, sceneStates } = useStore();
	const [isInEditMode, setIsInEditMode] = useState(false);
	const [lastEditTarget, setLastEditTarget] = useState<string | null>(null);
	
	// Get scene-specific active IDs
	const targetSceneState = sceneStates[currentSceneId];
	const sceneActiveIds = targetSceneState?.activeIds || activeIds;
	const sceneTrackItemsMap = targetSceneState?.trackItemsMap || trackItemsMap;

	useEffect(() => {
		if (!playing) {
			updateAnsestorsPointerEvents();
		}
	}, [playing, trackItemsMap, sceneActiveIds]);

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
		console.log('useUpdateAnsestors - currentSceneId:', currentSceneId);
		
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
		
		// Use event delegation with improved timing
		const handleDoubleClick = (e: MouseEvent) => {
			const target = e.target as HTMLElement;
			
			// Wait a bit for elements to be fully rendered
			setTimeout(() => {
				const sceneItem = target.closest('.designcombo-scene-item');
				
				if (sceneItem && sceneActiveIds.length === 1 && sceneItem.id === sceneActiveIds[0]) {
					const type = getTypeFromClassName(sceneItem.className);
					console.log('Double-click detected:', { type, elementId: sceneActiveIds[0], sceneId: currentSceneId });
					
					if (type === "text") {
						// Prevent duplicate dispatches
						if (lastEditTarget === sceneActiveIds[0]) {
							console.log('Skipping duplicate edit mode dispatch for:', sceneActiveIds[0]);
							return;
						}
						
						console.log('Dispatching ENTER_EDIT_MODE for text element');
						setIsInEditMode(true);
						setLastEditTarget(sceneActiveIds[0]);
						
						dispatch(ENTER_EDIT_MODE, {
							payload: {
								id: sceneActiveIds[0],
							},
						});
						e.stopPropagation();
					}
				}
			}, 100); // Increased delay to ensure elements are ready
		};
		
		// Add event listener to document for event delegation
		document.addEventListener("dblclick", handleDoubleClick);
		
		// Listen for blur events to exit edit mode
		const handleBlur = (e: FocusEvent) => {
			const target = e.target as HTMLElement;
			if (target.classList.contains('designcombo_textLayer') && isInEditMode) {
				setIsInEditMode(false);
				setLastEditTarget(null); // Reset last edit target when exiting edit mode
			}
		};
		
		document.addEventListener("blur", handleBlur, true);
		
		return () => {
			document.removeEventListener("dblclick", handleDoubleClick);
			document.removeEventListener("blur", handleBlur, true);
		};
	}, [sceneActiveIds, isInEditMode, currentSceneId]); // Added currentSceneId dependency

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
