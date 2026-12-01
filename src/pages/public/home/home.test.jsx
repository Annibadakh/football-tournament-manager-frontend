import { act, render, screen, waitFor } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import HomePage from "@/pages/public/home/HomePage";
import SponsoredCard from "@/components/home/SponsoredCard";
import { toHomeParams } from "@/hooks/useHomeLocation";
import {
  emptyCmsForm,
  formFromItem,
  fromLocalInput,
  toCmsPayload,
  toLocalInput,
} from "@/pages/dashboard/cms/cmsForm";
import * as homeService from "@/services/home.service";
import { createAppStore } from "@/store";
import { SESSION_STATUS } from "@/store/slices/authSlice";
import { CMS_KIND } from "@/constants/home.constants";

afterEach(() => {
  vi.restoreAllMocks();
  window.localStorage.clear();
});

const renderHome = (user = null) =>
  render(
    <Provider
      store={createAppStore({
        auth: { user, accessToken: user ? "t" : null, status: SESSION_STATUS.READY },
      })}
    >
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    </Provider>,
  );

const tournament = (id, extra = {}) => ({
  id,
  slug: `cup-${id}`,
  name: `Cup ${id}`,
  status: 2,
  startDate: "2026-12-20",
  endDate: "2026-12-22",
  entryFee: 0,
  city: "Kopargaon",
  venue: "Sanjivani Ground",
  distanceKm: 2.5,
  liveMatchCount: 0,
  champions: [],
  ...extra,
});

const homeData = (overrides = {}) => ({
  location: { label: "Kopargaon", source: "place" },
  nearRadiusKm: 50,
  content: { posters: [], announcements: [], ads: [] },
  sections: [
    { key: "live", scope: "near", items: [tournament("a", { status: 3, liveMatchCount: 2 })] },
    { key: "upcoming", scope: "india", items: [tournament("b", { isRegistrationOpen: true })] },
    {
      key: "completed",
      scope: "near",
      items: [tournament("c", { status: 4, champions: [{ id: "t", name: "Rahata Rangers" }] })],
    },
    {
      key: "players",
      scope: "near",
      items: [
        {
          id: "p1",
          fullName: "Aarav Patil",
          city: "Kopargaon",
          stats: { goals: 5, assists: 2, potm: 1, matches: 4 },
        },
      ],
    },
  ],
  ...overrides,
});

describe("home page", () => {
  it("starts with a signed-in player's profile city and shows the sections", async () => {
    const getHome = vi
      .spyOn(homeService, "getHome")
      .mockResolvedValue({ ok: true, data: homeData() });
    renderHome({
      id: "u",
      accountStatus: 3,
      accountRole: 4,
      city: { id: "city-1", city: "Kopargaon" },
    });
    expect(await screen.findByText("Live & ongoing")).toBeInTheDocument();
    expect(getHome).toHaveBeenCalledWith({ placeId: "city-1" });
    expect(screen.getByRole("button", { name: /Near Kopargaon/ })).toBeInTheDocument();
    expect(screen.getByText("2 matches live now")).toBeInTheDocument();
    expect(screen.getByText("Registration open")).toBeInTheDocument();
    expect(screen.getByText("Rahata Rangers")).toBeInTheDocument();
    expect(screen.getByText("Aarav Patil")).toBeInTheDocument();
    // A section with nothing nearby says it's showing all of India
    expect(screen.getByText("Nothing near Kopargaon yet · across India")).toBeInTheDocument();
    expect(screen.getAllByText("Within 50 km of Kopargaon").length).toBeGreaterThan(0);
  });

  it("visitors start with all of India", async () => {
    const getHome = vi
      .spyOn(homeService, "getHome")
      .mockResolvedValue({ ok: true, data: homeData({ location: null }) });
    renderHome();
    await screen.findByText("Upcoming tournaments");
    expect(getHome).toHaveBeenCalledWith({});
    expect(screen.getByRole("button", { name: /All India/ })).toBeInTheDocument();
  });

  it("places sponsored cards after the first and third sections", async () => {
    vi.spyOn(homeService, "getHome").mockResolvedValue({
      ok: true,
      data: homeData({
        content: {
          posters: [],
          announcements: [{ id: "n1", title: "Monsoon schedule", link: null }],
          ads: [
            {
              id: "ad1",
              title: "Boots sale",
              advertiser: "Kick",
              link: { href: "https://x", isExternal: true },
            },
            {
              id: "ad2",
              title: "Jersey printing",
              advertiser: null,
              link: { href: "https://y", isExternal: true },
            },
          ],
        },
      }),
    });
    renderHome();
    await screen.findByText("Boots sale");
    expect(screen.getByText("Monsoon schedule")).toBeInTheDocument();
    const order = [...document.querySelectorAll("h2, a[rel~='sponsored']")].map(
      (el) => el.textContent,
    );
    const at = (text) => order.findIndex((t) => t.includes(text));
    expect(at("Live & ongoing")).toBeLessThan(at("Boots sale"));
    expect(at("Boots sale")).toBeLessThan(at("Upcoming tournaments"));
    expect(at("Recently completed")).toBeLessThan(at("Jersey printing"));
    expect(at("Jersey printing")).toBeLessThan(at("Top players"));
  });

  it("shows the welcome page when there's nothing to feature", async () => {
    vi.spyOn(homeService, "getHome").mockResolvedValue({
      ok: true,
      data: homeData({ sections: [], location: null }),
    });
    renderHome();
    expect(await screen.findByRole("link", { name: "Browse tournaments" })).toBeInTheDocument();
  });

  it("offers Try again when the home page can't load", async () => {
    vi.spyOn(homeService, "getHome").mockResolvedValue({ ok: false, status: null });
    renderHome();
    expect(await screen.findByText("Couldn’t load the home page")).toBeInTheDocument();
  });
});

