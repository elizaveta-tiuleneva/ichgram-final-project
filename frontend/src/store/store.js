import { combineReducers, configureStore } from "@reduxjs/toolkit";
import auth from "./slices/authSlice.js";
import posts from "./slices/postsSlice.js";

const appReducer = combineReducers({ auth, posts });

function rootReducer(state, action) {
  // Не принимаем запоздавшие ответы от предыдущей сессии.
  const epoch = action.meta?.sessionEpoch;
  if (
    state &&
    epoch !== undefined &&
    epoch !== state.auth.sessionEpoch
  ) {
    return state;
  }

  const nextState = appReducer(state, action);

  // Сброс только данных публикаций; список сохранённых аккаунтов сохраняется.
  if (
    state &&
    state.auth.sessionEpoch !== nextState.auth.sessionEpoch
  ) {
    return {
      ...nextState,
      posts: posts(undefined, { type: "posts/resetSession" }),
    };
  }

  return nextState;
}

export const store = configureStore({ reducer: rootReducer });