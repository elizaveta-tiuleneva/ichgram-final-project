import { createSlice } from '@reduxjs/toolkit';
const postsSlice = createSlice({ name: 'posts', initialState: { items: [] }, reducers: {
 setPosts: (state, action) => { state.items = action.payload; },
 updatePost: (state, action) => { const i = state.items.findIndex(p => p._id === action.payload._id); if (i !== -1) state.items[i] = { ...state.items[i], ...action.payload }; },
 removePost: (state, action) => { state.items = state.items.filter(p => p._id !== action.payload); },
 updateFollowing: (state, action) => { const { authorId, isFollowing } = action.payload; state.items.forEach(p => { if (String(p.author?._id) === String(authorId)) p.isFollowing = isFollowing; }); },
}});
export const { setPosts, updatePost, removePost, updateFollowing } = postsSlice.actions;
export default postsSlice.reducer;
