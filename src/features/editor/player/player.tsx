import { useEffect, useRef } from "react";
import Composition from "./composition";
import { Player as RemotionPlayer, PlayerRef } from "@remotion/player";
import useStore from "../store/use-store";
const Player = () => {
	const playerRef = useRef<PlayerRef>(null);
	const { setPlayerRef, duration, fps, size, background } = useStore();
	useEffect(() => {
		setPlayerRef(playerRef as React.RefObject<PlayerRef>);
	}, []);
	return (
		<div id="motion-frame-capture" className="motion-element">
			<RemotionPlayer
				ref={playerRef}
				component={Composition}
				durationInFrames={Math.round((duration / 1000) * fps) || 1}
				compositionWidth={size.width}
				compositionHeight={size.height}
				className="h-full w-full bg-transparent"
				fps={30}
				overflowVisible={false}
				acknowledgeRemotionLicense
			/>
		</div>
	);
};
export default Player;
