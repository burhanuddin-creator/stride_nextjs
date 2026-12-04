import { env } from '../../config/env';
import { createHttpSchedulingService } from './httpAdapter';
import { createMockSchedulingService } from './mockAdapter';
import type { SchedulingService } from './types';

export type { SchedulingService } from './types';

/** Site forms use HTTP. The offline test suite injects an isolated mock configuration. */
export const schedulingService: SchedulingService = env.useMockApi
  ? createMockSchedulingService()
  : createHttpSchedulingService({ baseUrl: env.apiBaseUrl, timeoutMs: env.apiTimeoutMs });
