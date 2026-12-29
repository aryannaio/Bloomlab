import bundle from 'virtual:bloomlab-content';

import type { ContentBundle, ContentType } from '@bloomlab/content-schema';

/**
 * The app's only door to curriculum content (CNT-001, CNT-006): the bundle compiled at build
 * time from `content/`. Nothing in the client parses YAML or MDX.
 */
export const content: ContentBundle = bundle;

/** Stamped on every saved attempt alongside app and simulator versions (spec §101). */
export const CONTENT_VERSION: string = bundle.content_version;

export const CONTENT_HASH: string = bundle.content_hash;

// Resolve retired help links without changing the version of in-progress simulations.
export function featureGuide(feature: ContentBundle['ghl_features'][number]) {
  const combined = feature.id === 'GHL-WF-CREATE-UPDATE-OPPORTUNITY';
  return {
    url: combined
      ? 'https://help.gohighlevel.com/support/solutions/articles/155000002294'
      : feature.source_url,
    caution: combined
      ? 'The simulator uses the combined action. Check whether your account has separate create and update actions before building.'
      : content.freshness.some((row) => row.feature === feature.id)
        ? 'This reference is due for review. Check the official guide and your account before using it for a client.'
        : undefined,
  };
}

export function contentCount(type: ContentType): number {
  return content.counts[type];
}
