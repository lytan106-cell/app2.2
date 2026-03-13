"use client";

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Search, Filter, LogOut, RefreshCcw, Share2, Check, LayoutGrid, List } from 'lucide-react';
import { auth, USER_CONFIGS } from '@/lib/firebase';
import { fetchAllInvoiceMetadata, DriveFile, searchInvoices, filterInvoicesByDate } from '@/lib/drive';
import { VirtualList } from './virtual-list';
import { PdfModal } from './pdf-modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';

export const InvoiceManager = () => {
  const [invoices, setInvoices] = useState<DriveFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState<'all' | 'today' | 'yesterday' | 'week' | 'month'>('all');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [previewFile, setPreviewFile] = useState<DriveFile | null>(null);
  const { toast } = useToast();

  const loadData = useCallback(async () => {
    const user = auth.currentUser;
    if (!user?.email || !USER_CONFIGS[user.email]) return;

    setLoading(true);
    const start = performance.now();
    const data = await fetchAllInvoiceMetadata(USER_CONFIGS[user.email].folderId);
    const end = performance.now();
    
    console.log(`Loaded ${data.length} records in ${(end - start).toFixed(2)}ms`);
    setInvoices(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredInvoices = useMemo(() => {
    const dateFiltered = filterInvoicesByDate(invoices, dateFilter);
    return searchInvoices(dateFiltered, searchQuery);
  }, [invoices, searchQuery, dateFilter]);

  const toggleSelection = (id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleShare = async (fileToShare?: DriveFile) => {
    const filesToShare = fileToShare ? [fileToShare] : Array.from(selectedIds).map(id => invoices.find(inv => inv.id === id)).filter(Boolean) as DriveFile[];
    
    if (filesToShare.length === 0) return;
    if (filesToShare.length > 3) {
      toast({ title: "Selection Limit", description: "You can only share up to 3 files at once." });
      return;
    }

    if (navigator.share) {
      try {
        // In a real app, we'd fetch the actual PDF blob from Google Drive
        // For this demo, we mock the sharing of a blob
        const mockBlob = new Blob(["PDF Content Simulation"], { type: 'application/pdf' });
        const files = filesToShare.map(f => new File([mockBlob], f.name, { type: 'application/pdf' }));
        
        await navigator.share({
          files,
          title: 'Invoice Export',
          text: `Sharing ${filesToShare.length} invoices from Invoice Manager.`
        });
      } catch (err) {
        console.error("Share failed", err);
      }
    } else {
      toast({ title: "Not Supported", description: "Web Share API is not supported on this browser." });
    }
  };

  const handleLogout = () => auth.signOut();

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground max-w-4xl mx-auto px-4 py-6 md:py-10">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-primary">Invoice Manager</h1>
          <p className="text-xs text-slate-400 font-medium">DOCUMENT STORAGE SYSTEM</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={loadData} className="rounded-full">
            <RefreshCcw className={loading ? "animate-spin w-4 h-4" : "w-4 h-4"} />
          </Button>
          <Button variant="ghost" size="icon" onClick={handleLogout} className="rounded-full">
            <LogOut className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Controls */}
      <div className="space-y-4 mb-6">
        <div className="relative group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-primary transition-colors" />
          <Input 
            placeholder="Search documents..." 
            className="pl-10 h-12 bg-white shadow-sm border-slate-200 focus:ring-2 focus:ring-primary/20"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="bg-white gap-2">
                  <Filter className="w-3.5 h-3.5" />
                  {dateFilter === 'all' ? 'All Time' : dateFilter.charAt(0).toUpperCase() + dateFilter.slice(1)}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                <DropdownMenuItem onClick={() => setDateFilter('all')}>All</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setDateFilter('today')}>Today</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setDateFilter('yesterday')}>Yesterday</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setDateFilter('week')}>This Week</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setDateFilter('month')}>This Month</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest ml-2">
              {filteredInvoices.length} Documents
            </p>
          </div>
          
          {selectedIds.size > 0 && selectedIds.size <= 3 && (
            <Button 
              size="sm" 
              className="bg-accent hover:bg-accent/90 text-white gap-2 animate-in fade-in slide-in-from-right-4"
              onClick={() => handleShare()}
            >
              <Share2 className="w-3.5 h-3.5" />
              Share ({selectedIds.size})
            </Button>
          )}
        </div>
      </div>

      {/* List Container */}
      <div className="flex-1 relative">
        {loading && invoices.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 space-y-4">
            <RefreshCcw className="w-8 h-8 animate-spin text-primary/40" />
            <p className="text-sm text-slate-400">Syncing with Google Drive...</p>
          </div>
        ) : (
          <VirtualList 
            items={filteredInvoices} 
            selectedIds={selectedIds}
            toggleSelection={toggleSelection}
            onSelect={setPreviewFile}
          />
        )}
      </div>

      {/* Footer */}
      <div className="mt-8 text-center">
        <p className="text-[10px] text-slate-300 font-bold uppercase tracking-[0.2em]">© Sharker Teddy</p>
      </div>

      <PdfModal 
        file={previewFile} 
        onClose={() => setPreviewFile(null)} 
        onShare={handleShare}
      />
    </div>
  );
};
