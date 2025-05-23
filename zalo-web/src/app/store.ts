import { configureStore, combineReducers } from "@reduxjs/toolkit";
import cartMessageReducer from "../features/cartMessage/cartMessageSlice";
import userReducer from "../features/user/userSlice";
import contactTabReducer from "../features/contact/contactTabSlice";
import notificationReducer from "../features/notification/notificationSlice";
import contactListReducer from "../features/contact/contactListSlice";
import callVideoSliceReducer from "../features/callVideo/callVideoSlice";
import {
  persistStore,
  persistReducer,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from "redux-persist";
import storage from "redux-persist/lib/storage";

// Gộp reducer
const rootReducer = combineReducers({
  cartMessage: cartMessageReducer,
  user: userReducer,
  contactTab: contactTabReducer,
  notification: notificationReducer,
  contactList: contactListReducer,
  callVideo: callVideoSliceReducer,
});

// Cấu hình redux-persist
const persistConfig = {
  key: "root",
  storage,
  whitelist: ["user"],
};

// Tạo persistedReducer
const persistedReducer = persistReducer(persistConfig, rootReducer);

// Tạo store
const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

// Export type
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const persistor = persistStore(store);
export default store;
