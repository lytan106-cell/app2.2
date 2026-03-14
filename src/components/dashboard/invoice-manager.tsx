"use client";

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Search, Filter, LogOut, RefreshCcw, Share2, Loader2, AlertCircle } from 'lucide-react';
import { auth } from "@/lib/firebase";
import { User } from 'firebase/auth';
import { fetchAllInvoiceMetadata, DriveFile, searchInvoices, filterInvoicesByDate, getUserFolder } from '@/lib/drive';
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

interface InvoiceManagerProps {
  user: User;
}

export const InvoiceManager: React.FC<InvoiceManagerProps> = ({ user }) => {
  const [invoices, setInvoices] = useState<DriveFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [folderId, setFolderId] = useState<string | null>(null);
  const [folderError, setFolderError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState<'all' | 'today' | 'yesterday' | 'week' | 'month'>('all');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [previewFile, setPreviewFile] = useState<DriveFile | null>(null);
  const { toast } = useToast();

  const loadData = useCallback(async (targetFolderId: string) => {
    setLoading(true);
    try {
      const data = await fetchAllInvoiceMetadata(targetFolderId);
      setInvoices(data);
    } catch (error) {
      console.error("Failed to load invoices", error);
      toast({
        variant: "destructive",
        title: "Connection Error",
        description: "Could not sync with Google Drive folder.",
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    const initializeUserSession = async () => {
      if (!user.email) {
        setFolderError("User identity could not be verified.");
        setLoading(false);
        return;
      }
      
      setLoading(true);
      setFolderError(null);
      
      try {
        const id = await getUserFolder(user.email);
        
        if (id) {
          setFolderId(id);
          await loadData(id);
        } else {
          setFolderError("No invoice folder assigned to this account. Please contact administration.");
          setLoading(false);
        }
      } catch (err) {
        console.error("Session Initialization Error:", err);
        setFolderError("A system error occurred while retrieving your folder configuration.");
        setLoading(false);
      }
    };

    initializeUserSession();
  }, [user.email, loadData]);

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

  const handleRefresh = () => {
    if (folderId) {
      loadData(folderId);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground max-w-4xl mx-auto px-6 py-10">
      <div className="flex items-center justify-between mb-10">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-primary">Invoice Manager</h1>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em] mt-1">SECURE DOCUMENT STORAGE</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={handleRefresh} className="rounded-full text-slate-400 hover:text-white" disabled={loading || !folderId}>
            <RefreshCcw className={loading ? "animate-spin w-5 h-5" : "w-5 h-5"} />
          </Button>
          <Button variant="ghost" size="icon" onClick={handleLogout} className="rounded-full text-slate-400 hover:text-white">
            <LogOut className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {folderError ? (
        <div className="flex flex-col items-center justify-center flex-1 space-y-6 text-center p-6 animate-in fade-in zoom-in-95 duration-500">
          <div className="w-20 h-20 bg-destructive/10 rounded-full flex items-center justify-center">
            <AlertCircle className="w-10 h-10 text-destructive/80" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-slate-100">Access Restricted</h2>
            <p className="text-slate-400 text-sm max-w-[280px] leading-relaxed">
              No invoice folder assigned to this account. Please contact administration.
            </p>
          </div>
          <Button variant="link" onClick={handleLogout} className="text-primary font-semibold text-base mt-4">
            Sign in with a different account
          </Button>
        </div>
      ) : (
        <>
          <div className="space-y-4 mb-6">
            <div className="relative group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-primary transition-colors" />
              <Input 
                placeholder="Search documents..." 
                className="pl-10 h-12 bg-slate-900/50 border-slate-800 text-white placeholder:text-slate-600 focus:ring-2 focus:ring-primary/20"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                disabled={loading}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild disabled={loading}>
                    <Button variant="outline" size="sm" className="bg-slate-900/50 border-slate-800 gap-2 text-slate-300">
                      <Filter className="w-3.5 h-3.5" />
                      {dateFilter === 'all' ? 'All Time' : dateFilter.charAt(0).toUpperCase() + dateFilter.slice(1)}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="bg-slate-900 border-slate-800">
                    <DropdownMenuItem className="focus:bg-slate-800" onClick={() => setDateFilter('all')}>All</DropdownMenuItem>
                    <DropdownMenuItem className="focus:bg-slate-800" onClick={() => setDateFilter('today')}>Today</DropdownMenuItem>
                    <DropdownMenuItem className="focus:bg-slate-800" onClick={() => setDateFilter('yesterday')}>Yesterday</DropdownMenuItem>
                    <DropdownMenuItem className="focus:bg-slate-800" onClick={() => setDateFilter('week')}>This Week</DropdownMenuItem>
                    <DropdownMenuItem className="focus:bg-slate-800" onClick={() => setDateFilter('month')}>This Month</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest ml-2">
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

          <div className="flex-1 relative">
            {loading && invoices.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-64 space-y-4">
                <Loader2 className="w-8 h-8 animate-spin text-primary/40" />
                <p className="text-sm text-slate-500">Syncing secure documents...</p>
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
        </>
      )}

      <div className="mt-12 text-center">
        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.3em]">© SHARKER TEDDY</p>
      </div>

      <PdfModal 
        file={previewFile} 
        onClose={() => setPreviewFile(null)} 
        onShare={handleShare}
      />
    </div>
  );
};