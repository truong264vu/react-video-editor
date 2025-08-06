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
  { name: 'Bangers', family: 'Bangers', postScript: 'Bangers-Regular', url: 'https://fonts.gstatic.com/s/bangers/v13/FeVQS0BTqb0h60ACL5la2bxii28.ttf' },
  { name: 'Bebas Neue', family: 'Bebas Neue', postScript: 'BebasNeue-Regular', url: 'https://fonts.gstatic.com/s/bebasneue/v2/JTUSjIg69CK48gW7PXooxW5rygbi49c.ttf' },
  { name: 'Chelsea Market', family: 'Chelsea Market', postScript: 'ChelseaMarket-Regular', url: 'https://fonts.gstatic.com/s/chelseamarket/v8/BCawqZsHqfr89WNP_IApC8tzKBhlLA4uKkWk.ttf' },
  { name: 'Anonymous Pro', family: 'Anonymous Pro', postScript: 'AnonymousPro-Regular', url: 'https://fonts.gstatic.com/s/anonymouspro/v14/rP2Bp2a15UIB7Un-bOeISG3pLlw89CH98Ko.ttf' },
];

export function FontDebugAdvanced() {
  const [selectedFont, setSelectedFont] = useState(TEST_FONTS[0]); // Default to Bangers
  const [testText, setTestText] = useState('Hello World! This is a test text with Bangers font.');
  const [fontSize, setFontSize] = useState(32);
  const [isRendered, setIsRendered] = useState(false);
  const [lastExportUrl, setLastExportUrl] = useState<string | null>(null);
  const [fontStatus, setFontStatus] = useState<string>('Not checked');
  const { captureMotionFrame, isExporting } = useDomToImageExport();

  // Render test text in motion-frame-capture
  useEffect(() => {
    const targetElement = document.getElementById('motion-frame-capture');
    if (!targetElement) {
      console.warn('Target element not found');
      return;
    }

    // Clear existing test content
    const existingTest = targetElement.querySelector('.font-debug-advanced');
    if (existingTest) {
      existingTest.remove();
    }

    // Create test element
    const testElement = document.createElement('div');
    testElement.className = 'font-debug-advanced';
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

    console.log('🎨 Font debug advanced rendered:', {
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

  const checkFontStatus = async () => {
    const targetElement = document.getElementById('motion-frame-capture');
    if (!targetElement) {
      setFontStatus('Target element not found');
      return;
    }

    const testElement = targetElement.querySelector('.font-debug-advanced');
    if (!testElement) {
      setFontStatus('Test element not found');
      return;
    }

    const computedStyle = window.getComputedStyle(testElement);
    const actualFontFamily = computedStyle.fontFamily;
    
    console.log('🔍 Advanced font status check:', {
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
      try {
        await document.fonts.load(`${fontSize}px "${selectedFont.family}"`);
        setFontStatus(`✅ Font "${selectedFont.family}" is loaded and ready`);
        toast.success(`Font "${selectedFont.family}" is loaded and ready`);
      } catch (error) {
        setFontStatus(`⚠️ Font "${selectedFont.family}" is not loaded`);
        toast.error(`Font "${selectedFont.family}" is not loaded`);
      }
    } else {
      setFontStatus('Font loading API not supported');
    }
  };

  const loadFontManually = async () => {
    try {
      setFontStatus('Loading font manually...');
      
      const fontFace = new FontFace(selectedFont.family, `url(${selectedFont.url})`);
      await fontFace.load();
      document.fonts.add(fontFace);
      
      setFontStatus(`✅ Font "${selectedFont.family}" loaded manually`);
      toast.success(`Font "${selectedFont.family}" loaded manually`);
      
      // Re-render the test element
      const targetElement = document.getElementById('motion-frame-capture');
      if (targetElement) {
        const testElement = targetElement.querySelector('.font-debug-advanced') as HTMLElement;
        if (testElement) {
          testElement.style.fontFamily = `"${selectedFont.family}", Arial, sans-serif`;
        }
      }
    } catch (error) {
      setFontStatus(`❌ Failed to load font: ${error}`);
      toast.error(`Failed to load font: ${error}`);
    }
  };

  const handleExport = async () => {
    if (!isRendered) {
      toast.error('Please wait for text to be rendered first');
      return;
    }

    try {
      console.log('🚀 Starting advanced export test...');
      
      const result = await captureMotionFrame({
        format: 'png',
        quality: 1.0,
        scale: 2,
        filename: `font-debug-${selectedFont.name.toLowerCase().replace(/\s+/g, '-')}`,
        waitForFonts: true,
        embedFonts: true,
        fontWaitTimeout: 15000 // 15 seconds timeout
      });

      if (result) {
        setLastExportUrl(result.url);
        toast.success(`Export completed! Font: ${selectedFont.name}`);
        console.log('✅ Advanced export completed successfully');
      } else {
        toast.error('Export failed');
      }
    } catch (error) {
      console.error('❌ Advanced export failed:', error);
      toast.error(`Export failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const debugFontElements = () => {
    const targetElement = document.getElementById('motion-frame-capture');
    if (!targetElement) {
      console.warn('Target element not found');
      return;
    }

    console.log('🎯 Motion frame element:', targetElement);
    console.log('📝 All text elements:', targetElement.querySelectorAll('*'));
    
    // Check all elements with font-family
    const allElements = targetElement.querySelectorAll('*');
    const fontElements: Array<{ element: Element; fontFamily: string }> = [];
    
    for (const element of allElements) {
      const style = window.getComputedStyle(element as HTMLElement);
      const fontFamily = style.fontFamily;
      if (fontFamily && fontFamily !== 'initial') {
        fontElements.push({ element, fontFamily });
      }
    }
    
    console.log('🔤 Elements with font-family:', fontElements);
    toast.info(`Found ${fontElements.length} elements with font-family`);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Advanced Font Debug</span>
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

          <div className="space-y-2">
            <Label>Font Status</Label>
            <div className="p-3 bg-gray-50 rounded-md">
              <code className="text-sm">{fontStatus}</code>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button onClick={checkFontStatus} variant="outline">
              Check Font Status
            </Button>
            <Button onClick={loadFontManually} variant="outline">
              Load Font Manually
            </Button>
            <Button onClick={debugFontElements} variant="outline">
              Debug Elements
            </Button>
            <Button 
              onClick={handleExport} 
              disabled={isExporting || !isRendered}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {isExporting ? 'Exporting...' : 'Export Test'}
            </Button>
          </div>

          <Separator />

          <div className="text-sm text-muted-foreground space-y-2">
            <p><strong>Current Font:</strong> {selectedFont.family}</p>
            <p><strong>PostScript:</strong> {selectedFont.postScript}</p>
            <p><strong>URL:</strong> <code className="text-xs break-all">{selectedFont.url}</code></p>
            <p><strong>CSS:</strong> <code>font-family: "{selectedFont.family}", Arial, sans-serif;</code></p>
          </div>
        </CardContent>
      </Card>

      {lastExportUrl && (
        <Card>
          <CardHeader>
            <CardTitle>Export Result</CardTitle>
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
                    link.download = `font-debug-${selectedFont.name.toLowerCase().replace(/\s+/g, '-')}.png`;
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