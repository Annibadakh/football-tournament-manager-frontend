// Mirrors backend constants/audit.constants.js (backend is the source of truth)
export const AUDIT_ACTION = Object.freeze({
  USER_CREATED: 1,
  USER_BLOCKED: 2,
  USER_UNBLOCKED: 3,
  ACCOUNT_DELETED: 4,
  DELETION_REJECTED: 5,
  TOURNAMENT_CREATED: 10,
  TOURNAMENT_UPDATED: 11,
  TOURNAMENT_STATUS_CHANGED: 12,
  STAFF_INVITED: 20,
  STAFF_REMOVED: 21,
  TEAM_ADDED: 30,
  TEAM_REQUEST_REVIEWED: 31,
  TEAM_LOCK_CHANGED: 32,
  TEAM_REMOVED: 33,
  OFFLINE_PAYMENT_RECORDED: 40,
  FIXTURES_GENERATED: 50,
  FIXTURES_DELETED: 51,
  MATCH_AWARDED: 53,
  MATCH_CANCELLED: 54,
  RESULT_REOPENED: 55,
  CMS_ITEM_CREATED: 60,
  CMS_ITEM_UPDATED: 61,
  CMS_ITEM_DELETED: 62,
});

export const AUDIT_ACTION_LABEL = Object.freeze({
  [AUDIT_ACTION.USER_CREATED]: "Account created",
  [AUDIT_ACTION.USER_BLOCKED]: "Account blocked",
  [AUDIT_ACTION.USER_UNBLOCKED]: "Account unblocked",
  [AUDIT_ACTION.ACCOUNT_DELETED]: "Account deleted",
  [AUDIT_ACTION.DELETION_REJECTED]: "Deletion rejected",
  [AUDIT_ACTION.TOURNAMENT_CREATED]: "Tournament created",
  [AUDIT_ACTION.TOURNAMENT_UPDATED]: "Tournament edited",
  [AUDIT_ACTION.TOURNAMENT_STATUS_CHANGED]: "Tournament status",
  [AUDIT_ACTION.STAFF_INVITED]: "Staff invited",
  [AUDIT_ACTION.STAFF_REMOVED]: "Staff removed",
  [AUDIT_ACTION.TEAM_ADDED]: "Team added",
  [AUDIT_ACTION.TEAM_REQUEST_REVIEWED]: "Team request reviewed",
  [AUDIT_ACTION.TEAM_LOCK_CHANGED]: "Squad lock",
  [AUDIT_ACTION.TEAM_REMOVED]: "Team removed",
  [AUDIT_ACTION.OFFLINE_PAYMENT_RECORDED]: "Offline payment",
  [AUDIT_ACTION.FIXTURES_GENERATED]: "Fixtures generated",
  [AUDIT_ACTION.FIXTURES_DELETED]: "Fixtures deleted",
  [AUDIT_ACTION.MATCH_AWARDED]: "Walkover / forfeit",
  [AUDIT_ACTION.MATCH_CANCELLED]: "Match cancelled",
  [AUDIT_ACTION.RESULT_REOPENED]: "Result reopened",
  [AUDIT_ACTION.CMS_ITEM_CREATED]: "Home content added",
  [AUDIT_ACTION.CMS_ITEM_UPDATED]: "Home content edited",
  [AUDIT_ACTION.CMS_ITEM_DELETED]: "Home content deleted",
});

// Badge colour by how much the action matters if done wrongly
export const AUDIT_ACTION_BADGE = Object.freeze({
  [AUDIT_ACTION.USER_BLOCKED]: "danger",
  [AUDIT_ACTION.ACCOUNT_DELETED]: "danger",
  [AUDIT_ACTION.TEAM_REMOVED]: "danger",
  [AUDIT_ACTION.FIXTURES_DELETED]: "danger",
  [AUDIT_ACTION.RESULT_REOPENED]: "warning",
  [AUDIT_ACTION.MATCH_AWARDED]: "warning",
  [AUDIT_ACTION.MATCH_CANCELLED]: "warning",
  [AUDIT_ACTION.OFFLINE_PAYMENT_RECORDED]: "accent",
  [AUDIT_ACTION.TOURNAMENT_STATUS_CHANGED]: "info",
});

export const AUDIT_ACTION_OPTIONS = Object.freeze(
  Object.entries(AUDIT_ACTION_LABEL).map(([value, label]) => ({ value: Number(value), label })),
);
