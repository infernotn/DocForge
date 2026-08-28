import { PDFDocument, degrees } from 'pdf-lib';
import type { PdfProcessor, SplitOptions } from '@docforge/shared';

const toPdfBlob = async (pdf: PDFDocument): Promise<Blob> => {
  const bytes = await pdf.save();
  return new Blob([new Uint8Array(bytes).slice().buffer], { type: 'application/pdf' });
};

const getUniquePageIndexes = (pages: number[], totalPages: number): number[] => {
  const pageSet = new Set<number>();

  for (const page of pages) {
    const pageIndex = Number(page);
    if (!Number.isInteger(pageIndex) || pageIndex < 1 || pageIndex > totalPages) {
      continue;
    }
    pageSet.add(pageIndex - 1);
  }

  return [...pageSet].sort((a, b) => a - b);
};

export class BrowserPdfProcessor implements PdfProcessor {
  async merge(files: File[]): Promise<Blob> {
    const merged = await PDFDocument.create();

    for (const file of files) {
      const source = await PDFDocument.load(await file.arrayBuffer());
      const pageIndexes = Array.from({ length: source.getPageCount() }, (_, index) => index);
      const copiedPages = await merged.copyPages(source, pageIndexes);
      copiedPages.forEach((page) => merged.addPage(page));
    }

    return toPdfBlob(merged);
  }

  async split(file: File, options: SplitOptions): Promise<Blob[]> {
    const source = await PDFDocument.load(await file.arrayBuffer());
    const totalPages = source.getPageCount();
    const indices = new Set<number>();

    for (const pageNumber of options.pageNumbers ?? []) {
      const normalized = Number(pageNumber);
      if (Number.isInteger(normalized) && normalized >= 1 && normalized <= totalPages) {
        indices.add(normalized - 1);
      }
    }

    for (const [start, end] of options.ranges ?? []) {
      const startIndex = Number(start);
      const endIndex = Number(end);
      if (!Number.isInteger(startIndex) || !Number.isInteger(endIndex)) {
        continue;
      }

      for (let pageIndex = Math.min(startIndex, endIndex); pageIndex <= Math.max(startIndex, endIndex); pageIndex += 1) {
        if (pageIndex >= 1 && pageIndex <= totalPages) {
          indices.add(pageIndex - 1);
        }
      }
    }

    const selectedIndexes = [...indices].sort((a, b) => a - b);

    if (selectedIndexes.length === 0) {
      const target = await PDFDocument.create();
      const allPages = await target.copyPages(source, Array.from({ length: totalPages }, (_, index) => index));
      allPages.forEach((page) => target.addPage(page));
      return [await toPdfBlob(target)];
    }

    const docs: Blob[] = [];

    for (const pageIndex of selectedIndexes) {
      const target = await PDFDocument.create();
      const [copiedPage] = await target.copyPages(source, [pageIndex]);
      target.addPage(copiedPage);
      docs.push(await toPdfBlob(target));
    }

    return docs;
  }

  async extract(file: File, pages: number[]): Promise<Blob> {
    const source = await PDFDocument.load(await file.arrayBuffer());
    const target = await PDFDocument.create();
    const pageIndexes = getUniquePageIndexes(pages, source.getPageCount());
    const pagesToCopy = await target.copyPages(source, pageIndexes);
    pagesToCopy.forEach((page) => target.addPage(page));
    return toPdfBlob(target);
  }

  async rotate(file: File, pages: number[], rotation: number): Promise<Blob> {
    const source = await PDFDocument.load(await file.arrayBuffer());
    const target = await PDFDocument.create();
    const pageIndexes = getUniquePageIndexes(pages, source.getPageCount());
    const pagesToCopy = await target.copyPages(source, pageIndexes);

    pagesToCopy.forEach((page) => {
      page.setRotation(degrees(rotation));
      target.addPage(page);
    });

    return toPdfBlob(target);
  }

  async deletePages(file: File, pages: number[]): Promise<Blob> {
    const source = await PDFDocument.load(await file.arrayBuffer());
    const totalPages = source.getPageCount();
    const indicesToRemove = new Set(getUniquePageIndexes(pages, totalPages).map((pageIndex) => pageIndex));

    if (indicesToRemove.size === totalPages) {
      throw new Error('Cannot delete all pages from a document.');
    }

    const remaining = Array.from({ length: totalPages }, (_, index) => index).filter((index) => !indicesToRemove.has(index));
    const target = await PDFDocument.create();
    const copiedPages = await target.copyPages(source, remaining);
    copiedPages.forEach((page) => target.addPage(page));
    return toPdfBlob(target);
  }
}

export class ServerPdfProcessor implements PdfProcessor {
  private readonly apiUrl: string;

  constructor(apiUrl = import.meta.env.VITE_PDF_API_URL ?? 'http://localhost:3000') {
    this.apiUrl = apiUrl;
  }

  private async request(endpoint: string, formData: FormData): Promise<Blob> {
    const response = await fetch(`${this.apiUrl}${endpoint}`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`Server processing failed: ${response.statusText}`);
    }

    return response.blob();
  }

  async merge(files: File[]): Promise<Blob> {
    const formData = new FormData();
    files.forEach((file) => formData.append('files', file));
    return this.request('/api/pdf/merge', formData);
  }

  async split(file: File, options: SplitOptions): Promise<Blob[]> {
    const formData = new FormData();
    formData.append('file', file);
    if (options.pageNumbers) {
      formData.append('pageNumbers', JSON.stringify(options.pageNumbers));
    }
    if (options.ranges) {
      formData.append('ranges', JSON.stringify(options.ranges));
    }

    const response = await fetch(`${this.apiUrl}/api/pdf/split`, {
      method: 'POST',
      body: formData,
    });
    if (!response.ok) {
      throw new Error(`Server processing failed: ${response.statusText}`);
    }
    const payload = (await response.json()) as { blobs?: Blob[] };
    return payload.blobs ?? [];
  }

  async extract(file: File, pages: number[]): Promise<Blob> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('pages', JSON.stringify(pages));
    return this.request('/api/pdf/extract', formData);
  }

  async rotate(file: File, pages: number[], rotation: number): Promise<Blob> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('pages', JSON.stringify(pages));
    formData.append('rotation', String(rotation));
    return this.request('/api/pdf/rotate', formData);
  }

  async deletePages(file: File, pages: number[]): Promise<Blob> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('pages', JSON.stringify(pages));
    return this.request('/api/pdf/delete-pages', formData);
  }
}
