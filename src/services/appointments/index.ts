import { env } from '../../config/env';
import { createHttpAppointmentService } from './httpAdapter';
import { createMockAppointmentService } from './mockAdapter';
import type { AppointmentService } from './types';

export type { AppointmentService } from './types';

/** Site forms use HTTP. The offline test suite injects an isolated mock configuration. */
export const appointmentService: AppointmentService = env.useMockApi
  ? createMockAppointmentService()
  : createHttpAppointmentService({ baseUrl: env.apiBaseUrl, timeoutMs: env.apiTimeoutMs });
