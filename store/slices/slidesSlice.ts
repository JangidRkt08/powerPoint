// /store/slices/slidesSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { v4 as uuidv4 } from 'uuid';

export type Slide = {
  id: string;
  title: string;
  content: any | null; // Fabric JSON
  thumbnail?: string | null;
};

interface SlidesState {
  slides: Slide[];
  activeIndex: number;
}

const initialSlide = (): Slide => ({
  id: uuidv4(),
  title: 'Slide 1',
  content: null,
  thumbnail: null,
});

const initialState: SlidesState = {
  slides: [initialSlide()],
  activeIndex: 0,
};

const slidesSlice = createSlice({
  name: 'slides',
  initialState,
  reducers: {
    addSlide(state) {
      const id = uuidv4();
      state.slides.push({ id, title: `Slide ${state.slides.length + 1}`, content: null, thumbnail: null });
      state.activeIndex = state.slides.length - 1;
    },
    deleteSlide(state, action: PayloadAction<number>) {
      const idx = action.payload;
      if (state.slides.length <= 1) return; // keep at least one slide
      state.slides.splice(idx, 1);
      if (state.activeIndex >= state.slides.length) state.activeIndex = Math.max(0, state.slides.length - 1);
    },
    setActiveIndex(state, action: PayloadAction<number>) {
      state.activeIndex = action.payload;
    },
    updateSlideContent(state, action: PayloadAction<{ index: number; content: any }>) {
      const { index, content } = action.payload;
      if (state.slides[index]) state.slides[index].content = content;
    },
    setSlideThumbnail(state, action: PayloadAction<{ index: number; thumbnail: string }>) {
      const { index, thumbnail } = action.payload;
      if (state.slides[index]) state.slides[index].thumbnail = thumbnail;
    },
    replaceAll(state, action: PayloadAction<{ slides: Slide[] }>) {
      state.slides = action.payload.slides;
      state.activeIndex = 0;
    },
  },
});

export const {
  addSlide,
  deleteSlide,
  setActiveIndex,
  updateSlideContent,
  setSlideThumbnail,
  replaceAll,
} = slidesSlice.actions;

export default slidesSlice.reducer;
