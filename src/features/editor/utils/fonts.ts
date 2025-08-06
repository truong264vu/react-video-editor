import { ICompactFont, IFont } from "../interfaces/editor";
import { groupBy } from "lodash";

export const loadFonts = (fonts: { name: string; url: string }[]) => {
	const promisesList = fonts.map((font) => {
		return new FontFace(font.name, `url(${font.url})`)
			.load()
			.catch((err) => err);
	});
	return new Promise((resolve, reject) => {
		Promise.all(promisesList)
			.then((res) => {
				for (const uniqueFont of res) {
					if (uniqueFont?.family) {
						document.fonts.add(uniqueFont);
						console.log(`✅ Font loaded: ${uniqueFont.family}`);
						resolve(true);
					}
				}
			})
			.catch((err) => reject(err));
	});
};

// Enhanced font loading with better error handling
export const loadFontWithFallback = async (font: { name: string; url: string; family?: string }) => {
	try {
		// Try to load with postScriptName first
		const fontFace = new FontFace(font.name, `url(${font.url})`);
		await fontFace.load();
		document.fonts.add(fontFace);
		console.log(`✅ Font loaded with postScriptName: ${font.name}`);
		return fontFace;
	} catch (error) {
		console.warn(`⚠️ Failed to load font with postScriptName ${font.name}:`, error);
		
		// Try with family name as fallback
		if (font.family && font.family !== font.name) {
			try {
				const fallbackFontFace = new FontFace(font.family, `url(${font.url})`);
				await fallbackFontFace.load();
				document.fonts.add(fallbackFontFace);
				console.log(`✅ Font loaded with family name: ${font.family}`);
				return fallbackFontFace;
			} catch (fallbackError) {
				console.error(`❌ Failed to load font with family name ${font.family}:`, fallbackError);
				throw fallbackError;
			}
		}
		
		throw error;
	}
};

const findDefaultFont = (fonts: IFont[]): IFont => {
	const regularFont = fonts.find((font) =>
		font.fullName.toLowerCase().includes("regular"),
	);
	return regularFont ? regularFont : fonts[0];
};

export const getCompactFontData = (fonts: IFont[]): ICompactFont[] => {
	const compactFontsMap: { [key: string]: ICompactFont } = {};
	// lodash groupby
	const fontsGroupedByFamily = groupBy(fonts, (font) => font.family);
	for (const family of Object.keys(fontsGroupedByFamily)) {
		const fontsInFamily = fontsGroupedByFamily[family];
		const defaultFont = findDefaultFont(fontsInFamily);
		const compactFont: ICompactFont = {
			family: family,
			styles: fontsInFamily,
			default: defaultFont,
		};
		compactFontsMap[family] = compactFont;
	}
	return Object.values(compactFontsMap);
};
