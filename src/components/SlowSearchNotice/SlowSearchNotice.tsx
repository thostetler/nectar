import { Alert, AlertIcon, Text } from '@chakra-ui/react';

import { SimpleLink } from '@/components/SimpleLink';
import { APP_DEFAULTS } from '@/config';

import {
  SLOW_SEARCH_NOTICE_LOGIN_LINK_TEXT,
  SLOW_SEARCH_NOTICE_LOGIN_SUFFIX,
  SLOW_SEARCH_NOTICE_MESSAGE,
} from './copy';

export interface ISlowSearchNoticeProps {
  isAuthenticated: boolean;
  loginHref: string;
  isLoginHintEnabled?: boolean;
}

export const SlowSearchNotice = ({
  isAuthenticated,
  loginHref,
  isLoginHintEnabled = APP_DEFAULTS.SLOW_SEARCH_LOGIN_HINT,
}: ISlowSearchNoticeProps) => {
  const showLoginHint = isLoginHintEnabled && !isAuthenticated;

  return (
    <Alert status="info" mb={2} borderRadius="md" role="status" aria-live="polite">
      <AlertIcon />
      <Text>
        {SLOW_SEARCH_NOTICE_MESSAGE}
        {showLoginHint && (
          <>
            {' '}
            <SimpleLink href={loginHref}>{SLOW_SEARCH_NOTICE_LOGIN_LINK_TEXT}</SimpleLink>
            {SLOW_SEARCH_NOTICE_LOGIN_SUFFIX}
          </>
        )}
      </Text>
    </Alert>
  );
};
