import React from "react";
import { IImage, ITrackItem, IText } from "@designcombo/types";
import { Image, Text } from "./items";
import { SequenceItemOptions } from "./base-sequence";

export const SequenceItem: Record<
	string,
	(item: ITrackItem, options: SequenceItemOptions) => React.JSX.Element
> = {
	text: (item, options) => Text({ item: item as IText, options }),
	image: (item, options) => Image({ item: item as IImage, options }),
};
