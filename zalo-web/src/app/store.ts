import { configureStore } from "@reduxjs/toolkit";
import cartMessageReducer from "../features/cartMessage/cartMessageSlice";

const store = configureStore({
  reducer:{
    cartMessage: cartMessageReducer,
  },
})

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export default store;