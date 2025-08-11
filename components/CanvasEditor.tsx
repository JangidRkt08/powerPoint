'use client';
import React, { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import * as fabric from 'fabric'; // v6: namespace import
// import { fabric } from 'fabric';

import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '../store';
import {
  updateSlideContent,
  setSlideThumbnail
} from '../store/slices/slidesSlice';

export type EditorHandle = {
  addText: () => void;
  addRect: () => void;
  addImageFile: (file: File) => Promise<void>;
  addImageUrl: (url: string) => Promise<void>;
  exportSlideImage: () => string;
  getSlidesJson: () => any;
};

const CANVAS_WIDTH = 960;
const CANVAS_HEIGHT = 540;

const CanvasEditor = forwardRef<EditorHandle>((props, ref) => {
  const canvasEl = useRef<HTMLCanvasElement | null>(null);
  const fabricRef = useRef<fabric.Canvas | null>(null);
  const saveTimerRef = useRef<number | null>(null);
  const dispatch = useDispatch();
  const slides = useSelector((s: RootState) => s.slides.slides);
  const activeIndex = useSelector((s: RootState) => s.slides.activeIndex);
  const activeSlide = slides[activeIndex];

  const activeIndexRef = useRef(activeIndex);
  useEffect(() => { activeIndexRef.current = activeIndex; }, [activeIndex]);

  // Initialize fabric canvas
  useEffect(() => {
    const canvas = new fabric.Canvas(canvasEl.current as HTMLCanvasElement, {
      width: CANVAS_WIDTH,
      height: CANVAS_HEIGHT,
      preserveObjectStacking: true
    });

    // Always set white background at start
    canvas.backgroundColor = '#ffffff';
    canvas.renderAll();

    fabricRef.current = canvas;

    const scheduleSave = () => {
      if (!fabricRef.current) return;
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = window.setTimeout(() => {
        if (!fabricRef.current) return;
        const saved = fabricRef.current.toJSON(['id']);
        dispatch(updateSlideContent({ index: activeIndexRef.current, content: saved }));
        try {
          const thumb = fabricRef.current.toDataURL({ format: 'png', multiplier: 0.25 });
          dispatch(setSlideThumbnail({ index: activeIndexRef.current, thumbnail: thumb }));
        } catch {
          /* ignore thumbnail errors */
        }
      }, 400);
    };

    canvas.on('object:added', scheduleSave);
    canvas.on('object:modified', scheduleSave);
    canvas.on('object:removed', scheduleSave);

    scheduleSave(); // save initial empty state

    return () => {
      canvas.dispose();
      fabricRef.current = null;
    };
  }, [dispatch]);

  // Load active slide
// load active slide only when the active index changes
useEffect(() => {
  const canvas = fabricRef.current;
  if (!canvas) return;

  // Only reload when switching slides
  const slide = slides[activeIndex];
  canvas.clear();
  canvas.backgroundColor = '#ffffff';
  canvas.renderAll();

  if (slide?.content) {
    canvas.loadFromJSON(slide.content, () => {
      canvas.renderAll();
    });
  }
}, [activeIndex]);// ✅ only when switching slides


  // Expose imperative API for toolbar buttons
  useImperativeHandle(ref, (): EditorHandle => ({
   addText() {
  const canvas = fabricRef.current;
  if (!canvas) {
    console.error('Canvas not initialized yet');
    return;
  }

  const txt = new fabric.Textbox('New text', { 
    left: 50, 
    top: 50, 
    fontSize: 28, 
    width: 480, 
    fill: '#111' 
  });

  canvas.add(txt);
  canvas.setActiveObject(txt);
  canvas.renderAll();
},

    addRect() {
      const canvas = fabricRef.current;
      if (!canvas) return;
      const rect = new fabric.Rect({
        left: 80,
        top: 80,
        width: 200,
        height: 120,
        fill: '#f59e0b'
      });
      canvas.add(rect);
      canvas.setActiveObject(rect);
      canvas.renderAll();
    },

    async addImageFile(file: File) {
      const dataUrl = await new Promise<string | ArrayBuffer | null>((resolve, reject) => {
        const r = new FileReader();
        r.onload = () => resolve(r.result);
        r.onerror = reject;
        r.readAsDataURL(file);
      });
      if (!dataUrl) return;
      fabric.Image.fromURL(String(dataUrl), (img) => {
        if (!img || !fabricRef.current) return;
        img.set({ left: 60, top: 60 });
        img.scaleToWidth(600);
        fabricRef.current.add(img);
        fabricRef.current.setActiveObject(img);
        fabricRef.current.renderAll();
      }, { crossOrigin: 'anonymous' });
    },

    async addImageUrl(url: string) {
      return new Promise<void>((resolve, reject) => {
        fabric.Image.fromURL(url, (img) => {
          if (!img || !fabricRef.current) { reject(); return; }
          img.set({ left: 60, top: 60 });
          img.scaleToWidth(600);
          fabricRef.current.add(img);
          fabricRef.current.setActiveObject(img);
          fabricRef.current.renderAll();
          resolve();
        }, { crossOrigin: 'anonymous' });
      });
    },

    exportSlideImage() {
      const canvas = fabricRef.current;
      return canvas ? canvas.toDataURL('image/png') : '';
    },

    getSlidesJson() {
      return null; // not used in this implementation
    }
  }), []);

  return (
    <div className="bg-white p-3 rounded-md shadow-sm">
      <canvas
        ref={canvasEl}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        style={{ border: '1px solid #e5e7eb', backgroundColor: '#ffffff' }}
      />
      <div className="mt-2 text-xs text-gray-500">
        Canvas: {CANVAS_WIDTH}×{CANVAS_HEIGHT}
      </div>
    </div>
  );
});

CanvasEditor.displayName = 'CanvasEditor';
export default CanvasEditor;
