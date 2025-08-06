import { useState } from 'react';
import { toast } from 'sonner';
import domtoimage from 'dom-to-image';
import { useFontLoader } from './use-font-loader';

interface ExportImageOptions {
  format?: 'png' | 'jpeg' | 'webp';
  quality?: number;
  scale?: number;
  filename?: string;
  waitForFonts?: boolean;
  embedFonts?: boolean;
  fontWaitTimeout?: number;
}

interface ExportImageResult {
  url: string;
  blob: Blob;
}

export const useDomToImageExport = () => {
  const [isExporting, setIsExporting] = useState(false);
  const { prepareFontsForExport, isLoading: isFontLoading, getFontsInElement } = useFontLoader();

  // Get font data as base64 URL
  const getFontAsDataURL = async (fontUrl: string): Promise<string> => {
    try {
      const response = await fetch(fontUrl);
      const blob = await response.blob();
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
    } catch (error) {
      console.warn('Failed to fetch font:', fontUrl, error);
      return fontUrl; // Return original URL as fallback
    }
  };

  // Enhanced font embedding that includes all detected fonts
  const embedFonts = async (targetElement: HTMLElement): Promise<void> => {
    try {
      console.log('🔤 Embedding custom fonts...');
      
      // Get fonts used in the element
      const usedFonts = getFontsInElement(targetElement);
      console.log('🎯 Fonts to embed:', usedFonts);
      
      // Import font data to get URLs
      const { FONTS } = await import('@/features/editor/data/fonts');
      
      // Find all @font-face rules
      const fontRules: string[] = [];
      const processedFonts = new Set<string>();
      
      // First, process existing CSS @font-face rules
      for (const sheet of Array.from(document.styleSheets)) {
        try {
          const rules = sheet.cssRules || sheet.rules;
          if (!rules) continue;
          
          for (const rule of Array.from(rules)) {
            if (rule instanceof CSSFontFaceRule) {
              const fontFamily = rule.style.getPropertyValue('font-family').replace(/['"]/g, '');
              const src = rule.style.getPropertyValue('src');
              
              // Skip if already processed
              const fontWeight = rule.style.getPropertyValue('font-weight') || 'normal';
              const fontStyle = rule.style.getPropertyValue('font-style') || 'normal';
              const fontKey = `${fontFamily}-${fontWeight}-${fontStyle}`;
              
              if (processedFonts.has(fontKey)) continue;
              processedFonts.add(fontKey);
              
              console.log(`🔍 Processing CSS font: ${fontFamily} (${fontWeight}, ${fontStyle})`);
              
              // Extract URL from src
              const urlMatch = src.match(/url\(['"]?([^'"]*?)['"]?\)/);
              if (urlMatch?.[1]) {
                const fontUrl = urlMatch[1];
                
                // Skip if already a data URL
                if (fontUrl.startsWith('data:')) {
                  fontRules.push(rule.cssText);
                  console.log(`✅ Font already embedded: ${fontFamily}`);
                  continue;
                }
                
                // Convert to data URL
                try {
                  const dataURL = await getFontAsDataURL(fontUrl);
                  const newRule = rule.cssText.replace(urlMatch[0], `url("${dataURL}")`);
                  fontRules.push(newRule);
                  console.log(`✅ Embedded CSS font: ${fontFamily} from ${fontUrl}`);
                } catch (error) {
                  console.warn(`⚠️ Failed to embed CSS font ${fontFamily}:`, error);
                  fontRules.push(rule.cssText); // Use original rule as fallback
                }
              } else {
                // No URL found, use original rule
                fontRules.push(rule.cssText);
                console.log(`✅ Added CSS font rule: ${fontFamily}`);
              }
            }
          }
        } catch (error) {
          // Skip sheets we can't access (CORS)
          console.warn('Could not access stylesheet:', error);
        }
      }
      
      // Now, create @font-face rules for fonts loaded via FontFace API
      const fontFaceFonts = Array.from(document.fonts);
      for (const fontFace of fontFaceFonts) {
        const fontFamily = fontFace.family;
        
        // Check if this font is used in our element
        const isUsedFont = usedFonts.some(usedFont => 
          fontFamily.includes(usedFont) || usedFont.includes(fontFamily)
        );
        
        if (!isUsedFont) continue;
        
        // Skip if already processed
        const fontKey = `${fontFamily}-normal-normal`;
        if (processedFonts.has(fontKey)) continue;
        processedFonts.add(fontKey);
        
        console.log(`🔍 Processing FontFace font: ${fontFamily}`);
        
        // Try to find the font URL from our font data
        const fontData = FONTS.find(font => 
          font.family === fontFamily || 
          font.postScriptName === fontFamily ||
          font.fullName === fontFamily
        );
        
        if (fontData) {
          console.log(`📄 Found font data for ${fontFamily}:`, fontData);
          
          try {
            const dataURL = await getFontAsDataURL(fontData.url);
            const fontRule = `@font-face {
              font-family: "${fontData.family}";
              font-style: normal;
              font-weight: normal;
              src: url("${dataURL}") format("truetype");
            }`;
            
            fontRules.push(fontRule);
            console.log(`✅ Embedded font with URL: ${fontData.family} from ${fontData.url}`);
          } catch (error) {
            console.warn(`⚠️ Failed to embed font ${fontFamily} with URL:`, error);
            
            // Fallback to local reference
            const fallbackRule = `@font-face {
              font-family: "${fontFamily}";
              font-style: normal;
              font-weight: normal;
              src: local("${fontFamily}");
            }`;
            
            fontRules.push(fallbackRule);
            console.log(`✅ Added fallback font rule: ${fontFamily}`);
          }
        } else {
          // Create @font-face rule for FontFace fonts without URL
          const fontRule = `@font-face {
            font-family: "${fontFamily}";
            font-style: normal;
            font-weight: normal;
            src: local("${fontFamily}");
          }`;
          
          fontRules.push(fontRule);
          console.log(`✅ Added FontFace font rule: ${fontFamily}`);
        }
      }
      
      // Inject embedded fonts with higher priority
      if (fontRules.length > 0) {
        const style = document.createElement('style');
        style.id = 'dom-to-image-fonts';
        style.setAttribute('data-priority', 'high');
        
        // Add important declarations and ensure higher specificity
        const highPriorityRules = fontRules.map(rule => {
          return rule.replace(/}/g, ' !important;}');
        });
        
        style.textContent = highPriorityRules.join('\n');
        
        // Insert at the beginning of head for higher priority
        document.head.insertBefore(style, document.head.firstChild);
        
        console.log(`✅ Embedded ${fontRules.length} font rules with high priority`);
        
        // Wait longer for fonts to be processed and applied
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Force a reflow to ensure fonts are applied
        targetElement.offsetHeight;
      }
      
    } catch (error) {
      console.error('❌ Font embedding failed:', error);
    }
  };

  // Cleanup embedded fonts
  const cleanupEmbeddedFonts = (): void => {
    const embeddedStyle = document.getElementById('dom-to-image-fonts');
    if (embeddedStyle) {
      embeddedStyle.remove();
    }
  };

  const captureMotionFrame = async (options: ExportImageOptions = {}): Promise<ExportImageResult | null> => {
    const {
      format = 'png',
      quality = 0.9,
      scale = 2,
      filename = 'motion-frame',
      waitForFonts: shouldWaitForFonts = true,
      embedFonts: shouldEmbedFonts = true,
      fontWaitTimeout = 5000
    } = options;

    setIsExporting(true);

    try {
      const targetElement = document.getElementById('motion-frame-capture');
      
      if (!targetElement) {
        throw new Error('Motion frame element not found');
      }

      console.log('🎯 Capturing motion frame with dom-to-image...', {
        element: targetElement,
        dimensions: {
          width: targetElement.offsetWidth,
          height: targetElement.offsetHeight
        }
      });

      // Prepare fonts for export using the new font loader
      if (shouldWaitForFonts) {
        console.log('⏳ Preparing fonts for export...');
        await prepareFontsForExport(targetElement, {
          timeout: fontWaitTimeout,
          retryAttempts: 3,
          retryDelay: 1000
        });
      }

      // Embed fonts if requested
      if (shouldEmbedFonts) {
        await embedFonts(targetElement);
      }

      // Additional wait after font operations for DOM to stabilize
      await new Promise(resolve => setTimeout(resolve, 500));

      // Configure dom-to-image options with better font handling
      const domOptions = {
        quality: quality,
        bgcolor: '#ffffff',
        width: targetElement.offsetWidth * scale,
        height: targetElement.offsetHeight * scale,
        style: {
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
          // Force font rendering
          fontDisplay: 'block',
          textRendering: 'optimizeLegibility'
        },
        // Important for font rendering - don't cache to ensure fresh render
        cacheBust: true,
        // Skip problematic elements
        filter: (node: HTMLElement) => {
          // Skip script tags and other problematic elements
          if (node.tagName === 'SCRIPT') return false;
          if (node.tagName === 'NOSCRIPT') return false;
          return true;
        },
        // Ensure fonts are rendered
        onclone: (clonedDoc: Document, element: HTMLElement) => {
          // Re-apply font styles to cloned document
          const clonedHead = clonedDoc.head;
          const originalFontStyles = document.getElementById('dom-to-image-fonts');
          
          if (originalFontStyles) {
            const clonedFontStyles = originalFontStyles.cloneNode(true);
            clonedHead.insertBefore(clonedFontStyles, clonedHead.firstChild);
            console.log('🔄 Re-applied font styles to cloned document');
          }
          
          // Force font loading in cloned document
          if (clonedDoc.fonts?.ready) {
            return clonedDoc.fonts.ready.then(() => {
              console.log('✅ Fonts ready in cloned document');
              return new Promise(resolve => setTimeout(resolve, 300));
            });
          }
          
          return Promise.resolve();
        }
      };

      // Capture with appropriate format
      let dataUrl: string;
      
      if (format === 'png') {
        dataUrl = await domtoimage.toPng(targetElement, domOptions);
      } else if (format === 'jpeg') {
        dataUrl = await domtoimage.toJpeg(targetElement, domOptions);
      } else {
        // Default to PNG
        dataUrl = await domtoimage.toPng(targetElement, domOptions);
      }

      console.log('✅ Image captured successfully');

      // Convert data URL to blob
      const response = await fetch(dataUrl);
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);

      toast.success(`Frame captured successfully as ${format.toUpperCase()}`);
      
      return { url, blob };

    } catch (error) {
      console.error('❌ Capture failed:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to capture frame');
      return null;
    } finally {
      // Cleanup
      cleanupEmbeddedFonts();
      setIsExporting(false);
    }
  };

  const downloadFrame = async (options: ExportImageOptions = {}) => {
    const result = await captureMotionFrame(options);
    
    if (result) {
      const { blob, url } = result;
      const { format = 'png', filename = 'motion-frame' } = options;
      
      // Create download link
      const link = document.createElement('a');
      link.href = url;
      link.download = `${filename}.${format}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      // Cleanup
      URL.revokeObjectURL(url);
    }
  };

  return {
    captureMotionFrame,
    downloadFrame,
    isExporting: isExporting || isFontLoading
  };
};