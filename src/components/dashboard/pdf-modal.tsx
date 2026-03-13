
"use client";

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { X, ZoomIn, ZoomOut, Share2, Sparkles, Loader2, AlertCircle } from 'lucide-react';
import { DriveFile } from '@/lib/drive';
import { generateAiInvoiceSummary, AiInvoiceSummaryOutput } from '@/ai/flows/ai-invoice-summary-flow';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import * as pdfjs from 'pdfjs-dist';

// Configure PDF.js worker
pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.mjs`;

interface PdfModalProps {
  file: DriveFile | null;
  onClose: () => void;
  onShare: (file: DriveFile) => void;
}

export const PdfModal: React.FC<PdfModalProps> = ({ file, onClose, onShare }) => {
  const [zoom, setZoom] = useState(1);
  const [numPages, setNumPages] = useState<number>(0);
  const [pdfDoc, setPdfDoc] = useState<pdfjs.PDFDocumentProxy | null>(null);
  const [summary, setSummary] = useState<AiInvoiceSummaryOutput | null>(null);
  const [loadingPdf, setLoadingPdf] = useState(false);
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const lastTouchDistance = useRef<number | null>(null);

  // PDF Loading Logic
  useEffect(() => {
    if (file) {
      loadPdf(file.id);
      handleGenerateSummary(file);
    } else {
      setPdfDoc(null);
      setSummary(null);
      setError(null);
    }
  }, [file]);

  const loadPdf = async (fileId: string) => {
    setLoadingPdf(true);
    setError(null);
    setZoom(1);
    try {
      // Use our local proxy to bypass CORS
      const url = `/api/pdf?id=${fileId}`;
      const loadingTask = pdfjs.getDocument(url);
      const doc = await loadingTask.promise;
      setPdfDoc(doc);
      setNumPages(doc.numPages);
    } catch (err: any) {
      console.error("PDF.js Load Error:", err);
      setError("Unable to render document. This file may be restricted or corrupted.");
    } finally {
      setLoadingPdf(false);
    }
  };

  const handleGenerateSummary = async (targetFile: DriveFile) => {
    setLoadingSummary(true);
    try {
      const mockTextContent = `Invoice details for ${targetFile.name}. ID: ${targetFile.id}. Modified: ${targetFile.modifiedTime}. Vendor: Dynamic Services. Amount: $1,250.00.`;
      const result = await generateAiInvoiceSummary({ invoiceTextContent: mockTextContent });
      setSummary(result);
    } catch (error) {
      console.error("AI Summary Error:", error);
    } finally {
      setLoadingSummary(false);
    }
  };

  // Pinch-to-Zoom Handler
  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const touch1 = e.touches[0];
      const touch2 = e.touches[1];
      const dist = Math.hypot(touch1.pageX - touch2.pageX, touch1.pageY - touch2.pageY);

      if (lastTouchDistance.current !== null) {
        const delta = dist - lastTouchDistance.current;
        const zoomStep = delta / 200;
        setZoom(prev => Math.min(Math.max(0.5, prev + zoomStep), 4));
      }
      lastTouchDistance.current = dist;
    }
  }, []);

  const handleTouchEnd = () => {
    lastTouchDistance.current = null;
  };

  if (!file) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col animate-in fade-in duration-200 overflow-hidden">
      {/* Top Navigation Bar */}
      <div className="flex items-center justify-between p-4 bg-slate-950/80 backdrop-blur-xl border-b border-white/5 z-30">
        <div className="flex-1 min-w-0 mr-4">
          <h3 className="text-white text-sm font-bold truncate">{file.name}</h3>
          <p className="text-[10px] text-accent font-bold uppercase tracking-[0.2em]">Secure Mobile Viewer v4.0</p>
        </div>
        <div className="flex items-center gap-1">
          <Button 
            variant="ghost" 
            size="icon"
            onClick={() => onShare(file)}
            className="text-white hover:bg-white/10 rounded-full"
          >
            <Share2 className="w-5 h-5" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon"
            onClick={onClose}
            className="text-white hover:bg-white/10 rounded-full"
          >
            <X className="w-6 h-6" />
          </Button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden relative bg-slate-900">
        
        {/* PDF Renderer Surface */}
        <div 
          ref={containerRef}
          className="flex-1 overflow-auto p-4 flex flex-col items-center touch-pan-x touch-pan-y select-none relative"
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onContextMenu={(e) => e.preventDefault()} // Disable right-click download
        >
          {loadingPdf ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 gap-4">
              <Loader2 className="w-8 h-8 animate-spin text-accent" />
              <p className="text-[10px] uppercase tracking-widest font-bold">Decrypting Stream...</p>
            </div>
          ) : error ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center gap-4">
              <AlertCircle className="w-12 h-12 text-destructive/50" />
              <p className="text-slate-300 text-sm font-medium">{error}</p>
              <Button variant="outline" onClick={() => loadPdf(file.id)} className="border-white/10 text-white">Retry Connection</Button>
            </div>
          ) : (
            <div 
              className="flex flex-col gap-4 transition-transform duration-75 origin-top"
              style={{ transform: `scale(${zoom})`, width: '100%', maxWidth: '800px' }}
            >
              {Array.from({ length: numPages }).map((_, i) => (
                <PdfPage key={i} doc={pdfDoc} pageNumber={i + 1} scale={2} />
              ))}
            </div>
          )}

          {/* Floating Zoom Controls - Mobile Optimized */}
          {!loadingPdf && !error && (
            <div className="fixed bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-black/60 backdrop-blur-2xl p-2 rounded-full border border-white/10 shadow-2xl z-40">
              <Button 
                onClick={() => setZoom(z => Math.max(0.5, z - 0.25))}
                variant="ghost" size="icon" className="h-10 w-10 text-white hover:bg-white/10 rounded-full"
              >
                <ZoomOut className="w-5 h-5" />
              </Button>
              <div className="w-16 text-center text-[10px] font-black text-white uppercase tracking-tighter">
                {Math.round(zoom * 100)}%
              </div>
              <Button 
                onClick={() => setZoom(z => Math.min(4, z + 0.25))}
                variant="ghost" size="icon" className="h-10 w-10 text-white hover:bg-white/10 rounded-full"
              >
                <ZoomIn className="w-5 h-5" />
              </Button>
            </div>
          )}
        </div>

        {/* AI Side Panel - collapsible on mobile */}
        <div className="w-full md:w-80 h-auto md:h-full bg-slate-950 border-t md:border-t-0 md:border-l border-white/10 overflow-hidden flex flex-col shrink-0">
          <div className="p-4 border-b border-white/5 flex items-center justify-between bg-slate-900/50">
            <div className="flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-accent animate-pulse" />
              <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-accent">Neural Insights</h4>
            </div>
            {loadingSummary && <Loader2 className="w-3 h-3 animate-spin text-accent" />}
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-6">
            {summary ? (
              <>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <p className="text-[8px] text-slate-500 font-black uppercase tracking-widest">Amount</p>
                      <p className="text-lg font-black text-white">{summary.totalAmount || '---'}</p>
                    </div>
                    <div className="space-y-1 text-right">
                      <p className="text-[8px] text-slate-500 font-black uppercase tracking-widest">Date</p>
                      <p className="text-xs font-bold text-slate-300">{summary.invoiceDate || '---'}</p>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[8px] text-slate-500 font-black uppercase tracking-widest">Entity</p>
                    <p className="text-sm font-bold text-slate-200">{summary.vendor || 'N/A'}</p>
                  </div>
                </div>

                <div className="pt-4 border-t border-white/5">
                  <p className="text-[8px] text-slate-500 font-black uppercase tracking-widest mb-2">Executive Summary</p>
                  <div className="p-3 bg-white/5 rounded-lg border border-white/5 text-[11px] leading-relaxed text-slate-400 italic">
                    "{summary.summaryText}"
                  </div>
                </div>
              </>
            ) : !loadingSummary && (
              <div className="h-full flex flex-col items-center justify-center text-center p-4">
                <Button variant="ghost" onClick={() => handleGenerateSummary(file)} className="text-[10px] uppercase font-bold text-accent">
                  Regenerate Analysis
                </Button>
              </div>
            )}
          </div>
          <div className="p-3 text-center bg-accent/5">
             <p className="text-[8px] font-black text-accent uppercase tracking-[0.3em]">Analysis Locked • No Download</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// Internal Page Component for PDF.js Rendering
const PdfPage = ({ doc, pageNumber, scale }: { doc: pdfjs.PDFDocumentProxy | null; pageNumber: number; scale: number }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [rendered, setRendered] = useState(false);

  useEffect(() => {
    const renderPage = async () => {
      if (!doc || !canvasRef.current) return;
      try {
        const page = await doc.getPage(pageNumber);
        const viewport = page.getViewport({ scale });
        const canvas = canvasRef.current;
        const context = canvas.getContext('2d');

        if (context) {
          canvas.height = viewport.height;
          canvas.width = viewport.width;

          const renderContext = {
            canvasContext: context,
            viewport: viewport,
          };
          await page.render(renderContext).promise;
          setRendered(true);
        }
      } catch (err) {
        console.error("Page Render Error:", err);
      }
    };

    renderPage();
  }, [doc, pageNumber, scale]);

  return (
    <div className="w-full bg-white shadow-xl rounded-sm overflow-hidden min-h-[400px] flex items-center justify-center relative">
      {!rendered && <Loader2 className="w-4 h-4 animate-spin text-slate-200" />}
      <canvas 
        ref={canvasRef} 
        className="w-full h-auto block" 
        style={{ opacity: rendered ? 1 : 0, transition: 'opacity 0.5s ease' }}
      />
    </div>
  );
};
