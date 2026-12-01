import manifest from '../data/snapshot.manifest.json';
import type { SnapshotMeta } from './api/dto';
import type { RequestContext, SnapshotInfo } from './domain/context';
import type { Env } from './worker';

export type SessionLabel = 'demo-a' | 'demo-b';

function assertManifestConfig(env: Env): void {
  if (
    env.ARTIFACT_VERSION !== manifest.artifactVersion ||
    env.DEMO_DATA_AS_OF !== manifest.dataAsOf ||
    env.DEMO_MERCHANT_ID !== manifest.primaryMerchantId
  ) {
    throw new Error('Snapshot configuration does not match manifest');
  }
}

function buildSnapshotInfo(): SnapshotInfo {
  return {
    version: manifest.artifactVersion,
    timezone: manifest.timezone,
    startLocalDate: manifest.startLocalDate,
    endLocalDateExclusive: manifest.endLocalDateExclusive,
    referenceLocalDate: manifest.referenceLocalDate,
    dataAsOf: manifest.dataAsOf,
  };
}

function formatSnapshotDateLabel(referenceLocalDate: string): string {
  const [yyyy, mm, dd] = referenceLocalDate.split('-');
  return `Dữ liệu mô phỏng · đến ${dd}/${mm}/${yyyy}`;
}

export function getSnapshotMeta(): SnapshotMeta {
  return {
    artifactVersion: manifest.artifactVersion,
    timezone: manifest.timezone,
    startLocalDate: manifest.startLocalDate,
    endLocalDateExclusive: manifest.endLocalDateExclusive,
    referenceLocalDate: manifest.referenceLocalDate,
    dataAsOf: manifest.dataAsOf,
    isSimulated: true,
    label: formatSnapshotDateLabel(manifest.referenceLocalDate),
  };
}

export function requestContext(env: Env, session: SessionLabel): RequestContext {
  if (session !== 'demo-a' && session !== 'demo-b') throw new Error('Invalid session');
  assertManifestConfig(env);
  return {
    merchantId: env.DEMO_MERCHANT_ID,
    sessionId: `local-${session}`,
    requestId: crypto.randomUUID(),
    snapshot: buildSnapshotInfo(),
  };
}

export function sessionRequestContext(env: Env, verifiedSessionId: string): RequestContext {
  if (!verifiedSessionId) throw new Error('Invalid session id');
  assertManifestConfig(env);
  return {
    merchantId: env.DEMO_MERCHANT_ID,
    sessionId: `s_${verifiedSessionId}`,
    requestId: crypto.randomUUID(),
    snapshot: buildSnapshotInfo(),
  };
}

export function budget(value: string, fallback: number, minimum: number): number {
  const number = Number(value);
  return Number.isSafeInteger(number) && number >= minimum ? number : fallback;
}
