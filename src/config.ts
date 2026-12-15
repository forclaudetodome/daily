/**
 * Site-wide configuration. Change SITE_NAME to rename the whole platform.
 */
export const SITE_NAME = 'DAILY'

/** The first daily challenge (#1). Day numbers count from here in Europe/London time. */
export const EPOCH_DATE = '2026-12-15'

/** The time zone that defines when a new day starts. */
export const TIME_ZONE = 'Europe/London'

/** Prefix for every localStorage key, so data from other sites on the same origin never clashes. */
export const STORAGE_PREFIX = 'daily:'
