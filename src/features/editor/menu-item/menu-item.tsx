import useLayoutStore from "../store/use-layout-store";
import { Texts } from "./texts";
import { Elements } from "./elements";
import { Images } from "./images";
import { VoiceOver } from "./voice-over";
import { useIsLargeScreen } from "@/hooks/use-media-query";
import { Uploads } from "./uploads";

const ActiveMenuItem = () => {
	const { activeMenuItem } = useLayoutStore();
	switch (activeMenuItem) {
		case "texts":
			return <Texts />;
		case "images":
			return <Images />;
		case "voiceOver":
			return <VoiceOver />;
		case "elements":
			return <Elements />;
		case "uploads":
			return <Uploads />;
		default:
			return <Uploads />;
	}
};
export const MenuItem = () => {
	const isLargeScreen = useIsLargeScreen();
	return (
		<div className={`${isLargeScreen ? "w-[300px]" : "w-full"} flex-1 flex`}>
			<ActiveMenuItem />
		</div>
	);
};
