# Full Development Prompt — PDF Manager Web Application

## 0. Role

Act as a senior full-stack TypeScript engineer and software architect.

Build a production-quality web application for managing PDF files.

The application must support both:

1. **Browser processing** — PDF files are processed locally in the user's browser.
2. **Server processing** — PDF files are uploaded to a backend API and processed on the server.

The user must explicitly choose the processing mode.

Build the project incrementally according to the development stages defined below.

Do not skip stages.

At the end of each stage:

- Ensure the project compiles.
- Fix TypeScript errors.
- Verify the implemented functionality.
- Keep the application runnable.
- Do not introduce unnecessary features from future stages.
- Do not use mocked functionality when implementing real PDF operations.

---

# 1. Product Vision

Create a modern PDF management application similar in concept to tools such as Smallpdf, iLovePDF, or PDF24, but with a strong **local-first architecture**.

The application should allow users to:

- Import PDFs
- Preview PDF pages
- Merge PDFs
- Split PDFs
- Reorder pages
- Delete pages
- Duplicate pages
- Rotate pages
- Extract pages
- Export PDFs
- Process files locally or through a server

Future versions should be able to support:

- Compression
- Watermarks
- Page numbering
- Metadata editing
- Password protection
- Annotations
- OCR
- Digital signatures
- PDF-to-image
- Image-to-PDF
- PDF-to-Word

Do not implement these future features unless explicitly requested in a later stage.

---

# 2. Core Technical Stack

## Frontend

Use:

- React
- TypeScript
- Vite
- Tailwind CSS
- `pdf-lib`
- `pdfjs-dist`
- Lucide React

Use modern React functional components and hooks.

Use strict TypeScript.

Avoid `any`.

---

## Backend

Use:

- Node.js
- TypeScript
- Fastify or Express
- `pdf-lib`
- Multipart file upload handling

Prefer Fastify if there is no project constraint requiring Express.

The backend must be independent from the frontend.

---

## Testing

Use:

- Vitest for unit tests
- React Testing Library for UI tests

Add integration tests for backend PDF endpoints.

---

# 3. High-Level Architecture

Use this architecture:

```text
                    ┌──────────────────────┐
                    │       React UI       │
                    │      TypeScript      │
                    └──────────┬───────────┘
                               │
                               ▼
                    ┌──────────────────────┐
                    │   PDF Processor API   │
                    │    abstraction layer  │
                    └──────────┬───────────┘
                               │
                   ┌───────────┴───────────┐
                   │                       │
                   ▼                       ▼
          ┌─────────────────┐    ┌─────────────────┐
          │ Browser Processor│    │ Server Processor │
          │    pdf-lib      │    │     REST API     │
          └─────────────────┘    └────────┬────────┘
                                           │
                                           ▼
                                  ┌─────────────────┐
                                  │ Node.js Backend │
                                  │     pdf-lib     │
                                  └─────────────────┘
```

The UI must not directly depend on whether processing is local or remote.

---

# 4. Monorepo Structure

Use a clean monorepo structure:

```text
pdf-manager/
│
├── apps/
│   ├── web/
│   │   ├── src/
│   │   ├── public/
│   │   ├── package.json
│   │   └── vite.config.ts
│   │
│   └── api/
│       ├── src/
│       ├── tests/
│       └── package.json
│
├── packages/
│   └── shared/
│       ├── src/
│       └── package.json
│
├── package.json
├── tsconfig.json
├── README.md
└── .env.example
```

Use npm workspaces, pnpm workspaces, or another clean workspace solution.

Prefer a simple setup unless there is a strong reason to introduce a more complex monorepo tool.

---

# 5. Processing Modes

## Browser Mode

When Browser mode is selected:

- Files remain on the user's device.
- No PDF is uploaded.
- Use `pdf-lib`.
- Use PDF.js for rendering.
- Use Web Workers for expensive operations when appropriate.

Display:

```text
Local processing
Your files stay on your device.
```

---

## Server Mode

When Server mode is selected:

- Files are uploaded to the API.
- The backend processes the files.
- Files should be stored only temporarily.
- Temporary files must be deleted after processing.

Display:

```text
Server processing
Files are temporarily uploaded for processing.
```

---

# 6. Processing Abstraction

Create a common interface:

```ts
interface PdfProcessor {
  merge(files: File[]): Promise<Blob>;

  split(
    file: File,
    options: SplitOptions
  ): Promise<Blob[]>;

  extract(
    file: File,
    pages: number[]
  ): Promise<Blob>;

  rotate(
    file: File,
    pages: number[],
    rotation: number
  ): Promise<Blob>;

  deletePages(
    file: File,
    pages: number[]
  ): Promise<Blob>;
}
```

