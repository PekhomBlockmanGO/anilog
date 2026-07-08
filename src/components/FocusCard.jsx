import React, { useEffect, useState, useRef } from 'react';
import { Star, Heart, Repeat, MessageSquare, Edit3, Image as ImageIcon, X } from 'lucide-react';
import { getImage, saveImage } from '../lib/storage';
import { motion, useMotionValue, useTransform, useSpring, AnimatePresence } from 'framer-motion';
import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';

const cn = (...inputs) => twMerge(clsx(inputs));

const STATUS_CONFIG = {
  'watching': { label: 'Watching', color: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30' },
  'completed': { label: 'Completed', color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' },
  'on-hold': { label: 'On Hold', color: 'bg-amber-500/20 text-amber-400 border-amber-500/30' },
  'dropped': { label: 'Dropped', color: 'bg-rose-500/20 text-rose-400 border-rose-500/30' },
  'planned': { label: 'Planned', color: 'bg-violet-500/20 text-violet-400 border-violet-500/30' },
};

export const FocusCard = ({ entry, onEdit, onUpdateEntry }) => {
  const [coverUrl, setCoverUrl] = useState(null);
  const [hoverRating, setHoverRating] = useState(0);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isFlipped, setIsFlipped] = useState(false);
  const [reviewText, setReviewText] = useState(entry.review || '');

  const fileInputRef = useRef(null);

  // Sync local review state if entry changes
  useEffect(() => {
    setReviewText(entry.review || '');
  }, [entry.review]);

  // Tilt/Parallax Effect State
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseXSpring = useSpring(x, { stiffness: 150, damping: 20 });
  const mouseYSpring = useSpring(y, { stiffness: 150, damping: 20 });

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["5deg", "-5deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-5deg", "5deg"]);
  const brightness = useTransform(mouseYSpring, [-0.5, 0.5], [1.1, 0.9]);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    
    x.set((mouseX / width) - 0.5);
    y.set((mouseY / height) - 0.5);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  useEffect(() => {
    let active = true;
    if (entry.coverImageId) {
      getImage(entry.coverImageId).then(url => {
        if (active && url) setCoverUrl(url);
      });
    } else {
      setCoverUrl(null);
    }
    return () => {
      active = false;
      if (coverUrl) URL.revokeObjectURL(coverUrl);
    };
  }, [entry.coverImageId]);

  const statusConfig = STATUS_CONFIG[entry.status] || STATUS_CONFIG['planned'];
  const isWatching = entry.status === 'watching';

  const setRating = (val, e) => {
    e.stopPropagation();
    onUpdateEntry(entry.id, { rating: val });
  };

  const playFlipSound = () => {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const bufferSize = audioCtx.sampleRate * 0.15;
      const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
      const data = buffer.getChannelData(0);
      
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      
      const noiseSource = audioCtx.createBufferSource();
      noiseSource.buffer = buffer;
      
      const filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(800, audioCtx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(100, audioCtx.currentTime + 0.15);
      
      const gainNode = audioCtx.createGain();
      gainNode.gain.setValueAtTime(0.5, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.15);
      
      noiseSource.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      noiseSource.start();
    } catch (e) {
      console.warn("AudioContext error", e);
    }
  };

  const handleCardClick = (e) => {
    if (e.target.closest('button') || e.target.closest('textarea') || e.target.closest('input') || e.target.closest('.interactive-area')) return;
    setIsFlipped(!isFlipped);
  };

  const handleReviewBlur = () => {
    onUpdateEntry(entry.id, { review: reviewText });
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const imageId = await saveImage(file);
      onUpdateEntry(entry.id, { coverImageId: imageId });
    } catch (err) {
      console.error('Failed to save image:', err);
    }
  };

  const firstLetter = entry.title ? entry.title.charAt(0).toUpperCase() : '?';

  return (
    <motion.div 
      style={{ rotateX, rotateY, filter: `brightness(${brightness})` }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-full max-w-[700px] sm:max-w-[800px] h-[70vh] min-h-[450px] sm:h-[80vh] sm:min-h-[600px] mx-auto preserve-3d cursor-pointer"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      onClick={handleCardClick}
    >
      <motion.div
        className="w-full h-full relative preserve-3d"
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ type: "spring", stiffness: 100, damping: 15 }}
      >
        
        {/* =========================================
            FRONT FACE 
        ========================================= */}
        <div className="absolute inset-0 backface-hidden flex flex-col bg-[var(--color-surface)] rounded-[40px] overflow-hidden group shadow-[0_30px_100px_-20px_rgba(0,0,0,0.9)]">
          {/* Cover Image */}
          <div className={cn("h-[55%] w-full relative overflow-hidden flex-shrink-0", !coverUrl && entry.coverColor)}>
            {coverUrl ? (
              <img src={coverUrl} alt={entry.title} className="w-full h-full object-cover" />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center">
                 <span className="text-8xl font-black text-white/20 uppercase select-none">{firstLetter}</span>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-surface)] via-transparent to-transparent opacity-100 pointer-events-none" />
          </div>

          {/* Content Area */}
          <div className="flex-1 p-5 sm:p-12 bg-[var(--color-surface)] flex flex-col relative z-10 -mt-12 pt-8 sm:pt-14 overflow-y-auto hide-scrollbar pointer-events-none">
            {/* Make children pointer-events-auto so they can be interacted with, leaving the empty space clickable for flip */}
            <div className="pointer-events-auto">
              {/* Title & Badges */}
              <div className="mb-6 flex flex-col gap-3">
                <h2 className="text-3xl sm:text-5xl font-black text-white leading-tight tracking-tight shadow-sm drop-shadow-md" style={{ textShadow: '0 4px 20px rgba(0,0,0,0.5)' }}>
                  {entry.title}
                </h2>
                
                <div className="flex flex-wrap items-center gap-2">
                  {entry.season && (
                    <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-white/10 text-white border border-white/20 backdrop-blur-md">
                      {entry.season}
                    </span>
                  )}
                  
                  <motion.span 
                    animate={isWatching ? { boxShadow: ['0 0 0 rgba(6,182,212,0)', '0 0 12px rgba(6,182,212,0.6)', '0 0 0 rgba(6,182,212,0)'] } : {}}
                    transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                    className={cn("px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border backdrop-blur-md", statusConfig.color)}
                  >
                    {statusConfig.label}
                  </motion.span>
                </div>
              </div>

              {/* Rating Stars */}
              <div className="mb-6 interactive-area">
                <div className="flex items-center gap-1.5 w-max" onMouseLeave={() => setHoverRating(0)}>
                  <AnimatePresence>
                    {[...Array(10)].map((_, i) => {
                      const val = i + 1;
                      const isActive = (hoverRating || entry.rating || 0) >= val;
                      const isHalf = (hoverRating || entry.rating || 0) >= val - 0.5 && (hoverRating || entry.rating || 0) < val;

                      return (
                        <motion.div 
                          key={val} 
                          className="relative w-8 h-8 sm:w-10 sm:h-10 cursor-pointer"
                          initial={{ opacity: 0, scale: 0.5 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: i * 0.03, type: "spring", stiffness: 300, damping: 20 }}
                          whileHover={{ scale: 1.2 }}
                          whileTap={{ scale: 0.9 }}
                        >
                          <div className="absolute left-0 w-1/2 h-full z-10" onMouseEnter={() => setHoverRating(val - 0.5)} onClick={(e) => setRating(val - 0.5, e)} />
                          <div className="absolute right-0 w-1/2 h-full z-10" onMouseEnter={() => setHoverRating(val)} onClick={(e) => setRating(val, e)} />
                          
                          <svg className={cn("w-full h-full absolute inset-0 pointer-events-none transition-colors duration-200", (isActive || isHalf) ? "drop-shadow-[0_0_8px_rgba(255,176,32,0.6)]" : "")} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path className="text-gray-600 fill-current" d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                            {isActive ? (
                               <path className="text-primary fill-current" d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                            ) : isHalf ? (
                              <>
                                <defs><clipPath id={`focus-half-${val}`}><rect x="0" y="0" width="12" height="24" /></clipPath></defs>
                                <path className="text-primary fill-current" clipPath={`url(#focus-half-${val})`} d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                              </>
                            ) : null}
                          </svg>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                  <div className="ml-4 text-2xl font-black text-white w-14">{hoverRating || entry.rating || '-'}</div>
                </div>
              </div>

              {/* Installments (Seasons/Movies) */}
              {entry.installments && entry.installments.length > 0 && (
                <div className="mb-6 space-y-2">
                  <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 border-b border-white/10 pb-1">Installments</div>
                  {entry.installments.map(inst => (
                    <div key={inst.id} className="flex items-center justify-between bg-black/20 px-3 py-2 rounded-lg border border-white/5">
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-200 font-medium">{inst.name}</span>
                        <span className={cn("text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full border", STATUS_CONFIG[inst.status]?.color || STATUS_CONFIG['planned'].color)}>
                          {inst.status}
                        </span>
                      </div>
                      {inst.rating && (
                        <div className="flex items-center gap-1 text-sm font-bold text-white bg-white/5 px-2 py-0.5 rounded-md border border-white/5">
                          <Star className="w-3 h-3 text-primary" />
                          {inst.rating}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Tags */}
              {entry.tags && entry.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-6">
                  {entry.tags.map((tag, idx) => (
                    <span key={idx} className="text-xs px-2.5 py-1 rounded-md bg-white/5 border border-white/10 text-gray-300 shadow-sm">{tag}</span>
                  ))}
                </div>
              )}

              {/* Review snippet */}
              {entry.review && (
                <div className="mb-6 interactive-area cursor-pointer" onClick={() => setIsFlipped(true)}>
                  <div className="flex gap-2 items-start text-gray-300 italic bg-white/5 p-4 rounded-xl border border-white/5 hover:bg-white/10 transition-colors">
                    <MessageSquare className="w-5 h-5 flex-shrink-0 mt-0.5 text-primary/50" />
                    <div className="flex-1">
                      <p className={cn("text-sm sm:text-base leading-relaxed transition-all", !isExpanded && "line-clamp-3")}>"{entry.review}"</p>
                      {entry.review.length > 150 && (
                        <button onClick={(e) => { e.stopPropagation(); setIsExpanded(!isExpanded); }} className="mt-2 text-primary text-xs font-bold uppercase tracking-wide hover:underline focus:outline-none">
                          {isExpanded ? 'Show Less' : 'Read More'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}
              
              {!entry.review && (
                 <div className="mb-6 text-sm text-gray-500 italic interactive-area">
                   Click anywhere to flip the card and write a review!
                 </div>
              )}

              {/* Upcoming Note & Rewatches */}
              <div className="mt-auto pt-4 border-t border-white/5 flex flex-wrap gap-4 items-center justify-between">
                {entry.upcomingNote ? (
                  <div className="text-sm text-primary/90 bg-primary/10 px-3 py-1.5 rounded-lg border border-primary/20 flex-1 whitespace-nowrap overflow-hidden text-ellipsis">
                    <span className="font-bold mr-2">🗓 Upcoming:</span>{entry.upcomingNote}
                  </div>
                ) : <div className="flex-1" />}
                
                {entry.rewatchCount > 0 && (
                  <div className="flex items-center gap-1.5 text-sm text-gray-400 font-medium bg-white/5 px-3 py-1.5 rounded-lg border border-white/10 flex-shrink-0">
                    <Repeat className="w-4 h-4 text-cyan-400" />
                    Rewatched <span className="text-white font-bold mx-1">{entry.rewatchCount}</span> {entry.rewatchCount === 1 ? 'time' : 'times'}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>


        {/* =========================================
            BACK FACE 
        ========================================= */}
        <div 
          className="absolute inset-0 backface-hidden flex flex-col bg-[var(--color-surface)] rounded-[40px] overflow-hidden shadow-[0_30px_100px_-20px_rgba(0,0,0,0.9)] p-6 sm:p-10 border border-white/5"
          style={{ transform: "rotateY(180deg)" }}
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-2xl font-black text-white">Your Notes</h3>
            <button 
              onClick={(e) => { e.stopPropagation(); setIsFlipped(false); }}
              className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-colors border border-white/10"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Image Upload Zone */}
          <div className="mb-8">
            <label className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-3 block">Cover Image</label>
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="relative h-48 w-full rounded-2xl border-2 border-dashed border-white/20 bg-white/5 hover:bg-white/10 hover:border-primary/50 transition-all flex flex-col items-center justify-center cursor-pointer overflow-hidden group interactive-area"
            >
              {coverUrl ? (
                <>
                  <img src={coverUrl} alt="Cover" className="w-full h-full object-cover opacity-50 group-hover:opacity-30 transition-opacity" />
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <ImageIcon className="w-8 h-8 text-white mb-2" />
                    <span className="text-white font-bold text-sm bg-black/50 px-3 py-1 rounded-full backdrop-blur-md">Change Cover Image</span>
                  </div>
                </>
              ) : (
                <>
                  <ImageIcon className="w-10 h-10 text-gray-500 mb-3 group-hover:text-primary transition-colors" />
                  <span className="text-gray-400 font-medium group-hover:text-white transition-colors">Click to upload custom cover</span>
                  <span className="text-xs text-gray-600 mt-1">High quality image recommended</span>
                </>
              )}
              <input 
                type="file" 
                ref={fileInputRef}
                onChange={handleImageUpload}
                accept="image/*"
                className="hidden"
              />
            </div>
          </div>

          {/* Review Textarea */}
          <div className="flex-1 flex flex-col min-h-0 interactive-area">
            <label className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-3 block">Your Review</label>
            <textarea
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              onBlur={handleReviewBlur}
              placeholder="What did you think about this anime? Write your thoughts, memorable moments, and critiques here..."
              className="flex-1 w-full bg-white/5 border border-white/10 rounded-2xl p-5 text-gray-200 placeholder:text-gray-600 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 resize-none transition-all custom-scrollbar"
            />
          </div>
          
          <div className="mt-4 text-center">
            <span className="text-xs text-gray-500 italic">Changes are saved automatically</span>
          </div>

        </div>
      </motion.div>
    </motion.div>
  );
};
