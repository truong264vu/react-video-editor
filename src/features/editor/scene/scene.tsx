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
import { SceneProvider, useSceneContext } from "../contexts/scene-context";

// Inner Scene component that uses context
const SceneInner = forwardRef<
	SceneRef,
	{
		stateManager: StateManager;
		isActive?: boolean;
		disableInteractions?: boolean;
	}
>(({ stateManager, isActive = true, disableInteractions = false }, ref) => {
	const containerRef = useRef<HTMLDivElement>(null);
	const { sceneId } = useSceneContext();
	const { size, trackItemIds, currentSceneId, sceneStates } = useStore();
	
	// Get scene-specific data based on context sceneId
	const targetSceneState = sceneStates[sceneId];
	const sceneTrackItemIds = targetSceneState 
		? Object.keys(targetSceneState.trackItemsMap)
		: trackItemIds;
	const { zoom, handlePinch, recalculateZoom } = useZoom(
		containerRef as React.RefObject<HTMLDivElement>,
		size,
	);

	// Lắng nghe state changes từ StateManager (only for active scene)
	useStateManagerEvents(stateManager);

	// Clear DOM elements when scene changes (only for active scene)
	useEffect(() => {
		if (!isActive) return;
		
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
		
		// Force a re-render of the scene to ensure proper element creation
		const timer = setTimeout(() => {
			// Trigger a small state update to force re-render
			if (containerRef.current) {
				containerRef.current.style.opacity = '0.99';
				setTimeout(() => {
					if (containerRef.current) {
						containerRef.current.style.opacity = '1';
					}
				}, 10);
			}
		}, 100);
		
		return () => clearTimeout(timer);
	}, [sceneId, isActive]);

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
				pointerEvents: isActive ? "auto" : "none",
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
					{!disableInteractions && (
						<SceneInteractions
							key={`${sceneId}-${sceneTrackItemIds.length}`} // Force re-render when scene or content changes
							stateManager={stateManager}
							containerRef={containerRef as React.RefObject<HTMLDivElement>}
							zoom={zoom}
							size={size}
						/>
					)}
				</Board>
			</div>
		</div>
	);
});

SceneInner.displayName = "SceneInner";

// Main Scene component that provides context
const Scene = forwardRef<
	SceneRef,
	{
		stateManager: StateManager;
		sceneId?: string;
		isActive?: boolean;
		disableInteractions?: boolean;
	}
>(({ stateManager, sceneId, isActive = true, disableInteractions = false }, ref) => {
	return (
		<SceneProvider sceneId={sceneId || "scene-1"}>
			<SceneInner
				ref={ref}
				stateManager={stateManager}
				isActive={isActive}
				disableInteractions={disableInteractions}
			/>
		</SceneProvider>
	);
});

export default Scene;