Implement:

```text
BrowserPdfProcessor
ServerPdfProcessor
```

The UI should interact only with `PdfProcessor`.

---

# 7. Development Stages

# STAGE 0 — Project Foundation

## Objective

Create the initial project structure.

Implement:

- Monorepo
- React frontend
- TypeScript
- Vite
- Tailwind
- Node.js backend
- Shared package
- ESLint
- Prettier
- Vitest

Create:

```text
.env.example
README.md
.gitignore
```

Example environment variables:

```env
VITE_PDF_API_URL=http://localhost:3000
PORT=3000
MAX_FILE_SIZE_MB=500
```

## Acceptance Criteria

- `npm install` works.
- Frontend starts.
- Backend starts.
- TypeScript compilation succeeds.
- Tests run successfully.
- No TypeScript errors.

Do not implement PDF functionality yet.

---

# STAGE 1 — Application Shell

## Objective

Create the main user interface.

Implement:

### Header

```text
PDF Manager
```

Actions:

- Import PDF
- Settings

### Main workspace

Create:

- Empty state
- File drop zone
- Processing mode selector

Example:

```text
How do you want to process your PDFs?

○ Browser
  Files remain on your device.

○ Server
  Files are temporarily uploaded.
```

### Status indicator

Show:

```text
Processing: Browser
```

or:

```text
Processing: Server
```

## Acceptance Criteria

- Responsive layout.
- Clean desktop UI.
- Mobile-compatible.
- Processing mode can be changed.
- No PDF processing yet.

---

# STAGE 2 — PDF Import

## Objective

Implement real PDF file import.

Support:

- File picker
- Drag and drop
- Multiple PDFs

Validate:

- Extension
- MIME type
- PDF signature/content
- File size

Create a typed model:

```ts
interface PdfFile {
  id: string;
  name: string;
  size: number;
  pageCount: number;
  file: File;
}
```

Display:

```text
filename.pdf
12 pages
2.4 MB
Remove
```

## Error Handling

Handle:

- Invalid PDF
- Corrupted PDF
- Password protected PDF
- Oversized file

## Acceptance Criteria

- Real PDF files can be imported.
- Multiple PDFs can be imported.
- Invalid files are rejected.
- Files can be removed.

---

# STAGE 3 — PDF Rendering

## Objective

Render PDF pages using PDF.js.

Create:

```text
PdfPageGrid
PdfPageThumbnail
PdfViewer
```

Each page should display:

- Thumbnail
- Page number
- Source document
- Selection state

Use lazy loading.

Avoid rendering all pages at full resolution.

## Performance

For large documents:

- Render thumbnails at low resolution.
- Cache thumbnails.
- Avoid unnecessary React re-renders.
- Consider virtualization.

## Acceptance Criteria

A 100+ page PDF should remain usable without obvious UI freezing.

---

# STAGE 4 — Page Selection

## Objective

Implement page selection.

Support:

- Single selection
- Multiple selection
- Select all
- Clear selection

Keyboard:

```text
Ctrl/Cmd + A
Escape
```

Display:

```text
5 pages selected
```

Add selection actions toolbar:

```text
Rotate
Duplicate
Delete
Extract
```

## Acceptance Criteria

Page selection works correctly across multiple imported PDFs.

---

# STAGE 5 — Reorder Pages

## Objective

Implement drag-and-drop page ordering.

Users should be able to rearrange pages across different PDF files.

Example:

```text
Document A — Page 1
Document A — Page 2
Document B — Page 1
Document B — Page 2
```

can become:

```text
Document B — Page 2
Document A — Page 1
Document B — Page 1
Document A — Page 2
```

Create a clear page model independent of source PDF ordering.

## Acceptance Criteria

- Drag and drop works.
- Page ordering persists.
- Export follows the visual ordering exactly.

---

# STAGE 6 — Page Operations

Implement real PDF operations.

## Delete

Delete selected pages.

Prevent accidentally creating an empty document.

## Duplicate

Duplicate selected pages.

## Rotate

Support:

```text
90°
180°
270°
```

Apply rotation to:

- One page
- Selected pages
- All pages

## Extract

Selected pages become a new PDF.

## Acceptance Criteria

Each operation produces valid PDF output.

Test with real PDFs.

---

# STAGE 7 — Merge PDFs

## Objective

