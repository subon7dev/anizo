import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ChevronLeft, 
  ChevronRight, 
  Eye, 
  Settings, 
  ArrowLeft, 
  Maximize2, 
  Grid,
  Maximize,
  SlidersHorizontal,
  Bookmark
} from 'lucide-react';
import { Chapter } from '../types';

interface MangaReaderProps {
  chapters: Chapter[];
  currentChapterId: string;
  onChapterChange: (chapterId: string) => void;
  title: string;
  onBack: () => void;
  onProgressSave?: (pageNumber: number) => void;
  savedPageNumber?: number;
}

export default function MangaReader({
  chapters,
  currentChapterId,
  onChapterChange,
  title,
  onBack,
  onProgressSave,
  savedPageNumber = 1
}: MangaReaderProps) {
  const currentChapterIndex = chapters.findIndex(c => c.id === currentChapterId);
  const currentChapter = chapters[currentChapterIndex];

  const [viewMode, setViewMode] = useState<'scroll' | 'page'>('scroll');
  const [currentPage, setCurrentPage] = useState(savedPageNumber);
  const [useGrayscale, setUseGrayscale] = useState(true);
  const [zoomScale, setZoomScale] = useState(100);
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    // Scroll to top on chapter change
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setCurrentPage(1);
  }, [currentChapterId]);

  if (!currentChapter) {
    return (
      <div className="text-center py-24 glass-panel max-w-xl mx-auto rounded-2xl">
        <p className="text-gray-400 text-sm">No chapters found for this Manga.</p>
        <button onClick={onBack} className="mt-4 px-4 py-2 rounded-xl bg-white/10 text-white text-xs font-bold cursor-pointer">
          Go Back
        </button>
      </div>
    );
  }

  const pages = currentChapter.pages || [];
  const totalPages = pages.length;

  const handlePageNext = () => {
    if (currentPage < totalPages) {
      const next = currentPage + 1;
      setCurrentPage(next);
      if (onProgressSave) onProgressSave(next);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      // Go to next chapter
      handleNextChapter();
    }
  };

  const handlePagePrev = () => {
    if (currentPage > 1) {
      const prev = currentPage - 1;
      setCurrentPage(prev);
      if (onProgressSave) onProgressSave(prev);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      // Go to previous chapter
      handlePrevChapter();
    }
  };

  const handleNextChapter = () => {
    if (currentChapterIndex < chapters.length - 1) {
      onChapterChange(chapters[currentChapterIndex + 1].id);
    }
  };

  const handlePrevChapter = () => {
    if (currentChapterIndex > 0) {
      onChapterChange(chapters[currentChapterIndex - 1].id);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 pt-6 pb-32">
      
      {/* Top Header Deck */}
      <div className="glass-panel rounded-2xl p-4 mb-6 flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Title Info */}
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2.5 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 text-gray-300 hover:text-white transition-all cursor-pointer"
            title="Exit Reader"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h2 className="font-display font-black text-sm md:text-base text-white">{title}</h2>
            <p className="text-[10px] text-red-500 font-mono font-bold tracking-wider uppercase">
              Chapter {currentChapter.chapterNumber}: {currentChapter.title}
            </p>
          </div>
        </div>

        {/* Controls Deck */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-end">
          
          {/* Chapter Selector Dropdown */}
          <select
            value={currentChapterId}
            onChange={(e) => onChapterChange(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-black/40 border border-white/10 text-[11px] text-gray-200 focus:outline-none focus:border-red-500"
          >
            {chapters.map((ch) => (
              <option key={ch.id} value={ch.id} className="bg-slate-950">
                Chapter {ch.chapterNumber}: {ch.title}
              </option>
            ))}
          </select>

          {/* Settings Trigger */}
          <button
            onClick={() => setShowSettings(!showSettings)}
            className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
              showSettings 
                ? 'bg-red-600/20 border-red-500/40 text-white' 
                : 'bg-white/5 border-white/5 text-gray-300 hover:text-white hover:bg-white/10'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>

        </div>
      </div>

      {/* Slideout Reader Settings Panel */}
      <AnimatePresence>
        {showSettings && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="glass-panel rounded-2xl p-4 mb-6 grid grid-cols-1 md:grid-cols-3 gap-4 overflow-hidden"
          >
            {/* View Mode */}
            <div>
              <span className="text-[10px] text-gray-400 font-mono font-semibold uppercase tracking-wider block mb-2">Reading Direction</span>
              <div className="flex gap-2">
                <button
                  onClick={() => setViewMode('scroll')}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-bold border cursor-pointer transition-all ${
                    viewMode === 'scroll' 
                      ? 'bg-red-600/20 text-white border-red-500/30' 
                      : 'bg-black/20 text-gray-400 border-white/5 hover:text-white'
                  }`}
                >
                  Vertical Scroll
                </button>
                <button
                  onClick={() => setViewMode('page')}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-bold border cursor-pointer transition-all ${
                    viewMode === 'page' 
                      ? 'bg-red-600/20 text-white border-red-500/30' 
                      : 'bg-black/20 text-gray-400 border-white/5 hover:text-white'
                  }`}
                >
                  Page Slide
                </button>
              </div>
            </div>

            {/* Print Vintage Grayscale Toggle */}
            <div>
              <span className="text-[10px] text-gray-400 font-mono font-semibold uppercase tracking-wider block mb-2">Aesthetic Filter</span>
              <div className="flex gap-2">
                <button
                  onClick={() => setUseGrayscale(true)}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-bold border cursor-pointer transition-all ${
                    useGrayscale 
                      ? 'bg-red-500/20 text-white border-red-500/30' 
                      : 'bg-black/20 text-gray-400 border-white/5 hover:text-white'
                  }`}
                >
                  Classic Print B&W
                </button>
                <button
                  onClick={() => setUseGrayscale(false)}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-bold border cursor-pointer transition-all ${
                    !useGrayscale 
                      ? 'bg-red-500/20 text-white border-red-500/30' 
                      : 'bg-black/20 text-gray-400 border-white/5 hover:text-white'
                  }`}
                >
                  Original Colors
                </button>
              </div>
            </div>

            {/* Zoom Slider */}
            <div>
              <span className="text-[10px] text-gray-400 font-mono font-semibold uppercase tracking-wider block mb-2">Panel Zoom: {zoomScale}%</span>
              <input
                type="range"
                min="50"
                max="150"
                step="10"
                value={zoomScale}
                onChange={(e) => setZoomScale(parseInt(e.target.value))}
                className="w-full accent-red-600 cursor-pointer bg-white/20 h-1 rounded-lg"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Pages Canvas */}
      <div className="flex flex-col items-center">
        {viewMode === 'scroll' ? (
          /* VERTICAL SCROLL MODE */
          <div 
            className="flex flex-col gap-0 w-full transition-all duration-300"
            style={{ width: `${zoomScale}%`, maxWidth: '100%' }}
          >
            {pages.map((page, index) => (
              <div key={index} className="relative group overflow-hidden w-full bg-black flex items-center justify-center">
                <img
                  src={page}
                  alt={`manga page ${index + 1}`}
                  referrerPolicy="no-referrer"
                  className={`w-full max-h-[140vh] object-contain transition-all duration-700 ${
                    useGrayscale ? 'grayscale contrast-125 saturate-0 hover:grayscale-0 hover:contrast-100 hover:saturate-100' : ''
                  }`}
                />
                
                {/* Float Page Label */}
                <div className="absolute bottom-4 right-4 px-3 py-1 bg-black/70 backdrop-blur border border-white/15 rounded-lg text-[10px] font-mono font-bold text-white shadow opacity-0 group-hover:opacity-100 transition-opacity">
                  Page {index + 1} of {totalPages}
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* SLIDESHOW TAP MODE */
          <div 
            className="w-full transition-all duration-300 flex flex-col items-center gap-4"
            style={{ width: `${zoomScale}%`, maxWidth: '100%' }}
          >
            {/* Page Display */}
            <div className="relative overflow-hidden rounded-2xl border border-white/5 shadow-2xl bg-black aspect-[3/4] w-full flex items-center justify-center">
              <AnimatePresence mode="wait">
                <motion.img
                  key={currentPage}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                  src={pages[currentPage - 1]}
                  alt={`manga page ${currentPage}`}
                  referrerPolicy="no-referrer"
                  className={`w-full h-full object-contain ${
                    useGrayscale ? 'grayscale contrast-125 saturate-0' : ''
                  }`}
                />
              </AnimatePresence>

              {/* Float settings & indicator */}
              <div className="absolute top-4 inset-x-4 flex items-center justify-between">
                <span className="px-3 py-1 bg-black/70 backdrop-blur border border-white/15 rounded-lg text-[10px] font-mono font-bold text-white">
                  Page {currentPage} of {totalPages}
                </span>
                
                <span className="px-3 py-1 bg-red-500/20 backdrop-blur border border-red-500/30 rounded-lg text-[10px] font-mono font-bold text-red-500 flex items-center gap-1">
                  <Bookmark className="w-3 h-3 fill-red-500" /> Chapter Progress Saved
                </span>
              </div>

              {/* Touch trigger arrows overlays */}
              <div className="absolute inset-y-0 inset-x-0 flex justify-between items-center pointer-events-none px-4">
                <button
                  onClick={handlePagePrev}
                  className="p-3 rounded-full bg-black/50 hover:bg-black/80 border border-white/10 text-white shadow pointer-events-auto cursor-pointer"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  onClick={handlePageNext}
                  className="p-3 rounded-full bg-black/50 hover:bg-black/80 border border-white/10 text-white shadow pointer-events-auto cursor-pointer"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </div>

            </div>

            {/* Pagination Controls */}
            <div className="flex gap-2 items-center">
              <button
                disabled={currentPage === 1 && currentChapterIndex === 0}
                onClick={handlePagePrev}
                className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl text-xs text-white cursor-pointer disabled:opacity-30 disabled:pointer-events-none transition-colors"
              >
                Previous Page
              </button>
              <span className="text-xs text-gray-400 px-3 font-mono">
                {currentPage} / {totalPages}
              </span>
              <button
                disabled={currentPage === totalPages && currentChapterIndex === chapters.length - 1}
                onClick={handlePageNext}
                className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl text-xs text-white cursor-pointer disabled:opacity-30 disabled:pointer-events-none transition-colors"
              >
                Next Page
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Floating Navigation (Next / Prev Chapter Buttons) */}
      <div className="mt-12 flex justify-between items-center border-t border-white/10 pt-6">
        <button
          disabled={currentChapterIndex === 0}
          onClick={handlePrevChapter}
          className="px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 text-xs text-white font-semibold cursor-pointer disabled:opacity-30 disabled:pointer-events-none flex items-center gap-1 transition-all"
        >
          <ChevronLeft className="w-4 h-4" /> Previous Chapter
        </button>

        <button
          disabled={currentChapterIndex === chapters.length - 1}
          onClick={handleNextChapter}
          className="px-5 py-2.5 rounded-xl bg-red-600 hover:brightness-110 text-white font-semibold cursor-pointer disabled:opacity-30 disabled:pointer-events-none flex items-center gap-1 transition-all shadow-lg shadow-red-600/20"
        >
          Next Chapter <ChevronRight className="w-4 h-4" />
        </button>
      </div>

    </div>
  );
}
