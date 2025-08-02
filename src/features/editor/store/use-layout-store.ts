import { create } from "zustand";
interface LayoutState {
	activeMenuItem: "uploads" | "texts" | "images" | "voiceOver" | "elements" | "ai-content";
	showMenuItem: boolean;
	showControlItem: boolean;
	showToolboxItem: boolean;
	activeToolboxItem: string | null;
	drawerOpen: boolean;
	controlItemDrawerOpen: boolean;
	trackItem: any;
	cropTarget: any;
	floatingControl: string;
	labelControlItem: string;
	typeControlItem: string;
	setActiveMenuItem: (menuItem: "uploads" | "texts" | "images" | "voiceOver" | "elements" | "ai-content") => void;
	setShowMenuItem: (show: boolean) => void;
	setShowControlItem: (show: boolean) => void;
	setShowToolboxItem: (show: boolean) => void;
	setActiveToolboxItem: (active: string | null) => void;
	setDrawerOpen: (open: boolean) => void;
	setControlItemDrawerOpen: (open: boolean) => void;
	setTrackItem: (trackItem: any) => void;
	setCropTarget: (cropTarget: any) => void;
	setFloatingControl: (control: string) => void;
	setLabelControlItem: (label: string) => void;
	setTypeControlItem: (type: string) => void;
}
const useLayoutStore = create<LayoutState>((set) => ({
	activeMenuItem: "uploads",
	showMenuItem: false,
	showControlItem: false,
	showToolboxItem: false,
	activeToolboxItem: null,
	drawerOpen: false,
	controlItemDrawerOpen: false,
	trackItem: null,
	cropTarget: null,
	floatingControl: "",
	labelControlItem: "",
	typeControlItem: "",
	setActiveMenuItem: (menuItem) => set({ activeMenuItem: menuItem }),
	setShowMenuItem: (show) => set({ showMenuItem: show }),
	setShowControlItem: (show) => set({ showControlItem: show }),
	setShowToolboxItem: (show) => set({ showToolboxItem: show }),
	setActiveToolboxItem: (active) => set({ activeToolboxItem: active }),
	setDrawerOpen: (open) => set({ drawerOpen: open }),
	setControlItemDrawerOpen: (open) => set({ controlItemDrawerOpen: open }),
	setTrackItem: (trackItem) => set({ trackItem }),
	setCropTarget: (cropTarget) => set({ cropTarget }),
	setFloatingControl: (control) => set({ floatingControl: control }),
	setLabelControlItem: (label) => set({ labelControlItem: label }),
	setTypeControlItem: (type) => set({ typeControlItem: type }),
}));
export default useLayoutStore;
