import React, { createContext, useContext, ReactNode } from 'react';

interface SceneContextType {
	sceneId: string;
}

const SceneContext = createContext<SceneContextType | null>(null);

interface SceneProviderProps {
	sceneId: string;
	children: ReactNode;
}

export const SceneProvider: React.FC<SceneProviderProps> = ({ sceneId, children }) => {
	return (
		<SceneContext.Provider value={{ sceneId }}>
			{children}
		</SceneContext.Provider>
	);
};

export const useSceneContext = () => {
	const context = useContext(SceneContext);
	if (!context) {
		throw new Error('useSceneContext must be used within a SceneProvider');
	}
	return context;
}; 