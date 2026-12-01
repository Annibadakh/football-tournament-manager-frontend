import { useCallback, useState } from "react";
import { useSelector } from "react-redux";
import { HOME_LOCATION_STORAGE_KEY } from "@/constants/home.constants";
import { selectCurrentUser } from "@/store/slices/authSlice";
import { readStorage, writeStorage } from "@/utils/storage";

/**
 * Where the home feed is for. Remembered on this device:
 *   { type: "place", placeId, label } | { type: "gps", latitude, longitude, label } | { type: "india" }
 * First visit: a signed-in player's profile city, otherwise all of India.
 */
const readSaved = () => {
  try {
    return JSON.parse(readStorage(HOME_LOCATION_STORAGE_KEY, "null"));
  } catch {
    return null;
  }
};

export const toHomeParams = (location) => {
  if (location?.type === "place") return { placeId: location.placeId };
  if (location?.type === "gps")
    return { latitude: location.latitude, longitude: location.longitude };
  return {};
};

const useHomeLocation = () => {
  const user = useSelector(selectCurrentUser);
  const [saved, setSaved] = useState(readSaved);

  const profileCity = user?.city?.id
    ? { type: "place", placeId: user.city.id, label: user.city.city ?? user.city.name }
    : null;
  const location = saved ?? profileCity ?? { type: "india" };

  const setLocation = useCallback((next) => {
    writeStorage(HOME_LOCATION_STORAGE_KEY, JSON.stringify(next));
    setSaved(next);
  }, []);

  return [location, setLocation];
};

export default useHomeLocation;
