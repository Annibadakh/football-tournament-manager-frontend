import {
  Award,
  BadgeCheck,
  BadgeX,
  Ban,
  CalendarClock,
  CalendarDays,
  CircleAlert,
  Clock,
  IndianRupee,
  RotateCcw,
  ShieldPlus,
  Trophy,
  UserCheck,
  UserPlus,
  UserX,
  Users,
} from "lucide-react";

// Mirrors the backend NOTIFICATION_TYPE (TINYINT)
export const NOTIFICATION_TYPE = Object.freeze({
  TEAM_REQUEST_RECEIVED: 1,
  TEAM_REQUEST_APPROVED: 2,
  TEAM_REQUEST_REJECTED: 3,
  CAPTAIN_ASSIGNED: 4,
  SQUAD_INVITE: 5,
  STAFF_INVITE: 6,
  SQUAD_INVITE_ACCEPTED: 7,
  SQUAD_INVITE_DECLINED: 8,
  PAYMENT_RECEIVED: 9,
  FIXTURES_PUBLISHED: 20,
  MATCH_RESCHEDULED: 21,
  MATCH_CANCELLED: 22,
  MATCH_REMINDER: 23,
  RESULT_DECLARED: 24,
  RESULT_REOPENED: 25,
  CARD_NOTICE: 26,
  TOURNAMENT_CANCELLED: 27,
  AWARD_WON: 40,
});

const T = NOTIFICATION_TYPE;

// Icon + tone per type; tone picks the icon chip colour
export const NOTIFICATION_STYLE = Object.freeze({
  [T.TEAM_REQUEST_RECEIVED]: { Icon: Users, tone: "brand" },
  [T.TEAM_REQUEST_APPROVED]: { Icon: BadgeCheck, tone: "success" },
  [T.TEAM_REQUEST_REJECTED]: { Icon: BadgeX, tone: "danger" },
  [T.CAPTAIN_ASSIGNED]: { Icon: ShieldPlus, tone: "brand" },
  [T.SQUAD_INVITE]: { Icon: UserPlus, tone: "brand" },
  [T.STAFF_INVITE]: { Icon: UserPlus, tone: "brand" },
  [T.SQUAD_INVITE_ACCEPTED]: { Icon: UserCheck, tone: "success" },
  [T.SQUAD_INVITE_DECLINED]: { Icon: UserX, tone: "muted" },
  [T.PAYMENT_RECEIVED]: { Icon: IndianRupee, tone: "success" },
  [T.FIXTURES_PUBLISHED]: { Icon: CalendarDays, tone: "brand" },
  [T.MATCH_RESCHEDULED]: { Icon: CalendarClock, tone: "warning" },
  [T.MATCH_CANCELLED]: { Icon: Ban, tone: "danger" },
  [T.MATCH_REMINDER]: { Icon: Clock, tone: "accent" },
  [T.RESULT_DECLARED]: { Icon: Trophy, tone: "brand" },
  [T.RESULT_REOPENED]: { Icon: RotateCcw, tone: "warning" },
  [T.CARD_NOTICE]: { Icon: CircleAlert, tone: "danger" },
  [T.TOURNAMENT_CANCELLED]: { Icon: Ban, tone: "danger" },
  [T.AWARD_WON]: { Icon: Award, tone: "accent" },
});

export const DEFAULT_NOTIFICATION_STYLE = Object.freeze({ Icon: CalendarDays, tone: "muted" });

// Optional email groups (security and invite emails are always sent)
export const EMAIL_SETTINGS = Object.freeze([
  {
    name: "emailMatchUpdates",
    label: "Matches & schedule",
    description:
      "Fixtures published, kick-off time or ground changed, match or tournament cancelled",
  },
  {
    name: "emailTeamUpdates",
    label: "Team & registration",
    description: "New team requests for tournaments you organize",
  },
  {
    name: "emailAwardUpdates",
    label: "Awards",
    description: "When you or your team wins an award",
  },
]);

export const BELL_PAGE_SIZE = 8;
export const NOTIFICATIONS_PAGE_SIZE = 20;
