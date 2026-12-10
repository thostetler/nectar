export const SLOW_SEARCH_NOTICE_MESSAGE = 'Still searching — large or complex queries can take a while.';
export const SLOW_SEARCH_NOTICE_LOGIN_LINK_TEXT = 'Logging in';
export const SLOW_SEARCH_NOTICE_LOGIN_SUFFIX = ' may also help.';

export const SLOW_SEARCH_TOAST_TITLE = 'Searches running slowly?';
export const SLOW_SEARCH_TOAST_LOGIN_LINK_TEXT = 'Logging in';
export const SLOW_SEARCH_TOAST_LOGIN_SUFFIX = ' may help.';

export const buildLoginHref = (returnPath: string): string => {
  const params = new URLSearchParams({ next: encodeURIComponent(returnPath) });
  return `/user/account/login?${params.toString()}`;
};
