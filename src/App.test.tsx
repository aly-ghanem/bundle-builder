import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from './App';
import { catalog } from './test/catalog';

const user = userEvent.setup();
const card = (name: string) => within(screen.getByRole('article', { name }));
const review = () => within(screen.getByRole('region', { name: 'Your security system' }));
const quantity = (scope: ReturnType<typeof within>, name: string) =>
  within(scope.getByRole('group', { name: `Quantity of ${name}` })).getByRole('status').textContent;
const outsideDialog = { ignore: 'dialog *' };
const header = (name: string) => screen.getByRole('button', { name: new RegExp(name) });

beforeEach(() => {
  localStorage.clear();
});

describe('bundle builder', () => {
  it('loads looking like the design', () => {
    render(<App catalog={catalog} />);
    expect(header('Choose your cameras')).toHaveAttribute('aria-expanded', 'true');
    expect(header('Choose your cameras')).toHaveTextContent('2 selected');
    expect(header('^Choose your plan')).toHaveAttribute('aria-expanded', 'false');
    expect(header('^Choose your plan')).not.toHaveTextContent('selected');
    for (const text of ['$209.87', '$260.79', 'as low as $21.44/mo']) {
      expect(review().getByText(text, outsideDialog)).toBeInTheDocument();
    }
    expect(review().getByText(/saving \$50\.92/)).toBeInTheDocument();
  });

  it('links each card to its own Wyze product page', () => {
    render(<App catalog={catalog} />);
    const links = screen.getAllByRole('link', { name: /^Learn More/ });
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      'https://www.wyze.com/products/wyze-cam',
      'https://www.wyze.com/products/wyze-cam-pan',
      'https://www.wyze.com/products/wyze-cam-floodlight',
      'https://www.wyze.com/products/wyze-duo-cam-doorbell',
      'https://www.wyze.com/products/wyze-battery-cam-pro',
    ]);
  });

  it('keeps card and review steppers in sync, in both directions', async () => {
    render(<App catalog={catalog} />);
    await user.click(card('Wyze Cam v4').getByRole('button', { name: /^Add one/ }));
    expect(quantity(review(), 'Wyze Cam v4')).toBe('2');
    expect(review().getByText('$237.85', outsideDialog)).toBeInTheDocument();

    const remove = () => review().getByRole('button', { name: 'Remove one Wyze Cam v4' });
    await user.click(remove());
    await user.click(remove());
    expect(quantity(card('Wyze Cam v4'), 'Wyze Cam v4, White')).toBe('0');
    await waitFor(() => expect(review().queryByText('Wyze Cam v4')).not.toBeInTheDocument());
    expect(header('Choose your cameras')).toHaveTextContent('1 selected');
    expect(review().getByRole('heading', { name: 'Your security system' })).toHaveFocus();
  });

  it('tracks each color separately', async () => {
    render(<App catalog={catalog} />);
    const floodlight = card('Wyze Cam Floodlight v2');
    const add = () => floodlight.getByRole('button', { name: /^Add one/ });
    await user.click(add());
    await user.click(add());
    await user.click(floodlight.getByRole('radio', { name: 'Black' }));
    expect(quantity(floodlight, 'Wyze Cam Floodlight v2, Black')).toBe('0');
    expect(quantity(review(), 'Wyze Cam Floodlight v2')).toBe('2');

    await user.click(add());
    expect(quantity(review(), 'Wyze Cam Floodlight v2, White')).toBe('2');
    expect(quantity(review(), 'Wyze Cam Floodlight v2, Black')).toBe('1');
    expect(header('Choose your cameras')).toHaveTextContent('3 selected');
  });

  it('shows the photo of the chosen color', async () => {
    render(<App catalog={catalog} />);
    const photo = () =>
      screen.getByRole('article', { name: 'Wyze Cam v4' }).querySelector('img[data-active="true"]');
    expect(photo()).toHaveAttribute('src', expect.stringContaining('cam-v4.webp'));
    await user.click(card('Wyze Cam v4').getByRole('radio', { name: 'Black' }));
    expect(photo()).toHaveAttribute('src', expect.stringContaining('cam-v4-black-photo.webp'));
    await user.click(card('Wyze Cam v4').getByRole('radio', { name: 'White' }));
    expect(photo()).toHaveAttribute('src', expect.stringContaining('cam-v4.webp'));
  });

  it('moves through the steps with Next, and collapses an open step', async () => {
    render(<App catalog={catalog} />);
    await user.click(screen.getByRole('button', { name: 'Next: Choose your plan' }));
    expect(header('Choose your cameras')).toHaveAttribute('aria-expanded', 'false');
    expect(header('^Choose your plan')).toHaveAttribute('aria-expanded', 'true');
    expect(header('^Choose your plan')).toHaveFocus();
    await user.click(header('^Choose your plan'));
    expect(header('^Choose your plan')).toHaveAttribute('aria-expanded', 'false');
  });

  it('locks the required hub', () => {
    render(<App catalog={catalog} />);
    const hub = within(review().getByRole('group', { name: /Sense Hub/ }));
    hub.getAllByRole('button').forEach((button) => expect(button).toBeDisabled());
  });

  it('restores a saved system, and only a saved one', async () => {
    const first = render(<App catalog={catalog} />);
    const floodlight = card('Wyze Cam Floodlight v2');
    await user.click(floodlight.getByRole('radio', { name: 'Black' }));
    await user.click(floodlight.getByRole('button', { name: /^Add one/ }));
    await user.click(screen.getByRole('button', { name: 'Save my system for later' }));
    expect(review().getByText(/^Saved\./)).toBeInTheDocument();
    await user.click(card('Wyze Duo Cam Doorbell').getByRole('button', { name: /^Add one/ }));
    expect(review().queryByText(/^Saved\./)).not.toBeInTheDocument();
    first.unmount();

    render(<App catalog={catalog} />);
    expect(quantity(review(), 'Wyze Cam Floodlight v2, Black')).toBe('1');
    expect(card('Wyze Cam Floodlight v2').getByRole('radio', { name: 'Black' })).toBeChecked();
    expect(review().queryByText('Wyze Duo Cam Doorbell')).not.toBeInTheDocument();
  });

  it('confirms checkout with a summary of the system', async () => {
    render(<App catalog={catalog} />);
    await user.click(screen.getByRole('button', { name: 'Checkout' }));
    const dialog = within(screen.getByRole('dialog', { name: 'Your system is ready!' }));
    expect(dialog.getAllByRole('listitem')).toHaveLength(6);
    expect(dialog.getByText('$209.87')).toBeInTheDocument();
    expect(dialog.getByText(/no order was placed/)).toBeInTheDocument();
  });
});
