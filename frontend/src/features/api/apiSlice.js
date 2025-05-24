import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  baseUrl: 'https://duesmanagement.onrender.com', 
};

const apiSlice = createSlice({
  name: 'api',
  initialState,
  reducers: {
    setBaseUrl: (state, action) => {
      state.baseUrl = action.payload;
    },
  },
});

export const { setBaseUrl } = apiSlice.actions;

export default apiSlice.reducer;
