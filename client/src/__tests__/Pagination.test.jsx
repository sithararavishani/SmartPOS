import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import Pagination from '../components/Pagination';

describe('Pagination', () => {
  test('renders page info and buttons correctly', () => {
    render(
      <Pagination currentPage={1} totalPages={3} onPageChange={() => {}} />
    );

    expect(screen.getByText('Page 1 of 3')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /previous/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /next/i })).toBeEnabled();
  });

  test('calls onPageChange when clicking Next', async () => {
    const onPageChange = vi.fn();
    const user = userEvent.setup();

    render(
      <Pagination currentPage={1} totalPages={3} onPageChange={onPageChange} />
    );

    await user.click(screen.getByRole('button', { name: /next/i }));
    expect(onPageChange).toHaveBeenCalledWith(2);
  });
});
