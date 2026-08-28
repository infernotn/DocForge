export const APP_NAME = 'DocForge';
export const DEFAULT_API_URL = 'http://localhost:3000';

export type ProcessingMode = 'browser' | 'server';

export interface SplitOptions {
  pageNumbers?: number[];
  ranges?: Array<[number, number]>;
}

export interface PdfFile {
  id: string;
  name: string;
  size: number;
  pageCount: number;
  file: File;
}

export interface PdfProcessor {
  merge(files: File[]): Promise<Blob>;
  split(file: File, options: SplitOptions): Promise<Blob[]>;
  extract(file: File, pages: number[]): Promise<Blob>;
  rotate(file: File, pages: number[], rotation: number): Promise<Blob>;
  deletePages(file: File, pages: number[]): Promise<Blob>;
}

export interface ApiHealthResponse {
  ok: boolean;
  app: string;
  mode: ProcessingMode;
  timestamp: string;
}
