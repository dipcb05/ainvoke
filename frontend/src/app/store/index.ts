import { configureStore } from '@reduxjs/toolkit';
import apiReducer from './slices/apiSlice';
import authReducer from './slices/authSlice';
import aiReducer from './slices/aiSlice';

export const store = configureStore({
  reducer: {
    api: apiReducer,
    auth: authReducer,
    ai: aiReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST'],
      },
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
