import { useMemo } from 'react';
import PdfPageThumbnail from './PdfPageThumbnail';
import type { PdfPageEntry } from '../types/pdf';

interface PdfPageGridProps {
  pages: PdfPageEntry[];
  selectedPageIds: string[];
  onSelectPage: (pageId: string, multiSelect?: boolean) => void;
}

function PdfPageGrid({ pages, selectedPageIds, onSelectPage }: PdfPageGridProps) {
  const visiblePages = useMemo(() => pages, [pages]);

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 overflow-y-auto">
      {visiblePages.map((page) => (
        <button
          key={page.id}
          type="button"
          onClick={(event) => onSelectPage(page.id, event.metaKey || event.ctrlKey || event.shiftKey)}
          className="group text-left transition duration-200 hover:-translate-y-0.5"
          aria-label={`Select page ${page.pageNumber} from ${page.fileName}`}
        >
          <PdfPageThumbnail
            pageNumber={page.pageNumber}
            fileName={page.fileName}
            thumbnailUrl={page.thumbnailUrl}
            selected={selectedPageIds.includes(page.id)}
            rotation={page.rotation}
          />
        </button>
      ))}
    </div>
  );
}

export default PdfPageGrid;
