import { useEffect, useRef, useState } from "react";
import { Selection, Moveable } from "@interactify/toolkit";
import { getIdFromClassName } from "../utils/scene";
import { dispatch } from "@designcombo/events";
import { EDIT_OBJECT } from "@designcombo/state";
import {
	SelectionInfo,
	emptySelection,
	getSelectionByIds,
	getTargetById,
} from "../utils/target";
import useStore from "../store/use-store";
import StateManager from "@designcombo/state";
import { useSceneContext } from "../contexts/scene-context";
let holdGroupPosition: Record<string, any> | null = null;
let dragStartEnd = false;
// Helper function để update tất cả elements recursively
const updateAllElements = (element: HTMLElement, newWidth: number, newHeight: number, scale?: number) => {
    // Update current element dimensions
    element.style.width = `${newWidth}px`;
    element.style.height = `${newHeight}px`;
    // Scale font-size for text elements
    if (scale && element.hasAttribute('data-text-id')) {
        const fontSize = Number.parseFloat(getComputedStyle(element).fontSize);
        const newFontSize = fontSize * scale;
        element.style.fontSize = `${newFontSize}px`;
    }
    // Recursively update all children
    for (const child of element.children) {
        if (child instanceof HTMLElement) {
            updateAllElements(child, newWidth, newHeight, scale);
        }
    }
};
interface SceneInteractionsProps {
	containerRef: React.RefObject<HTMLDivElement>;
	zoom: number;
	size: { width: number; height: number };
}
export function SceneInteractions({
	containerRef,
	zoom,
}: SceneInteractionsProps) {
	const [targets, setTargets] = useState<HTMLDivElement[]>([]);
	const [selection, setSelection] = useState<Selection>();
	const { sceneId } = useSceneContext();
	const { activeIds, setState, trackItemsMap, playerRef, setSceneMoveableRef, currentSceneId, sceneStates, stateManager } =
		useStore();
	// Get scene-specific state based on context sceneId
	const targetSceneState = sceneStates[sceneId];
	const sceneActiveIds = targetSceneState?.activeIds || activeIds;
	const sceneTrackItemsMap = targetSceneState?.trackItemsMap || trackItemsMap;
	const moveableRef = useRef<Moveable>(null);
	const [selectionInfo, setSelectionInfo] =
		useState<SelectionInfo>(emptySelection);
	// Using unified StateManager - no need to connect per scene
	useEffect(() => {
		if (targetSceneState && sceneId === currentSceneId) {
		}
	}, [sceneId, targetSceneState, currentSceneId]);
	useEffect(() => {
		const updateTargets = (time?: number) => {
			const currentTime = time || 0;
			const targetIds = sceneActiveIds.filter((id) => {
				const item = sceneTrackItemsMap[id];
				const isInTimeRange = item?.display.from <= currentTime && item?.display.to >= currentTime;
				return isInTimeRange;
			});
			const targets = targetIds.map(
				(id) => getTargetById(id) as HTMLDivElement,
			);
			selection?.setSelectedTargets(targets);
			const selInfo = getSelectionByIds(targetIds);
			setSelectionInfo(selInfo);
			setTargets(selInfo.targets as HTMLDivElement[]);
		};
		const timer = setTimeout(() => {
			updateTargets();
		});
		const onSeeked = (v: any) => {
			setTimeout(() => {
				const { fps } = useStore.getState();
				const seekedTime = (v.detail.frame / fps) * 1000;
				updateTargets(seekedTime);
			});
		};
		playerRef?.current?.addEventListener("seeked", onSeeked);
		return () => {
			playerRef?.current?.removeEventListener("seeked", onSeeked);
			clearTimeout(timer);
		};
	}, [sceneActiveIds, playerRef, sceneTrackItemsMap]);
	useEffect(() => {
		const selection = new Selection({
			container: containerRef.current,
			boundContainer: true,
			hitRate: 0,
			selectableTargets: [".designcombo-scene-item"],
			selectFromInside: false,
			selectByClick: true,
			toggleContinueSelect: "shift",
		})
			.on("select", (e) => {
				// Filter out audio items from selection
				const filteredSelected = e.selected.filter(
					(el) => !el.className.includes("designcombo-scene-item-type-audio"),
				);
				const ids = filteredSelected.map((el) =>
					getIdFromClassName(el.className),
				);
				setTargets(filteredSelected as HTMLDivElement[]);
				// Update scene-specific activeIds
				const { setState } = useStore.getState();
				setState({
					activeIds: ids,
				});
			})
			.on("dragStart", (e) => {
				const target = e.inputEvent.target as HTMLDivElement;
				dragStartEnd = false;
				if (targets.includes(target)) {
					e.stop();
				}
				if (
					target &&
					moveableRef?.current?.moveable.isMoveableElement(target)
				) {
					e.stop();
				}
			})
			.on("dragEnd", () => {
				dragStartEnd = true;
			})
			.on("selectEnd", (e) => {
				const moveable = moveableRef.current;
				if (e.isDragStart) {
					e.inputEvent.preventDefault();
					setTimeout(() => {
						if (!dragStartEnd) {
							moveable?.moveable.dragStart(e.inputEvent);
						}
					});
				} else {
					// Filter out audio items from selection
					const filteredSelected = e.selected.filter(
						(el) => !el.className.includes("designcombo-scene-item-type-audio"),
					) as HTMLDivElement[];
					const ids = filteredSelected.map((el) =>
						getIdFromClassName(el.className),
					);
					// Update scene-specific activeIds
					const { setState } = useStore.getState();
					setState({
						activeIds: ids,
					});
					setTargets(filteredSelected);
				}
			});
		setSelection(selection);
		return () => {
			selection.destroy();
		};
	}, []);
	useEffect(() => {
		const activeSelectionSubscription = stateManager.subscribeToActiveIds(
			(newState: any) => {
				setState(newState);
			},
		);
		return () => {
			activeSelectionSubscription.unsubscribe();
		};
	}, [stateManager]);
	useEffect(() => {
		moveableRef.current?.moveable.updateRect();
	}, [trackItemsMap]);
	// Auto-resize text containers when content changes
	useEffect(() => {
		const updateTextContainerSize = (textElement: HTMLElement) => {
			const targetId = textElement.getAttribute('data-text-id');
			if (!targetId) return;
			// Find the container
			const container = textElement.closest('.designcombo-scene-item') as HTMLElement;
			if (!container) return;
			// Calculate required size based on text content
			const text = textElement.textContent || '';
			const computedStyle = getComputedStyle(textElement);
			
			// Get current container width (keep it fixed)
			const currentWidth = container.clientWidth || Number.parseFloat(getComputedStyle(container).width);
			
			// Create temporary element to measure text dimensions
			const tempDiv = document.createElement('div');
			tempDiv.style.position = 'absolute';
			tempDiv.style.visibility = 'hidden';
			tempDiv.style.whiteSpace = 'pre-wrap';
			tempDiv.style.wordWrap = 'break-word';
			tempDiv.style.fontFamily = computedStyle.fontFamily;
			tempDiv.style.fontSize = computedStyle.fontSize;
			tempDiv.style.fontWeight = computedStyle.fontWeight;
			tempDiv.style.lineHeight = computedStyle.lineHeight;
			tempDiv.style.letterSpacing = computedStyle.letterSpacing;
			tempDiv.style.width = `${currentWidth}px`; // Use fixed width
			tempDiv.style.height = 'auto';
			tempDiv.textContent = text;
			document.body.appendChild(tempDiv);
			const rect = tempDiv.getBoundingClientRect();
			document.body.removeChild(tempDiv);
			
			// Only update height, keep width unchanged (CapCut style)
			const minHeight = 40; // Minimum height
			const newHeight = Math.max(rect.height, minHeight);
			
			// Update only height
			container.style.height = `${newHeight}px`;
			
			console.log('[Auto-resize] Text container height updated:', { 
				targetId, 
				textLength: text.length,
				currentWidth, // Keep width unchanged
				newHeight 
			});
			
			// Update moveable to reflect new size
			setTimeout(() => {
				moveableRef.current?.moveable.updateRect();
			}, 10);
		};
		// Observe text content changes
		const observer = new MutationObserver((mutations) => {
			for (const mutation of mutations) {
				if (mutation.type === 'characterData' || mutation.type === 'childList') {
					const textElement = mutation.target.parentElement?.closest('[data-text-id]') as HTMLElement;
					if (textElement) {
						updateTextContainerSize(textElement);
					}
				}
			}
		});
		// Observe all text elements
		const textElements = document.querySelectorAll('[data-text-id]');
		for (const element of textElements) {
			observer.observe(element, {
				characterData: true,
				childList: true,
				subtree: true
			});
		}
		return () => {
			observer.disconnect();
		};
	}, []);
	useEffect(() => {
		setSceneMoveableRef(moveableRef as React.RefObject<Moveable>);
	}, [moveableRef]);


	return (
		<>

			<Moveable
				ref={moveableRef}
				rotationPosition={"bottom"}
				renderDirections={selectionInfo.controls}
				{...selectionInfo.ables}
				origin={false}
				target={targets}
				zoom={1 / zoom}
				className="designcombo-scene-moveable"
				onDrag={({ target, top, left }) => {
					target.style.top = `${top}px`;
					target.style.left = `${left}px`;
				}}
				onDragEnd={({ target, isDrag }) => {
					if (!isDrag) return;
					const targetId = getIdFromClassName(target.className) as string;
					// Validate targetId exists in current scene
					if (!targetId) {
						return;
					}
					// Check if targetId exists in current scene's trackItemsMap
					const { trackItemsMap, getCurrentSceneState } = useStore.getState();
					const currentSceneState = getCurrentSceneState();
					const sceneTrackItemsMap = currentSceneState?.trackItemsMap || trackItemsMap;
					if (!sceneTrackItemsMap[targetId]) {
						return;
					}
					dispatch(EDIT_OBJECT, {
						payload: {
							[targetId]: {
								details: {
									left: target.style.left,
									top: target.style.top,
								},
							},
						},
					});
				}}
				onScale={({ target, transform, direction }) => {
					const [xControl, yControl] = direction;
					const moveX = xControl === -1;
					const moveY = yControl === -1;
					const scaleRegex = /scale\(([^)]+)\)/;
					const match = target.style.transform.match(scaleRegex);
					if (!match) return;
					//get current scale
					const [scaleX, scaleY] = match[1]
						.split(",")
						.map((value) => Number.parseFloat(value.trim()));
					//get new Scale
					const match2 = transform.match(scaleRegex);
					if (!match2) return;
					const [newScaleX, newScaleY] = match2[1]
						.split(",")
						.map((value) => Number.parseFloat(value.trim()));
					const currentWidth = target.clientWidth * scaleX;
					const currentHeight = target.clientHeight * scaleY;
					const newWidth = target.clientWidth * newScaleX;
					const newHeight = target.clientHeight * newScaleY;
					target.style.transform = transform;
					//Move element to initial Left position
					const diffX = currentWidth - newWidth;
					let newLeft = Number.parseFloat(target.style.left) - diffX / 2;
					const diffY = currentHeight - newHeight;
					let newTop = Number.parseFloat(target.style.top) - diffY / 2;
					if (moveX) {
						newLeft += diffX;
					}
					if (moveY) {
						newTop += diffY;
					}
					target.style.left = `${newLeft}px`;
					target.style.top = `${newTop}px`;
				}}
				onScaleEnd={({ target }) => {
					if (!target.style.transform) return;
					const targetId = getIdFromClassName(target.className) as string;
					// Validate targetId exists in current scene
					if (!targetId) {
						return;
					}
					// Check if targetId exists in current scene's trackItemsMap
					const { trackItemsMap, getCurrentSceneState } = useStore.getState();
					const currentSceneState = getCurrentSceneState();
					const sceneTrackItemsMap = currentSceneState?.trackItemsMap || trackItemsMap;
					if (!sceneTrackItemsMap[targetId]) {
						return;
					}
					dispatch(EDIT_OBJECT, {
						payload: {
							[targetId]: {
								details: {
									transform: target.style.transform,
									left: Number.parseFloat(target.style.left),
									top: Number.parseFloat(target.style.top),
								},
							},
						},
					});
				}}
				onRotate={({ target, transform }) => {
					target.style.transform = transform;
				}}
				onRotateEnd={({ target }) => {
					if (!target.style.transform) return;
					const targetId = getIdFromClassName(target.className) as string;
					// Validate targetId exists in current scene
					if (!targetId) {
						return;
					}
					// Check if targetId exists in current scene's trackItemsMap
					const { trackItemsMap, getCurrentSceneState } = useStore.getState();
					const currentSceneState = getCurrentSceneState();
					const sceneTrackItemsMap = currentSceneState?.trackItemsMap || trackItemsMap;
					if (!sceneTrackItemsMap[targetId]) {
						return;
					}
					dispatch(EDIT_OBJECT, {
						payload: {
							[targetId]: {
								details: {
									transform: target.style.transform,
								},
							},
						},
					});
				}}
				onDragGroup={({ events }) => {
					holdGroupPosition = {};
					const { getCurrentSceneState } = useStore.getState();
					const currentSceneState = getCurrentSceneState();
					const sceneTrackItemsMap = currentSceneState?.trackItemsMap || trackItemsMap;
					for (let i = 0; i < events.length; i++) {
						const event = events[i];
						const id = getIdFromClassName(event.target.className);
						const trackItem = sceneTrackItemsMap[id];
						const left =
							Number.parseFloat(trackItem?.details.left as string) +
							event.beforeTranslate[0];
						const top =
							Number.parseFloat(trackItem?.details.top as string) +
							event.beforeTranslate[1];
						event.target.style.left = `${left}px`;
						event.target.style.top = `${top}px`;
						holdGroupPosition[id] = {
							left: left,
							top: top,
						};
					}
				}}
				onResize={({
					target,
					width: nextWidth,
					height: nextHeight,
					direction,
				}) => {
					const targetId = getIdFromClassName(target.className) as string;
					const isTextElement = target.className.includes('designcombo-scene-item-type-text');
					
					// Determine mode based on direction:
					// - [1, 1] = corner handle (scale mode)
					// - [0, 1] = right handle (resize mode)
					// - [1, 0] = bottom handle (resize mode)
					const isScaleMode = direction[0] === 1 && direction[1] === 1;
					
					if (isTextElement) {
						// For text elements
						const textDiv = target.querySelector(`[data-text-id="${targetId}"]`) as HTMLDivElement;
						if (textDiv) {
							const currentText = textDiv.innerText || textDiv.textContent || "";
							
							if (isScaleMode) {
								// SCALE MODE: Scale font size proportionally
								const currentHeight = target.clientHeight;
								const scaleY = nextHeight / currentHeight;
								const currentFontSize = Number.parseFloat(getComputedStyle(textDiv).fontSize);
								const newFontSize = currentFontSize * scaleY;
								
								// Update container dimensions
								target.style.width = `${nextWidth}px`;
								target.style.height = `${nextHeight}px`;
								// Scale font size
								textDiv.style.fontSize = `${newFontSize}px`;
								textDiv.style.width = '100%';
								textDiv.style.height = '100%';
								
								console.log('[Resize] Scale mode:', { 
									targetId, 
									oldFontSize: currentFontSize, 
									newFontSize, 
									scaleY 
								});
							} else {
								// RESIZE MODE: Just resize container, text wraps naturally
								target.style.width = `${nextWidth}px`;
								target.style.height = `${nextHeight}px`;
								textDiv.style.width = '100%';
								textDiv.style.height = '100%';
								
								console.log('[Resize] Resize mode:', { 
									targetId, 
									newWidth: nextWidth, 
									newHeight: nextHeight 
								});
							}
							
							// Restore text content
							setTimeout(() => {
								if (textDiv.innerText !== currentText) {
									textDiv.innerText = currentText;
								}
							}, 0);
						}
					} else {
						// For non-text elements (images, etc.)
						if (isScaleMode) {
							// SCALE MODE: Scale proportionally
							const currentWidth = target.clientWidth;
							const currentHeight = target.clientHeight;
							const scaleY = nextHeight / currentHeight;
							const scale = scaleY;
							
							// Update target dimensions
							target.style.width = `${currentWidth * scale}px`;
							target.style.height = `${currentHeight * scale}px`;
							
							// Update nested elements
							const animationDiv = target.firstElementChild?.firstElementChild as HTMLDivElement | null;
							if (animationDiv) {
								animationDiv.style.width = `${currentWidth * scale}px`;
								animationDiv.style.height = `${currentHeight * scale}px`;
								const textDiv = animationDiv.firstElementChild as HTMLDivElement | null;
								if (textDiv) {
									const fontSize = Number.parseFloat(getComputedStyle(textDiv).fontSize);
									textDiv.style.fontSize = `${fontSize * scale}px`;
									textDiv.style.width = `${currentWidth * scale}px`;
									textDiv.style.height = `${currentHeight * scale}px`;
								}
							}
							
							console.log('[Resize] Scale mode (non-text):', { 
								targetId, 
								scale, 
								newWidth: currentWidth * scale, 
								newHeight: currentHeight * scale 
							});
						} else {
							// RESIZE MODE: Just resize container
							target.style.width = `${nextWidth}px`;
							target.style.height = `${nextHeight}px`;
							
							// Update nested elements
							const animationDiv = target.firstElementChild?.firstElementChild as HTMLDivElement | null;
							if (animationDiv) {
								animationDiv.style.width = `${nextWidth}px`;
								animationDiv.style.height = `${nextHeight}px`;
								const textDiv = animationDiv.firstElementChild as HTMLDivElement | null;
								if (textDiv) {
									textDiv.style.width = `${nextWidth}px`;
									textDiv.style.height = `${nextHeight}px`;
								}
							}
							
							console.log('[Resize] Resize mode (non-text):', { 
								targetId, 
								newWidth: nextWidth, 
								newHeight: nextHeight 
							});
						}
					}
				}}
				onResizeEnd={({ target }) => {
					const targetId = getIdFromClassName(target.className) as string;
					const isTextElement = target.className.includes('designcombo-scene-item-type-text');
					if (isTextElement) {
						// For text elements, find the text div by data-text-id
						const textDiv = target.querySelector(`[data-text-id="${targetId}"]`) as HTMLDivElement;
						if (textDiv) {
							dispatch(EDIT_OBJECT, {
								payload: {
									[targetId]: {
										details: {
											width: Number.parseFloat(target.style.width),
											height: Number.parseFloat(target.style.height),
											fontSize: Number.parseFloat(textDiv.style.fontSize),
										},
									},
								},
							});
						}
					} else {
						// For non-text elements, use original logic
						const textDiv = target.firstElementChild?.firstElementChild
							?.firstElementChild as HTMLDivElement;
						dispatch(EDIT_OBJECT, {
							payload: {
								[targetId]: {
									details: {
										width: Number.parseFloat(target.style.width),
										height: Number.parseFloat(target.style.height),
										fontSize: Number.parseFloat(textDiv.style.fontSize),
									},
								},
							},
						});
					}
				}}
				onDragGroupEnd={() => {
					if (holdGroupPosition) {
						const { trackItemsMap, getCurrentSceneState } = useStore.getState();
						const currentSceneState = getCurrentSceneState();
						const sceneTrackItemsMap = currentSceneState?.trackItemsMap || trackItemsMap;
						const payload: Record<string, Partial<any>> = {};
						for (const id of Object.keys(holdGroupPosition)) {
							// Validate each ID exists in current scene
							if (!id) {
								continue;
							}
							// Check if ID exists in current scene's trackItemsMap
							if (!sceneTrackItemsMap[id]) {
								continue;
							}
							const left = holdGroupPosition[id].left;
							const top = holdGroupPosition[id].top;
							payload[id] = {
								details: {
									top: `${top}px`,
									left: `${left}px`,
								},
							};
						}
						// Only dispatch if payload is not empty
						if (Object.keys(payload).length > 0) {
							dispatch(EDIT_OBJECT, {
								payload: payload,
							});
						}
						holdGroupPosition = null;
					}
				}}
			/>
		</>
	);
}