Implement real PDF merging.

Example:

```text
A.pdf
B.pdf
C.pdf
```

Result:

```text
merged.pdf
```

Allow users to reorder source PDFs before merging.

Use `pdf-lib`.

Support Browser mode first.

## Acceptance Criteria

- Multiple PDFs merge correctly.
- Page order is correct.
- Output PDF opens in standard PDF viewers.
- Metadata and page sizes are handled safely.

---

# STAGE 8 — Split PDFs

Implement three split modes.

## Mode A — Page ranges

Example:

```text
1-5
6-10
11-15
```

## Mode B — Extract pages

Example:

```text
1,3,5,8
```

## Mode C — Every N pages

Example:

```text
Every 5 pages
```

Output multiple PDFs.

Provide:

```text
Download All
```

Generate a ZIP client-side when multiple files are created.

## Acceptance Criteria

All split modes work correctly.

---

# STAGE 9 — Export System

Create a reusable export system.

Allow:

- Filename customization
- Download
- ZIP download for multiple files

Example:

```text
Output filename:

[ my-document.pdf ]

[ Export PDF ]
```

For multiple outputs:

```text
[ Download All ]
```

Ensure Blob URLs are properly released.

---

# STAGE 10 — Undo / Redo

Implement operation history.

Support:

```text
Undo
Redo
```

Operations:

- Reorder
- Delete
- Duplicate
- Rotate

Keyboard:

```text
Ctrl/Cmd + Z
Ctrl/Cmd + Shift + Z
```

Use immutable state/history.

Do not duplicate entire PDF binary buffers for every history state.

Store document/page operations rather than unnecessarily duplicating large binary data.

---

# STAGE 11 — Browser Processor

## Objective

Create the complete local processing engine.

Implement:

```text
BrowserPdfProcessor
```

Using:

- pdf-lib
- PDF.js
- Web Workers where beneficial

All core operations should work without the backend.

## Acceptance Criteria

Disconnect the backend.

The application must still support:

- Import
- Preview
- Reorder
- Delete
- Duplicate
- Rotate
- Merge
- Split
- Extract
- Export

---

# STAGE 12 — Backend API

## Objective

Create the server-side PDF processing API.

Implement:

```text
POST /api/pdf/merge
POST /api/pdf/split
POST /api/pdf/extract
POST /api/pdf/rotate
POST /api/pdf/delete-pages
```

Use multipart uploads.

Return processed files using appropriate content types.

Implement:

- Request validation
- File validation
- File size limits
- Error handling
- Temporary file management

---

# STAGE 13 — Server Processor

Implement:

```text
ServerPdfProcessor
```

It must implement the same `PdfProcessor` interface as the browser processor.

Example:

```ts
const processor =
  mode === 'browser'
    ? browserPdfProcessor
    : serverPdfProcessor;
```

The UI must not contain server-specific processing logic.

---

# STAGE 14 — Upload and Processing Progress

For Server mode, display:

```text
Uploading
██████████░░░░░░ 60%
```

Then:

```text
Processing
████████████░░░░ 75%
```

Then:

```text
Preparing download
████████████████ 100%
```

For Browser mode:

```text
Processing locally
████████████░░░░ 75%
```

Use cancellation where technically possible.

---

# STAGE 15 — Server Security

Implement:

## Upload restrictions

- Maximum file size
- PDF validation
- MIME validation
- File signature validation

## Temporary storage

Files must be deleted automatically after processing.

## Security

Implement:

- Rate limiting
- Request timeout
- Filename sanitization
- Safe temporary directories
- Error isolation

Never execute uploaded content.

Never trust filenames or MIME types supplied by clients.

---

# STAGE 16 — Large File Optimization

Optimize both processing modes.

## Browser

Use:

- Web Workers
- Lazy rendering
- Thumbnail caching
- Virtualized page lists
- Efficient ArrayBuffer management

## Server

Use:

- Streaming uploads where appropriate
- Temporary files
- Worker processes/queues if necessary
- Memory limits
- Processing timeouts

The UI must remain responsive.

---

# STAGE 17 — Advanced UX

Implement:

### Keyboard shortcuts

```text
Ctrl/Cmd + Z → Undo
Ctrl/Cmd + Shift + Z → Redo
Ctrl/Cmd + A → Select all
Delete → Delete selected
Escape → Clear selection
```

### Context menu

Right-click page:

```text
Rotate clockwise
Rotate counter-clockwise
Duplicate
Delete
Extract
```

### Confirmation dialogs

For destructive operations:

