import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { SceneRef } from "./scene.types";
import StateManager from "@designcombo/state";
import Board from "./board";
import { Player } from "../player";
import { SceneInteractions } from "./interactions";
import SceneEmpty from "./empty";
import useZoom from "../hooks/use-zoom";
import useStore from "../store/use-store";
import { useStateManagerEvents } from "../hooks/use-state-manager-events";

const Scene = forwardRef<
	SceneRef,
	{
		stateManager: StateManager;
	}
>(({ stateManager }, ref) => {
	const containerRef = useRef<HTMLDivElement>(null);
	const { size, trackItemIds, currentSceneId, getCurrentSceneState } = useStore();
	
	// Get scene-specific trackItemIds
	const currentSceneState = getCurrentSceneState();
	const sceneTrackItemIds = currentSceneState 
		? Object.keys(currentSceneState.trackItemsMap)
		: trackItemIds;
	const { zoom, handlePinch, recalculateZoom } = useZoom(
		containerRef as React.RefObject<HTMLDivElement>,
		size,
	);

	// Lắng nghe state changes từ StateManager
	useStateManagerEvents(stateManager);

	// Clear DOM elements when scene changes
	useEffect(() => {
		console.log('Clearing DOM elements for scene change:', currentSceneId);
		
		// Clear any existing moveable elements
		const moveableElements = document.querySelectorAll('[data-moveable]');
		for (const el of moveableElements) {
			el.remove();
		}
		
		// Clear any existing selectable elements
		const selectableElements = document.querySelectorAll('[data-selectable]');
		for (const el of selectableElements) {
			el.remove();
		}
		
		console.log('DOM cleared, remaining elements:', document.querySelectorAll('.designcombo-scene-item').length);
	}, [currentSceneId]);

	// Expose the recalculateZoom function to parent
	useImperativeHandle(ref, () => ({
		recalculateZoom,
	}));

	return (
		<div
			style={{
				width: "100%",
				height: "100%",
				position: "relative",
				flex: 1,
				overflow: "hidden",
				background: "transparent",
				display: "flex",
				justifyContent: "center",
				alignItems: "center",
			}}
			ref={containerRef}
		>
			{sceneTrackItemIds.length === 0 && <SceneEmpty />}
			<div
				style={{
					width: size.width,
					height: size.height,
					background: "transparent", // Transparent background so images show through
					transform: `scale(${zoom})`,
					position: "absolute",
				}}
				className="player-container bg-sidebar"
			>
				<div
					style={{
						position: "absolute",
						zIndex: -1, // Lower z-index so images can be visible
						pointerEvents: "none",
						width: size.width,
						height: size.height,
						background: "transparent",
						// boxShadow: "0 0 0 5000px #111", // Temporarily removed to test
					}}
				/>
				<Board size={size}>
					<Player />
					<SceneInteractions
						key={currentSceneId} // Force re-render when scene changes
						stateManager={stateManager}
						containerRef={containerRef as React.RefObject<HTMLDivElement>}
						zoom={zoom}
						size={size}
					/>
				</Board>
			</div>
		</div>
	);
});

Scene.displayName = "Scene";

export default Scene;
