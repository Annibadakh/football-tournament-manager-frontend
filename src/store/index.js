import { configureStore } from "@reduxjs/toolkit";
import authReducer from "@/store/slices/authSlice";
import notificationReducer from "@/store/slices/notificationSlice";

export const createAppStore = (preloadedState) =>
  configureStore({
    reducer: { auth: authReducer, notifications: notificationReducer },
    preloadedState,
  });

const store = createAppStore();

export default store;
