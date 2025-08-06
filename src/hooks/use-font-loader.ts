import { useState, useCallback } from 'react';

interface FontInfo {
  family: string;
  url?: string;
  weight?: string;
  style?: string;
}

interface FontLoadingOptions {
  timeout?: number;
  retryAttempts?: number;
  retryDelay?: number;
}

// Comprehensive font mapping from postScriptName to family name
const FONT_MAPPING: Record<string, string> = {
  // Anonymous Pro
  'AnonymousPro-Regular': 'Anonymous Pro',
  'AnonymousPro-Bold': 'Anonymous Pro',
  'AnonymousPro-Italic': 'Anonymous Pro',
  'AnonymousPro-BoldItalic': 'Anonymous Pro',
  
  // Bebas Neue
  'BebasNeue-Regular': 'Bebas Neue',
  
  // Bangers
  'Bangers-Regular': 'Bangers',
  'Bangers': 'Bangers',
  
  // Cabin Condensed
  'CabinCondensed-Medium': 'Cabin Condensed',
  'CabinCondensed-Regular': 'Cabin Condensed',
  'CabinCondensed-Bold': 'Cabin Condensed',
  
  // Chelsea Market
  'ChelseaMarket-Regular': 'Chelsea Market',
  
  // System fonts
  'Arial': 'Arial',
  'TimesNewRoman': 'Times New Roman',
  'Times New Roman': 'Times New Roman',
  'Helvetica': 'Helvetica',
  'Georgia': 'Georgia',
  'Verdana': 'Verdana',
  'Courier New': 'Courier New',
  'CourierNew': 'Courier New',
  
  // Next.js fonts
  'Geist': 'Geist',
  'Geist Mono': 'Geist Mono',
  'Outfit': 'Outfit',
  
  // Fallbacks
  'serif': 'serif',
  'sans-serif': 'sans-serif',
  'monospace': 'monospace',
  'cursive': 'cursive',
  'fantasy': 'fantasy'
};