describe("sponsored card", () => {
  it("is labelled, opens through the click counter in a new tab, and reports one impression when seen", async () => {
    let trigger;
    window.IntersectionObserver = class {
      constructor(callback) {
        trigger = callback;
      }
      observe() {}
      disconnect() {}
    };
    const record = vi.spyOn(homeService, "recordImpressions").mockResolvedValue({ ok: true });
    render(
      <SponsoredCard
        ad={{
          id: "ad-9",
          title: "Boots",
          advertiser: "Kick",
          link: { href: "https://x", isExternal: true },
        }}
      />,
    );
    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("href", expect.stringMatching(/\/cms\/ad-9\/click$/));
    expect(link).toHaveAttribute("target", "_blank");
    expect(link.getAttribute("rel")).toContain("sponsored");
    expect(screen.getByText("Sponsored · Kick")).toBeInTheDocument();
    act(() => trigger([{ isIntersecting: true }]));
    act(() => trigger([{ isIntersecting: true }]));
    await waitFor(() => expect(record).toHaveBeenCalledTimes(1));
    expect(record).toHaveBeenCalledWith(["ad-9"]);
  });
});

describe("helpers", () => {
  it("turns the saved location into API params", () => {
    expect(toHomeParams({ type: "place", placeId: "p" })).toEqual({ placeId: "p" });
    expect(toHomeParams({ type: "gps", latitude: 19.9, longitude: 74.5 })).toEqual({
      latitude: 19.9,
      longitude: 74.5,
    });
    expect(toHomeParams({ type: "india" })).toEqual({});
  });

  it("round-trips local date-time inputs", () => {
    const iso = "2026-12-20T04:30:00.000Z";
    expect(fromLocalInput(toLocalInput(iso))).toBe(iso);
    expect(fromLocalInput("")).toBeNull();
  });

  it("builds the API body (kind only when creating; advertiser only for ads)", () => {
    const form = {
      ...emptyCmsForm(CMS_KIND.POSTER),
      title: " Final day ",
      advertiser: "x",
      targets: [{ scope: 3, name: "Pune", placeId: "p" }],
    };
    expect(toCmsPayload(form, { isNew: true })).toMatchObject({
      kind: 1,
      title: "Final day",
      advertiser: null,
      targets: [{ scope: 3, placeId: "p" }],
    });
    expect(toCmsPayload(form, { isNew: false }).kind).toBeUndefined();
    const edited = formFromItem({
      kind: 3,
      title: "Ad",
      targets: [{ scope: 1, name: "Maharashtra", place: { id: "pl" } }],
      linkInput: "https://x",
      isActive: true,
      sortOrder: 2,
      startsAt: "2026-12-01T00:00:00Z",
      endsAt: null,
    });
    expect(edited.targets).toEqual([{ scope: 1, name: "Maharashtra", placeId: "pl" }]);
    expect(edited.sortOrder).toBe("2");
  });
});
