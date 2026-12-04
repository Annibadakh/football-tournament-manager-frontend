import { describeAuditDetails } from "@/pages/dashboard/audit-log/auditDetails";
import { AUDIT_ACTION } from "@/constants/audit.constants";
import { TOURNAMENT_STATUS_LABEL } from "@/constants/tournament.constants";
import { OFFLINE_PAYMENT_MODE_LABEL } from "@/constants/payment.constants";

describe("describeAuditDetails", () => {
  it("names tournament statuses", () => {
    expect(
      describeAuditDetails({
        action: AUDIT_ACTION.TOURNAMENT_STATUS_CHANGED,
        details: { from: 2, to: 3 },
      }),
    ).toBe(`${TOURNAMENT_STATUS_LABEL[2]} → ${TOURNAMENT_STATUS_LABEL[3]}`);
  });

  it("shows the payment mode and reference", () => {
    expect(
      describeAuditDetails({
        action: AUDIT_ACTION.OFFLINE_PAYMENT_RECORDED,
        details: { mode: 2, reference: "UPI-991" },
      }),
    ).toBe(`${OFFLINE_PAYMENT_MODE_LABEL[2]} · ref UPI-991`);
  });

  it("is empty when there's nothing to add", () => {
    expect(describeAuditDetails({ action: AUDIT_ACTION.TEAM_ADDED, details: null })).toBe("");
    expect(
      describeAuditDetails({
        action: AUDIT_ACTION.TEAM_REQUEST_REVIEWED,
        details: { decision: "approve" },
      }),
    ).toBe("");
  });
});
