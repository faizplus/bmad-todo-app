import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { TodoListSkeleton } from './TodoListSkeleton';

describe('TodoListSkeleton', () => {
  it('renders exactly 3 skeleton cards', () => {
    const { container } = render(<TodoListSkeleton />);
    const cards = container.querySelectorAll('[class*="skeletonCard"]');
    expect(cards).toHaveLength(3);
  });

  it('container has aria-label="Loading todos"', () => {
    render(<TodoListSkeleton />);
    expect(screen.getByLabelText('Loading todos')).toBeInTheDocument();
  });
});
