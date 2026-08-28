import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import type { PdfFile, ProcessingMode } from '@docforge/shared';

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url,
).toString();

export const DEFAULT_MAX_FILE_SIZE_MB = 500;
export const MAX_FILE_SIZE_BYTES = DEFAULT_MAX_FILE_SIZE_MB * 1024 * 1024;

const PDF_SIGNATURE = '%PDF-';

function isPdfFilename(name: string): boolean {
  return /\.pdf$/i.test(name);
}

function isPdfMimeType(type: string): boolean {
  return type === 'application/pdf' || type === 'application/x-pdf' || type === '';
}

export function formatFileSize(size: number): string {
  if (size < 1024) {
    return `${size} B`;
  }

  if (size < 1024 * 1024) {
    return `${(size / 1024).toFixed(1)} KB`;
  }

  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

export async function validatePdfFile(file: File): Promise<PdfFile> {
  if (!file) {
    throw new Error('No file was selected.');
  }

  if (!isPdfFilename(file.name)) {
    throw new Error('Only .pdf files are supported.');
  }

  if (!isPdfMimeType(file.type)) {
    throw new Error('The selected file does not have a valid PDF MIME type.');
  }

  if (file.size <= 0) {
    throw new Error('The selected file is empty.');
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error(`The file exceeds the ${DEFAULT_MAX_FILE_SIZE_MB} MB upload limit.`);
  }

  const buffer = await file.arrayBuffer();
  const header = new Uint8Array(buffer.slice(0, PDF_SIGNATURE.length));
  const headerText = Array.from(header)
    .map((byte) => String.fromCharCode(byte))
    .join('');

  if (!headerText.startsWith(PDF_SIGNATURE)) {
    throw new Error('The selected file is not a valid PDF.');
  }

  try {
    const pdfDocument = await pdfjsLib.getDocument({ data: buffer }).promise;
    return {
      id: crypto.randomUUID(),
      name: file.name,
      size: file.size,
      pageCount: pdfDocument.numPages,
      file,
    };
  } catch (error) {
    if (
      typeof error === 'object' &&
      error !== null &&
      'name' in error &&
      error.name === 'PasswordException'
    ) {
      throw new Error('Password-protected PDFs are not supported.');
    }

    throw new Error('The selected file is corrupted or invalid.');
  }
}

export function getModeSummary(mode: ProcessingMode): { title: string; detail: string; accent: string } {
  return mode === 'browser'
    ? {
        title: 'Browser',
        detail: 'Files remain on your device.',
        accent: 'text-cyan-300',
      }
    : {
        title: 'Server',
        detail: 'Files are temporarily uploaded for processing.',
        accent: 'text-violet-300',
      };
}
