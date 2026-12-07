import { configureStore } from '@reduxjs/toolkit';
import auth from './slices/authSlice.js';
import posts from './slices/postsSlice.js';
export const store = configureStore({ reducer: { auth, posts } });
