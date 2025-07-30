import { create } from "zustand";

interface LayoutState {
	activeMenuItem: "uploads" | "texts" | "images" | "voiceOver" | "elements" | "ai-content";
	showMenuItem: boolean;
	drawerOpen: boolean;
	trackItem: any;
	cropTarget: any;
	floatingControl: string;
	labelControlItem: string;
	typeControlItem: string;
	setActiveMenuItem: (menuItem: "uploads" | "texts" | "images" | "voiceOver" | "elements" | "ai-content") => void;
	setShowMenuItem: (show: boolean) => void;
	setDrawerOpen: (open: boolean) => void;
	setTrackItem: (trackItem: any) => void;
	setCropTarget: (cropTarget: any) => void;
	setFloatingControl: (control: string) => void;
	setLabelControlItem: (label: string) => void;
	setTypeControlItem: (type: string) => void;
}

const useLayoutStore = create<LayoutState>((set) => ({
	activeMenuItem: "uploads",
	showMenuItem: false,
	drawerOpen: false,
	trackItem: null,
	cropTarget: null,
	floatingControl: "",
	labelControlItem: "",
	typeControlItem: "",
	setActiveMenuItem: (menuItem) => set({ activeMenuItem: menuItem }),
	setShowMenuItem: (show) => set({ showMenuItem: show }),
	setDrawerOpen: (open) => set({ drawerOpen: open }),
	setTrackItem: (trackItem) => set({ trackItem }),
	setCropTarget: (cropTarget) => set({ cropTarget }),
	setFloatingControl: (control) => set({ floatingControl: control }),
	setLabelControlItem: (label) => set({ labelControlItem: label }),
	setTypeControlItem: (type) => set({ typeControlItem: type }),
}));

export default useLayoutStore;
