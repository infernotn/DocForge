import { PDFDocument } from 'pdf-lib';
import JSZip from 'jszip';
import type { PdfFile } from '@docforge/shared';
import type { PdfPageEntry } from '../types/pdf';

export function sanitizeFileStem(value: string): string {
  const sanitized = value.trim().replace(/[<>:"/\\|?*\x00-\x1F]+/g, '').replace(/\s+/g, ' ').trim();
  return sanitized || 'document';
}

export async function exportPageOrder(files: PdfFile[], pages: PdfPageEntry[], selectedIds: string[] = []): Promise<Blob> {
  const sourcePages = selectedIds.length > 0 ? pages.filter((page) => selectedIds.includes(page.id)) : pages;
  const mergedDoc = await PDFDocument.create();
  const sourceDocuments = new Map<string, PDFDocument>();

  for (const file of files) {
    sourceDocuments.set(file.id, await PDFDocument.load(await file.file.arrayBuffer()));
  }

  for (const page of sourcePages) {
    const sourceDoc = sourceDocuments.get(page.fileId);
    if (!sourceDoc) {
      continue;
    }

    const [copiedPage] = await mergedDoc.copyPages(sourceDoc, [page.pageNumber - 1]);
    mergedDoc.addPage(copiedPage);
  }

  const bytes = await mergedDoc.save();
  const arrayBuffer = new Uint8Array(bytes).slice().buffer as ArrayBuffer;
  return new Blob([arrayBuffer], { type: 'application/pdf' });
}

export function downloadPdf(blob: Blob, fileName: string): void {
  const normalizedFileName = fileName.endsWith('.pdf') ? fileName : `${fileName}.pdf`;
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = normalizedFileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 150);
}

export async function downloadZip(entries: Array<{ name: string; blob: Blob }>, archiveName: string): Promise<void> {
  const zip = new JSZip();

  for (const entry of entries) {
    zip.file(entry.name.endsWith('.pdf') ? entry.name : `${entry.name}.pdf`, entry.blob);
  }

  const archive = await zip.generateAsync({ type: 'blob' });
  downloadPdf(archive, archiveName.endsWith('.zip') ? archiveName : `${archiveName}.zip`);
}

export function buildExportName(files: PdfFile[], suffix: string, customName?: string): string {
  if (customName && customName.trim()) {
    return `${sanitizeFileStem(customName)}-${suffix}.pdf`;
  }

  const baseName = files.length > 0 ? files[0].name.replace(/\.pdf$/i, '') : 'document';
  return `${sanitizeFileStem(baseName)}-${suffix}.pdf`;
}
