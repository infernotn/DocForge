import { type ChangeEvent, type DragEvent, useCallback, useMemo, useRef, useState } from 'react';
import { FileUp, MonitorSmartphone, Server, Settings, Trash2, X } from 'lucide-react';
import type { PdfFile, ProcessingMode } from '@docforge/shared';
import PdfViewer from './components/PdfViewer';
import { formatFileSize, getModeSummary, validatePdfFile } from './lib/pdfImport';

function App() {
  const [mode, setMode] = useState<ProcessingMode>('browser');
  const [files, setFiles] = useState<PdfFile[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const processFiles = useCallback(async (incomingFiles: FileList | File[]) => {
    const nextFiles = Array.from(incomingFiles);
    if (nextFiles.length === 0) {
      return;
    }

    const validFiles: PdfFile[] = [];
    const invalidMessages: string[] = [];

    for (const file of nextFiles) {
      try {
        const validatedFile = await validatePdfFile(file);
        validFiles.push(validatedFile);
      } catch (error) {
        invalidMessages.push(error instanceof Error ? error.message : 'Could not import the selected PDF.');
      }
    }

    if (validFiles.length > 0) {
      setFiles((currentFiles) => [...currentFiles, ...validFiles]);
    }

    if (invalidMessages.length > 0) {
      setErrors(invalidMessages);
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, []);

  const statusLabel = useMemo(() => `Processing: ${getModeSummary(mode).title}`, [mode]);
  const modeSummary = getModeSummary(mode);

  const handleFileInput = (event: ChangeEvent<HTMLInputElement>) => {
    const selected = event.target.files;
    if (selected) {
      void processFiles(selected);
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragActive(false);
    void processFiles(event.dataTransfer.files);
  };

  const removeFile = (id: string) => {
    setFiles((currentFiles) => currentFiles.filter((file) => file.id !== id));
  };

  return (
    <main className="  bg-[radial-gradient(circle_at_top,_rgba(34,211,238,0.18),_transparent_35%),linear-gradient(180deg,#020817,#0f172a_30%,#020817)] px-4 py-6 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl rounded-[28px] border border-slate-800 bg-slate-900/80 shadow-[0_30px_80px_rgba(15,23,42,0.75)] backdrop-blur-xl">
        <header className="flex flex-col gap-4 border-b border-slate-700/80 px-5 py-5 sm:px-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex  flex-col md:flex-row gap-4 align-middle justify-between w-full h-full items-center ">
            {/*<div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-500/10 ring-1 ring-cyan-400/30">*/}
            {/*  <FileUp className="h-5 w-5 text-cyan-300" />*/}
            {/*</div>*/}
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.28em] text-cyan-400">PDF tools</p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">DocForge</h1>
            </div>

            <div className="flex  flex-col justify-center gap-4 rounded-2xl border border-slate-700/80 bg-slate-950/60 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                {/*<p className="text-xs uppercase tracking-[0.2em] text-slate-400">Status</p>*/}
                <p className="mt-1 text-base font-semibold text-slate-100">Processing :</p>
                {/*<p className="text-[0.6rem]  tracking-[0.2em] text-slate-400">  {modeSummary.detail}</p>*/}
              </div>
              <div className="flex items-center gap-2 self-start sm:self-auto">
              {/*<span className="rounded-full border border-slate-600 bg-slate-800 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-300">*/}
              {/*  {files.length > 0 ? `${files.length} docs` : 'No docs'}*/}
              {/*</span>*/}

                {/*  <button*/}
                {/*    type="button"*/}
                {/*    onClick={() => fileInputRef.current?.click()}*/}
                {/*    className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/40 bg-cyan-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"*/}
                {/*  >*/}
                <button
                        type="button"
                        onClick={() => mode === 'browser'? setMode('server') : setMode('browser')}
                    className={`rounded-full border px-3 py-1 text-xs font-medium ${mode === 'browser' ? 'border-cyan-500/30 bg-cyan-500/10 text-cyan-200' : 'border-violet-500/30 bg-violet-500/10 text-violet-200'}`}>
                {modeSummary.title}
              </button>
              </div>
            </div>
          </div>

          {/*<div className="flex items-center gap-3 self-start lg:self-auto">*/}
          {/*  <button*/}
          {/*    type="button"*/}
          {/*    onClick={() => fileInputRef.current?.click()}*/}
          {/*    className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/40 bg-cyan-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"*/}
          {/*  >*/}
          {/*    <FileUp className="h-4 w-4" />*/}
          {/*    Import PDF*/}
          {/*  </button>*/}
          {/*  <button*/}
          {/*    type="button"*/}
          {/*    className="inline-flex items-center gap-2 rounded-xl border border-slate-600 bg-slate-800/90 px-4 py-2.5 text-sm font-medium text-slate-100 transition hover:border-slate-500 hover:bg-slate-700"*/}
          {/*    aria-label="Open settings"*/}
          {/*  >*/}
          {/*    <Settings className="h-4 w-4" />*/}
          {/*    Settings*/}
          {/*  </button>*/}
          {/*</div>*/}

        </header>

        <div className="px-5 py-5 sm:px-8 sm:py-8">


          <div className="grid gap-6
           {/*xl:grid-cols-[320px_minmax(0,1fr)] */}
           xl:items-start">
            {/*<aside className="self-start rounded-2xl border border-slate-700/80 bg-slate-950/50 p-4 md:p-5">*/}
            {/*  <div className="mb-4 flex items-start justify-between gap-3">*/}
            {/*    <h2 className="text-base font-semibold text-white md:text-lg">How do you want to process your PDFs?</h2>*/}
            {/*    <span className="mt-0.5 rounded-full border border-slate-700 bg-slate-900 px-2 py-1 text-[10px] uppercase tracking-[0.2em] text-slate-400">*/}
            {/*      {modeSummary.title}*/}
            {/*    </span>*/}
            {/*  </div>*/}

              {/*<div className="space-y-3">*/}
              {/*  <button*/}
              {/*    type="button"*/}
              {/*    onClick={() => setMode('browser')}*/}
              {/*    className={`w-full rounded-2xl border p-3.5 text-left transition duration-200 ${*/}
              {/*      mode === 'browser'*/}
              {/*        ? 'border-cyan-500/50 bg-cyan-500/10 shadow-lg shadow-cyan-900/20 ring-1 ring-cyan-400/30'*/}
              {/*        : 'border-slate-700 bg-slate-900/70 hover:border-slate-500 hover:bg-slate-900'*/}
              {/*    }`}*/}
              {/*  >*/}
              {/*    <div className="flex items-start gap-3">*/}
              {/*      <span className="mt-1 flex h-5 w-5 items-center justify-center rounded-full border border-cyan-400 bg-cyan-500/10 text-cyan-200">*/}
              {/*        {mode === 'browser' ? '●' : '○'}*/}
              {/*      </span>*/}
              {/*      <div>*/}
              {/*        <div className="flex items-center gap-2">*/}
              {/*          <MonitorSmartphone className="h-4 w-4 text-cyan-300" />*/}
              {/*          <p className="text-sm font-semibold text-white md:text-base">Browser</p>*/}
              {/*        </div>*/}
              {/*        <p className="mt-1 text-xs text-slate-300 md:text-sm">Files stay on your device and process instantly.</p>*/}
              {/*      </div>*/}
              {/*    </div>*/}
              {/*  </button>*/}

              {/*  <button*/}
              {/*    type="button"*/}
              {/*    onClick={() => setMode('server')}*/}
              {/*    className={`w-full rounded-2xl border p-3.5 text-left transition duration-200 ${*/}
              {/*      mode === 'server'*/}
              {/*        ? 'border-violet-500/50 bg-violet-500/10 shadow-lg shadow-violet-900/20 ring-1 ring-violet-400/30'*/}
              {/*        : 'border-slate-700 bg-slate-900/70 hover:border-slate-500 hover:bg-slate-900'*/}
              {/*    }`}*/}
              {/*  >*/}
              {/*    <div className="flex items-start gap-3">*/}
              {/*      <span className="mt-1 flex h-5 w-5 items-center justify-center rounded-full border border-violet-400 bg-violet-500/10 text-violet-200">*/}
              {/*        {mode === 'server' ? '●' : '○'}*/}
              {/*      </span>*/}
              {/*      <div>*/}
              {/*        <div className="flex items-center gap-2">*/}
              {/*          <Server className="h-4 w-4 text-violet-300" />*/}
              {/*          <p className="text-sm font-semibold text-white md:text-base">Server</p>*/}
              {/*        </div>*/}
              {/*        <p className="mt-1 text-xs text-slate-300 md:text-sm">Files are temporarily uploaded for processing.</p>*/}
              {/*      </div>*/}
              {/*    </div>*/}
              {/*  </button>*/}
              {/*</div>*/}

            {/*</aside>*/}

            <section
              className={`sticky top-0 min-h-[560px] min-w-full h-full rounded-2xl border border-dashed p-6 transition-all duration-200 sm:p-8 ${dragActive ? 'border-cyan-400 bg-cyan-500/5 shadow-[0_0_0_1px_rgba(34,211,238,0.25)]' : 'border-slate-700 bg-slate-950/40'}`}
              onDragOver={(event) => {
                event.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDrop}
            >
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="application/pdf,.pdf"
                className="hidden"
                aria-label="Import PDF"
                onChange={handleFileInput}
              />

              {files.length === 0 ? (
                <div className="flex h-full min-h-[320px] flex-col items-center justify-center rounded-2xl border border-slate-800 bg-slate-900/60 px-6 text-center">
                  <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-slate-700 bg-slate-800 text-slate-300 shadow-inner shadow-slate-900/80">
                    <FileUp className="h-7 w-7" />
                  </div>

                  <h3 className="text-2xl font-semibold text-white">No PDFs loaded yet</h3>
                  <p className="mt-3 max-w-md text-sm text-slate-300">
                    Drop a PDF here or choose a file to start working in {modeSummary.title.toLowerCase()} mode.
                  </p>

                  <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center justify-center rounded-xl bg-cyan-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
                    >
                      Choose PDF
                    </button>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center justify-center rounded-xl border border-slate-600 bg-slate-800/80 px-4 py-2.5 text-sm font-medium text-slate-100 transition hover:border-slate-500 hover:bg-slate-700"
                    >
                      Browse files
                    </button>
                  </div>

                  {/*<div className="mt-8 rounded-xl border border-slate-700 bg-slate-950/80 px-4 py-3 text-sm text-slate-300">*/}
                  {/*  <span className={modeSummary.accent}>{modeSummary.title}</span>*/}
                  {/*  {' '}*/}
                  {/*  {modeSummary.detail}*/}
                  {/*</div>*/}
                </div>
              ) : (
                <div className="space-y-5 space-x-5 flex">

<PdfViewer files={files} mode={mode} />
                  <div className="flex flex-col gap-5 w-[40%] ">

                    <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="rounded-xl border border-slate-600 bg-slate-800/90 px-3 py-2 text-sm font-medium text-slate-100 transition hover:border-slate-500 hover:bg-slate-700"
                    >
                      Add PDF
                    </button>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-cyan-500/20 bg-cyan-500/5 p-3">
                      <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-cyan-200">Documents</p>
                      <p className="mt-2 text-2xl font-semibold text-white">{files.length}</p>
                    </div>
                    <div className="rounded-xl border border-violet-500/20 bg-violet-500/5 p-3">
                      <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-violet-200">Total pages</p>
                      <p className="mt-2 text-2xl font-semibold text-white">{files.reduce((sum, file) => sum + file.pageCount, 0)}</p>
                    </div>

                  </div>

                  <div className="space-y-3 flex flex-col gap-3">

                    {files.map((pdfFile) => (
                      <div key={pdfFile.id} className="flex flex-col gap-3 rounded-xl border border-slate-700 bg-slate-900/60 p-3 transition hover:border-slate-500 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-base font-medium text-white">{pdfFile.name}</p>
                          <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-slate-300">
                            <span>{pdfFile.pageCount} pages</span>
                            <span className="text-slate-600">•</span>
                            <span>{formatFileSize(pdfFile.size)}</span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeFile(pdfFile.id)}
                          className="inline-flex items-center gap-2 self-start rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm font-medium text-rose-200 transition hover:border-rose-400 hover:bg-rose-500/20"
                        >
                          <Trash2 className="h-4 w-4" />
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                  </div>

                </div>
              )}

              {errors.length > 0 && (
                <div className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-100">
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <span className="font-medium">Import warnings</span>
                    <button
                      type="button"
                      aria-label="Clear import errors"
                      onClick={() => setErrors([])}
                      className="rounded-full p-1 text-rose-200 hover:bg-rose-900/30"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <ul className="list-disc space-y-1 pl-5">
                    {errors.map((message) => (
                      <li key={message}>{message}</li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}

export default App;
