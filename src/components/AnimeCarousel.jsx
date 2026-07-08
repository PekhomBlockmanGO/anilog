import React, { useState, useEffect, useCallback } from 'react';
import { FocusCard } from './FocusCard';
import { ChevronLeft, ChevronRight, Sparkles, Edit3 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const AnimeCarousel = ({ entries, onEdit, onUpdateEntry, onActiveEntryChange }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(0);

  // Reset index if entries change dramatically (e.g. search filter applied)
  useEffect(() => {
    if (currentIndex >= entries.length) {
      setCurrentIndex(Math.max(0, entries.length - 1));
    }
  }, [entries.length, currentIndex]);

  const goNext = useCallback(() => {
    if (entries.length <= 1) return;
    setDirection(1);
    setCurrentIndex((prev) => (prev === entries.length - 1 ? 0 : prev + 1));
  }, [entries.length]);

  const goPrev = useCallback(() => {
    if (entries.length <= 1) return;
    setDirection(-1);
    setCurrentIndex((prev) => (prev === 0 ? entries.length - 1 : prev - 1));
  }, [entries.length]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Don't trigger if user is typing in an input/textarea
      if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
      
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'ArrowLeft') goPrev();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [goNext, goPrev]);

  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-center">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-24 h-24 rounded-full bg-white/5 flex items-center justify-center mb-6 border border-white/10 shadow-[0_0_30px_rgba(255,176,32,0.1)]"
        >
          <Sparkles className="w-12 h-12 text-primary/50" />
        </motion.div>
        <h3 className="text-2xl font-black text-white mb-2">No Anime Found</h3>
        <p className="text-gray-400 max-w-sm">
          Try adjusting your search or filters, or quickly add a new anime to start your carousel.
        </p>
      </div>
    );
  }

  const currentEntry = entries[currentIndex];

  useEffect(() => {
    if (onActiveEntryChange) {
      onActiveEntryChange(currentEntry);
    }
  }, [currentEntry, onActiveEntryChange]);

  const variants = {
    enter: (direction) => {
      return {
        x: direction > 0 ? 300 : -300,
        opacity: 0,
        scale: 0.9,
      };
    },
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1,
      scale: 1,
    },
    exit: (direction) => {
      return {
        zIndex: 0,
        x: direction < 0 ? 300 : -300,
        opacity: 0,
        scale: 0.9,
      };
    },
  };

  return (
    <div className="relative w-full max-w-5xl mx-auto flex flex-col items-center justify-center py-4 sm:py-10">
      
      <div className="flex items-center justify-center w-full gap-4 sm:gap-8 lg:gap-16 relative">
        
        {/* Left Arrow */}
        <motion.button
          whileHover={{ scale: 1.1, backgroundColor: 'rgba(255,255,255,0.15)' }}
          whileTap={{ scale: 0.9 }}
          onClick={goPrev}
          disabled={entries.length <= 1}
          className="hidden sm:flex z-20 w-14 h-14 rounded-full bg-white/5 border border-white/10 backdrop-blur-md items-center justify-center text-white/70 hover:text-white transition-colors disabled:opacity-30 shadow-lg hover:shadow-[0_0_20px_rgba(255,255,255,0.1)] focus:outline-none"
        >
          <ChevronLeft className="w-8 h-8 -ml-1" />
        </motion.button>

        {/* Carousel Container */}
        <div className="relative w-full max-w-[800px] h-auto flex flex-col items-center justify-center perspective-[1200px]">
          <AnimatePresence custom={direction} mode="wait">
            <motion.div
              key={currentEntry.id}
              custom={direction}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{
                x: { type: "spring", stiffness: 300, damping: 30 },
                opacity: { duration: 0.2 },
                scale: { duration: 0.2 }
              }}
              className="w-full"
            >
              <FocusCard 
                entry={currentEntry} 
                onEdit={onEdit} 
                onUpdateEntry={onUpdateEntry} 
              />
            </motion.div>
          </AnimatePresence>
          
          {/* Stable Edit Button outside 3D space */}
          <button 
            onClick={() => onEdit(currentEntry)}
            className="mt-6 px-6 py-2.5 bg-[var(--color-surface)] hover:bg-primary/20 text-gray-300 hover:text-white border border-white/10 hover:border-primary/50 rounded-full font-bold tracking-wide transition-colors flex items-center justify-center gap-2 shadow-lg"
          >
            <Edit3 className="w-4 h-4" /> Edit Anime Details
          </button>
        </div>

        {/* Right Arrow */}
        <motion.button
          whileHover={{ scale: 1.1, backgroundColor: 'rgba(255,255,255,0.15)' }}
          whileTap={{ scale: 0.9 }}
          onClick={goNext}
          disabled={entries.length <= 1}
          className="hidden sm:flex z-20 w-14 h-14 rounded-full bg-white/5 border border-white/10 backdrop-blur-md items-center justify-center text-white/70 hover:text-white transition-colors disabled:opacity-30 shadow-lg hover:shadow-[0_0_20px_rgba(255,255,255,0.1)] focus:outline-none"
        >
          <ChevronRight className="w-8 h-8 -mr-1" />
        </motion.button>

      </div>

      {/* Progress / Dot Indicator */}
      {entries.length > 1 && (
        <div className="mt-8 flex flex-col items-center gap-3">
          <div className="text-gray-400 font-bold tracking-widest text-sm bg-white/5 px-4 py-1.5 rounded-full border border-white/10">
            <span className="text-white">{currentIndex + 1}</span> / {entries.length}
          </div>
          
          {/* Mobile Navigation Arrows (shown only on small screens) */}
          <div className="flex sm:hidden gap-6 mt-2">
            <motion.button
              whileTap={{ scale: 0.8 }}
              onClick={goPrev}
              className="p-3 rounded-full bg-white/10 text-white"
            >
              <ChevronLeft className="w-6 h-6" />
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.8 }}
              onClick={goNext}
              className="p-3 rounded-full bg-white/10 text-white"
            >
              <ChevronRight className="w-6 h-6" />
            </motion.button>
          </div>
        </div>
      )}
    </div>
  );
};
