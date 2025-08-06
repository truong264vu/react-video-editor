"use client";

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useDomToImageExport } from '@/hooks/use-html2canvas-export';
import { toast } from 'sonner';

const TEST_FONTS = [
  { name: 'Anonymous Pro', family: 'Anonymous Pro', postScript: 'AnonymousPro-Regular' },
  { name: 'Bebas Neue', family: 'Bebas Neue', postScript: 'BebasNeue-Regular' },
  { name: 'Bangers', family: 'Bangers', postScript: 'Bangers-Regular' },
  { name: 'Cabin Condensed', family: 'Cabin Condensed', postScript: 'CabinCondensed-Medium' },
  { name: 'Chelsea Market', family: 'Chelsea Market', postScript: 'ChelseaMarket-Regular' },
  { name: 'Arial', family: 'Arial', postScript: 'Arial' },
  { name: 'Times New Roman', family: 'Times New Roman', postScript: 'TimesNewRoman' },
];

export function ExportWithFontTest() {
  const [selectedFont, setSelectedFont] = useState(TEST_FONTS[4]); // Default to Chelsea Market
  const [testText, setTestText] = useState('Hello World! This is a test text with custom font.');
  const [fontSize, setFontSize] = useState(32);
  const [isRendered, setIsRendered] = useState(false);
  const [lastExportUrl, setLastExportUrl] = useState<string | null>(null);
  const { captureMotionFrame, isExporting } = useDomToImageExport();

  // Render test text in motion-frame-capture
  useEffect(() => {
    const targetElement = document.getElementById('motion-frame-capture');
    if (!targetElement) {
      console.warn('Target element not found');
      return;
    }

    // Clear existing test content
    const existingTest = targetElement.querySelector('.export-font-test');
    if (existingTest) {
      existingTest.remove();
    }

    // Create test element
    const testElement = document.createElement('div');
    testElement.className = 'export-font-test';
    testElement.style.cssText = `
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      font-family: "${selectedFont.family}", Arial, sans-serif;
      font-size: ${fontSize}px;
      color: #000;
      background: rgba(255, 255, 255, 0.95);
      padding: 30px;
      border-radius: 12px;
      z-index: 1000;
      text-align: center;
      white-space: pre-wrap;
      word-wrap: break-word;
      max-width: 80%;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
      border: 2px solid #e5e7eb;
    `;
    testElement.textContent = testText;

    targetElement.appendChild(testElement);
    setIsRendered(true);

    console.log('🎨 Export font test rendered:', {
      font: selectedFont,
      text: testText,
      fontSize,
      element: testElement
    });

    return () => {
      if (testElement.parentNode) {
        testElement.parentNode.removeChild(testElement);
      }
    };
  }, [selectedFont, testText, fontSize]);

  const handleExport = async () => {
    if (!isRendered) {
      toast.error('Please wait for text to be rendered first');
      return;
    }

    try {
      console.log('🚀 Starting export with font test...');
      
      const result = await captureMotionFrame({
        format: 'png',
        quality: 1.0,
        scale: 2,
        filename: `font-test-${selectedFont.name.toLowerCase().replace(/\s+/g, '-')}`,
        waitForFonts: true,
        embedFonts: true,
        fontWaitTimeout: 10000 // 10 seconds timeout
      });

      if (result) {
        setLastExportUrl(result.url);
        toast.success(`Export completed! Font: ${selectedFont.name}`);
        console.log('✅ Export completed successfully');
      } else {
        toast.error('Export failed');
      }
    } catch (error) {
      console.error('❌ Export failed:', error);
      toast.error(`Export failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const checkFontStatus = () => {
    const targetElement = document.getElementById('motion-frame-capture');
    if (!targetElement) {
      console.warn('Target element not found');
      return;
    }

    const testElement = targetElement.querySelector('.export-font-test');
    if (!testElement) {
      console.warn('Test element not found');
      return;
    }

    const computedStyle = window.getComputedStyle(testElement);
    const actualFontFamily = computedStyle.fontFamily;
    
    console.log('🔍 Font status check:', {
      expected: selectedFont.family,
      actual: actualFontFamily,
      isMatch: actualFontFamily.includes(selectedFont.family),
      computedStyle: {
        fontFamily: actualFontFamily,
        fontSize: computedStyle.fontSize,
        fontWeight: computedStyle.fontWeight,
        fontStyle: computedStyle.fontStyle
      }
    });

    // Check if font is loaded
    if (document.fonts) {
      document.fonts.load(`${fontSize}px "${selectedFont.family}"`).then(() => {
        console.log(`✅ Font "${selectedFont.family}" is loaded`);
        toast.success(`Font "${selectedFont.family}" is loaded and ready`);
      }).catch(() => {
        console.warn(`⚠️ Font "${selectedFont.family}" is not loaded`);
        toast.error(`Font "${selectedFont.family}" is not loaded`);
      });
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Export with Font Test</span>
            {isRendered && (
              <Badge variant="secondary" className="animate-pulse">
                Rendered
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="font-select">Select Font</Label>
              <Select value={selectedFont.name} onValueChange={(value) => {
                const font = TEST_FONTS.find(f => f.name === value);
                if (font) setSelectedFont(font);
              }}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TEST_FONTS.map((font) => (
                    <SelectItem key={font.name} value={font.name}>
                      {font.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="font-size">Font Size</Label>
              <Input
                id="font-size"
                type="number"
                value={fontSize}
                onChange={(e) => setFontSize(Number(e.target.value))}
                min="12"
                max="72"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="test-text">Test Text</Label>
            <Input
              id="test-text"
              value={testText}
              onChange={(e) => setTestText(e.target.value)}
              placeholder="Enter text to test..."
            />
          </div>

          <div className="flex space-x-2">
            <Button onClick={checkFontStatus} variant="outline">
              Check Font Status
            </Button>
            <Button 
              onClick={handleExport} 
              disabled={isExporting || !isRendered}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {isExporting ? 'Exporting...' : 'Export with Font'}
            </Button>
          </div>

          <div className="text-sm text-muted-foreground">
            <p><strong>Current Font:</strong> {selectedFont.family}</p>
            <p><strong>PostScript:</strong> {selectedFont.postScript}</p>
            <p><strong>CSS:</strong> <code>font-family: "{selectedFont.family}", Arial, sans-serif;</code></p>
          </div>
        </CardContent>
      </Card>

      {lastExportUrl && (
        <Card>
          <CardHeader>
            <CardTitle>Last Export Result</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <img 
                src={lastExportUrl} 
                alt="Exported result" 
                className="max-w-full h-auto border rounded-lg shadow-sm"
              />
              <div className="flex space-x-2">
                <Button 
                  onClick={() => {
                    const link = document.createElement('a');
                    link.href = lastExportUrl;
                    link.download = `font-test-${selectedFont.name.toLowerCase().replace(/\s+/g, '-')}.png`;
                    link.click();
                  }}
                  variant="outline"
                  size="sm"
                >
                  Download
                </Button>
                <Button 
                  onClick={() => setLastExportUrl(null)}
                  variant="outline"
                  size="sm"
                >
                  Clear
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
} 