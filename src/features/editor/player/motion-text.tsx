import { useEffect, useRef, useState } from "react";
import { ITextDetails } from "@designcombo/types";

const TextLayer: React.FC<{
	id: string;
	content: string;
	onChange?: (id: string, content: string) => void;
	onBlur?: (id: string, content: string) => void;
	style?: React.CSSProperties;
	editable?: boolean;
}> = ({ id, content, editable, style = {}, onChange, onBlur }) => {
	const [data, setData] = useState(content);
	const divRef = useRef<HTMLDivElement>(null);
	const textareaRef = useRef<HTMLTextAreaElement>(null);

	// Debug logging for editable state
	useEffect(() => {
		console.log('MotionText editable state changed:', {
			id,
			editable,
			content: `${content?.substring(0, 20)}...`,
			data: `${data?.substring(0, 20)}...`
		});
	}, [editable, id, content, data]);

	useEffect(() => {
		if (editable && divRef.current) {
			const element = divRef.current;
			
			// Update data when entering edit mode
			setData(content);
			
			// Force contentEditable to be true
			element.contentEditable = 'true';
			
			// Use a small delay to ensure element is fully rendered
			setTimeout(() => {
				if (divRef.current) {
					divRef.current.focus();
					
					// Move cursor to the end of text instead of selecting all
					const selection = window.getSelection();
					const range = document.createRange();
					range.selectNodeContents(divRef.current);
					range.collapse(false); // Collapse to end
					selection?.removeAllRanges();
					selection?.addRange(range);
				}
				
				// Also focus textarea if available
				if (textareaRef.current) {
					console.log('Focusing textarea for:', id);
					textareaRef.current.focus();
					textareaRef.current.setSelectionRange(
						textareaRef.current.value.length,
						textareaRef.current.value.length
					);
				} else {
					console.log('Textarea ref not available for:', id);
				}
			}, 10);
		} else if (divRef.current) {
			// Force contentEditable to be false when not editable
			divRef.current.contentEditable = 'false';
			const selection = window.getSelection();
			selection?.removeAllRanges();
		}
	}, [editable, content, id]);

	useEffect(() => {
		if (data !== content && !editable) {
			setData(content);
		}
	}, [content, editable, data]);

	// Update data when content changes and we're not editing
	useEffect(() => {
		if (!editable) {
			setData(content);
		}
	}, [content, editable]);

	// Ensure data is always in sync with content
	useEffect(() => {
		// If we're not editing and content has changed, update data
		if (!editable && content !== data) {
			console.log('Updating data from content:', { id, content, data });
			setData(content);
		}
	}, [content, editable, data, id]);

	// Sync data with content when entering edit mode
	useEffect(() => {
		if (editable) {
			console.log('Syncing data with content for edit mode:', { id, content, data });
			setData(content);
		}
	}, [editable, content, id]);

	// Immediate sync when content changes
	useEffect(() => {
		console.log('Content prop changed:', { id, content, data, editable });
		if (content !== data) {
			setData(content);
		}
	}, [content, id]);
	// Function to move caret to the end
	const moveCaretToEnd = () => {
		if (divRef.current) {
			const selection = window.getSelection();
			const range = document.createRange();
			range.selectNodeContents(divRef.current);
			range.collapse(false); // Collapse the range to the end of the content
			selection?.removeAllRanges();
			selection?.addRange(range);
		}
	};

	// OnClick handler to move caret if all text is selected
	const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
		e.stopPropagation();
		
		// If element is not editable but should be, force it to be editable
		if (!editable && divRef.current) {
			const currentEditableTextId = document.querySelector('[data-text-id]')?.getAttribute('data-text-id');
			if (currentEditableTextId === id) {
				console.log('Force enabling edit mode for:', id);
				divRef.current.contentEditable = 'true';
				divRef.current.focus();
			}
		}
		
		// Force enable editing if element is clicked and should be editable
		if (editable && divRef.current) {
			console.log('Force enabling editing for clicked element:', id);
			divRef.current.contentEditable = 'true';
			divRef.current.style.pointerEvents = 'auto';
			divRef.current.style.userSelect = 'text';
			divRef.current.style.cursor = 'text';
			divRef.current.focus();
		}
		
		const selection = window.getSelection();
		const element = divRef.current;

		if (selection?.rangeCount && element) {
			const range = selection.getRangeAt(0);
			if (range.endOffset - range.startOffset === element.textContent?.length) {
				// All text is selected, move caret to the end
				moveCaretToEnd();
			}
		}
	};
	return (
		<>
			{/* Fallback textarea for better editing experience */}
			{editable && (
				<textarea
					ref={textareaRef}
					value={data || content}
					onChange={(e) => {
						const newValue = e.target.value;
						console.log('Textarea onChange:', { id, newValue });
						setData(newValue);
						onChange?.(id, newValue);
						
						// Also update the div content immediately
						if (divRef.current) {
							divRef.current.innerText = newValue;
						}
					}}
					onBlur={(e) => {
						const newValue = e.target.value;
						console.log('Textarea onBlur:', { id, newValue });
						setData(newValue);
						onBlur?.(id, newValue);
						
						// Also update the div content immediately
						if (divRef.current) {
							divRef.current.innerText = newValue;
						}
					}}
					onFocus={() => {
						console.log('Textarea focused:', id);
					}}
					style={{
						position: "absolute",
						top: 0,
						left: 0,
						width: "100%",
						height: "100%",
						background: "transparent",
						border: "none",
						outline: "none",
						resize: "none",
						fontFamily: style.fontFamily || "inherit",
						fontSize: style.fontSize || "inherit",
						fontWeight: style.fontWeight || "inherit",
						color: style.color || "inherit",
						textAlign: style.textAlign || "inherit",
						lineHeight: style.lineHeight || "inherit",
						letterSpacing: style.letterSpacing || "inherit",
						zIndex: 1001,
						overflow: "hidden",
						wordWrap: "break-word",
						whiteSpace: "pre-wrap",
						// Ensure textarea is always visible and interactive
						pointerEvents: "auto",
						userSelect: "text",
						cursor: "text",
					}}
					className="designcombo_textarea"
				/>
			)}
			
			{/* Original div for display */}
			<div
				data-text-id={id}
				ref={divRef}
				contentEditable={editable}
				onClick={handleClick}
				onInput={(ev) => {
					// Get plain text content
					const plainText = (ev.target as any).innerText || (ev.target as any).textContent || "";
					console.log('MotionText onInput:', { id, plainText });
					setData(plainText); // Update local state immediately
					onChange?.(id, plainText);
				}}
				onBlur={(ev) => {
					// Get plain text content
					const plainText = (ev.target as any).innerText || (ev.target as any).textContent || "";
					console.log('MotionText onBlur:', { id, plainText });
					setData(plainText); // Update local state immediately
					onBlur?.(id, plainText);
				}}
				onFocus={() => {
					// Ensure element is properly focused
					if (editable && divRef.current) {
						console.log('Text element focused:', id);
						// Force contentEditable to be true
						divRef.current.contentEditable = 'true';
						// Force pointer events
						divRef.current.style.pointerEvents = 'auto';
						// Force user-select
						divRef.current.style.userSelect = 'text';
						// Force cursor
						divRef.current.style.cursor = 'text';
					}
				}}
				onKeyDown={(e) => {
					// Ensure editing works on keydown
					if (editable && divRef.current) {
						console.log('Key pressed on editable text:', e.key);
						// Force contentEditable to be true
						divRef.current.contentEditable = 'true';
						// Allow default behavior
						return;
					}
				}}
				style={{
					height: "100%",
					boxShadow: "none",
					outline: "none",
					...style,
					pointerEvents: editable ? "auto" : "none",
					whiteSpace: "normal",
					width: "100%",
					cursor: editable ? "text" : "default",
					userSelect: editable ? "text" : "none",
					// Force these styles when editable
					...(editable && {
						position: "relative",
						zIndex: 1000,
						backgroundColor: "transparent",
						border: "none",
						resize: "none",
						overflow: "visible",
					}),
				}}
				suppressContentEditableWarning
				className="designcombo_textLayer"
			>
				{/* Always show the current text content with fallback */}
				{data || content || "Text content"}
			</div>
		</>
	);
};

export default TextLayer;
