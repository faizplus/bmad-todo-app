import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { EmptyState } from './EmptyState';

describe('EmptyState', () => {
  it('renders the warm message text', () => {
    render(<EmptyState />);
    expect(screen.getByText('What do you need to do?')).toBeInTheDocument();
  });

  it('renders the helper text', () => {
    render(<EmptyState />);
    expect(screen.getByText('Add your first todo above')).toBeInTheDocument();
  });

  it('does not render any interactive elements', () => {
    render(<EmptyState />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });
});
