import { env } from '../../config/env';
import { createHttpPatientProfileService } from './httpAdapter';
import { createMockPatientProfileService } from './mockAdapter';
import type { PatientProfileService } from './types';

export type { PatientProfileService } from './types';

/** Site forms use HTTP. The offline test suite injects an isolated mock configuration. */
export const patientProfileService: PatientProfileService = env.useMockApi
  ? createMockPatientProfileService()
  : createHttpPatientProfileService({ baseUrl: env.apiBaseUrl, timeoutMs: env.apiTimeoutMs });
