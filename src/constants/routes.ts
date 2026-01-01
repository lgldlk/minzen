/**
 * Route Constants
 *
 * View identifiers and navigation configuration.
 */

/**
 * View routes
 */
export const ROUTES = {
  INBOX: 'inbox',
  TODAY: 'today',
  UPCOMING: 'upcoming',
  ANYTIME: 'anytime',
  SOMEDAY: 'someday',
  LOGBOOK: 'logbook',
  SEARCH: 'search',
} as const;

/**
 * Route display titles
 */
export const ROUTE_TITLES = {
  [ROUTES.INBOX]: 'Inbox',
  [ROUTES.TODAY]: 'Today',
  [ROUTES.UPCOMING]: 'Upcoming',
  [ROUTES.ANYTIME]: 'Anytime',
  [ROUTES.SOMEDAY]: 'Someday',
  [ROUTES.LOGBOOK]: 'Logbook',
  [ROUTES.SEARCH]: 'Search',
} as const;

export type Route = (typeof ROUTES)[keyof typeof ROUTES];
