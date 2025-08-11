// /components/SlideSidebar.tsx
'use client';
import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '../store';
import { setActiveIndex, deleteSlide } from '../store/slices/slidesSlice';

export default function SlideSidebar() {
  const slides = useSelector((s: RootState) => s.slides.slides);
  const activeIndex = useSelector((s: RootState) => s.slides.activeIndex);
  const dispatch = useDispatch();

  return (
    <div className="w-48 p-2 space-y-2 bg-white rounded-md shadow-sm">
      <div className="text-sm font-semibold px-2 py-1">Slides</div>
      <div className="space-y-2 max-h-[70vh] overflow-auto px-2">
        {slides.map((s, idx) => (
          <div key={s.id} className={`flex gap-2 items-center p-1 rounded ${idx === activeIndex ? 'bg-blue-50' : 'hover:bg-gray-50'}`}>
            <div onClick={() => dispatch(setActiveIndex(idx))} className="cursor-pointer">
              {s.thumbnail ? (
                <img src={s.thumbnail} alt={`slide-${idx}`} className="w-28 h-16 object-cover rounded-sm" />
              ) : (
                <div className="w-28 h-16 bg-gray-100 flex items-center justify-center text-xs text-gray-500 rounded-sm">Empty</div>
              )}
            </div>
            <div className="flex-1">
              <div className="text-xs font-medium">{s.title}</div>
              <div className="text-xxs text-gray-400 mt-1 flex gap-2">
                <button onClick={() => dispatch(setActiveIndex(idx))} className="text-blue-600 text-xs">Open</button>
                <button onClick={() => dispatch(deleteSlide(idx))} className="text-red-600 text-xs">Delete</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
