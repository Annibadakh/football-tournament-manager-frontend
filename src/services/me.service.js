import { request } from "@/services/request";

export const getMyProfile = (options) => request({ method: "get", url: "/me" }, options);

export const updateMyProfile = (data, options) =>
  request({ method: "patch", url: "/me", data }, options);

export const replaceMyPositions = (positions) =>
  request({ method: "put", url: "/me/positions", data: { positions } });

export const changeMyPassword = (data) => request({ method: "patch", url: "/me/password", data });

export const acceptTerms = (version) =>
  request({ method: "put", url: "/me/terms-acceptance", data: { version } });

export const getMyDeletionRequest = (options) =>
  request({ method: "get", url: "/me/deletion-request" }, options);

export const requestAccountDeletion = (data) =>
  request({ method: "post", url: "/me/deletion-request", data });

export const cancelAccountDeletion = () =>
  request({ method: "delete", url: "/me/deletion-request" });
