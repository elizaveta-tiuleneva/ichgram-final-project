import { createSlice } from '@reduxjs/toolkit';
const authSlice = createSlice({ name: 'auth', initialState: { user: null, accounts: [], loading: true }, reducers: {
 setUser: (state, action) => { state.user = action.payload; },
 setAccounts: (state, action) => { state.accounts = action.payload; },
 setLoading: (state, action) => { state.loading = action.payload; },
}});
export const { setUser, setAccounts, setLoading } = authSlice.actions;
export default authSlice.reducer;
