declare module 'dom-to-image' {
  interface DomToImageOptions {
    quality?: number;
    bgcolor?: string;
    width?: number;
    height?: number;
    style?: {
      transform?: string;
      transformOrigin?: string;
      fontDisplay?: string;
      textRendering?: string;
    };
    cacheBust?: boolean;
    filter?: (node: HTMLElement) => boolean;
    onclone?: (clonedDoc: Document, element: HTMLElement) => void | Promise<void> | Promise<unknown>;
  }
  
  function toPng(node: HTMLElement, options?: DomToImageOptions): Promise<string>;
  function toJpeg(node: HTMLElement, options?: DomToImageOptions): Promise<string>;
  function toBlob(node: HTMLElement, options?: DomToImageOptions): Promise<Blob>;
} 