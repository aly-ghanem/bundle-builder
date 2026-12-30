import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import { CatalogLoader } from './CatalogLoader';
import { catalog } from './test/catalog';

afterEach(() => {
  vi.restoreAllMocks();
});

it('shows an error when the API fails, then recovers on retry', async () => {
  const fetchMock = vi
    .spyOn(globalThis, 'fetch')
    .mockResolvedValueOnce(new Response('{}', { status: 500 }))
    .mockResolvedValueOnce(Response.json(catalog));

  render(<CatalogLoader />);
  expect(screen.getByRole('status')).toHaveTextContent('Loading');
  expect(await screen.findByRole('alert')).toHaveTextContent('couldn’t load the products');

  await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
  expect(await screen.findByRole('button', { name: 'Checkout' })).toBeInTheDocument();
  expect(fetchMock).toHaveBeenCalledWith('/api/catalog', expect.anything());
});
