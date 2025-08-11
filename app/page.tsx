// /app/page.tsx
'use client'; // ✅ forces client component

import React, { useRef } from 'react';
import CanvasEditor, { EditorHandle } from '../components/CanvasEditor';
import Toolbar from '../components/Toolbar';
import SlideSidebar from '../components/SlideSidebar';
import { useSelector } from 'react-redux';
import type { RootState } from '../store';

export default function HomePage() {
  const editorRef = useRef<EditorHandle | null>(null);
  const activeIndex = useSelector((s: RootState) => s.slides.activeIndex);

  return (
    <main className="min-h-screen p-6">
      <div className="max-w-[1400px] mx-auto grid grid-cols-[220px_1fr_280px] gap-6">
        <SlideSidebar />
        <div className="flex flex-col items-center">
          <CanvasEditor ref={editorRef} />
          <div className="mt-4 bg-white p-2 rounded shadow-sm text-sm text-gray-600">
            Active slide: {activeIndex + 1}
          </div>
        </div>
        <Toolbar editorRef={editorRef} activeIndex={activeIndex} /> {/* ✅ pass prop */}
      </div>
    </main>
  );
}
