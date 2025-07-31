import { useEffect, useRef } from "react";
import { dispatch, filter, subject } from "@designcombo/events";
import { HISTORY_UNDO, HISTORY_REDO } from "@designcombo/state";
import useStore from "../store/use-store";

// Store for undo/redo history
let undoStack: Array<{
	type: 'ADD_SCENE' | 'REMOVE_SCENE';
	previousState: any;
	newState: any;
	sceneId?: string;
}> = [];

let redoStack: Array<{
	type: 'ADD_SCENE' | 'REMOVE_SCENE';
	previousState: any;
	newState: any;
	sceneId?: string;
}> = [];

export const useSceneUndoRedo = () => {
	const { setState } = useStore();
	const isProcessingRef = useRef(false);

	useEffect(() => {
		// Listen for undo events
		const undoEvents = subject.pipe(
			filter(({ key }) => key === HISTORY_UNDO)
		);

		const undoSubscription = undoEvents.subscribe((event) => {
			if (isProcessingRef.current) return;
			
			if (event.value?.payload?.type === 'ADD_SCENE' || event.value?.payload?.type === 'REMOVE_SCENE') {
				isProcessingRef.current = true;
				
				try {
					// Add to undo stack
					undoStack.push(event.value.payload);
					
					// Apply the previous state
					if (event.value.payload.previousState) {
						setState(event.value.payload.previousState);
					}
				} finally {
					isProcessingRef.current = false;
				}
			}
		});

		// Listen for redo events
		const redoEvents = subject.pipe(
			filter(({ key }) => key === HISTORY_REDO)
		);

		const redoSubscription = redoEvents.subscribe((event) => {
			if (isProcessingRef.current) return;
			
			if (event.value?.payload?.type === 'ADD_SCENE' || event.value?.payload?.type === 'REMOVE_SCENE') {
				isProcessingRef.current = true;
				
				try {
					// Add to redo stack
					redoStack.push(event.value.payload);
					
					// Apply the new state
					if (event.value.payload.newState) {
						setState(event.value.payload.newState);
					}
				} finally {
					isProcessingRef.current = false;
				}
			}
		});

		return () => {
			undoSubscription.unsubscribe();
			redoSubscription.unsubscribe();
		};
	}, [setState]);

	// Function to clear history
	const clearHistory = () => {
		undoStack = [];
		redoStack = [];
	};

	// Function to get undo/redo availability
	const canUndo = () => undoStack.length > 0;
	const canRedo = () => redoStack.length > 0;

	return {
		clearHistory,
		canUndo,
		canRedo,
	};
}; 