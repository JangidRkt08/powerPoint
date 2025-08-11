// /store/index.ts
import { configureStore } from '@reduxjs/toolkit';
import slidesReducer from './slices/slidesSlice';

export const store = configureStore({
  reducer: {
    slides: slidesReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
