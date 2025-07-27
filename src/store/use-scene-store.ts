import { IDesign } from "@designcombo/types";
import { create } from "zustand";
import StateManager from "@designcombo/state";
import { generateId } from "@designcombo/timeline";

interface ISceneData {
	id: string;
	name: string;
	scene: IDesign;
	stateManager: StateManager;
	duration: number;
	thumbnail?: string;
}

interface ISceneStore {
	// Backward compatibility - single scene
	scene: IDesign | null;
	setScene: (scene: IDesign) => void;
	
	// New multi-scene functionality
	scenes: ISceneData[];
	currentSceneIndex: number;
	
	// Scene management functions
	addScene: (scene?: IDesign) => void;
	removeScene: (index: number) => void;
	setCurrentScene: (index: number) => void;
	duplicateScene: (index: number) => void;
	updateScene: (index: number, updates: Partial<ISceneData>) => void;
	
	// Helper functions
	getCurrentScene: () => ISceneData | null;
	getCurrentStateManager: () => StateManager | null;
}

// Default scene configuration
const createDefaultScene = (): ISceneData => ({
	id: generateId(),
	name: "Slide 1",
	scene: {
		id: generateId(),
		tracks: [],
		trackItemIds: [],
		trackItemsMap: {},
		transitionIds: [],
		transitionsMap: {},
		size: { width: 1080, height: 1920 },
		duration: 3000,
		fps: 30,
	},
	stateManager: new StateManager({
		size: { width: 1080, height: 1920 },
	}),
	duration: 3000,
});

export const useSceneStore = create<ISceneStore>((set, get) => ({
	// Backward compatibility
	scene: null,
	setScene: (scene) => {
		set({ scene });
		// Also update the first scene if scenes array exists
		const { scenes } = get();
		if (scenes.length > 0) {
			set((state) => ({
				scenes: state.scenes.map((s, i) => 
					i === 0 ? { ...s, scene } : s
				)
			}));
		}
	},
	
	// Multi-scene functionality
	scenes: [createDefaultScene()],
	currentSceneIndex: 0,
	
	addScene: (sceneData) => {
		const { scenes } = get();
		const newScene: ISceneData = sceneData 
			? {
				id: generateId(),
				name: `Slide ${scenes.length + 1}`,
				scene: sceneData,
				stateManager: new StateManager({
					size: { width: 1080, height: 1920 },
				}),
				duration: 3000,
			}
			: createDefaultScene();
		
		// Load scene data into the new StateManager
		if (newScene.scene) {
			newScene.stateManager.updateState(newScene.scene);
		}
		
		set((state) => ({
			scenes: [...state.scenes, newScene],
			currentSceneIndex: state.scenes.length,
		}));
	},
	
	removeScene: (index) => {
		set((state) => {
			const newScenes = state.scenes.filter((_, i) => i !== index);
			const newIndex = Math.min(
				state.currentSceneIndex, 
				newScenes.length - 1
			);
			
			return {
				scenes: newScenes,
				currentSceneIndex: newIndex,
			};
		});
	},
	
	setCurrentScene: (index) => {
		set({ currentSceneIndex: index });
	},
	
	duplicateScene: (index) => {
		const { scenes } = get();
		const sceneToDuplicate = scenes[index];
		
		const newScene: ISceneData = {
			...sceneToDuplicate,
			id: generateId(),
			name: `${sceneToDuplicate.name} (Copy)`,
			stateManager: new StateManager(
				sceneToDuplicate.stateManager.getState()
			),
		};
		
		set((state) => ({
			scenes: [...state.scenes, newScene],
			currentSceneIndex: state.scenes.length,
		}));
	},
	
	updateScene: (index, updates) => {
		set((state) => ({
			scenes: state.scenes.map((scene, i) => 
				i === index ? { ...scene, ...updates } : scene
			)
		}));
	},
	
	// Sync current scene state
	syncCurrentSceneState: () => {
		const { scenes, currentSceneIndex } = get();
		const currentScene = scenes[currentSceneIndex];
		if (currentScene) {
			const currentState = currentScene.stateManager.getState();
			set((state) => ({
				scenes: state.scenes.map((scene, i) => 
					i === currentSceneIndex 
						? { ...scene, scene: currentState as unknown as IDesign }
						: scene
				)
			}));
		}
	},
	
	// Helper functions
	getCurrentScene: () => {
		const { scenes, currentSceneIndex } = get();
		return scenes[currentSceneIndex] || null;
	},
	
	getCurrentStateManager: () => {
		const currentScene = get().getCurrentScene();
		return currentScene?.stateManager || null;
	},
}));
