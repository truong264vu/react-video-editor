"use client";
import useStore from "./store/use-store";
import Navbar from "./navbar";
import Scene from "./scene";
import { SceneRef } from "./scene/scene.types";
import StateManager, { DESIGN_LOAD } from "@designcombo/state";
import { useEffect, useRef, useState } from "react";
import {
	ResizableHandle,
	ResizablePanel,
	ResizablePanelGroup,
} from "@/components/ui/resizable";
import { ImperativePanelHandle } from "react-resizable-panels";
import { getCompactFontData, loadFonts } from "./utils/fonts";
import { SECONDARY_FONT, SECONDARY_FONT_URL } from "./constants/constants";
import MenuList from "./menu-list";
import { MenuItem } from "./menu-item";
import { ControlItem } from "./control-item";
import CropModal from "./crop-modal/crop-modal";
import useDataState from "./store/use-data-state";
import { FONTS } from "./data/fonts";
import FloatingControl from "./control-item/floating-controls/floating-control";
import { useSceneStore } from "@/store/use-scene-store";
import { dispatch } from "@designcombo/events";
import MenuListHorizontal from "./menu-list-horizontal";
import { useIsLargeScreen } from "@/hooks/use-media-query";
import { ITrackItem } from "@designcombo/types";
import useLayoutStore from "./store/use-layout-store";
import ControlItemHorizontal from "./control-item-horizontal";
import { ChevronLeft, ChevronRight, Download, Video } from "lucide-react"; // Thêm icons
import { Button } from "@/components/ui/button";

const stateManager = new StateManager({
	size: {
		width: 1080,
		height: 1920,
	},
});

