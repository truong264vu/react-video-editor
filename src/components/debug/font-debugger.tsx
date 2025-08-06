"use client";

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';

interface FontInfo {
  family: string;
  status: 'loaded' | 'loading' | 'error' | 'not-found';
  url?: string;
  error?: string;
}

export function FontDebugger() {
  const [fonts, setFonts] = useState<FontInfo[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const checkFonts = async () => {
    setIsLoading(true);
    const fontList: FontInfo[] = [];

    try {
      // Get target element
      const targetElement = document.getElementById('motion-frame-capture');
      if (!targetElement) {
        console.error('Target element not found');
        return;
      }

      // Check all fonts in the element
      const walker = document.createTreeWalker(
        targetElement,
        NodeFilter.SHOW_ELEMENT
      );

      const usedFonts = new Set<string>();
      let node: HTMLElement | null = targetElement;
      
      while (node) {
        if (node.nodeType === Node.ELEMENT_NODE) {
          const computedStyle = window.getComputedStyle(node);
          const fontFamily = computedStyle.fontFamily;
          if (fontFamily && fontFamily !== 'initial') {
            const fonts = fontFamily.split(',').map(f => f.trim().replace(/['"]/g, ''));
            for (const font of fonts) {
              if (font && !font.includes('serif') && !font.includes('sans-serif') && !font.includes('monospace')) {
                usedFonts.add(font);
              }
            }
          }
        }
        node = walker.nextNode() as HTMLElement;
      }

      // Check each font
      for (const fontFamily of Array.from(usedFonts)) {
        const fontInfo: FontInfo = {
          family: fontFamily,
          status: 'not-found'
        };

        try {
          // Check if font is loaded via FontFace API
          const fontFace = Array.from(document.fonts).find(ff => 
            ff.family === fontFamily || ff.family.includes(fontFamily)
          );

          if (fontFace) {
            fontInfo.status = 'loaded';
            console.log(`✅ Font loaded: ${fontFamily}`);
          } else {
            // Try to load the font
            try {
              await document.fonts.load(`16px "${fontFamily}"`);
              fontInfo.status = 'loaded';
              console.log(`✅ Font loaded successfully: ${fontFamily}`);
            } catch (error) {
              fontInfo.status = 'error';
              fontInfo.error = error instanceof Error ? error.message : 'Unknown error';
              console.error(`❌ Failed to load font: ${fontFamily}`, error);
            }
          }
        } catch (error) {
          fontInfo.status = 'error';
          fontInfo.error = error instanceof Error ? error.message : 'Unknown error';
        }

        fontList.push(fontInfo);
      }

      setFonts(fontList);
    } catch (error) {
      console.error('Font checking failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status: FontInfo['status']) => {
    switch (status) {
      case 'loaded': return 'bg-green-500';
      case 'loading': return 'bg-yellow-500';
      case 'error': return 'bg-red-500';
      case 'not-found': return 'bg-gray-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusText = (status: FontInfo['status']) => {
    switch (status) {
      case 'loaded': return 'Loaded';
      case 'loading': return 'Loading';
      case 'error': return 'Error';
      case 'not-found': return 'Not Found';
      default: return 'Unknown';
    }
  };

  useEffect(() => {
    checkFonts();
  }, []);

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Font Debugger</span>
          <Button 
            onClick={checkFonts} 
            disabled={isLoading}
            size="sm"
          >
            {isLoading ? 'Checking...' : 'Refresh'}
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex items-center space-x-2">
            <span className="text-sm font-medium">Total Fonts:</span>
            <Badge variant="outline">{fonts.length}</Badge>
            <span className="text-sm text-muted-foreground">
              ({fonts.filter(f => f.status === 'loaded').length} loaded)
            </span>
          </div>

          <ScrollArea className="h-64">
            <div className="space-y-2">
              {fonts.map((font, index) => (
                <div 
                  key={index}
                  className="flex items-center justify-between p-2 border rounded"
                >
                  <div className="flex items-center space-x-2">
                    <div className={`w-2 h-2 rounded-full ${getStatusColor(font.status)}`} />
                    <span className="font-mono text-sm">{font.family}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline" className="text-xs">
                      {getStatusText(font.status)}
                    </Badge>
                    {font.error && (
                      <span className="text-xs text-red-500 max-w-32 truncate" title={font.error}>
                        {font.error}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>

          {fonts.length === 0 && (
            <div className="text-center text-muted-foreground py-8">
              No fonts detected. Make sure the target element exists.
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
} 