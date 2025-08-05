import { ISize, ITrackItem } from "@designcombo/types";
import { AbsoluteFill, Sequence } from "remotion";
import { calculateContainerStyles } from "./styles";
export interface SequenceItemOptions {
	handleTextChange?: (id: string, text: string) => void;
	fps: number;
	currentTime?: number;
	zIndex?: number;
	onTextBlur?: (id: string, text: string) => void;
	size?: ISize;
	frame?: number;
	isTransition?: boolean;
}
export const BaseSequence = ({
	item,
	options,
	children,
}: {
	item: ITrackItem;
	options: SequenceItemOptions;
	children: React.ReactNode;
}) => {
	const { details } = item as ITrackItem;
	const { fps, isTransition } = options;
	const from = 0;
	const durationInFrames = 30;
	// For container, we want the actual display dimensions, not crop dimensions
	const containerCrop = details.crop ? {
		x: 0,
		y: 0,
		width: details.width, // Use the actual width after crop
		height: details.height, // Use the actual height after crop
	} : {
		x: 0,
		y: 0,
		width: item.details.width,
		height: item.details.height,
	};
	// Set z-index based on type: text > image
	const zIndex = item.type === "text" ? 100 : (details.zIndex || 1);
	return (
		<Sequence
			key={item.id}
			from={from}
			durationInFrames={durationInFrames || 1 / fps}
			style={{
				pointerEvents: "none",
			}}
		>
			<AbsoluteFill
				id={item.id}
				data-track-item="transition-element"
				className={`designcombo-scene-item id-${item.id} designcombo-scene-item-type-${item.type}`}
				style={calculateContainerStyles(details, containerCrop, {
					pointerEvents: "auto", // Allow clicks on all elements
					zIndex: zIndex, // Override z-index
				})}
				onClick={(e) => {
					// Allow click to bubble up for scene switching
					// Don't stop propagation here
				}}
			>
				{children}
			</AbsoluteFill>
		</Sequence>
	);
};
