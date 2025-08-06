import { useState } from 'react';
import { toast } from 'sonner';
import domtoimage from 'dom-to-image';

interface ExportImageOptions {
  format?: 'png' | 'jpeg' | 'webp';
  quality?: number;
  scale?: number;
  filename?: string;
}

interface ExportImageResult {
  url: string;
  blob: Blob;
}

export const useDomToImageExport = () => {
  const [isExporting, setIsExporting] = useState(false);

  const captureMotionFrame = async (options: ExportImageOptions = {}): Promise<ExportImageResult | null> => {
    const {
      format = 'png',
      quality = 0.9,
      scale = 2,
      filename = 'motion-frame'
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

      // Use dom-to-image instead of html2canvas
      let dataUrl: string;
      
      if (format === 'png') {
        dataUrl = await domtoimage.toPng(targetElement, {
          quality: quality,
          bgcolor: '#ffffff',
          width: targetElement.offsetWidth * scale,
          height: targetElement.offsetHeight * scale,
          style: {
            transform: `scale(${scale})`,
            transformOrigin: 'top left'
          }
        });
      } else if (format === 'jpeg') {
        dataUrl = await domtoimage.toJpeg(targetElement, {
          quality: quality,
          bgcolor: '#ffffff',
          width: targetElement.offsetWidth * scale,
          height: targetElement.offsetHeight * scale,
          style: {
            transform: `scale(${scale})`,
            transformOrigin: 'top left'
          }
        });
      } else {
        // Default to PNG
        dataUrl = await domtoimage.toPng(targetElement, {
          quality: quality,
          bgcolor: '#ffffff',
          width: targetElement.offsetWidth * scale,
          height: targetElement.offsetHeight * scale,
          style: {
            transform: `scale(${scale})`,
            transformOrigin: 'top left'
          }
        });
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
    isExporting
  };
}; 