export const useFontLoader = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [loadedFonts, setLoadedFonts] = useState<Set<string>>(new Set());

  // Get proper font family name
  const getFontFamilyName = useCallback((fontName: string): string => {
    // Check if it's a postScriptName and map to family name
    if (FONT_MAPPING[fontName]) {
      return FONT_MAPPING[fontName];
    }
    
    // If it looks like a postScriptName (contains hyphen), try to convert
    if (fontName.includes('-')) {
      // Convert "FontName-Style" to "Font Name"
      const baseName = fontName.split('-')[0];
      // Add spaces before capital letters
      const familyName = baseName.replace(/([A-Z])/g, ' $1').trim();
      return familyName;
    }
    
    return fontName;
  }, []);

  // Preload fonts from CSS @font-face rules
  const preloadFontsFromCSS = useCallback(async (): Promise<string[]> => {
    const fontUrls: string[] = [];
    
    try {
      for (const sheet of Array.from(document.styleSheets)) {
        try {
          const rules = sheet.cssRules || sheet.rules;
          if (!rules) continue;
          
          for (const rule of Array.from(rules)) {
            if (rule instanceof CSSFontFaceRule) {
              const src = rule.style.getPropertyValue('src');
              const urlMatch = src.match(/url\(['"]?([^'"]*?)['"]?\)/);
              if (urlMatch?.[1] && !urlMatch[1].startsWith('data:')) {
                fontUrls.push(urlMatch[1]);
              }
            }
          }
        } catch (error) {
          // Skip CORS-protected stylesheets
          console.warn('Could not access stylesheet:', error);
        }
      }
    } catch (error) {
      console.error('Error preloading fonts from CSS:', error);
    }
    
    return fontUrls;
  }, []);

  // Load fonts using FontFace API
  const loadFontsWithFontFace = useCallback(async (
    fonts: FontInfo[],
    options: FontLoadingOptions = {}
  ): Promise<void> => {
    const { timeout = 10000, retryAttempts = 3, retryDelay = 1000 } = options;
    
    setIsLoading(true);
    
    try {
      const loadPromises = fonts.map(async (font) => {
        let lastError: Error | null = null;
        
        for (let attempt = 1; attempt <= retryAttempts; attempt++) {
          try {
            if (font.url) {
              // Load from URL
              const response = await fetch(font.url);
              if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
              }
              
              const arrayBuffer = await response.arrayBuffer();
              const fontFace = new FontFace(font.family, arrayBuffer);
              await fontFace.load();
              document.fonts.add(fontFace);
              
              setLoadedFonts(prev => new Set(prev).add(font.family));
              console.log(`✅ Font loaded: ${font.family} (attempt ${attempt})`);
              return;
            }
            
            // Try to load from system fonts
            await document.fonts.load(`16px "${font.family}"`);
            setLoadedFonts(prev => new Set(prev).add(font.family));
            console.log(`✅ System font loaded: ${font.family} (attempt ${attempt})`);
            return;
          } catch (error) {
            lastError = error instanceof Error ? error : new Error('Unknown error');
            console.warn(`⚠️ Font load attempt ${attempt} failed for ${font.family}:`, error);
            
            if (attempt < retryAttempts) {
              await new Promise(resolve => setTimeout(resolve, retryDelay));
            }
          }
        }
        
        throw lastError || new Error(`Failed to load font: ${font.family}`);
      });
      
      // Wait for all fonts with timeout
      await Promise.race([
        Promise.allSettled(loadPromises),
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Font loading timeout')), timeout)
        )
      ]);
      
    } catch (error) {
      console.error('❌ Font loading failed:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Wait for all fonts to be ready
  const waitForFontsReady = useCallback(async (timeout = 5000): Promise<void> => {
    return new Promise((resolve) => {
      if (document.fonts?.ready) {
        // Wait for fonts to be ready
        document.fonts.ready.then(() => {
          console.log('✅ All fonts ready');
          
          // Additional wait to ensure fonts are fully rendered
          setTimeout(() => {
            console.log('✅ Font rendering completed');
            resolve();
          }, 800); // Increased from 500ms to 800ms
        });
        
        // Timeout fallback - increased timeout
        setTimeout(() => {
          console.warn('⚠️ Font ready timeout, proceeding anyway...');
          resolve();
        }, timeout + 2000); // Add extra 2 seconds buffer
      } else {
        // Fallback for browsers without font loading API
        console.warn('⚠️ Font loading API not supported, using timeout fallback');
        setTimeout(resolve, Math.min(timeout, 2000)); // Increased fallback timeout
      }
    });
  }, []);

  // Get fonts used in a specific element
  const getFontsInElement = useCallback((element: HTMLElement): string[] => {
    const usedFonts = new Set<string>();
    const walker = document.createTreeWalker(
      element,
      NodeFilter.SHOW_ELEMENT
    );
    
    let node: HTMLElement | null = element;
    while (node) {
      if (node.nodeType === Node.ELEMENT_NODE) {
        const computedStyle = window.getComputedStyle(node);
        const fontFamily = computedStyle.fontFamily;
        if (fontFamily && fontFamily !== 'initial') {
          const fonts = fontFamily.split(',').map(f => f.trim().replace(/['"]/g, ''));
          for (const font of fonts) {
            if (font && !font.includes('serif') && !font.includes('sans-serif') && !font.includes('monospace')) {
              // Convert to proper family name
              const familyName = getFontFamilyName(font);
              usedFonts.add(familyName);
            }
          }
        }
      }
      node = walker.nextNode() as HTMLElement;
    }
    
    return Array.from(usedFonts);
  }, [getFontFamilyName]);

  // Comprehensive font loading for export
  const prepareFontsForExport = useCallback(async (
    targetElement: HTMLElement,
    options: FontLoadingOptions = {}
  ): Promise<void> => {
    try {
      console.log('🎯 Preparing fonts for export...');
      
      // 1. Get fonts used in the element
      const usedFonts = getFontsInElement(targetElement);
      console.log('🔤 Fonts detected:', usedFonts);
      
      if (usedFonts.length === 0) {
        console.log('ℹ️ No custom fonts detected, skipping font preparation');
        return;
      }
      
      // 2. Preload fonts from CSS
      const cssFontUrls = await preloadFontsFromCSS();
      console.log('📄 CSS font URLs found:', cssFontUrls);
      
      // 3. Create font info objects with proper family names
      const fontsToLoad: FontInfo[] = usedFonts.map(family => ({
        family,
        // Try to find URL from CSS
        url: cssFontUrls.find(url => {
          const urlLower = url.toLowerCase();
          const familyLower = family.toLowerCase();
          return urlLower.includes(familyLower.replace(/\s+/g, '')) || 
                 familyLower.includes(urlLower.split('/').pop()?.split('.')[0] || '');
        })
      }));
      
      // 4. Load fonts
      await loadFontsWithFontFace(fontsToLoad, options);
      
      // 5. Wait for fonts to be ready
      await waitForFontsReady(options.timeout);
      
      console.log('✅ Font preparation completed');
      
    } catch (error) {
      console.error('❌ Font preparation failed:', error);
      throw error;
    }
  }, [getFontsInElement, preloadFontsFromCSS, loadFontsWithFontFace, waitForFontsReady]);

  return {
    isLoading,
    loadedFonts: Array.from(loadedFonts),
    prepareFontsForExport,
    loadFontsWithFontFace,
    waitForFontsReady,
    getFontsInElement,
    getFontFamilyName
  };
}; 