import { IImage, IText, ITrackItem } from "@designcombo/types";

export const calculateCropStyles = (
	details: IImage["details"],
	crop: IImage["details"]["crop"],
) => {
	// If crop is applied, use crop dimensions, otherwise use original dimensions
	const displayWidth = crop?.width || details.width || "100%";
	const displayHeight = crop?.height || details.height || "auto";
	
	return {
		width: displayWidth,
		height: displayHeight,
		top: -(crop?.y || 0),
		left: -(crop?.x || 0),
		position: "absolute",
		borderRadius: crop ? `${Math.min(crop.width, crop.height) * ((details.borderRadius || 0) / 100)}px` : `${Math.min(details.width, details.height) * ((details.borderRadius || 0) / 100)}px`,
	};
};

export const calculateMediaStyles = (
	details: ITrackItem["details"],
	crop: ITrackItem["details"]["crop"],
) => {
	return {
		pointerEvents: "none",
		boxShadow: [
			`0 0 0 ${details.borderWidth}px ${details.borderColor}`,
			details.boxShadow
				? `${details.boxShadow.x}px ${details.boxShadow.y}px ${details.boxShadow.blur}px ${details.boxShadow.color}`
				: "",
		]
			.filter(Boolean)
			.join(", "),
		...calculateCropStyles(details, crop),
		overflow: "hidden",
	} as React.CSSProperties;
};

export const calculateTextStyles = (
	details: IText["details"],
): React.CSSProperties => ({
	position: "relative",
	textDecoration: details.textDecoration || "none",
	WebkitTextStroke: `${details.borderWidth}px ${details.borderColor}`, // Outline/stroke color and thickness
	paintOrder: "stroke fill", // Order of painting
	textShadow: details.boxShadow
		? `${details.boxShadow.x}px ${details.boxShadow.y}px ${details.boxShadow.blur}px ${details.boxShadow.color}`
		: "",
	fontFamily: details.fontFamily || "Arial",
	fontWeight: details.fontWeight || "normal",
	lineHeight: details.lineHeight || "normal",
	letterSpacing: details.letterSpacing || "normal",
	wordSpacing: details.wordSpacing || "normal",
	wordWrap: details.wordWrap || "break-word",
	wordBreak: details.wordBreak || "break-word",
	textTransform: details.textTransform || "none",
	fontSize: details.fontSize || "16px",
	textAlign: details.textAlign || "left",
	color: details.color || "#000000",
	backgroundColor: details.backgroundColor || "transparent",
	borderRadius: `${Math.min(details.width, details.height) * ((details.borderRadius || 0) / 100)}px`,
	zIndex: 100, // Ensure text always has high z-index
	overflow: "hidden", // Prevent text overflow
	whiteSpace: "normal", // Allow text wrapping
});

export const calculateContainerStyles = (
	details: ITrackItem["details"],
	crop: ITrackItem["details"]["crop"] = {},
	overrides: React.CSSProperties = {},
): React.CSSProperties => {
	// Special handling for background images (zIndex 0)
	const isBackgroundImage = details.zIndex === 0;
	
	return {
		pointerEvents: "auto",
		top: isBackgroundImage ? 0 : (details.top || 0),
		left: isBackgroundImage ? 0 : (details.left || 0),
		width: isBackgroundImage ? "100%" : (crop.width || details.width || "100%"),
		height: isBackgroundImage ? "100%" : (crop.height || details.height || "auto"),
		transform: details.transform || "none",
		opacity: details.opacity !== undefined ? details.opacity / 100 : 1,
		transformOrigin: details.transformOrigin || "center center",
		filter: `brightness(${details.brightness}%) blur(${details.blur}px)`,
		rotate: details.rotate || "0deg",
		zIndex: details.zIndex || 1, // Default z-index
		// Ensure background images cover entire container with correct positioning
		...(isBackgroundImage && {
			position: "absolute",
			top: 0,
			left: 0,
			right: 0,
			bottom: 0,
			margin: 0,
			padding: 0,
			// Override any inset values
			inset: "0px",
		}),
		...overrides, // Merge overrides into the calculated styles (z-index from BaseSequence will override)
	};
};
