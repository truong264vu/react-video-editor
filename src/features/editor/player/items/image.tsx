import { IImage } from "@designcombo/types";
import { BaseSequence, SequenceItemOptions } from "../base-sequence";
import { calculateMediaStyles } from "../styles";
import { Img } from "remotion";
export default function Image({
	item,
	options,
}: {
	item: IImage;
	options: SequenceItemOptions;
}) {
	const { fps } = options;
	const { details, animations } = item;
	const crop = details?.crop || {
		x: 0,
		y: 0,
		width: details.width,
		height: details.height,
	};
	const durationInFrames = 30;
	const children = (
		<div style={{
			...calculateMediaStyles(details, crop),
			pointerEvents: "auto" // Override pointerEvents to allow clicks
		}}
		onClick={(e) => {
			// Allow click to bubble up for scene switching
			// Don't stop propagation here
		}}
		>
			{/* image layer */}
			<Img 
				data-id={item.id} 
				src={details.src} 
				style={{
					width: "100% !important",
					height: "100% !important",
					objectFit: (details as any).objectFit || "cover",
					objectPosition: (details as any).objectPosition || "center",
					minWidth: "100%",
					minHeight: "100%",
					maxWidth: "100%",
					maxHeight: "100%",
				}}
			/>
		</div>
	);
	return BaseSequence({ item, options, children });
}
