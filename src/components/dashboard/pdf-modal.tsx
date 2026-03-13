"use client";

import React, { useState, useEffect } from 'react';
import { X, ZoomIn, ZoomOut, Share2, Sparkles, Loader2 } from 'lucide-react';
import { DriveFile } from '@/lib/drive';
import { generateAiInvoiceSummary, AiInvoiceSummaryOutput } from '@/ai/flows/ai-invoice-summary-flow';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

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
      handleGenerateSummary();
    }
  }, [file]);

  const handleGenerateSummary = async () => {
    if (!file) return;
    setLoadingSummary(true);
    try {
      // In a real app, we'd extract text from the PDF.
      // For this demo, we simulate text content based on filename and metadata.
      const mockTextContent = `Invoice details for ${file.name}. Date: ${file.modifiedTime}. Vendor: Services Inc. Amount: $450.00. Invoice #: INV-2023-001`;
      const result = await generateAiInvoiceSummary({ invoiceTextContent: mockTextContent });
      setSummary(result);
    } catch (error) {
      console.error("AI Summary Error:", error);
    } finally {
      setLoadingSummary(false);
    }
  };

  if (!file) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/95 flex flex-col md:p-4">
      {/* Header */}
      <div className="flex items-center justify-between p-4 text-white">
        <div className="flex-1 min-w-0 mr-4">
          <h3 className="text-lg font-semibold truncate">{file.name}</h3>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => onShare(file)}
            className="p-2 hover:bg-white/10 rounded-full"
          >
            <Share2 className="w-5 h-5" />
          </button>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-full"
          >
            <X className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col md:flex-row gap-4 overflow-hidden relative">
        {/* PDF Viewer Simulation */}
        <div className="flex-1 bg-slate-800 rounded-lg overflow-auto flex items-center justify-center p-4 relative group">
          <div 
            className="bg-white shadow-2xl transition-transform duration-200 origin-center"
            style={{ 
              width: '100%', 
              maxWidth: '800px', 
              aspectRatio: '1/1.414',
              transform: `scale(${zoom})` 
            }}
          >
            {/* Mock PDF Content */}
            <div className="p-12 h-full flex flex-col">
              <div className="flex justify-between items-start mb-12">
                <div className="w-24 h-24 bg-slate-100 rounded-lg flex items-center justify-center text-slate-300 font-bold">LOGO</div>
                <div className="text-right">
                  <h1 className="text-3xl font-bold text-slate-800">INVOICE</h1>
                  <p className="text-slate-400 mt-1"># {summary?.invoiceNumber || '---'}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-8 mb-12 text-sm text-slate-600">
                <div>
                  <p className="font-bold text-slate-800 mb-1">From:</p>
                  <p>{summary?.vendor || 'Services Inc.'}</p>
                  <p>123 Business Way, Suite 100</p>
                  <p>San Francisco, CA 94107</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-slate-800 mb-1">Date:</p>
                  <p>{summary?.invoiceDate || 'Jan 12, 2024'}</p>
                </div>
              </div>
              <div className="flex-1 border-t border-slate-100 pt-8">
                <table className="w-full text-left text-sm text-slate-600">
                  <thead className="border-b border-slate-100">
                    <tr>
                      <th className="py-2">Description</th>
                      <th className="py-2 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="py-4">Professional Services - Cloud Hosting Implementation</td>
                      <td className="py-4 text-right">$450.00</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="border-t border-slate-100 pt-6 flex justify-between items-center">
                <p className="text-slate-400">Thank you for your business!</p>
                <div className="text-right">
                  <p className="text-xs text-slate-400">Total Due</p>
                  <p className="text-2xl font-bold text-primary">{summary?.totalAmount || '$450.00'}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Zoom Controls */}
          <div className="absolute bottom-6 right-6 flex gap-2">
            <button 
              onClick={() => setZoom(z => Math.max(0.5, z - 0.25))}
              className="w-10 h-10 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white"
            >
              <ZoomOut className="w-5 h-5" />
            </button>
            <button 
              onClick={() => setZoom(z => Math.min(3, z + 0.25))}
              className="w-10 h-10 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white"
            >
              <ZoomIn className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* AI Summary Panel */}
        <div className="w-full md:w-80 h-1/3 md:h-full bg-slate-900 md:bg-transparent overflow-y-auto">
          <Card className="m-4 md:m-0 bg-white/5 border-white/10 text-white overflow-hidden backdrop-blur-md h-full flex flex-col">
            <div className="p-4 border-b border-white/10 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-accent" />
              <h4 className="font-semibold text-sm uppercase tracking-wider text-accent">AI Summary</h4>
            </div>
            <div className="p-4 flex-1 space-y-4">
              {loadingSummary ? (
                <div className="flex flex-col items-center justify-center h-32 space-y-2 text-slate-400">
                  <Loader2 className="w-6 h-6 animate-spin" />
                  <p className="text-xs">Analyzing invoice...</p>
                </div>
              ) : summary ? (
                <>
                  <div className="space-y-3">
                    <div>
                      <label className="text-[10px] text-slate-500 uppercase font-bold tracking-tighter">Vendor</label>
                      <p className="text-sm font-medium">{summary.vendor || 'N/A'}</p>
                    </div>
                    <div className="flex justify-between">
                      <div>
                        <label className="text-[10px] text-slate-500 uppercase font-bold tracking-tighter">Amount</label>
                        <p className="text-sm font-medium text-accent">{summary.totalAmount || 'N/A'}</p>
                      </div>
                      <div>
                        <label className="text-[10px] text-slate-500 uppercase font-bold tracking-tighter">Date</label>
                        <p className="text-sm font-medium">{summary.invoiceDate || 'N/A'}</p>
                      </div>
                    </div>
                  </div>
                  <div className="pt-4 border-t border-white/10">
                    <label className="text-[10px] text-slate-500 uppercase font-bold tracking-tighter mb-1 block">Context</label>
                    <p className="text-xs text-slate-300 leading-relaxed italic">
                      "{summary.summaryText}"
                    </p>
                  </div>
                </>
              ) : (
                <p className="text-xs text-slate-500">Unable to generate summary at this time.</p>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
