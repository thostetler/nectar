import { Text, useToast } from '@chakra-ui/react';
import { useEffect } from 'react';

import { SimpleLink } from '@/components/SimpleLink';
import {
  SLOW_SEARCH_TOAST_LOGIN_LINK_TEXT,
  SLOW_SEARCH_TOAST_LOGIN_SUFFIX,
  SLOW_SEARCH_TOAST_TITLE,
} from '@/components/SlowSearchNotice/copy';
import { APP_DEFAULTS } from '@/config';
import { getSessionItem, SessionStorageKey, setSessionItem } from '@/lib/session/sessionStore';
import { useSlowSearchNotice } from '@/lib/useSlowSearchNotice';

const SLOW_SEARCH_LOGIN_TOAST_ID = 'slow-search-login-toast';

export interface IUseSlowSearchLoginToastParams {
  isPending: boolean;
  isAuthenticated: boolean;
  loginHref: string;
  thresholdMs?: number;
  durationMs?: number;
}

export const useSlowSearchLoginToast = ({
  isPending,
  isAuthenticated,
  loginHref,
  thresholdMs = APP_DEFAULTS.SLOW_SEARCH_LOGIN_TOAST_THRESHOLD,
  durationMs = APP_DEFAULTS.SLOW_SEARCH_LOGIN_TOAST_DURATION,
}: IUseSlowSearchLoginToastParams): void => {
  const toast = useToast();
  const isEnabled = thresholdMs > 0 && !isAuthenticated;
  const isSlow = useSlowSearchNotice({ isPending: isPending && isEnabled, thresholdMs });

  useEffect(() => {
    if (!isSlow || getSessionItem<boolean>(SessionStorageKey.SlowSearchLoginToastShown)) {
      return;
    }
    setSessionItem(SessionStorageKey.SlowSearchLoginToastShown, true);
    toast({
      id: SLOW_SEARCH_LOGIN_TOAST_ID,
      position: 'bottom',
      status: 'info',
      duration: durationMs,
      isClosable: true,
      title: SLOW_SEARCH_TOAST_TITLE,
      description: (
        <Text>
          <SimpleLink href={loginHref}>{SLOW_SEARCH_TOAST_LOGIN_LINK_TEXT}</SimpleLink>
          {SLOW_SEARCH_TOAST_LOGIN_SUFFIX}
        </Text>
      ),
    });
  }, [isSlow, toast, durationMs, loginHref]);
};
