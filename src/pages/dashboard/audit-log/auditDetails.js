import { AUDIT_ACTION } from "@/constants/audit.constants";
import { OFFLINE_PAYMENT_MODE_LABEL } from "@/constants/payment.constants";
import { TOURNAMENT_STATUS_LABEL } from "@/constants/tournament.constants";

// One readable line from an entry's details (the summary already says what happened)
export const describeAuditDetails = ({ action, details }) => {
  if (!details) return "";
  switch (action) {
    case AUDIT_ACTION.TOURNAMENT_STATUS_CHANGED:
      return `${TOURNAMENT_STATUS_LABEL[details.from] ?? details.from} → ${TOURNAMENT_STATUS_LABEL[details.to] ?? details.to}`;
    case AUDIT_ACTION.OFFLINE_PAYMENT_RECORDED:
      return [
        OFFLINE_PAYMENT_MODE_LABEL[details.mode],
        details.reference && `ref ${details.reference}`,
      ]
        .filter(Boolean)
        .join(" · ");
    case AUDIT_ACTION.TEAM_REQUEST_REVIEWED:
      return details.reason ? `Reason: ${details.reason}` : "";
    case AUDIT_ACTION.DELETION_REJECTED:
      return details.note ? `Note: ${details.note}` : "";
    case AUDIT_ACTION.FIXTURES_GENERATED:
      return details.teams ? `${details.teams} teams` : "";
    default:
      return "";
  }
};