```text
Delete 12 pages?

[Cancel] [Delete]
```

---

# STAGE 18 — Settings

Create a settings panel.

Options:

```text
Processing Mode

○ Browser
○ Server

Server URL
[ http://localhost:3000 ]

Maximum file size
[ 500 MB ]

Ask before switching mode
[✓]
```

Use environment variables for production configuration.

Do not expose secrets in frontend environment variables.

---

# STAGE 19 — Error Handling

Create a centralized error model.

Example:

```ts
interface PdfError {
  code: string;
  message: string;
  details?: unknown;
}
```

Support errors such as:

```text
INVALID_PDF
PASSWORD_PROTECTED
FILE_TOO_LARGE
PROCESSING_FAILED
SERVER_UNAVAILABLE
UPLOAD_FAILED
NETWORK_ERROR
NO_PAGES_SELECTED
EMPTY_DOCUMENT
```

Display human-readable messages.

Never expose stack traces to normal users.

---

# STAGE 20 — Accessibility

Implement:

- Semantic HTML
- Keyboard navigation
- Focus management
- Accessible dialogs
- ARIA labels
- Screen-reader-compatible controls
- Keyboard alternative to drag-and-drop
- Visible focus indicators

Do not make drag-and-drop the only way to reorder pages.

---

# STAGE 21 — Testing

## Unit Tests

Test:

- PDF merging
- PDF splitting
- Page extraction
- Rotation
- Deletion
- Duplication
- Ordering
- Validation
- Error handling

## Frontend Tests

Test:

- Upload
- Selection
- Reordering
- Toolbar actions
- Mode switching
- Dialogs
- Error states

## Backend Tests

Test:

```text
POST /api/pdf/merge
POST /api/pdf/split
POST /api/pdf/extract
POST /api/pdf/rotate
POST /api/pdf/delete-pages
```

Test:

- Valid PDFs
- Invalid PDFs
- Missing files
- Oversized files
- Multiple files
- Malformed requests

---

# STAGE 22 — End-to-End Testing

Add E2E tests using Playwright.

Test the complete workflows:

## Workflow 1

```text
Import PDF
→ Preview
→ Reorder pages
→ Rotate page
→ Delete page
→ Export
```

## Workflow 2

```text
Import multiple PDFs
→ Reorder documents
→ Merge
→ Export
```

## Workflow 3

```text
Import PDF
→ Split by range
→ Download ZIP
```

## Workflow 4

```text
Switch to Server mode
→ Upload
→ Process
→ Download
```

## Workflow 5

```text
Server unavailable
→ Display error
→ Switch to Browser
→ Process locally
```

---

# STAGE 23 — Performance Testing

Test with:

- 10-page PDF
- 100-page PDF
- 500-page PDF
- Multiple PDFs
- Large PDFs

Measure:

- Initial rendering time
- Thumbnail rendering
- Memory usage
- Processing time
- Export time

Avoid unnecessary optimization before measuring.

---

# STAGE 24 — Production Readiness

Implement:

- Production environment configuration
- Proper logging
- API health endpoint

```text
GET /health
```

Return:

```json
{
  "status": "ok"
}
```

Configure:

- CORS
- Security headers
- Request limits
- Error handling
- Graceful shutdown

---

# STAGE 25 — Documentation

Create a comprehensive README.

Include:

## Installation

```bash
npm install
```

## Development

```bash
npm run dev
```

## Build

```bash
npm run build
```

## Test

```bash
npm run test
```

## Project architecture

Explain:

```text
Frontend
Backend
Shared package
PDF processing abstraction
Browser processor
Server processor
```

## Environment variables

Document `.env.example`.

## Deployment

Explain how to deploy:

- Frontend
- Backend

---

# 8. UI Requirements

The interface should be modern and professional.

Use:

- Tailwind CSS
- Lucide icons
- Responsive layout
- Subtle borders
- Cards
- Clear typography
- Consistent spacing

Avoid:

- Excessive gradients
- Excessive animations
- Clutter
- Unnecessary modals
- Dark patterns

---

# 9. Main UI Layout

Use this general structure:

