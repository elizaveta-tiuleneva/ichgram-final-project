import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  user: null,
  accounts: [],
  loading: true,
  sessionEpoch: 0,
};

function getUserId(user) {
  return String(user?._id || user?.id || "");
}

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser(state, action) {
      // Обновление профиля не сбрасывает ленту того же пользователя.
      if (getUserId(state.user) !== getUserId(action.payload)) {
        state.sessionEpoch += 1;
      }
      state.user = action.payload;
    },
    setAccounts(state, action) {
      state.accounts = action.payload;
    },
    setLoading(state, action) {
      // Начало переключения аккаунта: инвалидируем предыдущую ленту.
      if (action.payload && !state.loading) {
        state.sessionEpoch += 1;
      }
      state.loading = action.payload;
    },
  },
});

export const { setUser, setAccounts, setLoading } = authSlice.actions;
export default authSlice.reducer;