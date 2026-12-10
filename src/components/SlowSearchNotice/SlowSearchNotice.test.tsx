import { screen } from '@testing-library/react';
import { describe, expect, test } from 'vitest';

import { render } from '@/test-utils';

import { buildLoginHref, SLOW_SEARCH_NOTICE_MESSAGE } from './copy';
import { SlowSearchNotice } from './SlowSearchNotice';

const LOGIN_HREF = buildLoginHref('/search?q=star&p=1');

describe('SlowSearchNotice', () => {
  test('shows the hedged log-in line to anonymous users by default', () => {
    render(<SlowSearchNotice isAuthenticated={false} loginHref={LOGIN_HREF} />);

    expect(screen.getByRole('status')).toHaveTextContent(SLOW_SEARCH_NOTICE_MESSAGE);
    expect(screen.getByRole('status')).toHaveTextContent('Logging in may also help.');
    expect(screen.getByRole('link', { name: /logging in/i })).toHaveAttribute('href', LOGIN_HREF);
  });

  test('omits the log-in line when the hint is disabled', () => {
    render(<SlowSearchNotice isAuthenticated={false} loginHref={LOGIN_HREF} isLoginHintEnabled={false} />);

    expect(screen.getByRole('status')).toHaveTextContent(SLOW_SEARCH_NOTICE_MESSAGE);
    expect(screen.queryByRole('link')).toBeNull();
    expect(screen.getByRole('status')).not.toHaveTextContent(/log/i);
  });

  test('omits the log-in line for authenticated users', () => {
    render(<SlowSearchNotice isAuthenticated loginHref={LOGIN_HREF} />);

    expect(screen.getByRole('status')).toHaveTextContent(SLOW_SEARCH_NOTICE_MESSAGE);
    expect(screen.queryByRole('link')).toBeNull();
    expect(screen.getByRole('status')).not.toHaveTextContent(/log/i);
  });
});
