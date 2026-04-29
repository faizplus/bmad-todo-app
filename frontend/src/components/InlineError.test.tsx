import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { InlineError } from './InlineError';

describe('InlineError', () => {
  it('renders nothing when message is null', () => {
    const { container } = render(<InlineError message={null} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('renders nothing when message is undefined', () => {
    const { container } = render(<InlineError message={undefined} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('renders nothing when message is empty string', () => {
    const { container } = render(<InlineError message="" />);
    expect(container).toBeEmptyDOMElement();
  });

  it('renders error message text when provided', () => {
    render(<InlineError message="Couldn't save. Try again." />);
    expect(screen.getByText("Couldn't save. Try again.")).toBeInTheDocument();
  });

  it('has role="status" on container', () => {
    render(<InlineError message="Network error" />);
    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('has aria-live="polite" attribute', () => {
    render(<InlineError message="Network error" />);
    expect(screen.getByRole('status')).toHaveAttribute('aria-live', 'polite');
  });
});
