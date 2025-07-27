import { Player } from "../player";
import { useRef, useImperativeHandle, forwardRef, useEffect } from "react";
import useStore from "../store/use-store";
import StateManager from "@designcombo/state";
import SceneEmpty from "./empty";
import Board from "./board";
import useZoom from "../hooks/use-zoom";
import { SceneInteractions } from "./interactions";
import { SceneRef } from "./scene.types";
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
					background: "#000000",
					transform: `scale(${zoom})`,
					position: "absolute",
				}}
				className="player-container bg-sidebar"
			>
				<div
					style={{
						position: "absolute",
						zIndex: 100,
						pointerEvents: "none",
						width: size.width,
						height: size.height,
						background: "transparent",
						boxShadow: "0 0 0 5000px #111",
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
