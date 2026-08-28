import { PDFDocument } from 'pdf-lib';
import type { PdfFile } from '@docforge/shared';
import type { PdfPageEntry } from '../types/pdf';

export async function duplicatePages(_files: PdfFile[], pages: PdfPageEntry[], selectedIds: string[]): Promise<PdfPageEntry[]> {
  if (selectedIds.length === 0) return pages;

  const nextPages: PdfPageEntry[] = [...pages];

  for (const pageId of [...selectedIds]) {
    const sourcePage = pages.find((page) => page.id === pageId);
    if (!sourcePage) continue;

    nextPages.push({
      ...sourcePage,
      id: `${sourcePage.fileId}-${sourcePage.pageNumber}-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    });
  }

  return nextPages;
}

export async function deletePages(pages: PdfPageEntry[], selectedIds: string[]): Promise<PdfPageEntry[]> {
  return pages.filter((page) => !selectedIds.includes(page.id));
}

export async function extractPages(files: PdfFile[], pages: PdfPageEntry[], selectedIds: string[]): Promise<Blob> {
  const selectedPages = pages.filter((page) => selectedIds.includes(page.id));
  if (selectedPages.length === 0) {
    return new Blob([], { type: 'application/pdf' });
  }

  const mergedDoc = await PDFDocument.create();
  const sourceDocs = new Map<string, PDFDocument>();

  for (const file of files) {
    sourceDocs.set(file.id, await PDFDocument.load(await file.file.arrayBuffer()));
  }

  for (const page of selectedPages) {
    const sourceDoc = sourceDocs.get(page.fileId);
    if (!sourceDoc) continue;
    const [copiedPage] = await mergedDoc.copyPages(sourceDoc, [page.pageNumber - 1]);
    mergedDoc.addPage(copiedPage);
  }

  const bytes = await mergedDoc.save();
  return new Blob([new Uint8Array(bytes).slice().buffer], { type: 'application/pdf' });
}

export async function rotatePages(files: PdfFile[], pages: PdfPageEntry[], selectedIds: string[], degrees: 90 | 180 | 270): Promise<PdfPageEntry[]> {
  return pages.map((page) => {
    if (!selectedIds.includes(page.id)) return page;
    return { ...page };
  });
}
