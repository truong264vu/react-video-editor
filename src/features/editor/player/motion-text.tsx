import { useEffect, useRef, useState } from "react";
import { ITextDetails } from "@designcombo/types";

const TextLayer: React.FC<{
	id: string;
	content: string;
	onChange?: (id: string, content: string) => void;
	onBlur?: (id: string, content: string) => void;
	style?: React.CSSProperties;
}> = ({ id, content, style = {}, onChange, onBlur }) => {
	const [localText, setLocalText] = useState(content);
	const [isEditing, setIsEditing] = useState(false);
	// Removed isSelected state since we don't need visual feedback
	const [clickCount, setClickCount] = useState(0);
	const [lastClickTime, setLastClickTime] = useState(0);
	const textareaRef = useRef<HTMLTextAreaElement>(null);
	const displayRef = useRef<HTMLDivElement>(null);

	// Sync local text with content prop when not editing
	useEffect(() => {
		if (!isEditing) {
			setLocalText(content);
		}
	}, [content, isEditing]);

	// Removed auto-deselect logic since we don't use selected state anymore

	// Handle entering edit mode
	useEffect(() => {
		if (isEditing && textareaRef.current) {
			console.log('[MotionText] Entering edit mode:', { id, content, localText });
			textareaRef.current.value = localText;
			setTimeout(() => {
				if (textareaRef.current) {
					textareaRef.current.focus();
					const length = textareaRef.current.value.length;
					textareaRef.current.setSelectionRange(length, length);
				}
			}, 10);
		}
	}, [isEditing, id]);

	const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
		const newValue = e.target.value;
		console.log('[MotionText] Textarea onChange:', { id, newValue, oldValue: localText });
		setLocalText(newValue);
		onChange?.(id, newValue);
	};

	const handleTextareaBlur = (e: React.FocusEvent<HTMLTextAreaElement>) => {
		const newValue = e.target.value;
		console.log('[MotionText] Textarea onBlur:', { id, newValue });
		setLocalText(newValue);
		onBlur?.(id, newValue);
		setIsEditing(false);
	};

	const handleTextareaKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
		if (e.key === 'Escape') {
			console.log('[MotionText] Escape pressed - canceling edit:', { id });
			setLocalText(content); // Revert to original content
			setIsEditing(false);
			e.preventDefault();
		} else if (e.key === 'Enter' && !e.shiftKey) {
			console.log('[MotionText] Enter pressed - finishing edit:', { id });
			const newValue = e.currentTarget.value;
			setLocalText(newValue);
			onBlur?.(id, newValue);
			setIsEditing(false);
			e.preventDefault();
		}
	};

	const handleDisplayClick = (e: React.MouseEvent<HTMLDivElement>) => {
		console.log('[MotionText] Display click:', { id, clickCount });
		
		const currentTime = Date.now();
		const timeDiff = currentTime - lastClickTime;
		
		// Check if onChange function exists (scene is active)
		if (onChange) {
			e.stopPropagation();
			
			// Reset click count if too much time has passed (300ms)
			if (timeDiff > 300) {
				setClickCount(1);
			} else {
				setClickCount(prev => prev + 1);
			}
			
			setLastClickTime(currentTime);
			
			// Direct to edit mode on double click (no selected state)
			if (clickCount >= 1) {
				setIsEditing(true);
				setClickCount(0);
			}
		} else {
			// Scene is not active, allow click to bubble up for scene switching
			// Don't stop propagation
		}
	};

	return (
		<div style={{ position: "relative", width: "100%", height: "100%" }}>
			{/* Textarea for editing - only when isEditing */}
			{isEditing && (
				<textarea
					ref={textareaRef}
					defaultValue={localText}
					onChange={handleTextareaChange}
					onBlur={handleTextareaBlur}
					onKeyDown={handleTextareaKeyDown}
					style={{
						position: "absolute",
						top: 0,
						left: 0,
						width: "100%",
						height: "100%",
						border: "none",
						outline: "none",
						resize: "none",
						zIndex: 1001,
						overflow: "hidden",
						wordWrap: "break-word",
						whiteSpace: "pre-wrap",
						pointerEvents: "auto",
						userSelect: "text",
						cursor: "text",
						// Inherit all preset styles from the style prop
						...style,
						// Override some properties that might conflict with textarea
						background: style.backgroundColor || "transparent",
						// Ensure text color is visible
						color: style.color || "#000000",
					}}
					className="designcombo_textarea"
					data-text-id={id}
					placeholder="Type your text here..."
				/>
			)}

			{/* Display div - always render for background */}
			<div
				ref={displayRef}
				data-text-id={id}
				onClick={handleDisplayClick}
				style={{
					height: "100%",
					boxShadow: "none",
					outline: "none",
					...style,
					pointerEvents: isEditing ? "none" : "auto",
					whiteSpace: "normal",
					width: "100%",
					cursor: onChange ? "text" : "pointer", // Show text cursor only if editable
					userSelect: "text",
					opacity: isEditing ? 0 : 1,
				}}
				className="designcombo_textLayer"
				title={onChange ? "Double-click to edit" : ""}
			>
				{localText || content || "Text content"}
			</div>
		</div>
	);
};

export default TextLayer;
