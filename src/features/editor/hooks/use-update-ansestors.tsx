import { useEffect } from "react";
import { PlayerRef } from "@remotion/player";
import useStore from "../store/use-store";

export default function useUpdateAnsestors({
	playing,
	playerRef,
}: {
	playing: boolean;
	playerRef: React.RefObject<PlayerRef> | null;
}) {
	const { activeIds, trackItemsMap, currentSceneId, sceneStates } = useStore();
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
				}
			}
		}
	};
}
