import { createSlice } from "@reduxjs/toolkit";

export const SocketReducer = createSlice({
  name: "socketSlice",
  initialState: {
    value: null,
  },
  reducers: {
    initSocket: (state, action) => {
      state.value = action.payload;
    },
    on: (state, action) => {
      const { event, data } = action.payload;
      state.value.on(event, { ...data });
    },
    emit: (state, action) => {
      const { event, data } = action.payload;
      state.emit(event, { ...data });
    },
  },
});

export const { on, emit, initSocket } = SocketReducer.actions;
export default SocketReducer.reducer;
