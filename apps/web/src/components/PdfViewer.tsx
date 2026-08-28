import { useCallback, useEffect, useMemo, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import PdfPageGrid from './PdfPageGrid';
import type { PdfPageEntry } from '../types/pdf';
import type { PdfFile, ProcessingMode } from '@docforge/shared';
import { BrowserPdfProcessor, ServerPdfProcessor } from '../lib/pdfProcessor';
import { buildExportName, downloadPdf, downloadZip, exportPageOrder } from '../lib/pdfActions';
import { CheckSquare, Square, CornerUpLeft, CornerDownRight, ChevronUp, ChevronDown, Copy, Trash2, Scissors, RotateCw, FileText, Layers, Download } from 'lucide-react';

interface PdfViewerProps {
  files: PdfFile[];
  mode: ProcessingMode;
}

const HISTORY_LIMIT = 30;

function PdfViewer({ files, mode }: PdfViewerProps) {
  const [pages, setPages] = useState<PdfPageEntry[]>([]);
  const [selectedPageIds, setSelectedPageIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<PdfPageEntry[][]>([]);
  const [future, setFuture] = useState<PdfPageEntry[][]>([]);
  const [exportName, setExportName] = useState('document');

  useEffect(() => {
    setExportName(buildExportName(files, 'merged'));
  }, [files]);

  useEffect(() => {
    if (files.length === 0) {
      setPages([]);
      setSelectedPageIds([]);
      setHistory([]);
      setFuture([]);
      return;
    }

    let isCancelled = false;
    const nextPages: PdfPageEntry[] = [];

    const buildPages = async () => {
      setLoading(true);
      setHistory([]);
      setFuture([]);

      try {
        for (const file of files) {
          const pdfDocument = await pdfjsLib.getDocument({ data: await file.file.arrayBuffer() }).promise;
          for (let pageIndex = 1; pageIndex <= pdfDocument.numPages; pageIndex += 1) {
            const page = await pdfDocument.getPage(pageIndex);
            const viewport = page.getViewport({ scale: 0.24 });
            const canvas = document.createElement('canvas');
            const context = canvas.getContext('2d');
            canvas.width = viewport.width;
            canvas.height = viewport.height;

            if (context) {
              await page.render({ canvasContext: context, canvas, viewport }).promise;
            }

            nextPages.push({
              id: `${file.id}-${pageIndex}`,
              fileId: file.id,
              fileName: file.name,
              pageNumber: pageIndex,
              pageIndex,
              thumbnailUrl: canvas.toDataURL('image/png'),
              rotation: 0,
            });
          }
        }

        if (!isCancelled) {
          setPages(nextPages);
          setSelectedPageIds(nextPages.slice(0, 1).map((page) => page.id));
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    };

    void buildPages();

    return () => {
      isCancelled = true;
    };
  }, [files]);

  const commitPageChange = useCallback((updater: (currentPages: PdfPageEntry[]) => PdfPageEntry[]) => {
    setPages((currentPages) => {
      const nextPages = updater(currentPages);
      const hasChanged = JSON.stringify(currentPages) !== JSON.stringify(nextPages);

      if (hasChanged) {
        setHistory((existingHistory) => [...existingHistory.slice(-(HISTORY_LIMIT - 1)), currentPages]);
        setFuture([]);
      }

      return nextPages;
    });
  }, []);

  const undoLastChange = useCallback(() => {
    if (history.length === 0) {
      return;
    }

    const previous = history[history.length - 1];
    setFuture((existingFuture) => [...existingFuture, pages]);
    setHistory((existingHistory) => existingHistory.slice(0, -1));
    setPages(previous);
  }, [history, pages]);

  const redoLastChange = useCallback(() => {
    if (future.length === 0) {
      return;
    }

    const next = future[future.length - 1];
    setHistory((existingHistory) => [...existingHistory.slice(-(HISTORY_LIMIT - 1)), pages]);
    setFuture((existingFuture) => existingFuture.slice(0, -1));
    setPages(next);
  }, [future, pages]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'a') {
        event.preventDefault();
        setSelectedPageIds(pages.map((page) => page.id));
      }

      if (event.key === 'Escape') {
        event.preventDefault();
        setSelectedPageIds([]);
      }

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'z') {
        event.preventDefault();
        if (event.shiftKey) {
          redoLastChange();
          return;
        }
        undoLastChange();
      }

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'y') {
        event.preventDefault();
        redoLastChange();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [pages, redoLastChange, undoLastChange]);

  const summary = useMemo(() => {
    if (pages.length === 0) {
      return 'No pages loaded';
    }
    return `${pages.length} pages ready`;
  }, [pages]);

  const handleSelectPage = (pageId: string, multiSelect = false) => {
    setSelectedPageIds((current) => {
      if (multiSelect) {
        if (current.includes(pageId)) {
          return current.filter((id) => id !== pageId);
        }
        return [...current, pageId];
      }

      return [pageId];
    });
  };

  const moveSelectedPages = (direction: 'up' | 'down') => {
    if (selectedPageIds.length === 0) {
      return;
    }

    commitPageChange((currentPages) => {
      const reordered = [...currentPages];

      for (const pageId of [...selectedPageIds]) {
        const sourceIndex = reordered.findIndex((page) => page.id === pageId);
        const targetIndex = direction === 'up' ? sourceIndex - 1 : sourceIndex + 1;

        if (sourceIndex === -1 || targetIndex < 0 || targetIndex >= reordered.length) {
          continue;
        }

        const [page] = reordered.splice(sourceIndex, 1);
        reordered.splice(targetIndex, 0, page);
      }

      return reordered;
    });
  };

  const handleSelectAll = () => setSelectedPageIds(pages.map((page) => page.id));
  const handleClearSelection = () => setSelectedPageIds([]);

  const processor = mode === 'browser' ? new BrowserPdfProcessor() : new ServerPdfProcessor(import.meta.env.VITE_PDF_API_URL ?? 'http://localhost:3000');

  const handleDeleteSelected = async () => {
    if (selectedPageIds.length === 0) {
      return;
    }

    const nextPages = pages.filter((page) => !selectedPageIds.includes(page.id));
    if (nextPages.length === 0) {
      return;
    }

    const byFile = new Map<string, number[]>();
    for (const page of pages) {
      if (!selectedPageIds.includes(page.id)) continue;
      const current = byFile.get(page.fileId) ?? [];
      current.push(page.pageNumber);
      byFile.set(page.fileId, current);
    }

    for (const [fileId, pageNumbers] of byFile.entries()) {
      const file = files.find((item) => item.id === fileId);
      if (!file) continue;
      await processor.deletePages(file.file, pageNumbers);
    }

    commitPageChange(() => nextPages);
    setSelectedPageIds([]);
  };

  const handleDuplicateSelected = () => {
    if (selectedPageIds.length === 0) {
      return;
    }

    commitPageChange((currentPages) => {
      const duplicates = currentPages
        .filter((page) => selectedPageIds.includes(page.id))
        .map((page) => ({
          ...page,
          id: `${page.id}-copy-${Date.now()}-${Math.random().toString(16).slice(2)}`,
          rotation: page.rotation ?? 0,
        }));

      return [...currentPages, ...duplicates];
    });

    setSelectedPageIds([]);
  };

  const handleExtractSelected = async () => {
    if (selectedPageIds.length === 0) {
      return;
    }

    const selected = pages.filter((page) => selectedPageIds.includes(page.id));
    const byFile = new Map<string, number[]>();
    for (const page of selected) {
      const current = byFile.get(page.fileId) ?? [];
      current.push(page.pageNumber);
      byFile.set(page.fileId, current);
    }

    const fileEntries = [...byFile.entries()];
    const file = files.find((item) => item.id === fileEntries[0]?.[0]);
    if (!file) return;

    const blob = await processor.extract(file.file, fileEntries[0][1]);
    downloadPdf(blob, buildExportName(files, 'extracted', exportName));
  };

  const handleRotateSelected = async () => {
    if (selectedPageIds.length === 0) {
      return;
    }

    const selected = pages.filter((page) => selectedPageIds.includes(page.id));
    const byFile = new Map<string, number[]>();
    for (const page of selected) {
      const current = byFile.get(page.fileId) ?? [];
      current.push(page.pageNumber);
      byFile.set(page.fileId, current);
    }

    for (const [fileId, pageNumbers] of byFile.entries()) {
      const file = files.find((item) => item.id === fileId);
      if (!file) continue;
      const blob = await processor.rotate(file.file, pageNumbers, 90);
      downloadPdf(blob, `${file.name.replace(/\.pdf$/i, '')}-rotated.pdf`);
    }

    commitPageChange((currentPages) =>
      currentPages.map((page) => {
        if (!selectedPageIds.includes(page.id)) {
          return page;
        }
        return { ...page, rotation: ((page.rotation ?? 0) + 90) % 360 };
      }),
    );
    setSelectedPageIds([]);
  };

  const handleExport = async (selectedOnly: boolean) => {
    if (pages.length === 0) {
      return;
    }

    const blob = await exportPageOrder(files, pages, selectedOnly ? selectedPageIds : []);
    const name = buildExportName(files, selectedOnly ? 'selected' : 'merged', exportName);
    downloadPdf(blob, name);
  };

  const handleDownloadBundle = async () => {
    if (files.length === 0) {
      return;
    }

    const bundle = await Promise.all(
      files.map(async (file) => {
        const filePages = pages.filter((page) => page.fileId === file.id);
        const blob = await exportPageOrder([file], filePages, []);
        return {
          name: file.name.replace(/\.pdf$/i, ''),
          blob,
        };
      }),
    );

    await downloadZip(bundle, buildExportName(files, 'bundle', exportName));
  };

  const selectedCount = selectedPageIds.length;

  return (
    <div className="space-y-4">
      {/*<div className="flex items-center justify-between gap-3 rounded-xl border border-slate-700 bg-slate-950/50 p-3">*/}
      {/*  <div>*/}
      {/*    <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Viewer</p>*/}
      {/*    <h3 className="mt-1 text-lg font-semibold text-white">{summary}</h3>*/}
      {/*  </div>*/}
      {/*  <span className="rounded-full border border-slate-600 bg-slate-800 px-2.5 py-1 text-xs text-slate-300">*/}
      {/*    {selectedCount} selected*/}
      {/*  </span>*/}
      {/*</div>*/}

      {/*<div className="space-y-3 rounded-xl border border-slate-700 bg-slate-950/40 p-3">*/}
      {/*  <label className="block text-xs uppercase tracking-[0.18em] text-slate-400">Output filename</label>*/}
      {/*  <input*/}
      {/*    value={exportName}*/}
      {/*    onChange={(event) => setExportName(event.target.value)}*/}
      {/*    placeholder="document"*/}
      {/*    className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 outline-none ring-0 placeholder:text-slate-500 focus:border-cyan-500"*/}
      {/*  />*/}
      {/*</div>*/}



      {/* Action toolbar (icons only) */}
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-700 bg-slate-950/40 p-2">
        <button
          type="button"
          onClick={handleSelectAll}
          aria-label="Select all"
          title="Select all"
          className="rounded-lg border border-slate-600 bg-slate-800 p-2 text-slate-200 transition hover:border-slate-500 hover:bg-slate-700"
        >
          <CheckSquare className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={handleClearSelection}
          aria-label="Clear selection"
          title="Clear selection"
          disabled={selectedCount === 0}
          className="rounded-lg border border-slate-600 bg-slate-800 p-2 text-slate-200 transition hover:border-slate-500 hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Square className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => undoLastChange()}
          aria-label="Undo"
          title="Undo"
          disabled={history.length === 0}
          className="rounded-lg border border-slate-600 bg-slate-800 p-2 text-slate-200 transition hover:border-slate-500 hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <CornerUpLeft className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => redoLastChange()}
          aria-label="Redo"
          title="Redo"
          disabled={future.length === 0}
          className="rounded-lg border border-slate-600 bg-slate-800 p-2 text-slate-200 transition hover:border-slate-500 hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <CornerDownRight className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => moveSelectedPages('up')}
          aria-label="Move up"
          title="Move up"
          disabled={selectedCount === 0}
          className="rounded-lg border border-slate-600 bg-slate-800 p-2 text-slate-200 transition hover:border-slate-500 hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronUp className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => moveSelectedPages('down')}
          aria-label="Move down"
          title="Move down"
          disabled={selectedCount === 0}
          className="rounded-lg border border-slate-600 bg-slate-800 p-2 text-slate-200 transition hover:border-slate-500 hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronDown className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => void handleDuplicateSelected()}
          aria-label="Duplicate"
          title="Duplicate"
          disabled={selectedCount === 0}
          className="rounded-lg border border-slate-600 bg-slate-800 p-2 text-slate-200 transition hover:border-slate-500 hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Copy className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => void handleDeleteSelected()}
          aria-label="Delete"
          title="Delete"
          disabled={selectedCount === 0}
          className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-2 text-rose-200 transition hover:border-rose-400 hover:bg-rose-500/20 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => void handleExtractSelected()}
          aria-label="Extract"
          title="Extract"
          disabled={selectedCount === 0}
          className="rounded-lg border border-slate-600 bg-slate-800 p-2 text-slate-200 transition hover:border-slate-500 hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Scissors className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => void handleRotateSelected()}
          aria-label="Rotate"
          title="Rotate"
          disabled={selectedCount === 0}
          className="rounded-lg border border-slate-600 bg-slate-800 p-2 text-slate-200 transition hover:border-slate-500 hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <RotateCw className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => void handleExport(true)}
          aria-label="Export selected"
          title="Export selected"
          disabled={selectedCount === 0}
          className="rounded-lg border border-cyan-500/30 bg-cyan-500/10 p-2 text-cyan-200 transition hover:border-cyan-400 hover:bg-cyan-500/15 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <FileText className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => void handleExport(false)}
          aria-label="Merge all"
          title="Merge all"
          disabled={pages.length === 0}
          className="rounded-lg border border-violet-500/30 bg-violet-500/10 p-2 text-violet-200 transition hover:border-violet-400 hover:bg-violet-500/15 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Layers className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => void handleDownloadBundle()}
          aria-label="Download ZIP"
          title="Download ZIP"
          disabled={files.length === 0}
          className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-2 text-emerald-200 transition hover:border-emerald-400 hover:bg-emerald-500/15 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {loading ? (
        <div className="rounded-xl border border-slate-700 bg-slate-950/50 p-8 text-center text-slate-300">
          Rendering PDF thumbnails...
        </div>
      ) : (
        <PdfPageGrid pages={pages} selectedPageIds={selectedPageIds} onSelectPage={handleSelectPage} />
      )}
    </div>
  );
}

export default PdfViewer;
