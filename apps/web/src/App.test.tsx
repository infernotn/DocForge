import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('App', () => {
  it('renders the PDF manager shell', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'PDF Manager' })).toBeInTheDocument();
    expect(screen.getByText('Processing: Browser')).toBeInTheDocument();
    expect(screen.getByText('How do you want to process your PDFs?')).toBeInTheDocument();
  });
});
