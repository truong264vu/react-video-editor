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
		isActive?: boolean;
		disableInteractions?: boolean;
	}
>(({ isActive = true, disableInteractions = false }, ref) => {
	const containerRef = useRef<HTMLDivElement>(null);
	const { sceneId } = useSceneContext();
	const { size, trackItemIds, currentSceneId, sceneStates, stateManager } = useStore();
	// Get scene-specific data based on context sceneId
	const targetSceneState = sceneStates[sceneId];
	const sceneTrackItemIds = targetSceneState 
		? Object.keys(targetSceneState.trackItemsMap)
		: trackItemIds;
	const { zoom, handlePinch, recalculateZoom } = useZoom(
		containerRef as React.RefObject<HTMLDivElement>,
		size,
	);
	// StateManager events are now handled at editor level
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
			className="flex items-center justify-center w-full h-full"
			style={{ background: "transparent" }}
			ref={containerRef}
			onClick={(e) => {
				if (!isActive) {
					e.preventDefault();
					e.stopPropagation();
					const event = new CustomEvent('sceneSwitch', {
						detail: { sceneId },
						bubbles: true
					});
					containerRef.current?.dispatchEvent(event);
				}
			}}
		>
			{/* Outer 9:16 border wrapper, fit container */}
			<div
				className="border border-white/30 rounded-xl bg-transparent flex items-center justify-center overflow-hidden"
				style={{
					width: "100%",
					height: "100%",
					background: "transparent",
				}}
			>
				{/* Content container with proper scaling */}
				<div
					style={{
						width: size.width,
						height: size.height,
						position: "absolute",
						top: "50%",
						left: "50%",
						transform: `translate(-50%, -50%) scale(${Math.min(300 / size.width, 533 / size.height)})`,
						transformOrigin: "center center",
						background: "transparent",
						overflow: "hidden",
					}}
					className="player-container scene-container"
				>
					{/* Only show SceneEmpty for active scene */}
					{isActive && sceneTrackItemIds.length === 0 && <SceneEmpty />}
					<div
						style={{
							width: size.width,
							height: size.height,
							background: "transparent",
							position: "relative",
						}}
						className="player-container scene-container"
					>
						{/* Only show Board for active scene to avoid positioning issues */}
						{isActive ? (
							<Board size={size}>
								<Player />
								{!disableInteractions && (
									<SceneInteractions
										key={`${sceneId}-${sceneTrackItemIds.length}`}
										containerRef={containerRef as React.RefObject<HTMLDivElement>}
										zoom={zoom}
										size={size}
									/>
								)}
							</Board>
						) : (
							<div style={{ width: size.width, height: size.height, position: "relative" }}>
								<Player />
							</div>
						)}
					</div>
				</div>
			</div>
		</div>
	);
});
SceneInner.displayName = "SceneInner";
// Main Scene component that provides context
const Scene = forwardRef<
	SceneRef,
	{
		sceneId?: string;
		isActive?: boolean;
		disableInteractions?: boolean;
	}
>(({ sceneId, isActive = true, disableInteractions = false }, ref) => {
	return (
		<SceneProvider sceneId={sceneId || "scene-1"}>
			<SceneInner
				ref={ref}
				isActive={isActive}
				disableInteractions={disableInteractions}
			/>
		</SceneProvider>
	);
});
export default Scene;
