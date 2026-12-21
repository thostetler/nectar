import { screen } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';
import { render } from '@/test-utils';
import JournalsDb from '@/pages/journalsdb/[[...bibstem]]';

vi.mock('next/router', () => ({
  useRouter: () => ({
    query: {},
    push: vi.fn(),
    events: { on: vi.fn(), off: vi.fn() },
  }),
}));

const SEARCH_TYPES = [
  { name: 'Journal', placeholder: 'type in journal search term' },
  { name: 'ISSN', placeholder: 'type in issn' },
];

describe('journalsdb page clear button', () => {
  test.each(SEARCH_TYPES)('$name search renders no button inside a button', async ({ name }) => {
    const { user, container } = render(<JournalsDb />);
    await user.click(screen.getByRole('radio', { name }));

    expect(screen.getAllByRole('button', { name: 'Clear search' })).toHaveLength(1);
    expect(container.querySelector('button button')).toBeNull();
  });

  test.each(SEARCH_TYPES)('$name search clear button resets the term', async ({ name, placeholder }) => {
    const { user } = render(<JournalsDb />);
    await user.click(screen.getByRole('radio', { name }));

    const input = screen.getByPlaceholderText<HTMLInputElement>(placeholder);
    await user.type(input, 'ap');
    expect(input.value).toBe('ap');

    await user.click(screen.getByRole('button', { name: 'Clear search' }));
    expect(input.value).toBe('');
  });
});
