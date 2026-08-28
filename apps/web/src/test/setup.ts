import '@testing-library/jest-dom/vitest';

if (!(globalThis as typeof globalThis & { DOMMatrix?: unknown }).DOMMatrix) {
  class DOMMatrixMock {
    constructor(..._args: unknown[]) {}
  }

  Object.defineProperty(globalThis, 'DOMMatrix', {
    value: DOMMatrixMock,
    writable: true,
    configurable: true,
  });
}
