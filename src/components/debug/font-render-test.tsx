"use client";

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';

const TEST_FONTS = [
  { name: 'Anonymous Pro', family: 'Anonymous Pro', postScript: 'AnonymousPro-Regular' },
  { name: 'Bebas Neue', family: 'Bebas Neue', postScript: 'BebasNeue-Regular' },
  { name: 'Bangers', family: 'Bangers', postScript: 'Bangers-Regular' },
  { name: 'Cabin Condensed', family: 'Cabin Condensed', postScript: 'CabinCondensed-Medium' },
  { name: 'Arial', family: 'Arial', postScript: 'Arial' },
  { name: 'Times New Roman', family: 'Times New Roman', postScript: 'TimesNewRoman' },
];

export function FontRenderTest() {
  const [selectedFont, setSelectedFont] = useState(TEST_FONTS[1]); // Default to Bebas Neue
  const [testText, setTestText] = useState('Hello World! This is a test text.');
  const [fontSize, setFontSize] = useState(24);
  const [isRendered, setIsRendered] = useState(false);

  // Render test text in motion-frame-capture
  useEffect(() => {
    const targetElement = document.getElementById('motion-frame-capture');
    if (!targetElement) {
      console.warn('Target element not found');
      return;
    }

    // Clear existing test content
    const existingTest = targetElement.querySelector('.font-render-test');
    if (existingTest) {
      existingTest.remove();
    }

    // Create test element
    const testElement = document.createElement('div');
    testElement.className = 'font-render-test';
    testElement.style.cssText = `
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      font-family: "${selectedFont.family}", Arial, sans-serif;
      font-size: ${fontSize}px;
      color: #000;
      background: rgba(255, 255, 255, 0.9);
      padding: 20px;
      border-radius: 8px;
      z-index: 1000;
      text-align: center;
      white-space: pre-wrap;
      word-wrap: break-word;
      max-width: 80%;
    `;
    testElement.textContent = testText;

    targetElement.appendChild(testElement);
    setIsRendered(true);

    console.log('🎨 Font render test:', {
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

  const checkFontStatus = () => {
    const targetElement = document.getElementById('motion-frame-capture');
    if (!targetElement) {
      console.warn('Target element not found');
      return;
    }

    const testElement = targetElement.querySelector('.font-render-test');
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
      }).catch(() => {
        console.warn(`⚠️ Font "${selectedFont.family}" is not loaded`);
      });
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Font Render Test</span>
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
                min="8"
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
            <Button onClick={() => {
              const targetElement = document.getElementById('motion-frame-capture');
              if (targetElement) {
                console.log('🎯 Motion frame element:', targetElement);
                console.log('📝 All text elements:', targetElement.querySelectorAll('*'));
              }
            }} variant="outline">
              Debug Elements
            </Button>
          </div>

          <div className="text-sm text-muted-foreground">
            <p><strong>Current Font:</strong> {selectedFont.family}</p>
            <p><strong>PostScript:</strong> {selectedFont.postScript}</p>
            <p><strong>CSS:</strong> <code>font-family: "{selectedFont.family}", Arial, sans-serif;</code></p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
} 