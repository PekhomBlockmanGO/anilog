import React, { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
} from '@dnd-kit/sortable';
import { SortableItem } from './SortableItem';
import { getImage } from '../lib/storage';
import { motion } from 'framer-motion';
import { useAnime } from '../context/AnimeContext';

import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';

const cx = (...inputs) => twMerge(clsx(inputs));

const GridThumbnail = ({ entry, index }) => {
  const { deleteEntry } = useAnime();
  const [coverUrl, setCoverUrl] = useState(null);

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

  const firstLetter = entry.title ? entry.title.charAt(0).toUpperCase() : '?';

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.5, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ delay: (index % 20) * 0.05, type: 'spring', stiffness: 300, damping: 20 }}
      className="relative w-full aspect-[3/4] rounded-xl overflow-hidden shadow-lg border border-white/10 group bg-[var(--color-surface)] select-none"
    >
      <div className={cx("absolute inset-0", !coverUrl && entry.coverColor)}>
        {coverUrl ? (
          <img src={coverUrl} alt={entry.title} className="w-full h-full object-cover pointer-events-none" />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
             <span className="text-4xl font-black text-white/20 uppercase">{firstLetter}</span>
          </div>
        )}
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" />
      
      <button 
        onClick={(e) => {
          e.stopPropagation();
          if (window.confirm(`Are you sure you want to delete "${entry.title}"?`)) {
            deleteEntry(entry.id);
          }
        }}
        className="absolute top-2 right-2 p-1.5 bg-black/40 hover:bg-red-500/90 backdrop-blur-md rounded-full text-white/70 hover:text-white transition-colors z-10"
        title="Delete Anime"
      >
        <Trash2 className="w-4 h-4" />
      </button>

      <div className="absolute bottom-0 left-0 w-full p-3 pointer-events-none">
        <h4 className="text-white font-bold text-sm leading-tight line-clamp-2 shadow-sm drop-shadow-md">
          {entry.title}
        </h4>
      </div>
    </motion.div>
  );
};

export const ReorderGrid = ({ entries, onReorder }) => {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5, // 5px drag distance before activating, allows for clicks
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = entries.findIndex((e) => e.id === active.id);
      const newIndex = entries.findIndex((e) => e.id === over.id);
      const newOrder = arrayMove(entries, oldIndex, newIndex);
      onReorder(newOrder);
    }
  };

  if (!entries || entries.length === 0) return null;

  return (
    <div className="w-full max-w-7xl mx-auto py-8">
      <div className="mb-6 text-center">
        <h2 className="text-2xl font-black text-white">Reorder Your Anime</h2>
        <p className="text-gray-400 text-sm mt-1">Drag and drop the cards below to set your custom "Manual" sort order.</p>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          <SortableContext
            items={entries.map(e => e.id)}
            strategy={rectSortingStrategy}
          >
            {entries.map((entry, index) => (
              <SortableItem key={entry.id} id={entry.id}>
                <GridThumbnail entry={entry} index={index} />
              </SortableItem>
            ))}
          </SortableContext>
        </div>
      </DndContext>
    </div>
  );
};
