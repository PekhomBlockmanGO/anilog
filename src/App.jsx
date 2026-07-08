import React, { useState, useMemo, useEffect } from 'react';
import { AnimeProvider, useAnime } from './context/AnimeContext';
import { Header } from './components/Header';
import { DashboardStats } from './components/DashboardStats';
import { AnimeCarousel } from './components/AnimeCarousel';
import { AnimeModal } from './components/AnimeModal';
import { ReorderGrid } from './components/ReorderGrid';
import { HelpModal } from './components/HelpModal';
import { v4 as uuidv4 } from 'uuid';
import { COVER_COLORS } from './lib/seedData';
import { motion, AnimatePresence } from 'framer-motion';
import { getImage } from './lib/storage';

function AppContent() {
  const { entries, addEntry, updateEntry, isLoaded, reorderEntries } = useAnime();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [sortOption, setSortOption] = useState('manual');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);
  const [isReorderMode, setIsReorderMode] = useState(false);
  
  const [theme, setTheme] = useState(() => localStorage.getItem('anilog-theme') || 'midnight');
  
  const [activeEntry, setActiveEntry] = useState(null);
  const [bgImageUrl, setBgImageUrl] = useState(null);

  useEffect(() => {
    let active = true;
    let currentUrl = null;
    if (activeEntry?.coverImageId) {
      getImage(activeEntry.coverImageId).then(url => {
        if (active && url) {
          setBgImageUrl(url);
          currentUrl = url;
        }
      });
    } else {
      setBgImageUrl(null);
    }
    return () => {
      active = false;
      if (currentUrl) URL.revokeObjectURL(currentUrl);
    };
  }, [activeEntry?.coverImageId]);

  useEffect(() => {
    localStorage.setItem('anilog-theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const filteredAndSortedEntries = useMemo(() => {
    let result = [...entries];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(e => 
        e.title.toLowerCase().includes(q) ||
        (e.tags && e.tags.some(t => t.toLowerCase().includes(q))) ||
        (e.season && e.season.toLowerCase().includes(q))
      );
    }

    if (filterStatus !== 'all') {
      result = result.filter(e => e.status === filterStatus);
    }

    result.sort((a, b) => {
      switch (sortOption) {
        case 'manual':
          // They are already in the array's native order (which is manual)
          return 0;
        case 'recent':
          return new Date(b.dateAdded) - new Date(a.dateAdded);
        case 'updated':
          return new Date(b.lastUpdated) - new Date(a.lastUpdated);
        case 'rating-high':
          return (b.rating || 0) - (a.rating || 0);
        case 'alpha':
          return a.title.localeCompare(b.title);
        default:
          return 0;
      }
    });

    return result;
  }, [entries, searchQuery, filterStatus, sortOption]);

  const handleFullAddClick = () => {
    setEditingEntry(null);
    setIsModalOpen(true);
  };

  const handleQuickAdd = (title) => {
    const newEntry = {
      id: uuidv4(),
      title,
      season: "",
      status: "planned",
      rating: null,
      review: "",
      favorite: false,
      tags: [],
      upcomingNote: "",
      coverImageId: null,
      coverColor: COVER_COLORS[Math.floor(Math.random() * COVER_COLORS.length)],
      dateAdded: new Date().toISOString(),
      lastUpdated: new Date().toISOString(),
      rewatchCount: 0
    };
    addEntry(newEntry);
    
    // Reset filters so the new item shows up in the carousel immediately if it was hidden by filters
    setSearchQuery('');
    setFilterStatus('all');
    setSortOption('manual');
  };

  const handleOpenEditModal = (entry) => {
    setEditingEntry(entry);
    setIsModalOpen(true);
  };

  if (!isLoaded) {
    return <div className="min-h-screen flex items-center justify-center text-primary font-bold">Loading...</div>;
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        onFullAddClick={handleFullAddClick}
        onQuickAdd={handleQuickAdd}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        filterStatus={filterStatus}
        setFilterStatus={setFilterStatus}
        sortOption={sortOption}
        setSortOption={setSortOption}
        isReorderMode={isReorderMode}
        setIsReorderMode={setIsReorderMode}
        theme={theme}
        setTheme={setTheme}
      />
      
      {/* Ambient Glow */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-1/4 left-1/4 w-[50vw] h-[50vw] bg-primary/10 rounded-full blur-[120px] mix-blend-screen opacity-50 animate-pulse" style={{ animationDuration: '8s' }}></div>
        <div className="absolute bottom-1/4 right-1/4 w-[40vw] h-[40vw] bg-primary/5 rounded-full blur-[100px] mix-blend-screen opacity-50 animate-pulse" style={{ animationDuration: '10s' }}></div>
      </div>
      
      {/* Dynamic Background Image */}
      <AnimatePresence>
        {bgImageUrl && !isReorderMode && (
          <motion.div
            key={bgImageUrl}
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.15 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1 }}
            className="fixed inset-0 z-0 overflow-hidden pointer-events-none"
          >
            <img src={bgImageUrl} alt="" className="w-full h-full object-cover blur-sm scale-110" />
          </motion.div>
        )}
      </AnimatePresence>
      
      <main className="flex-1 flex flex-col lg:flex-row items-center justify-center gap-8 lg:gap-12 max-w-[1400px] mx-auto px-4 w-full py-4 sm:py-8 min-h-[calc(100vh-100px)] relative z-10">
        
        {entries.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center max-w-lg">
            <div className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(255,176,32,0.3)] text-primary">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
              </svg>
            </div>
            <h2 className="text-3xl font-black text-white mb-4">Welcome to AniLog!</h2>
            <p className="text-gray-400 mb-8 leading-relaxed">Your list is currently empty. Start building your perfect anime collection by adding your first entry below.</p>
            <button 
              onClick={handleFullAddClick}
              className="bg-primary hover:bg-primary/90 text-black font-bold py-3 px-8 rounded-full text-lg shadow-[0_0_20px_rgba(255,176,32,0.4)] transition-transform hover:scale-105"
            >
              Get Started
            </button>
          </div>
        ) : (
          <>
            {!isReorderMode && <DashboardStats />}
            
            <div className="flex-1 w-full flex items-center justify-center relative">
              <AnimatePresence mode="wait">
                {isReorderMode ? (
                  <motion.div
                    key="reorder"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.1 }}
                    transition={{ duration: 0.4, type: "spring", bounce: 0.2 }}
                    className="w-full flex justify-center"
                  >
                    <ReorderGrid 
                      entries={filteredAndSortedEntries} 
                      onReorder={reorderEntries} 
                    />
                  </motion.div>
                ) : (
                  <motion.div
                    key="carousel"
                    initial={{ opacity: 0, scale: 1.1 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.4, type: "spring", bounce: 0.2 }}
                    className="w-full flex justify-center"
                  >
                    <AnimeCarousel 
                      entries={filteredAndSortedEntries} 
                      onEdit={handleOpenEditModal} 
                      onUpdateEntry={updateEntry}
                      onActiveEntryChange={setActiveEntry}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </>
        )}
      </main>

      <AnimeModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        editingEntry={editingEntry}
      />

      <HelpModal isOpen={isHelpOpen} onClose={() => setIsHelpOpen(false)} />

      {/* Help Button */}
      <button 
        onClick={() => setIsHelpOpen(true)}
        className="fixed bottom-6 right-6 z-50 p-3 bg-[var(--color-surface)] border border-white/10 hover:border-primary/50 text-gray-400 hover:text-white rounded-full shadow-2xl transition-all hover:scale-110 focus:outline-none"
        title="Help & Instructions"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
      </button>
    </div>
  );
}

function App() {
  return (
    <AnimeProvider>
      <AppContent />
    </AnimeProvider>
  );
}

export default App;
