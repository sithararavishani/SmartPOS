import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { CartProvider } from '../context/CartContext';
import POS from '../pages/POS';
import api from '../services/api';

vi.mock('../services/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

describe('POS Page', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  test('renders product list and adding to cart updates cart total', async () => {
    api.get.mockImplementation((url) => {
      if (url === '/products') {
        return Promise.resolve({
          data: [
            {
              _id: 'p1',
              name: 'Wireless Mouse',
              sku: 'WM-01',
              price: 25,
              stock: 10,
              minStock: 2,
            },
          ],
        });
      }
      if (url === '/customers') {
        return Promise.resolve({ data: [] });
      }
      if (url === '/settings') {
        return Promise.resolve({ data: { taxRate: 0, currencySymbol: '$' } });
      }
      return Promise.resolve({ data: [] });
    });

    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <CartProvider>
          <POS />
        </CartProvider>
      </MemoryRouter>
    );

    const productBtn = await screen.findByText('Wireless Mouse');
    expect(productBtn).toBeInTheDocument();

    await user.click(productBtn);

    expect(screen.getAllByText('$25.00').length).toBeGreaterThanOrEqual(2);
  });
});
