'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import {
  UploadCloud,
  FileText,
  Download,
  Trash2,
  X,
  Archive,
  ClipboardPaste,
  CheckCircle2,
  Loader2,
  AlertCircle,
} from 'lucide-react';

export interface BatchQueueRow {
  id: string;
  name: string;
  originalSize: number;
  outputSize?: number;
  status: 'pending' | 'processing' | 'done' | 'error';
  previewUrl?: string;
  downloadUrl?: string;
  downloadName?: string;
  error?: string;
  extraBadge?: string;
}

export function formatBytesCompact(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb >= 100 ? Math.round(kb) : kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

function matchesAccept(file: File, accept?: string): boolean {
  if (!accept || accept.trim() === '' || accept === '*') return true;
  const rules = accept.split(',').map((r) => r.trim().toLowerCase());
  const fileName = file.name.toLowerCase();
  const mime = (file.type || '').toLowerCase();
  return rules.some((rule) => {
    if (rule.startsWith('.')) return fileName.endsWith(rule);
    if (rule.endsWith('/*')) return mime.startsWith(rule.slice(0, -1));
    return mime === rule;
  });
}

type WebkitEntryLike = {
  isFile: boolean;
  isDirectory: boolean;
  file?: (cb: (f: File) => void, err?: (e: unknown) => void) => void;
  createReader?: () => {
    readEntries: (cb: (entries: WebkitEntryLike[]) => void, err?: (e: unknown) => void) => void;
  };
};

async function collectFilesFromEntry(entry: WebkitEntryLike): Promise<File[]> {
  if (entry.isFile && entry.file) {
    return new Promise((resolve) => {
      entry.file!(
        (f) => resolve([f]),
        () => resolve([])
      );
    });
  }
  if (entry.isDirectory && entry.createReader) {
    const reader = entry.createReader();
    const allEntries: WebkitEntryLike[] = [];
    const readBatch = (): Promise<void> =>
      new Promise((resolve) => {
        reader.readEntries(
          async (batch) => {
            if (batch.length === 0) {
              resolve();
            } else {
              allEntries.push(...batch);
              await readBatch();
              resolve();
            }
          },
          () => resolve()
        );
      });
    await readBatch();
    const nested = await Promise.all(allEntries.map(collectFilesFromEntry));
    return nested.flat();
  }
  return [];
}

export default function SmartDropzone({
  accept,
  multiple = true,
  files,
  onFilesAdded,
  onRemoveFile,
  onClearAll,
  title = 'Drop files or folders here',
  subtitle = 'Processed 100% locally in browser memory — 0 KB uploaded',
  accent = 'blue',
  queueRows,
  onDownloadAllZip,
  zipBusy = false,
  onPasteText,
}: {
  accept?: string;
  multiple?: boolean;
  files: File[];
  onFilesAdded: (incoming: File[], replace?: boolean) => void;
  onRemoveFile?: (index: number) => void;
  onClearAll?: () => void;
  title?: string;
  subtitle?: string;
  accent?: 'blue' | 'purple' | 'rose' | 'indigo';
  queueRows?: BatchQueueRow[];
  onDownloadAllZip?: () => void;
  zipBusy?: boolean;
  onPasteText?: (text: string) => void;
}) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || target?.isContentEditable) return;

      const items = e.clipboardData?.items;
      if (!items) return;
      const pastedFiles: File[] = [];
      for (const item of Array.from(items)) {
        if (item.kind === 'file') {
          const f = item.getAsFile();
          if (f && matchesAccept(f, accept)) pastedFiles.push(f);
        }
      }
      if (pastedFiles.length > 0) {
        e.preventDefault();
        onFilesAdded(multiple ? pastedFiles : [pastedFiles[0]], !multiple);
        return;
      }
      if (onPasteText) {
        const text = e.clipboardData?.getData('text/plain');
        if (text) onPasteText(text);
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [accept, multiple, onFilesAdded, onPasteText]);

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);

    const droppedItems = Array.from(e.dataTransfer.items || []);
    const entries = droppedItems
      .map((item) => {
        const withGetEntry = item as unknown as { webkitGetAsEntry?: () => WebkitEntryLike | null };
        return withGetEntry.webkitGetAsEntry ? withGetEntry.webkitGetAsEntry() : null;
      })
      .filter((entry): entry is WebkitEntryLike => Boolean(entry));

    let extracted: File[] = [];
    if (entries.length > 0) {
      const nested = await Promise.all(entries.map(collectFilesFromEntry));
      extracted = nested.flat();
    } else {
      extracted = Array.from(e.dataTransfer.files || []);
    }

    const valid = extracted.filter((f) => matchesAccept(f, accept));
    if (valid.length > 0) {
      onFilesAdded(multiple ? valid : [valid[0]], !multiple);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || []).filter((f) => matchesAccept(f, accept));
    if (selected.length > 0) {
      onFilesAdded(multiple ? selected : [selected[0]], !multiple);
    }
    e.target.value = '';
  };

  const accentBorder =
    dragging
      ? 'border-[#3B82F6] bg-[#3B82F6]/10'
      : accent === 'rose'
        ? 'border-[var(--border-focus)] hover:border-[#F43F5E]'
        : accent === 'purple'
          ? 'border-[var(--border-focus)] hover:border-[#8B5CF6]'
          : 'border-[var(--border-focus)] hover:border-[#3B82F6]';

  const doneCount = queueRows ? queueRows.filter((r) => r.status === 'done' && r.downloadUrl).length : 0;

  return (
    <div className="space-y-3">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        className={`relative rounded-xl border border-dashed p-6 sm:p-8 text-center cursor-pointer transition bg-[var(--bg-canvas)] hover:bg-[var(--bg-surface-hover)] ${accentBorder}`}
      >
        <input
          id={inputId}
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={handleFileInput}
          className="hidden"
        />

        <UploadCloud className="w-7 h-7 mx-auto text-[#3B82F6] mb-2.5" />
        <div className="text-sm font-semibold text-[var(--text-primary)]">{title}</div>
        <p className="text-xs text-[var(--text-secondary)] mt-1">{subtitle}</p>
        <div className="mt-3.5 inline-flex flex-wrap items-center justify-center gap-2 text-[11px] font-mono text-[var(--text-muted)]">
          <span className="px-2.5 py-1 rounded-md bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
            Browse Files
          </span>
          <span className="px-2.5 py-1 rounded-md bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
            Folder Drop
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
            <ClipboardPaste className="w-3 h-3" /> Ctrl+V Paste
          </span>
        </div>
      </div>

      {/* Clean Batch Queue Table */}
      {(queueRows ? queueRows.length > 0 : files.length > 0) && (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] overflow-hidden">
          <div className="px-4 py-2.5 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2 bg-[var(--bg-surface)]">
            <div className="text-xs font-mono text-[var(--text-secondary)]">
              Queue ({queueRows ? queueRows.length : files.length}{' '}
              {(queueRows ? queueRows.length : files.length) === 1 ? 'file' : 'files'})
            </div>

            <div className="flex items-center gap-2">
              {onDownloadAllZip && doneCount > 1 && (
                <button
                  type="button"
                  disabled={zipBusy}
                  onClick={onDownloadAllZip}
                  className="h-8 px-3 rounded-lg bg-[#10B981] hover:bg-[#059669] text-white text-xs font-medium flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
                >
                  {zipBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Archive className="w-3.5 h-3.5" />}
                  <span>Download ZIP ({doneCount})</span>
                </button>
              )}
              {onClearAll && (
                <button
                  type="button"
                  onClick={onClearAll}
                  className="h-8 px-2.5 rounded-lg border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] hover:text-[#F43F5E] hover:border-[var(--border-focus)] flex items-center gap-1 cursor-pointer transition"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Clear
                </button>
              )}
            </div>
          </div>

          <div className="divide-y divide-[var(--border-subtle)] max-h-80 overflow-y-auto">
            {queueRows
              ? queueRows.map((row, idx) => {
                  const hasOut = typeof row.outputSize === 'number' && row.outputSize > 0;
                  const diffPct =
                    hasOut && row.originalSize > 0
                      ? Math.round(((row.originalSize - row.outputSize!) / row.originalSize) * 100)
                      : null;

                  return (
                    <div
                      key={row.id}
                      className="px-4 py-2.5 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        {row.previewUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={row.previewUrl}
                            alt={row.name}
                            className="w-9 h-9 rounded-md object-cover border border-[var(--border-subtle)] shrink-0 bg-[var(--bg-surface)]"
                          />
                        ) : (
                          <div className="w-9 h-9 rounded-md bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center justify-center shrink-0">
                            <FileText className="w-4 h-4 text-[#3B82F6]" />
                          </div>
                        )}

                        <div className="min-w-0 flex-1">
                          <div className="font-medium text-[var(--text-primary)] truncate">
                            {row.name}
                          </div>
                          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-[var(--text-muted)] mt-0.5">
                            <span>{formatBytesCompact(row.originalSize)}</span>
                            {hasOut && (
                              <>
                                <span>&rarr;</span>
                                <span className="text-[var(--text-primary)]">
                                  {formatBytesCompact(row.outputSize!)}
                                </span>
                              </>
                            )}
                            {diffPct !== null && (
                              <span
                                className={`px-1.5 py-0.5 rounded text-[10px] ${
                                  diffPct >= 0
                                    ? 'bg-[#10B981]/10 text-[#10B981]'
                                    : 'bg-[#F59E0B]/10 text-[#F59E0B]'
                                }`}
                              >
                                {diffPct >= 0 ? `-${diffPct}% saved` : `+${Math.abs(diffPct)}%`}
                              </span>
                            )}
                            {row.extraBadge && (
                              <span className="px-1.5 py-0.5 rounded border border-[var(--border-subtle)] text-[10px]">
                                {row.extraBadge}
                              </span>
                            )}
                          </div>
                          {row.error && (
                            <div className="text-[11px] text-[#F43F5E] flex items-center gap-1 mt-0.5">
                              <AlertCircle className="w-3.5 h-3.5" /> {row.error}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {row.status === 'processing' && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-mono text-[#3B82F6] px-2">
                            <Loader2 className="w-3.5 h-3.5 animate-spin" /> Running
                          </span>
                        )}
                        {row.status === 'done' && row.downloadUrl && (
                          <a
                            href={row.downloadUrl}
                            download={row.downloadName || row.name}
                            className="h-8 px-2.5 rounded-lg border border-[#3B82F6]/30 bg-[#3B82F6]/10 text-[#3B82F6] font-medium flex items-center gap-1.5 hover:bg-[#3B82F6]/15 transition"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">Download</span>
                          </a>
                        )}
                        {row.status === 'pending' && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-mono text-[var(--text-muted)] px-2">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Queued
                          </span>
                        )}
                        {onRemoveFile && (
                          <button
                            type="button"
                            onClick={() => onRemoveFile(idx)}
                            aria-label={`Remove ${row.name}`}
                            className="w-8 h-8 flex items-center justify-center rounded-lg text-[var(--text-muted)] hover:text-[#F43F5E] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              : files.map((file, idx) => (
                  <div
                    key={`${file.name}-${idx}`}
                    className="px-4 py-2.5 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <FileText className="w-4 h-4 text-[#3B82F6] shrink-0" />
                      <div className="min-w-0">
                        <div className="font-medium text-[var(--text-primary)] truncate">
                          {file.name}
                        </div>
                        <div className="text-[11px] font-mono text-[var(--text-muted)]">
                          {formatBytesCompact(file.size)}
                        </div>
                      </div>
                    </div>
                    {onRemoveFile && (
                      <button
                        type="button"
                        onClick={() => onRemoveFile(idx)}
                        aria-label={`Remove ${file.name}`}
                        className="w-8 h-8 flex items-center justify-center rounded-lg text-[var(--text-muted)] hover:text-[#F43F5E] cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
          </div>
        </div>
      )}
    </div>
  );
}
