import { IText } from "@designcombo/types";
import { BaseSequence, SequenceItemOptions } from "../base-sequence";
import { calculateTextStyles } from "../styles";
import MotionText from "../motion-text";

export default function Text({
	item,
	options,
}: {
	item: IText;
	options: SequenceItemOptions;
}) {
	const { handleTextChange, onTextBlur, fps, editableTextId } = options;
	const { id, details, animations } = item as IText;

	const isEditable = editableTextId === id;
	
	// Debug logging
	if (editableTextId) {
		console.log('Text component debug:', {
			id,
			editableTextId,
			isEditable,
			text: `${details.text?.substring(0, 20)}...`
		});
	}

	const children = (
		<MotionText
			key={id}
			id={id}
			content={details.text}
			editable={isEditable}
			onChange={handleTextChange}
			onBlur={onTextBlur}
			style={calculateTextStyles(details)}
		/>
	);
	return BaseSequence({ item, options, children });
}
