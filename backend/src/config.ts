import manifest from '../data/snapshot.manifest.json';
import type { RequestContext } from './domain/context';
import type { Env } from './worker';

export type SessionLabel = 'demo-a' | 'demo-b';

export function requestContext(env: Env, session: SessionLabel): RequestContext {
  if (session !== 'demo-a' && session !== 'demo-b') throw new Error('Invalid session');
  if (env.ARTIFACT_VERSION !== manifest.artifactVersion || env.DEMO_DATA_AS_OF !== manifest.dataAsOf ||
      env.DEMO_MERCHANT_ID !== manifest.primaryMerchantId) {
    throw new Error('Snapshot configuration does not match manifest');
  }
  return {
    merchantId: env.DEMO_MERCHANT_ID,
    sessionId: `local-${session}`,
    requestId: crypto.randomUUID(),
    snapshot: {
      version: manifest.artifactVersion,
      timezone: manifest.timezone,
      startLocalDate: manifest.startLocalDate,
      endLocalDateExclusive: manifest.endLocalDateExclusive,
      referenceLocalDate: manifest.referenceLocalDate,
      dataAsOf: manifest.dataAsOf,
    },
  };
}

export function budget(value: string, fallback: number, minimum: number): number {
  const number = Number(value);
  return Number.isSafeInteger(number) && number >= minimum ? number : fallback;
}
