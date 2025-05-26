import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface CallVideoState {
    incomingCall: {
        offer: any;
        fromSocketId: string;
        fromUser: string;
    } | null;
}

const initialState: CallVideoState = {
    incomingCall: null,
};

const callVideoSlice = createSlice({
    name: 'callVideo',
    initialState,
    reducers: {
        setIncomingCall(
            state,
            action: PayloadAction<{
                offer: any;
                fromSocketId: string;
                fromUser: string;
            }>
        ) {
            state.incomingCall = action.payload;
        },
        endCall(state) {
            state.incomingCall = null;
        },
    },
});

export const { setIncomingCall, endCall } = callVideoSlice.actions;
export default callVideoSlice.reducer;