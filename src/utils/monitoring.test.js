import { reportError, scrubBreadcrumb, scrubEvent } from "@/utils/monitoring";

describe("error report privacy (frontend)", () => {
  it("keeps only the user id and strips tokens and query strings from URLs", () => {
    const event = scrubEvent({
      request: {
        url: "https://maidaanapp.live/invites/abc123secret?ref=x",
        cookies: "a=b",
        query_string: "ref=x",
      },
      user: { id: "u-1", email: "a@b.c", ip_address: "{{auto}}" },
    });
    expect(event.request).toEqual({ url: "https://maidaanapp.live/invites/[token]" });
    expect(event.user).toEqual({ id: "u-1" });
  });

  it("drops console breadcrumbs and cleans navigation and fetch URLs", () => {
    expect(scrubBreadcrumb({ category: "console", message: "x" })).toBeNull();
    expect(
      scrubBreadcrumb({
        category: "navigation",
        data: { from: "/invites/tok?x=1", to: "/matches/m?since=2" },
      }).data,
    ).toEqual({ from: "/invites/[token]", to: "/matches/m" });
    expect(
      scrubBreadcrumb({ category: "fetch", data: { url: "https://api/x?otp=1" } }).data.url,
    ).toBe("https://api/x");
  });

  it("does nothing without a DSN", () => {
    expect(() => reportError(new Error("x"))).not.toThrow();
  });
});
