import { createSlice } from '@reduxjs/toolkit';

type TokenType = {
    token : null | string
} ;

const initialState : TokenType = {
    token : null
} ;

const authSlice = createSlice({
  name: 'auth',
  initialState: initialState,
  reducers: {
    setUserToken: (state, action) => {
      state.token = action.payload.token;
    },
    logoutUser: (state) => {
      state.token = null;
    },
  },
});

export const { setUserToken, logoutUser } = authSlice.actions;
export default authSlice.reducer;