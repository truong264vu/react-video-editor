"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';

const TEST_FONTS = [
  { name: 'Anonymous Pro', family: 'Anonymous Pro', postScript: 'AnonymousPro-Regular' },
  { name: 'Bebas Neue', family: 'Bebas Neue', postScript: 'BebasNeue-Regular' },
  { name: 'Bangers', family: 'Bangers', postScript: 'Bangers-Regular' },
  { name: 'Cabin Condensed', family: 'Cabin Condensed', postScript: 'CabinCondensed-Medium' },
  { name: 'Arial', family: 'Arial', postScript: 'Arial' },
  { name: 'Times New Roman', family: 'Times New Roman', postScript: 'TimesNewRoman' },
];

export function FontTest() {
  const [selectedFont, setSelectedFont] = useState(TEST_FONTS[0]);
  const [testText, setTestText] = useState('Hello World! This is a test text with custom font.');
  const [fontSize, setFontSize] = useState(24);

  const testFontRendering = () => {
    console.log('🎨 Testing font rendering:', {
      font: selectedFont,
      text: testText,
      fontSize
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Font Rendering Test</CardTitle>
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

          <Button onClick={testFontRendering}>
            Test Font Rendering
          </Button>
        </CardContent>
      </Card>

      <Separator />

      <Card>
        <CardHeader>
          <CardTitle>Font Preview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h4 className="text-sm font-medium mb-2">Selected Font: {selectedFont.name}</h4>
              <div 
                className="border rounded p-4 bg-muted"
                style={{
                  fontFamily: `"${selectedFont.family}", Arial, sans-serif`,
                  fontSize: `${fontSize}px`,
                  lineHeight: 1.2
                }}
              >
                {testText}
              </div>
            </div>

            <div>
              <h4 className="text-sm font-medium mb-2">Font Details</h4>
              <div className="text-sm space-y-1">
                <div><strong>Family:</strong> {selectedFont.family}</div>
                <div><strong>PostScript:</strong> {selectedFont.postScript}</div>
                <div><strong>Size:</strong> {fontSize}px</div>
                <div><strong>CSS:</strong> <code>font-family: "{selectedFont.family}", Arial, sans-serif;</code></div>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-medium mb-2">All Fonts Preview</h4>
              <div className="space-y-2">
                {TEST_FONTS.map((font) => (
                  <div 
                    key={font.name}
                    className="border rounded p-2"
                    style={{
                      fontFamily: `"${font.family}", Arial, sans-serif`,
                      fontSize: '16px'
                    }}
                  >
                    <strong>{font.name}:</strong> The quick brown fox jumps over the lazy dog
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
} 