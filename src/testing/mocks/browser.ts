import { setupWorker } from 'msw/browser';

import { handlers } from './handlers';

// Ensure handlers is an array of valid request handlers
export const worker = setupWorker(
  ...(handlers as any as Parameters<typeof setupWorker>[number][]),
);
