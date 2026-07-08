import React, { useState } from 'react';
import { Search, Download, Upload, Plus, Filter, LayoutGrid, ChevronDown, Heart, Loader2 } from 'lucide-react';
import { useAnime } from '../context/AnimeContext';
import { motion, AnimatePresence } from 'framer-motion';
import { getRawBlob, saveRawBlob } from '../lib/storage';

export const Header = ({ 
  onFullAddClick, 
  searchQuery, 
  setSearchQuery, 
  filterStatus, 
  setFilterStatus, 
  sortOption, 
  setSortOption,
  onQuickAdd,
  isReorderMode,
  setIsReorderMode,
  theme,
  setTheme
}) => {
  const { entries, importData } = useAnime();
  const [showSearchFilter, setShowSearchFilter] = useState(false);
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [showThemeMenu, setShowThemeMenu] = useState(false);
  const [quickTitle, setQuickTitle] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleExport = async () => {
    const fileName = window.prompt("Enter a name for your backup file:", "anilog-backup");
    if (!fileName) return;
    
    setIsProcessing(true);
    try {
      const exportableEntries = JSON.parse(JSON.stringify(entries)); // Deep copy
      
      // Embed images as base64
      for (let entry of exportableEntries) {
        if (entry.coverImageId) {
          const blob = await getRawBlob(entry.coverImageId);
          if (blob) {
            const base64 = await new Promise((resolve) => {
              const reader = new FileReader();
              reader.onloadend = () => resolve(reader.result);
              reader.readAsDataURL(blob);
            });
            entry.coverImageData = base64;
          }
        }
      }

      const dataStr = JSON.stringify(exportableEntries, null, 2);
      const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
      const exportFileDefaultName = fileName.endsWith('.json') ? fileName : `${fileName}.json`;
      const linkElement = document.createElement('a');
      linkElement.setAttribute('href', dataUri);
      linkElement.setAttribute('download', exportFileDefaultName);
      linkElement.click();
    } catch (err) {
      console.error("Export error:", err);
      alert("Failed to export with images.");
    }
    setIsProcessing(false);
  };

  const handleImport = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setIsProcessing(true);
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const importedData = JSON.parse(event.target.result);
        
        // Extract images and save them to IDB
        for (let entry of importedData) {
          if (entry.coverImageData) {
            try {
              const response = await fetch(entry.coverImageData);
              const blob = await response.blob();
              const newImageId = await saveRawBlob(blob);
              if (newImageId) {
                entry.coverImageId = newImageId;
              }
            } catch (imgErr) {
              console.error("Failed to restore an image", imgErr);
            }
            delete entry.coverImageData; // Don't save base64 to localStorage
          }
        }

        const success = importData(importedData);
        if (success) {
          alert('Import successful! Your anime and images have been restored.');
        } else {
          alert('No new valid data found to import.');
        }
      } catch (err) {
        alert('Invalid JSON file or error during import.');
      }
      setIsProcessing(false);
    };
    reader.readAsText(file);
    e.target.value = ''; 
  };

  const submitQuickAdd = (e) => {
    e.preventDefault();
    if (quickTitle.trim()) {
      onQuickAdd(quickTitle.trim());
      setQuickTitle('');
      setShowAddMenu(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-black/20 backdrop-blur-xl border-b border-white/10 py-3 px-6 mb-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-orange-600 flex items-center justify-center text-background font-black text-lg shadow-[0_0_15px_rgba(255,176,32,0.4)]">
            AL
          </div>
          <h1 className="text-xl font-black tracking-tight text-white hidden sm:block">AniLog</h1>
        </div>

        {/* Center/Right Controls */}
        <div className="flex items-center justify-end gap-2 flex-1">
          
          {/* Theme Picker */}
          <div className="relative hidden sm:block">
            <button
              type="button"
              onClick={() => setShowThemeMenu(!showThemeMenu)}
              className="p-2 px-4 rounded-full border border-white/10 bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white transition-colors flex items-center gap-2 text-sm font-bold shadow-lg"
              title="Change Theme"
            >
              <div className="w-3 h-3 rounded-full bg-primary shadow-[0_0_8px_var(--color-primary)]"></div>
              <span className="capitalize">{theme}</span>
            </button>

            <AnimatePresence>
              {showThemeMenu && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 top-full mt-2 w-40 bg-[#12121a] border border-white/10 rounded-2xl shadow-2xl overflow-hidden z-50 p-2 flex flex-col gap-1"
                >
                  {['midnight', 'sakura', 'ocean', 'matcha'].map(t => (
                    <button
                      key={t}
                      onClick={() => { setTheme(t); setShowThemeMenu(false); }}
                      className={`w-full text-left px-3 py-2 rounded-xl text-sm font-bold capitalize transition-colors ${theme === t ? 'bg-primary/20 text-primary' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
                    >
                      {t}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Reorder Toggle */}
          <button
            type="button"
            onClick={() => setIsReorderMode(!isReorderMode)}
            className={`flex p-2 sm:px-4 rounded-full border transition-colors items-center gap-2 text-sm font-bold ${isReorderMode ? 'bg-primary text-black border-primary' : 'border-white/10 bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white'}`}
            title="Toggle Reorder Mode"
          >
            <LayoutGrid className="w-4 h-4" />
            <span className="hidden sm:inline">{isReorderMode ? 'Done' : 'Reorder'}</span>
          </button>

          {/* Import/Export */}
          <div className="flex items-center gap-1 sm:gap-1 mr-1 sm:mr-2 border-r border-white/10 pr-2 sm:pr-4">
            {isProcessing ? (
              <div className="p-2 text-primary animate-spin">
                <Loader2 className="w-4 h-4" />
              </div>
            ) : (
              <>
                <label className="p-2 bg-transparent hover:bg-white/10 rounded-full cursor-pointer transition-colors text-gray-400 hover:text-white" title="Import JSON (includes images)">
                  <Upload className="w-4 h-4" />
                  <input type="file" accept=".json" className="hidden" onChange={handleImport} disabled={isProcessing} />
                </label>
                <button
                  onClick={handleExport}
                  disabled={isProcessing}
                  className="p-2 bg-transparent hover:bg-white/10 rounded-full cursor-pointer transition-colors text-gray-400 hover:text-white disabled:opacity-50"
                  title="Export JSON (includes images)"
                >
                  <Download className="w-4 h-4" />
                </button>
              </>
            )}
          </div>

          {/* Search/Filter Toggle */}
          <button 
            onClick={() => setShowSearchFilter(!showSearchFilter)}
            className="p-2 sm:px-4 sm:py-2 rounded-full border border-white/10 bg-white/5 hover:bg-white/10 transition-colors flex items-center gap-2 text-sm font-semibold text-gray-300 hover:text-white"
          >
            <Search className="w-4 h-4" />
            <Filter className="w-4 h-4 hidden sm:block" />
          </button>

          {/* Add Anime Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowAddMenu(!showAddMenu)}
              className="bg-primary hover:bg-primary/90 text-[#0a0a0f] font-bold py-2 px-4 rounded-full flex items-center gap-2 transition-transform hover:scale-105 shadow-[0_0_15px_rgba(255,176,32,0.3)]"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Add Anime</span>
              <ChevronDown className="w-4 h-4 opacity-50" />
            </button>

            <AnimatePresence>
              {showAddMenu && (
                <motion.div 
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 top-full mt-2 w-72 bg-[#12121a] border border-white/10 rounded-2xl shadow-2xl overflow-hidden z-50 p-4"
                >
                  <form onSubmit={submitQuickAdd} className="mb-4">
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Quick Add</label>
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        autoFocus
                        value={quickTitle}
                        onChange={(e) => setQuickTitle(e.target.value)}
                        placeholder="Anime title..."
                        className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-primary/50"
                      />
                      <button 
                        type="submit"
                        disabled={!quickTitle.trim()}
                        className="bg-primary text-black font-bold px-3 py-2 rounded-lg text-sm disabled:opacity-50"
                      >
                        Add
                      </button>
                    </div>
                  </form>
                  
                  <div className="h-px w-full bg-white/10 my-3" />
                  
                  <button 
                    onClick={() => { setShowAddMenu(false); onFullAddClick(); }}
                    className="w-full text-left text-sm font-semibold text-gray-300 hover:text-white hover:bg-white/5 p-2 rounded-lg transition-colors flex items-center gap-2"
                  >
                    <LayoutGrid className="w-4 h-4 text-primary" />
                    Add with details...
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Expandable Search/Filter Panel */}
      <AnimatePresence>
        {showSearchFilter && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="max-w-7xl mx-auto pt-4 pb-2 flex flex-col sm:flex-row gap-4 items-center">
              <div className="relative w-full sm:flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by title, season, tags..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-2 pl-10 pr-4 text-sm focus:outline-none focus:border-primary/50 text-white placeholder:text-gray-500"
                />
              </div>

              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full sm:w-auto bg-white/5 border border-white/10 rounded-xl py-2 px-4 text-sm focus:outline-none focus:border-primary/50 appearance-none cursor-pointer text-white"
              >
                <option value="all">All Status</option>
                <option value="watching">Watching</option>
                <option value="completed">Completed</option>
                <option value="planned">Planned</option>
                <option value="on-hold">On Hold</option>
                <option value="dropped">Dropped</option>
              </select>

              <select
                value={sortOption}
                onChange={(e) => setSortOption(e.target.value)}
                className="w-full sm:w-auto bg-white/5 border border-white/10 rounded-xl py-2 px-4 text-sm focus:outline-none focus:border-primary/50 appearance-none cursor-pointer text-white"
              >
                <option value="manual">Custom Order</option>
                <option value="recent">Recently Added</option>
                <option value="updated">Recently Updated</option>
                <option value="rating-high">Rating (High to Low)</option>
                <option value="alpha">Alphabetical</option>
              </select>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