const Editor = ({ tempId, id }: { tempId?: string; id?: string }) => {
	const [projectName, setProjectName] = useState<string>("Untitled video");
	const { scene } = useSceneStore();
	const sceneRef = useRef<SceneRef>(null);
	const { playerRef } = useStore();
	const { activeIds, trackItemsMap, transitionsMap } = useStore();
	const [loaded, setLoaded] = useState(false);
	const [trackItem, setTrackItem] = useState<ITrackItem | null>(null);
	const {
		setTrackItem: setLayoutTrackItem,
		setFloatingControl,
		setLabelControlItem,
		setTypeControlItem,
	} = useLayoutStore();
	const isLargeScreen = useIsLargeScreen();

	const { setCompactFonts, setFonts } = useDataState();

	useEffect(() => {
		if (tempId) {
			const fetchVideoJson = async () => {
				try {
					const response = await fetch(
						`https://scheme.combo.sh/video-json/${id}`,
					);
					if (!response.ok) {
						throw new Error(`HTTP error! status: ${response.status}`);
					}
					const data = await response.json();

					const payload = data.videoJson.json;
					if (payload) {
						dispatch(DESIGN_LOAD, { payload });
					}
				} catch (error) {
					console.error("Error fetching video JSON:", error);
				}
			};
			fetchVideoJson();
		}

		if (id) {
			const fetchSceneById = async () => {
				try {
					const response = await fetch(`/api/scene/${id}`);
					if (!response.ok) {
						throw new Error(`HTTP error! status: ${response.status}`);
					}
					const data = await response.json();
					console.log("Fetched scene data:", data);

					if (data.success && data.scene) {
						// Set project name if available
						if (data.project?.name) {
							setProjectName(data.project.name);
						}

						// Load the scene content into the editor
						if (data.scene.content) {
							dispatch(DESIGN_LOAD, { payload: data.scene.content });
						}
					} else {
						console.error("Failed to fetch scene:", data.error);
					}
				} catch (error) {
					console.error("Error fetching scene by ID:", error);
				}
			};
			fetchSceneById();
		}
	}, [id, tempId]);

	useEffect(() => {
		console.log("scene", scene);
		console.log("timeline", playerRef);
		if (scene && playerRef) {
			console.log("scene", scene);
			dispatch(DESIGN_LOAD, { payload: scene });
		}
	}, [scene, playerRef]);

	useEffect(() => {
		setCompactFonts(getCompactFontData(FONTS));
		setFonts(FONTS);
	}, []);

	useEffect(() => {
		loadFonts([
			{
				name: SECONDARY_FONT,
				url: SECONDARY_FONT_URL,
			},
		]);
	}, []);

	useEffect(() => {
		if (activeIds.length === 1) {
			const [id] = activeIds;
			const trackItem = trackItemsMap[id];
			if (trackItem) {
				setTrackItem(trackItem);
				setLayoutTrackItem(trackItem);
			} else console.log(transitionsMap[id]);
		} else {
			setTrackItem(null);
			setLayoutTrackItem(null);
		}
	}, [activeIds, trackItemsMap]);

	useEffect(() => {
		setFloatingControl("");
		setLabelControlItem("");
		setTypeControlItem("");
	}, [isLargeScreen]);

	useEffect(() => {
		setLoaded(true);
	}, []);

	return (
		<div className="flex h-screen w-screen flex-col">
			<Navbar
				projectName={projectName}
				user={null}
				stateManager={stateManager}
				setProjectName={setProjectName}
			/>
			<div className="flex flex-1">
				{isLargeScreen && (
					<div className="bg-muted  flex flex-none border-r border-border/80 h-[calc(100vh-44px)]">
						<MenuList />
						<MenuItem />
					</div>
				)}
				{/* Thay ResizablePanelGroup bằng layout đơn giản */}
				<div className="flex flex-1">
					<div className="flex-1 relative">
						<FloatingControl />
						<div className="flex h-full flex-1 flex-col">
							<div
								style={{
									width: "100%",
									height: "100%",
									position: "relative",
									flex: 1,
									overflow: "hidden",
								}}
							>
								<CropModal />
								<Scene ref={sceneRef} stateManager={stateManager} />
							</div>
							
							{/* Slide Navigation - Phía dưới ảnh slide */}
							<div className="hidden sm:flex items-center justify-center gap-2 p-3 bg-background/50 backdrop-blur-sm border-t border-border/80">
								<Button
									size="sm"
									variant="ghost"
									className="h-8 w-8 p-0"
									onClick={() => console.log("Previous Slide")}
									type="button"
									title="Previous Slide"
								>
									<ChevronLeft className="h-4 w-4" />
								</Button>
								
								<div className="text-xs text-muted-foreground px-2 min-w-[60px] text-center">
									Slide 1
								</div>
								
								<Button
									size="sm"
									variant="ghost"
									className="h-8 w-8 p-0"
									onClick={() => console.log("Next Slide")}
									type="button"
									title="Next Slide"
								>
									<ChevronRight className="h-4 w-4" />
								</Button>
								
								<div className="w-px h-4 bg-border mx-2" />
								
								<Button
									size="sm"
									variant="ghost"
									className="h-8 w-8 p-0"
									onClick={() => console.log("Export Images")}
									type="button"
									title="Export Images"
								>
									<Download className="h-4 w-4" />
								</Button>
								
								<Button
									size="sm"
									variant="ghost"
									className="h-8 w-8 p-0"
									onClick={() => console.log("Export Video")}
									type="button"
									title="Export Video"
								>
									<Video className="h-4 w-4" />
								</Button>
							</div>
							
							{/* Mobile Slide Navigation - Floating buttons */}
							<div className="sm:hidden fixed bottom-4 right-4 flex flex-col gap-2">
								<Button
									size="sm"
									variant="secondary"
									className="h-10 w-10 p-0 rounded-full shadow-lg"
									onClick={() => console.log("Export Images")}
									type="button"
									title="Export Images"
								>
									<Download className="h-5 w-5" />
								</Button>
								<Button
									size="sm"
									variant="secondary"
									className="h-10 w-10 p-0 rounded-full shadow-lg"
									onClick={() => console.log("Export Video")}
									type="button"
									title="Export Video"
								>
									<Video className="h-5 w-5" />
								</Button>
							</div>
						</div>
					</div>
					{/* Xóa slide navigation panel cũ */}
				</div>
				{!isLargeScreen && !trackItem && loaded && <MenuListHorizontal />}
				{!isLargeScreen && trackItem && <ControlItemHorizontal />}
				<ControlItem />
			</div>
		</div>
	);
};

export default Editor;
