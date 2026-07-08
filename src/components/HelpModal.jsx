import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Info, Plus, Edit3, Move, Download, Upload, Image as ImageIcon } from 'lucide-react';

export const HelpModal = ({ isOpen, onClose }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-2xl bg-[var(--color-surface)] border border-white/10 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            <div className="flex items-center justify-between p-6 border-b border-white/10 bg-white/5">
              <div className="flex items-center gap-3 text-white font-black text-xl">
                <div className="p-2 bg-primary/20 text-primary rounded-xl">
                  <Info className="w-6 h-6" />
                </div>
                How to use AniLog
              </div>
              <button 
                onClick={onClose}
                className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-full transition-colors focus:outline-none"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="p-6 sm:p-8 overflow-y-auto custom-scrollbar flex flex-col gap-8 text-gray-300">
              
              <section className="flex gap-4">
                <div className="mt-1 p-2 h-max bg-white/5 rounded-xl text-white/50 border border-white/10">
                  <Plus className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-white font-bold text-lg mb-1">Adding Anime</h4>
                  <p className="leading-relaxed text-sm sm:text-base">Click the <span className="text-primary font-bold">Add Anime</span> button at the top right to search or quickly add a new show to your list. You can specify the status (Watching, Completed, etc.) and give it a rating.</p>
                </div>
              </section>

              <section className="flex gap-4">
                <div className="mt-1 p-2 h-max bg-white/5 rounded-xl text-white/50 border border-white/10">
                  <Edit3 className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-white font-bold text-lg mb-1">Editing & Quick Ratings</h4>
                  <p className="leading-relaxed text-sm sm:text-base">To edit an anime's details, click the <span className="font-bold text-white">Edit Anime Details</span> button located just below the card. You can also quickly rate an anime by hovering over the stars on the card itself.</p>
                </div>
              </section>

              <section className="flex gap-4">
                <div className="mt-1 p-2 h-max bg-white/5 rounded-xl text-white/50 border border-white/10">
                  <ImageIcon className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-white font-bold text-lg mb-1">Reviews & Custom Covers</h4>
                  <p className="leading-relaxed text-sm sm:text-base"><span className="text-primary font-bold">Click anywhere</span> on the anime card to flip it over! On the back, you can upload your own custom high-quality cover image and write a personal review or notes.</p>
                </div>
              </section>

              <section className="flex gap-4">
                <div className="mt-1 p-2 h-max bg-white/5 rounded-xl text-white/50 border border-white/10">
                  <Move className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-white font-bold text-lg mb-1">Custom Sorting (Reorder)</h4>
                  <p className="leading-relaxed text-sm sm:text-base">Toggle the <span className="font-bold text-white">Reorder</span> switch at the top to enter drag-and-drop mode. This allows you to arrange your anime exactly how you want them when using the "Manual" sort option.</p>
                </div>
              </section>

              <section className="flex gap-4">
                <div className="mt-1 p-2 h-max bg-white/5 rounded-xl text-white/50 border border-white/10">
                  <Download className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-white font-bold text-lg mb-1">Backup & Restore</h4>
                  <p className="leading-relaxed text-sm sm:text-base">Use the Export (<Download className="w-4 h-4 inline mx-1" />) and Import (<Upload className="w-4 h-4 inline mx-1" />) buttons in the header to backup your entire collection. It safely packages all your custom uploaded images into a single file so you can easily move to another device!</p>
                </div>
              </section>

            </div>
            
            <div className="p-6 border-t border-white/10 bg-black/20 text-center">
              <button 
                onClick={onClose}
                className="px-8 py-2.5 bg-primary hover:bg-primary/90 text-black font-bold rounded-full transition-transform hover:scale-105 focus:outline-none"
              >
                Got it!
              </button>
            </div>
            
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
