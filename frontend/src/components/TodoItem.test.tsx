import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { TodoItem } from './TodoItem';

const activeTodo = {
  id: '123e4567-e89b-12d3-a456-426614174000',
  text: 'Buy groceries',
  completed: false,
  createdAt: '2026-04-29T10:00:00.000Z',
};

const completedTodo = {
  id: '123e4567-e89b-12d3-a456-426614174001',
  text: 'Walk the dog',
  completed: true,
  createdAt: '2026-04-29T09:00:00.000Z',
};

describe('TodoItem', () => {
  it('renders todo text', () => {
    render(<TodoItem todo={activeTodo} onToggle={vi.fn()} onDelete={vi.fn()} />);
    expect(screen.getByText('Buy groceries')).toBeInTheDocument();
  });

  it('renders checkbox as unchecked for active todo', () => {
    render(<TodoItem todo={activeTodo} onToggle={vi.fn()} onDelete={vi.fn()} />);
    const checkbox = screen.getByRole('button', { name: 'Mark Buy groceries as complete' });
    expect(checkbox).toBeInTheDocument();
  });

  it('renders checkbox as checked with strikethrough for completed todo', () => {
    render(<TodoItem todo={completedTodo} onToggle={vi.fn()} onDelete={vi.fn()} />);
    const checkbox = screen.getByRole('button', { name: 'Mark Walk the dog as incomplete' });
    expect(checkbox).toBeInTheDocument();
    expect(screen.getByText('Walk the dog')).toHaveClass(/textCompleted/);
  });

  it('calls onToggle with id and !completed when checkbox clicked', async () => {
    const user = userEvent.setup();
    const onToggle = vi.fn();
    render(<TodoItem todo={activeTodo} onToggle={onToggle} onDelete={vi.fn()} />);
    await user.click(screen.getByRole('button', { name: 'Mark Buy groceries as complete' }));
    expect(onToggle).toHaveBeenCalledWith(activeTodo.id, true);
  });

  it('calls onToggle with id and false when completed todo checkbox clicked', async () => {
    const user = userEvent.setup();
    const onToggle = vi.fn();
    render(<TodoItem todo={completedTodo} onToggle={onToggle} onDelete={vi.fn()} />);
    await user.click(screen.getByRole('button', { name: 'Mark Walk the dog as incomplete' }));
    expect(onToggle).toHaveBeenCalledWith(completedTodo.id, false);
  });

  it('calls onDelete with id when delete button clicked', async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn();
    render(<TodoItem todo={activeTodo} onToggle={vi.fn()} onDelete={onDelete} />);
    await user.click(screen.getByRole('button', { name: 'Delete Buy groceries' }));
    expect(onDelete).toHaveBeenCalledWith(activeTodo.id);
  });

  it('has correct aria-label for active todo checkbox', () => {
    render(<TodoItem todo={activeTodo} onToggle={vi.fn()} onDelete={vi.fn()} />);
    expect(screen.getByRole('button', { name: 'Mark Buy groceries as complete' })).toBeInTheDocument();
  });

  it('has correct aria-label for completed todo checkbox', () => {
    render(<TodoItem todo={completedTodo} onToggle={vi.fn()} onDelete={vi.fn()} />);
    expect(screen.getByRole('button', { name: 'Mark Walk the dog as incomplete' })).toBeInTheDocument();
  });

  it('has correct aria-label for delete button', () => {
    render(<TodoItem todo={activeTodo} onToggle={vi.fn()} onDelete={vi.fn()} />);
    expect(screen.getByRole('button', { name: 'Delete Buy groceries' })).toBeInTheDocument();
  });

  it('renders InlineError when error prop is provided', () => {
    render(<TodoItem todo={activeTodo} onToggle={vi.fn()} onDelete={vi.fn()} error="Couldn't save. Try again." />);
    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.getByText("Couldn't save. Try again.")).toBeInTheDocument();
  });

  it('does not render InlineError when error is null', () => {
    render(<TodoItem todo={activeTodo} onToggle={vi.fn()} onDelete={vi.fn()} error={null} />);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('does not render InlineError when error is undefined', () => {
    render(<TodoItem todo={activeTodo} onToggle={vi.fn()} onDelete={vi.fn()} />);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  describe('Keyboard Activation', () => {
    it('Enter key on checkbox triggers onToggle', async () => {
      const user = userEvent.setup();
      const onToggle = vi.fn();
      render(<TodoItem todo={activeTodo} onToggle={onToggle} onDelete={vi.fn()} />);
      const checkbox = screen.getByRole('button', { name: 'Mark Buy groceries as complete' });
      checkbox.focus();
      await user.keyboard('{Enter}');
      expect(onToggle).toHaveBeenCalledWith(activeTodo.id, true);
    });

    it('Space key on checkbox triggers onToggle', async () => {
      const user = userEvent.setup();
      const onToggle = vi.fn();
      render(<TodoItem todo={activeTodo} onToggle={onToggle} onDelete={vi.fn()} />);
      const checkbox = screen.getByRole('button', { name: 'Mark Buy groceries as complete' });
      checkbox.focus();
      await user.keyboard(' ');
      expect(onToggle).toHaveBeenCalledWith(activeTodo.id, true);
    });

    it('Enter key on delete button triggers onDelete', async () => {
      const user = userEvent.setup();
      const onDelete = vi.fn();
      render(<TodoItem todo={activeTodo} onToggle={vi.fn()} onDelete={onDelete} />);
      const deleteBtn = screen.getByRole('button', { name: 'Delete Buy groceries' });
      deleteBtn.focus();
      await user.keyboard('{Enter}');
      expect(onDelete).toHaveBeenCalledWith(activeTodo.id);
    });

    it('Space key on delete button triggers onDelete', async () => {
      const user = userEvent.setup();
      const onDelete = vi.fn();
      render(<TodoItem todo={activeTodo} onToggle={vi.fn()} onDelete={onDelete} />);
      const deleteBtn = screen.getByRole('button', { name: 'Delete Buy groceries' });
      deleteBtn.focus();
      await user.keyboard(' ');
      expect(onDelete).toHaveBeenCalledWith(activeTodo.id);
    });
  });
});
