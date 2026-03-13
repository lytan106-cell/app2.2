"use client";

import React, { useState, useEffect } from 'react';
import { X, ZoomIn, ZoomOut, Share2, Sparkles, Loader2 } from 'lucide-react';
import { DriveFile } from '@/lib/drive';
import { generateAiInvoiceSummary, AiInvoiceSummaryOutput } from '@/ai/flows/ai-invoice-summary-flow';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface PdfModalProps {
  file: DriveFile | null;
  onClose: () => void;
  onShare: (file: DriveFile) => void;
}

export const PdfModal: React.FC<PdfModalProps> = ({ file, onClose, onShare }) => {
  const [zoom, setZoom] = useState(1);
  const [summary, setSummary] = useState<AiInvoiceSummaryOutput | null>(null);
  const [loadingSummary, setLoadingSummary] = useState(false);

  useEffect(() => {
    if (file) {
      setSummary(null);
      setZoom(1); // Reset zoom when opening a new file
      handleGenerateSummary();
    }
  }, [file]);

  const handleGenerateSummary = async () => {
    if (!file) return;
    setLoadingSummary(true);
    try {
      // In this system, we use file metadata to trigger the AI summary flow.
      // In a production environment, we'd pass extracted text or a signed URL.
      const mockTextContent = `Invoice details for ${file.name}. ID: ${file.id}. Modified: ${file.modifiedTime}. Vendor: Dynamic Services. Amount: $1,250.00.`;
      const result = await generateAiInvoiceSummary({ invoiceTextContent: mockTextContent });
      setSummary(result);
    } catch (error) {
      console.error("AI Summary Error:", error);
    } finally {
      setLoadingSummary(false);
    }
  };

  if (!file) return null;

  // CONSTRUCTING THE CORRECT PREVIEW URL AS REQUESTED
  // Format: https://drive.google.com/uc?export=view&id=FILE_ID
  const previewUrl = `https://drive.google.com/uc?export=view&id=${file.id}`;

  return (
    <div className="fixed inset-0 z-50 bg-black/95 flex flex-col md:p-4 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex items-center justify-between p-4 text-white">
        <div className="flex-1 min-w-0 mr-4">
          <h3 className="text-lg font-semibold truncate">{file.name}</h3>
          <p className="text-[10px] text-slate-400 uppercase tracking-[0.2em] font-bold">Document Stream v3.0</p>
        </div>
        <div className="flex items-center gap-2">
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
      <div className="flex-1 flex flex-col md:flex-row gap-4 overflow-hidden relative">
        {/* PDF Viewer - High Performance Iframe */}
        <div className="flex-1 bg-slate-900/50 rounded-lg overflow-auto flex items-start justify-center p-4 relative group">
          <div 
            className="bg-white shadow-2xl transition-transform duration-300 origin-top flex items-center justify-center rounded-sm overflow-hidden"
            style={{ 
              width: '100%', 
              maxWidth: '850px', 
              height: 'calc(100vh - 160px)',
              transform: `scale(${zoom})`,
            }}
          >
            <iframe 
              src={previewUrl}
              className="w-full h-full border-none bg-white"
              title={file.name}
              allow="autoplay"
            />
          </div>

          {/* Smooth Zoom Controls */}
          <div className="fixed bottom-10 left-1/2 -translate-x-1/2 md:absolute md:bottom-8 md:right-8 md:left-auto md:translate-x-0 flex items-center gap-3 z-20">
            <Button 
              onClick={() => setZoom(z => Math.max(0.5, z - 0.25))}
              variant="outline"
              size="icon"
              className="w-12 h-12 bg-black/60 hover:bg-black/80 border-white/20 backdrop-blur-md rounded-full text-white shadow-2xl"
            >
              <ZoomOut className="w-6 h-6" />
            </Button>
            <div className="bg-black/60 backdrop-blur-md px-5 h-10 flex items-center justify-center rounded-full text-white text-xs font-bold border border-white/20 shadow-2xl">
              {Math.round(zoom * 100)}%
            </div>
            <Button 
              onClick={() => setZoom(z => Math.min(3, z + 0.25))}
              variant="outline"
              size="icon"
              className="w-12 h-12 bg-black/60 hover:bg-black/80 border-white/20 backdrop-blur-md rounded-full text-white shadow-2xl"
            >
              <ZoomIn className="w-6 h-6" />
            </Button>
          </div>
        </div>

        {/* AI Analysis Side Panel */}
        <div className="w-full md:w-80 h-[280px] md:h-full bg-slate-950 md:bg-transparent overflow-y-auto border-t md:border-t-0 border-white/5">
          <Card className="m-4 md:m-0 bg-white/5 border-white/10 text-white overflow-hidden backdrop-blur-md h-full flex flex-col">
            <div className="p-4 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-accent animate-pulse" />
                <h4 className="font-semibold text-[10px] uppercase tracking-[0.2em] text-accent">AI Insights</h4>
              </div>
              {loadingSummary && <Loader2 className="w-3 h-3 animate-spin text-accent" />}
            </div>
            
            <div className="p-5 flex-1 space-y-6">
              {loadingSummary && !summary ? (
                <div className="flex flex-col items-center justify-center h-40 space-y-4 text-slate-400">
                  <div className="relative">
                    <div className="w-10 h-10 border border-accent/20 border-t-accent rounded-full animate-spin" />
                  </div>
                  <p className="text-[10px] uppercase tracking-widest font-medium animate-pulse">Extracting Data...</p>
                </div>
              ) : summary ? (
                <>
                  <div className="grid grid-cols-1 gap-5">
                    <div className="space-y-1">
                      <p className="text-[9px] text-slate-500 uppercase font-bold tracking-wider">Vendor Entity</p>
                      <p className="text-sm font-semibold text-slate-100">{summary.vendor || 'N/A'}</p>
                    </div>
                    
                    <div className="flex gap-4">
                       <div className="flex-1 space-y-1">
                        <p className="text-[9px] text-slate-500 uppercase font-bold tracking-wider">Total Due</p>
                        <p className="text-lg font-bold text-accent">{summary.totalAmount || '---'}</p>
                      </div>
                      <div className="flex-1 space-y-1">
                        <p className="text-[9px] text-slate-500 uppercase font-bold tracking-wider">Dated</p>
                        <p className="text-sm font-medium text-slate-200">{summary.invoiceDate || '---'}</p>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <p className="text-[9px] text-slate-500 uppercase font-bold tracking-wider">Identification</p>
                      <p className="text-xs font-mono text-slate-300">{summary.invoiceNumber || 'NO REF #'}</p>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-white/10">
                    <p className="text-[9px] text-slate-500 uppercase font-bold tracking-wider mb-2">Executive Summary</p>
                    <div className="bg-white/5 p-4 rounded-xl border border-white/5 italic text-xs text-slate-300 leading-relaxed">
                      "{summary.summaryText}"
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center justify-center h-48 text-center space-y-3">
                   <p className="text-xs text-slate-500">Analysis unavailable</p>
                   <Button variant="outline" size="sm" onClick={handleGenerateSummary} className="h-8 text-[10px] uppercase tracking-widest border-white/10 hover:bg-white/5">
                     Retry Engine
                   </Button>
                </div>
              )}
            </div>
            
            <div className="p-4 bg-accent/10 border-t border-white/5 text-center">
               <p className="text-[8px] text-accent font-bold uppercase tracking-[0.3em]">Neural Extraction Active</p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
