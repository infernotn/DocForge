export interface PdfPageEntry {
  id: string;
  fileId: string;
  fileName: string;
  pageNumber: number;
  pageIndex: number;
  thumbnailUrl: string | null;
  rotation?: number;
}
