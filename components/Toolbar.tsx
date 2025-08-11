// /components/Toolbar.tsx
'use client';
import React, { useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { addSlide, deleteSlide, replaceAll } from '../store/slices/slidesSlice';
import type { EditorHandle } from './CanvasEditor';
import type { RootState } from '../store';

export default function Toolbar({ editorRef }: { editorRef: React.RefObject<EditorHandle> }) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const importRef = useRef<HTMLInputElement | null>(null);
  const dispatch = useDispatch();
  const slides = useSelector((s: RootState) => s.slides.slides);

  const onAddImageClick = () => fileRef.current?.click();

const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
  const file = e.target?.files?.[0];
  if (file) {
    editorRef.current?.addImageFile(file);
  }
  if (e.target) {
    e.target.value = ''; // reset for re-upload
  }
};

  const activeIndex = useSelector((s: RootState) => s.slides.activeIndex);
  const handleDelete = () => dispatch(deleteSlide(activeIndex));

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const parsed = JSON.parse(String(r.result));
        if (!parsed.slides) throw new Error('invalid file');
        dispatch(replaceAll({ slides: parsed.slides }));
      } catch (err) {
        alert('Invalid presentation file');
      }
    };
    r.readAsText(f);
    e.currentTarget.value = '';
  };

  const exportPresentation = () => {
    const payload = { slides };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `presentation-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportSlidePNG = () => {
    const dataUrl = editorRef.current?.exportSlideImage();
    if (!dataUrl) return alert('No canvas data');
    const a = document.createElement('a');
    a.href = dataUrl!;
    a.download = `slide-${Date.now()}.png`;
    a.click();
  };

  return (
    <div className="space-y-2 p-2 w-64 bg-white rounded-md shadow-sm">
      <div className="flex flex-col gap-2">
        <button onClick={() => editorRef.current?.addText()} className="btn-primary">Add Text</button>
        <button onClick={() => editorRef.current?.addRect()} className="btn-secondary">Add Rectangle</button>
        <button onClick={onAddImageClick} className="btn-secondary">Upload Image</button>
        <input ref={fileRef} onChange={handleFile} type="file" accept="image/*" className="hidden" />

        <div className="pt-2">
          <button onClick={() => dispatch(addSlide())} className="w-full btn-primary">Add Slide</button>
          <button onClick={() => dispatch(deleteSlide((window as any).__TESTIDX || 0))} className="w-full btn-danger mt-2">Delete Slide</button>
        </div>

        <div className="pt-2">
          <button onClick={exportPresentation} className="w-full btn-secondary">Save (.json)</button>
          <button onClick={() => importRef.current?.click()} className="w-full btn-secondary mt-2">Load (.json)</button>
          <input ref={importRef} type="file" accept="application/json" onChange={handleImport} className="hidden" />
        </div>

        <div className="pt-2">
          <button onClick={exportSlidePNG} className="w-full btn-secondary">Export Current Slide (.png)</button>
        </div>

        <style jsx>{`
          .btn-primary {
            padding: 8px 10px;
            background: #2563eb; color: white; border-radius: 8px; font-weight: 600;
          }
          .btn-secondary {
            padding: 8px 10px;
            background: #eef2ff; color: #3730a3; border-radius: 8px; font-weight: 600;
          }
          .btn-danger {
            padding: 8px 10px;
            background: #fecaca; color: #991b1b; border-radius: 8px; font-weight: 600;
          }
        `}</style>
      </div>
    </div>
  );
}
