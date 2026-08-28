interface PdfPageThumbnailProps {
  pageNumber: number;
  fileName: string;
  thumbnailUrl: string | null;
  selected: boolean;
  rotation?: number;
}

function PdfPageThumbnail({ pageNumber, fileName, thumbnailUrl, selected, rotation = 0 }: PdfPageThumbnailProps) {
  return (
    <div
      className={`group overflow-hidden rounded-xl border bg-slate-900 transition ${
        selected ? 'border-cyan-400 bg-cyan-500/10 shadow-lg shadow-cyan-900/20' : 'border-slate-700 hover:border-slate-500'
      }`}
    >
      <div className="flex h-40 items-center justify-center overflow-hidden rounded-t-xl bg-slate-800">
        {thumbnailUrl ? (
          <img
            src={thumbnailUrl}
            alt={`Page ${pageNumber} of ${fileName}`}
            className="h-full w-full object-cover"
            style={{
              transform: rotation !== 0 ? `rotate(${rotation}deg)` : undefined,
              transformOrigin: 'center',
              transition: 'transform 0.2s ease',
            }}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-sm text-slate-400">
            Loading...
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-3 px-3 py-2">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-white">Page {pageNumber}</p>
          <p className="truncate text-[11px] text-slate-400">{fileName}</p>
        </div>
        {selected && <span className="rounded-full bg-cyan-500 px-2 py-0.5 text-[10px] font-semibold text-slate-950">Selected</span>}
      </div>
    </div>
  );
}

export default PdfPageThumbnail;
