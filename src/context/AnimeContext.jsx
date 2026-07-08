import React, { createContext, useContext, useState, useEffect } from 'react';
import { loadWatchlist, saveWatchlist } from '../lib/storage';
import confetti from 'canvas-confetti';

const AnimeContext = createContext(null);

export const AnimeProvider = ({ children }) => {
  const [entries, setEntries] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let loaded = loadWatchlist();
    if (!loaded) {
      loaded = [];
    }

    let needsMigration = loaded.some(e => !e.installments);
    if (needsMigration) {
      const grouped = {};
      loaded.forEach(entry => {
        const key = entry.title.trim().toLowerCase();
        if (!grouped[key]) grouped[key] = [];
        grouped[key].push(entry);
      });
      
      loaded = Object.values(grouped).map(group => {
        const main = { ...group[0], installments: group[0].installments || [] };
        if (group.length > 1 || (group.length === 1 && main.season)) {
          if (!group[0].installments || group[0].installments.length === 0) {
            group.forEach(g => {
              if (g.season) {
                main.installments.push({
                  id: g.id,
                  name: g.season,
                  status: g.status,
                  rating: g.rating
                });
              }
            });
            main.season = "";
          }
        }
        return main;
      });
    }

    setEntries(loaded);
    if (needsMigration || !loadWatchlist()) {
      saveWatchlist(loaded);
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      saveWatchlist(entries);
    }
  }, [entries, isLoaded]);

  const addEntry = (newEntry) => {
    setEntries((prev) => [newEntry, ...prev]);
  };

  const reorderEntries = (newEntries) => {
    setEntries(newEntries);
  };

  const updateEntry = (id, updatedFields) => {
    setEntries((prev) => {
      const entry = prev.find(e => e.id === id);
      if (entry && updatedFields.status === 'completed' && entry.status !== 'completed') {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#ffb020', '#f43f5e', '#38bdf8', '#4ade80']
        });
      }

      return prev.map((entry) =>
        entry.id === id
          ? { ...entry, ...updatedFields, lastUpdated: new Date().toISOString() }
          : entry
      );
    });
  };

  const deleteEntry = (id) => {
    setEntries((prev) => prev.filter((entry) => entry.id !== id));
  };

  const importData = (importedEntries) => {
    // Basic validation
    if (!Array.isArray(importedEntries)) return false;
    
    // Merge or replace - for simplicity, let's merge by ID and keep newest, or just append non-existing
    const newEntries = [...entries];
    const existingIds = new Set(newEntries.map(e => e.id));
    
    let addedCount = 0;
    importedEntries.forEach(entry => {
      if (entry.id && !existingIds.has(entry.id)) {
        newEntries.push(entry);
        existingIds.add(entry.id);
        addedCount++;
      }
    });

    if (addedCount > 0) {
      setEntries(newEntries);
      return true;
    }
    return false;
  };

  return (
    <AnimeContext.Provider
      value={{
        entries,
        addEntry,
        updateEntry,
        deleteEntry,
        reorderEntries,
        importData,
        isLoaded
      }}
    >
      {children}
    </AnimeContext.Provider>
  );
};

export const useAnime = () => {
  const context = useContext(AnimeContext);
  if (!context) {
    throw new Error("useAnime must be used within an AnimeProvider");
  }
  return context;
};
