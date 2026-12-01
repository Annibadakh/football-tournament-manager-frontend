import env from "@/config/env";
import { request } from "@/services/request";

const quiet = { errorToast: false };

export const getHome = (params, options) =>
  request({ method: "get", url: "/home", params }, { ...quiet, ...options });

export const listHomeCities = (search, options) =>
  request(
    { method: "get", url: "/home/cities", params: search ? { search } : {} },
    { ...quiet, ...options },
  );

// Ad reporting: cards seen on screen (counts only, no personal data)
export const recordImpressions = (ids) =>
  request(
    { method: "post", url: "/cms/impressions", data: { ids } },
    { ...quiet, successToast: false },
  );

// Sponsored cards link through the API so the click is counted, then redirected
export const sponsoredClickUrl = (itemId) => `${env.apiBaseUrl}/cms/${itemId}/click`;

// ---------- admin ----------

export const listCmsItems = (params, options) =>
  request({ method: "get", url: "/cms/items", params }, options);

export const getCmsItem = (itemId) => request({ method: "get", url: `/cms/items/${itemId}` });

export const createCmsItem = (data) => request({ method: "post", url: "/cms/items", data });

export const updateCmsItem = (itemId, data, options) =>
  request({ method: "patch", url: `/cms/items/${itemId}`, data }, options);

export const deleteCmsItem = (itemId) => request({ method: "delete", url: `/cms/items/${itemId}` });

export const getCmsItemStats = (itemId) =>
  request({ method: "get", url: `/cms/items/${itemId}/stats` });
