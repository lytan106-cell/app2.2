"use client";

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { DriveFile } from '@/lib/drive';
import { format } from 'date-fns';
import { FileText, CheckCircle2, Circle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface VirtualListProps {
  items: DriveFile[];
  onSelect: (file: DriveFile) => void;
  selectedIds: Set<string>;
  toggleSelection: (id: string) => void;
  rowHeight?: number;
}

export const VirtualList: React.FC<VirtualListProps> = ({
  items,
  onSelect,
  selectedIds,
  toggleSelection,
  rowHeight = 72
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [containerHeight, setContainerHeight] = useState(0);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const updateHeight = () => setContainerHeight(container.clientHeight);
    updateHeight();

    window.addEventListener('resize', updateHeight);
    return () => window.removeEventListener('resize', updateHeight);
  }, []);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
  };

  const visibleRange = useMemo(() => {
    const start = Math.floor(scrollTop / rowHeight);
    const count = Math.ceil(containerHeight / rowHeight);
    return {
      start: Math.max(0, start - 5), // Buffer
      end: Math.min(items.length, start + count + 5)
    };
  }, [scrollTop, containerHeight, items.length, rowHeight]);

  const visibleItems = items.slice(visibleRange.start, visibleRange.end);

  return (
    <div 
      ref={containerRef}
      className="virtual-list-container bg-white rounded-xl shadow-sm border border-border"
      onScroll={handleScroll}
    >
      <div 
        className="virtual-list-inner"
        style={{ height: `${items.length * rowHeight}px` }}
      >
        {visibleItems.map((item, index) => {
          const actualIndex = visibleRange.start + index;
          const isSelected = selectedIds.has(item.id);

          return (
            <div
              key={item.id}
              className={cn(
                "virtual-row px-4 border-b border-slate-50 hover:bg-slate-50 transition-colors cursor-pointer",
                isSelected && "bg-blue-50/50"
              )}
              style={{ 
                height: `${rowHeight}px`,
                transform: `translateY(${actualIndex * rowHeight}px)`
              }}
              onClick={() => onSelect(item)}
            >
              <div 
                className="mr-4 p-1"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleSelection(item.id);
                }}
              >
                {isSelected ? (
                  <CheckCircle2 className="w-5 h-5 text-accent fill-accent/10" />
                ) : (
                  <Circle className="w-5 h-5 text-slate-300" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-primary shrink-0" />
                  <p className="font-medium text-slate-800 truncate text-sm sm:text-base">
                    {item.name}
                  </p>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Updated {format(new Date(item.modifiedTime), 'MMM dd, yyyy HH:mm')}
                </p>
              </div>
            </div>
          );
        })}
        {items.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-slate-400 py-20">
            <FileText className="w-12 h-12 mb-2 opacity-20" />
            <p>No invoices found</p>
          </div>
        )}
      </div>
    </div>
  );
};