```text
┌──────────────────────────────────────────────────────┐
│ PDF Manager                           Settings        │
├──────────────────────────────────────────────────────┤
│                                                      │
│ Processing                                           │
│                                                      │
│  ● Browser     ○ Server                              │
│                                                      │
│  Files remain on your device                         │
│                                                      │
├──────────────────────────────────────────────────────┤
│                                                      │
│             Drop PDF files here                      │
│                                                      │
│             or                                       │
│                                                      │
│             [ Select PDF Files ]                     │
│                                                      │
├──────────────────────────────────────────────────────┤
│                                                      │
│ Documents                                             │
│                                                      │
│ document-A.pdf      12 pages       2.3 MB            │
│ document-B.pdf       8 pages       1.8 MB            │
│                                                      │
├──────────────────────────────────────────────────────┤
│                                                      │
│ Pages                                                 │
│                                                      │
│ ┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐             │
│ │     │ │     │ │     │ │     │ │     │             │
│ │  1  │ │  2  │ │  3  │ │  4  │ │  5  │             │
│ │     │ │     │ │     │ │     │ │     │             │
│ └─────┘ └─────┘ └─────┘ └─────┘ └─────┘             │
│                                                      │
├──────────────────────────────────────────────────────┤
│                                                      │
│ 5 pages selected                                     │
│                                                      │
│ [Rotate] [Duplicate] [Delete] [Extract]              │
│                                                      │
│ [Undo] [Redo]                         [Export PDF]   │
└──────────────────────────────────────────────────────┘
```

---

# 10. State Management

Keep state architecture simple.

Do not introduce Redux unless the application complexity actually requires it.

Recommended:

- React state for local UI state.
- Dedicated hooks for PDF state.
- Context only where appropriate.
- Service classes for PDF processing.
- No binary PDF buffers unnecessarily stored in React state.

Separate:

```text
UI state
Document state
Processing state
History state
Application settings
```

---

# 11. Important Engineering Rules

Follow these rules throughout the project.

### Rule 1 — Real functionality

Do not implement fake buttons.

Every implemented feature must actually work.

### Rule 2 — Type safety

Avoid:

```ts
any
```

Prefer explicit types and discriminated unions.

### Rule 3 — Separation of concerns

Do not put PDF manipulation logic inside React components.

### Rule 4 — Browser/server abstraction

The UI must not know whether a PDF is processed locally or remotely.

### Rule 5 — Privacy

Browser mode must never upload files.

### Rule 6 — User control

Never automatically switch processing mode.

### Rule 7 — Performance

Do not load unnecessarily large PDF representations into React state.

### Rule 8 — Error handling

All asynchronous operations must have proper error handling.

### Rule 9 — Security

Treat every uploaded PDF as untrusted input.

### Rule 10 — Incremental development

Complete and validate each stage before moving to the next.

---

# 12. Final Acceptance Criteria

The final application must allow a user to:

1. Open the application.
2. Choose Browser or Server processing.
3. Import one or multiple PDFs.
4. Preview pages.
5. Select pages.
6. Reorder pages.
7. Rotate pages.
8. Delete pages.
9. Duplicate pages.
10. Extract pages.
11. Merge PDFs.
12. Split PDFs.
13. Export PDFs.
14. Undo/redo page operations.
15. Process locally without a backend.
16. Process through the backend when Server mode is selected.
17. Download resulting PDFs.
18. Receive clear errors when processing fails.

The application must be usable with real PDF files and must not depend on mocked data.

---

# 13. Future Roadmap

Do not implement these features during the initial development stages, but design the architecture so they can be added later:

### Phase 2 Product Features

- PDF compression
- Watermarks
- Headers/footers
- Page numbering
- Metadata editor
- Password protection

### Phase 3

- PDF annotations
- Highlighting
- Drawing
- Text boxes
- Shapes
- Stamps

### Phase 4

- OCR
- PDF-to-Word
- PDF-to-Excel
- PDF-to-image
- Image-to-PDF

### Phase 5

- Digital signatures
- User accounts
- Cloud storage
- Saved documents
- Processing history
- Team collaboration

---

# 14. Final Instruction to the Coding Agent

Do not attempt to implement the entire application in a single step.

Follow the stages sequentially.

For each stage:

1. Inspect the existing project.
2. Identify what is already implemented.
3. Implement only the current stage.
4. Run TypeScript checks.
5. Run tests.
6. Fix errors.
7. Verify that existing functionality still works.
8. Update documentation when necessary.
9. Only then proceed to the next stage.

When a stage is complete, provide a concise summary:

```text
Stage completed:
- ...

Files created/modified:
- ...

Tests:
- ...

Known issues:
- ...

Next stage:
- ...
```

Never rewrite working architecture unnecessarily.

Prefer small, maintainable changes over large rewrites.

The final result should be a **production-quality TypeScript PDF management platform with a clean browser/server processing abstraction**, not merely a UI prototype.