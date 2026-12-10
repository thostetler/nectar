import { ChakraProvider, toastStore } from '@chakra-ui/react';
import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import { buildLoginHref, SLOW_SEARCH_TOAST_TITLE } from '@/components/SlowSearchNotice';
import { APP_DEFAULTS } from '@/config';
import { SessionStorageKey } from '@/lib/session/sessionStore';
import { theme } from '@/theme';

import { IUseSlowSearchLoginToastParams, useSlowSearchLoginToast } from './useSlowSearchLoginToast';

const THRESHOLD = 8000;
const DURATION = 8000;
const RETURN_PATH = '/search?q=author%3A%22Smith%2C%20J%22&sort=date%20desc&p=1';
const LOGIN_HREF = buildLoginHref(RETURN_PATH);

type HarnessProps = Omit<IUseSlowSearchLoginToastParams, 'loginHref'> & { loginHref?: string };

const Harness = ({ loginHref = LOGIN_HREF, ...rest }: HarnessProps): null => {
  useSlowSearchLoginToast({ loginHref, ...rest });
  return null;
};

const renderToast = (props: HarnessProps) => {
  const view = render(
    <ChakraProvider theme={theme}>
      <Harness {...props} />
    </ChakraProvider>,
  );
  return {
    ...view,
    rerenderWith: (next: HarnessProps) =>
      view.rerender(
        <ChakraProvider theme={theme}>
          <Harness {...next} />
        </ChakraProvider>,
      ),
  };
};

const advance = async (ms: number) => {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
};

const shownToasts = () => Object.values(toastStore.getState()).flat();

const clearToasts = () => {
  shownToasts().forEach((toast) => toastStore.removeToast(toast.id, toast.position));
};

const queryToast = () => screen.queryByText(SLOW_SEARCH_TOAST_TITLE);

beforeEach(() => {
  vi.useFakeTimers();
  window.sessionStorage.clear();
});

afterEach(() => {
  clearToasts();
  vi.useRealTimers();
  vi.unstubAllEnvs();
  window.sessionStorage.clear();
});

describe('useSlowSearchLoginToast timing', () => {
  test('shows the toast once the search has been pending for the threshold', async () => {
    renderToast({ isPending: true, isAuthenticated: false });

    await advance(THRESHOLD - 1);
    expect(queryToast()).toBeNull();

    await advance(1);
    expect(queryToast()).not.toBeNull();
  });

  test('registers a closable bottom toast that auto-hides after the duration', async () => {
    renderToast({ isPending: true, isAuthenticated: false });

    await advance(THRESHOLD);

    expect(shownToasts()).toHaveLength(1);
    expect(shownToasts()[0]).toMatchObject({ duration: DURATION, position: 'bottom' });
    expect(screen.getByRole('button', { name: /close/i })).toBeInTheDocument();
  });

  test('honors explicit threshold and duration', async () => {
    renderToast({ isPending: true, isAuthenticated: false, thresholdMs: 3000, durationMs: 2000 });

    await advance(2999);
    expect(queryToast()).toBeNull();

    await advance(1);
    expect(queryToast()).not.toBeNull();
    expect(shownToasts()[0]).toMatchObject({ duration: 2000 });
  });

  test('a threshold of 0 disables the toast', async () => {
    renderToast({ isPending: true, isAuthenticated: false, thresholdMs: 0 });

    await advance(60000);
    expect(queryToast()).toBeNull();
  });

  test('does not fire when the search finishes before the threshold', async () => {
    const { rerenderWith } = renderToast({ isPending: true, isAuthenticated: false });

    await advance(THRESHOLD - 1000);
    rerenderWith({ isPending: false, isAuthenticated: false });
    await advance(THRESHOLD * 2);

    expect(queryToast()).toBeNull();
  });
});

describe('useSlowSearchLoginToast audience and frequency', () => {
  test('never shows for authenticated users', async () => {
    renderToast({ isPending: true, isAuthenticated: true });

    await advance(THRESHOLD * 4);
    expect(queryToast()).toBeNull();
  });

  test('shows at most once per browser session', async () => {
    const { rerenderWith } = renderToast({ isPending: true, isAuthenticated: false });

    await advance(THRESHOLD);
    expect(queryToast()).not.toBeNull();
    act(() => clearToasts());

    rerenderWith({ isPending: false, isAuthenticated: false });
    rerenderWith({ isPending: true, isAuthenticated: false });
    await advance(THRESHOLD * 2);

    expect(shownToasts()).toHaveLength(0);
  });

  test('shows again once session storage is cleared', async () => {
    window.sessionStorage.setItem(SessionStorageKey.SlowSearchLoginToastShown, 'true');
    const { rerenderWith } = renderToast({ isPending: true, isAuthenticated: false });

    await advance(THRESHOLD);
    expect(queryToast()).toBeNull();

    window.sessionStorage.clear();
    rerenderWith({ isPending: false, isAuthenticated: false });
    rerenderWith({ isPending: true, isAuthenticated: false });
    await advance(THRESHOLD);

    expect(queryToast()).not.toBeNull();
  });
});

describe('useSlowSearchLoginToast link', () => {
  test('links to login with the current page as next', async () => {
    renderToast({ isPending: true, isAuthenticated: false });

    await advance(THRESHOLD);

    const link = screen.getByRole('link', { name: /logging in/i });
    expect(link).toHaveAttribute('href', LOGIN_HREF);
  });
});

describe('buildLoginHref', () => {
  test('round-trips the return path the way the login page decodes it', () => {
    const href = buildLoginHref(RETURN_PATH);
    const next = new URL(href, 'https://example.test').searchParams.get('next');

    expect(href.startsWith('/user/account/login?next=')).toBe(true);
    expect(next).not.toBeNull();
    expect(decodeURIComponent(next ?? '')).toBe(RETURN_PATH);
  });

  test('keeps encoded ampersands inside the query from splitting the return path', () => {
    const path = '/search?q=title%3A%22a%26b%22&p=2';
    const next = new URL(buildLoginHref(path), 'https://example.test').searchParams.get('next');

    expect(decodeURIComponent(next ?? '')).toBe(path);
  });
});

describe('slow search login config', () => {
  test('defaults match the trial settings', () => {
    expect(APP_DEFAULTS.SLOW_SEARCH_LOGIN_TOAST_THRESHOLD).toBe(8000);
    expect(APP_DEFAULTS.SLOW_SEARCH_LOGIN_TOAST_DURATION).toBe(8000);
    expect(APP_DEFAULTS.SLOW_SEARCH_LOGIN_HINT).toBe(true);
  });

  test('reads the toast and hint overrides from env', async () => {
    vi.stubEnv('NEXT_PUBLIC_SLOW_SEARCH_LOGIN_TOAST_MS', '0');
    vi.stubEnv('NEXT_PUBLIC_SLOW_SEARCH_LOGIN_TOAST_DURATION_MS', '12000');
    vi.stubEnv('NEXT_PUBLIC_SLOW_SEARCH_LOGIN_HINT', 'false');
    vi.resetModules();

    const { APP_DEFAULTS: reloaded } = await import('@/config');

    expect(reloaded.SLOW_SEARCH_LOGIN_TOAST_THRESHOLD).toBe(0);
    expect(reloaded.SLOW_SEARCH_LOGIN_TOAST_DURATION).toBe(12000);
    expect(reloaded.SLOW_SEARCH_LOGIN_HINT).toBe(false);
  });
});
