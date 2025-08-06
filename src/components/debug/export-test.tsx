"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useDomToImageExport } from '@/hooks/use-html2canvas-export';
import { FontDebugger } from './font-debugger';

export function ExportTest() {
  const { captureMotionFrame, downloadFrame, isExporting } = useDomToImageExport();
  const [lastResult, setLastResult] = useState<string | null>(null);

  const handleCapture = async () => {
    try {
      const result = await captureMotionFrame({
        format: 'png',
        quality: 0.9,
        scale: 2,
        waitForFonts: true,
        embedFonts: true,
        fontWaitTimeout: 10000
      });

      if (result) {
        setLastResult(result.url);
        console.log('✅ Capture successful:', result);
      }
    } catch (error) {
      console.error('❌ Capture failed:', error);
    }
  };

  const handleDownload = async () => {
    try {
      await downloadFrame({
        format: 'png',
        quality: 0.9,
        scale: 2,
        filename: 'test-export',
        waitForFonts: true,
        embedFonts: true,
        fontWaitTimeout: 10000
      });
    } catch (error) {
      console.error('❌ Download failed:', error);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Export Test</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center space-x-4">
            <Button 
              onClick={handleCapture} 
              disabled={isExporting}
              variant="default"
            >
              {isExporting ? 'Capturing...' : 'Capture Frame'}
            </Button>
            
            <Button 
              onClick={handleDownload} 
              disabled={isExporting}
              variant="outline"
            >
              {isExporting ? 'Downloading...' : 'Download Frame'}
            </Button>
            
            {isExporting && (
              <Badge variant="secondary" className="animate-pulse">
                Processing...
              </Badge>
            )}
          </div>

          {lastResult && (
            <div className="space-y-2">
              <h4 className="text-sm font-medium">Last Capture Result:</h4>
              <div className="border rounded p-2 bg-muted">
                <img 
                  src={lastResult} 
                  alt="Captured frame" 
                  className="max-w-full h-auto"
                  style={{ maxHeight: '300px' }}
                />
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Separator />

      <FontDebugger />
    </div>
  );
} 