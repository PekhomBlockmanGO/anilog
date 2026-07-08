import React, { useState, useEffect } from 'react';
import { X, UploadCloud, Trash2, Plus, Star } from 'lucide-react';
import { useAnime } from '../context/AnimeContext';
import { saveImage, deleteImage, getImage } from '../lib/storage';
import { COVER_COLORS } from '../lib/seedData';
import { v4 as uuidv4 } from 'uuid';
import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';

const cn = (...inputs) => twMerge(clsx(inputs));

export const AnimeModal = ({ isOpen, onClose, editingEntry }) => {
  const { addEntry, updateEntry, deleteEntry } = useAnime();
  
  const [formData, setFormData] = useState({
    title: '',
    installments: [],
    status: 'planned',
    rating: null,
    review: '',
    tags: [],
    upcomingNote: '',
    coverImageId: null,
    coverColor: COVER_COLORS[Math.floor(Math.random() * COVER_COLORS.length)],
    rewatchCount: 0
  });

  const [tagInput, setTagInput] = useState('');
  const [hoverRating, setHoverRating] = useState(0);
  const [previewImage, setPreviewImage] = useState(null);
  const [uploading, setUploading] = useState(false);
  
  useEffect(() => {
    if (isOpen && editingEntry) {
      setFormData(editingEntry);
      if (editingEntry.coverImageId) {
        getImage(editingEntry.coverImageId).then(url => {
          if (url) setPreviewImage(url);
        });
      }
    } else {
      setFormData({
        title: '',
        installments: [],
        status: 'planned',
        rating: null,
        review: '',
        tags: [],
        upcomingNote: '',
        coverImageId: null,
        coverColor: COVER_COLORS[Math.floor(Math.random() * COVER_COLORS.length)],
        rewatchCount: 0
      });
      setPreviewImage(null);
    }
  }, [isOpen, editingEntry]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleTagKeyDown = (e) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      if (!formData.tags.includes(tagInput.trim())) {
        setFormData(prev => ({ ...prev, tags: [...prev.tags, tagInput.trim()] }));
      }
      setTagInput('');
    }
  };

  const removeTag = (tagToRemove) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(t => t !== tagToRemove)
    }));
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      // If editing and replacing an image, delete old one first
      if (formData.coverImageId) {
        await deleteImage(formData.coverImageId);
      }
      const newImageId = await saveImage(file);
      const url = await getImage(newImageId);
      setPreviewImage(url);
      setFormData(prev => ({ ...prev, coverImageId: newImageId }));
    } catch (err) {
      console.error("Image upload failed:", err);
      alert("Failed to upload image. Please try a smaller file.");
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveImage = async () => {
    if (formData.coverImageId) {
      await deleteImage(formData.coverImageId);
    }
    setPreviewImage(null);
    setFormData(prev => ({ ...prev, coverImageId: null }));
  };

  const handleSave = () => {
    if (!formData.title.trim()) {
      alert("Title is required.");
      return;
    }

    if (editingEntry) {
      updateEntry(editingEntry.id, formData);
    } else {
      addEntry({
        ...formData,
        id: uuidv4(),
        dateAdded: new Date().toISOString(),
        lastUpdated: new Date().toISOString()
      });
    }
    onClose();
  };

  const handleDelete = async () => {
    if (window.confirm("Are you sure you want to delete this anime?")) {
      if (formData.coverImageId) {
        await deleteImage(formData.coverImageId);
      }
      deleteEntry(editingEntry.id);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto hide-scrollbar glass-panel rounded-2xl shadow-2xl flex flex-col animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between p-6 border-b border-white/10 bg-[#12121a]/80 backdrop-blur-md">
          <h2 className="text-2xl font-black text-white">
            {editingEntry ? 'Edit Anime' : 'Add Anime'}
          </h2>
          <button 
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-6 space-y-8">
          
          {/* Top Row: Cover Image + Basic Info */}
          <div className="flex flex-col sm:flex-row gap-6">
            
            {/* Cover Image Upload */}
            <div className="w-full sm:w-48 flex-shrink-0 flex flex-col gap-2">
              <label className="text-sm font-semibold text-gray-300">Cover Image</label>
              <div 
                className={cn(
                  "relative w-full aspect-[3/4] rounded-xl overflow-hidden border border-white/10 group cursor-pointer flex items-center justify-center",
                  !previewImage && formData.coverColor
                )}
              >
                {previewImage ? (
                  <>
                    <img src={previewImage} alt="Cover Preview" className="w-full h-full object-cover" />
                    <button 
                      onClick={(e) => { e.preventDefault(); handleRemoveImage(); }}
                      className="absolute top-2 right-2 p-1.5 bg-black/60 hover:bg-red-500 rounded-full text-white backdrop-blur-md opacity-0 group-hover:opacity-100 transition-all"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </>
                ) : (
                  <div className="flex flex-col items-center gap-2 text-white/60 p-4 text-center">
                    <UploadCloud className="w-8 h-8" />
                    <span className="text-xs font-medium">{uploading ? 'Uploading...' : 'Click or Drag to upload'}</span>
                  </div>
                )}
                
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={handleImageUpload} 
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                  disabled={uploading}
                />
              </div>

              {!previewImage && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {COVER_COLORS.map(color => (
                    <button
                      key={color}
                      onClick={() => setFormData(prev => ({ ...prev, coverColor: color }))}
                      className={cn(
                        "w-6 h-6 rounded-full border-2",
                        color,
                        formData.coverColor === color ? "border-white" : "border-transparent opacity-50 hover:opacity-100"
                      )}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Basic Info */}
            <div className="flex-1 space-y-5">
              
              <div className="flex gap-4 items-start">
                <div className="flex-1">
                  <label className="block text-sm font-semibold text-gray-300 mb-2">Title *</label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-primary/50 focus:bg-white/10 transition-all"
                    placeholder="e.g. One Piece"
                    required
                  />
                </div>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-xl p-4">
                <div className="flex items-center justify-between mb-4">
                  <label className="text-sm font-semibold text-gray-300">Installments (Seasons / Movies)</label>
                  <button 
                    onClick={() => setFormData(prev => ({ 
                      ...prev, 
                      installments: [...(prev.installments || []), { id: uuidv4(), name: '', status: 'planned', rating: null }] 
                    }))}
                    className="flex items-center gap-1 text-xs font-bold text-primary hover:text-white bg-primary/10 hover:bg-primary/20 px-3 py-1.5 rounded-lg transition-colors"
                  >
                    <Plus className="w-3 h-3" /> Add Season
                  </button>
                </div>
                
                <div className="space-y-3">
                  {(!formData.installments || formData.installments.length === 0) ? (
                    <div className="text-center text-xs text-gray-500 italic py-2">No seasons added. (Use this to track multiple parts of one anime!)</div>
                  ) : (
                    formData.installments.map((inst, index) => (
                      <div key={inst.id} className="flex flex-wrap sm:flex-nowrap items-center gap-2 bg-black/20 p-2 rounded-lg border border-white/5">
                        <input
                          type="text"
                          value={inst.name}
                          onChange={(e) => {
                            const newInst = [...formData.installments];
                            newInst[index].name = e.target.value;
                            setFormData(prev => ({ ...prev, installments: newInst }));
                          }}
                          placeholder="e.g. Season 1"
                          className="flex-1 min-w-[120px] bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-primary/50"
                        />
                        <select
                          value={inst.status}
                          onChange={(e) => {
                            const newInst = [...formData.installments];
                            newInst[index].status = e.target.value;
                            setFormData(prev => ({ ...prev, installments: newInst }));
                          }}
                          className="bg-white/5 border border-white/10 rounded-lg px-2 py-1.5 text-sm text-white focus:outline-none focus:border-primary/50 appearance-none"
                        >
                          <option value="watching">Watching</option>
                          <option value="completed">Completed</option>
                          <option value="planned">Planned</option>
                          <option value="on-hold">On Hold</option>
                          <option value="dropped">Dropped</option>
                        </select>
                        <div className="flex items-center gap-1 bg-white/5 border border-white/10 rounded-lg px-2 py-1.5">
                          <Star className="w-3 h-3 text-primary" />
                          <input
                            type="number"
                            min="1" max="10" step="0.5"
                            value={inst.rating || ''}
                            onChange={(e) => {
                              const newInst = [...formData.installments];
                              newInst[index].rating = e.target.value ? Number(e.target.value) : null;
                              setFormData(prev => ({ ...prev, installments: newInst }));
                            }}
                            placeholder="-"
                            className="w-12 bg-transparent text-sm text-center text-white focus:outline-none"
                          />
                        </div>
                        <button
                          onClick={() => {
                            const newInst = formData.installments.filter((_, i) => i !== index);
                            setFormData(prev => ({ ...prev, installments: newInst }));
                          }}
                          className="p-1.5 text-gray-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-300 mb-2">Overall Status</label>
                <div className="flex flex-wrap gap-2">
                  {['watching', 'completed', 'planned', 'on-hold', 'dropped'].map(status => (
                    <button
                      key={status}
                      onClick={() => setFormData(prev => ({ ...prev, status }))}
                      className={cn(
                        "px-4 py-2 rounded-full text-sm font-semibold capitalize border transition-all",
                        formData.status === status 
                          ? "bg-primary text-[#0a0a0f] border-primary shadow-[0_0_15px_rgba(255,176,32,0.3)]" 
                          : "bg-white/5 border-white/10 text-gray-400 hover:bg-white/10"
                      )}
                    >
                      {status.replace('-', ' ')}
                    </button>
                  ))}
                </div>
              </div>

            </div>
          </div>

          <div className="h-px w-full bg-white/10" />

          {/* Rating */}
          <div>
            <label className="block text-sm font-semibold text-gray-300 mb-2">Rating</label>
            <div 
              className="flex items-center gap-1 relative w-max"
              onMouseLeave={() => setHoverRating(0)}
            >
              {[...Array(10)].map((_, i) => {
                const val = i + 1;
                // We'll support half stars by splitting the hit area, or just whole 10 stars since 1-10 is standard.
                // Requirement: half-star precision. Let's do simple 1-10 mapped to 1-10. Wait, prompt says 10-point scale half-star precision. That means out of 10. e.g. 8.5/10.
                // We'll map each of the 10 stars to two hit areas (left half, right half).
                return (
                  <div key={val} className="relative w-8 h-8 cursor-pointer">
                    <div 
                      className="absolute left-0 w-1/2 h-full z-10" 
                      onMouseEnter={() => setHoverRating(val - 0.5)}
                      onClick={() => setFormData(prev => ({ ...prev, rating: val - 0.5 }))}
                    />
                    <div 
                      className="absolute right-0 w-1/2 h-full z-10" 
                      onMouseEnter={() => setHoverRating(val)}
                      onClick={() => setFormData(prev => ({ ...prev, rating: val }))}
                    />
                    
                    {/* Visual Star */}
                    <svg
                      className="w-8 h-8 absolute inset-0 pointer-events-none"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      {/* Background star */}
                      <path
                        className="text-gray-600 fill-current"
                        d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
                      />
                      
                      {/* Foreground filled portion */}
                      {(hoverRating || formData.rating || 0) >= val ? (
                         <path
                          className="text-primary fill-current"
                          d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
                        />
                      ) : (hoverRating || formData.rating || 0) >= val - 0.5 ? (
                        <defs>
                          <clipPath id={`half-${val}`}>
                            <rect x="0" y="0" width="12" height="24" />
                          </clipPath>
                        </defs>
                      ) : null}
                      
                      {((hoverRating || formData.rating || 0) >= val - 0.5) && ((hoverRating || formData.rating || 0) < val) && (
                        <path
                          className="text-primary fill-current"
                          clipPath={`url(#half-${val})`}
                          d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
                        />
                      )}
                    </svg>
                  </div>
                );
              })}
              
              <div className="ml-4 w-12 text-center text-xl font-black text-white">
                {hoverRating || formData.rating || '-'}
              </div>
              <button
                onClick={() => setFormData(prev => ({ ...prev, rating: null }))}
                className="ml-2 text-xs text-gray-500 hover:text-gray-300"
              >
                Clear
              </button>
            </div>
          </div>

          {/* Tags */}
          <div>
            <label className="block text-sm font-semibold text-gray-300 mb-2">Tags</label>
            <div className="bg-white/5 border border-white/10 rounded-xl p-2 flex flex-wrap gap-2 focus-within:border-primary/50 focus-within:bg-white/10 transition-all">
              {formData.tags.map(tag => (
                <span key={tag} className="flex items-center gap-1 bg-white/10 px-2.5 py-1 rounded-md text-sm text-gray-200">
                  {tag}
                  <button onClick={() => removeTag(tag)} className="text-gray-400 hover:text-white rounded-full">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
              <input
                type="text"
                value={tagInput}
                onChange={e => setTagInput(e.target.value)}
                onKeyDown={handleTagKeyDown}
                placeholder="Type tag & press enter..."
                className="flex-1 min-w-[120px] bg-transparent outline-none text-sm text-white px-2 py-1"
              />
            </div>
          </div>

          {/* Review */}
          <div>
            <label className="block text-sm font-semibold text-gray-300 mb-2">Review / Notes</label>
            <textarea
              name="review"
              value={formData.review}
              onChange={handleChange}
              rows={4}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary/50 focus:bg-white/10 transition-all resize-none"
              placeholder="Your personal thoughts on this anime..."
            />
          </div>

          {/* Upcoming Note & Rewatch */}
          <div className="flex flex-col sm:flex-row gap-6">
            <div className="flex-1">
              <label className="block text-sm font-semibold text-gray-300 mb-2">Upcoming Note</label>
              <input
                type="text"
                name="upcomingNote"
                value={formData.upcomingNote}
                onChange={handleChange}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-primary/50 focus:bg-white/10 transition-all"
                placeholder="e.g. S2 expected Winter 2027"
              />
            </div>
            
            <div className="w-full sm:w-48">
              <label className="block text-sm font-semibold text-gray-300 mb-2">Rewatch Count</label>
              <div className="flex items-center bg-white/5 border border-white/10 rounded-xl overflow-hidden">
                <button
                  onClick={() => setFormData(prev => ({ ...prev, rewatchCount: Math.max(0, prev.rewatchCount - 1) }))}
                  className="px-4 py-2.5 hover:bg-white/10 text-gray-300 transition-colors"
                >
                  -
                </button>
                <div className="flex-1 text-center font-bold text-white">
                  {formData.rewatchCount}
                </div>
                <button
                  onClick={() => setFormData(prev => ({ ...prev, rewatchCount: prev.rewatchCount + 1 }))}
                  className="px-4 py-2.5 hover:bg-white/10 text-gray-300 transition-colors"
                >
                  +
                </button>
              </div>
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="sticky bottom-0 z-10 flex items-center justify-between p-6 border-t border-white/10 bg-[#12121a]/95 backdrop-blur-xl">
          {editingEntry ? (
            <button 
              onClick={handleDelete}
              className="text-rose-500 hover:text-rose-400 font-semibold px-4 py-2 rounded-lg hover:bg-rose-500/10 transition-colors flex items-center gap-2"
            >
              <Trash2 className="w-4 h-4" />
              Delete
            </button>
          ) : (
            <div />
          )}
          
          <div className="flex gap-3">
            <button 
              onClick={onClose}
              className="px-6 py-2 rounded-xl font-semibold text-gray-300 bg-white/5 hover:bg-white/10 transition-colors"
            >
              Cancel
            </button>
            <button 
              onClick={handleSave}
              className="px-8 py-2 rounded-xl font-bold text-[#0a0a0f] bg-primary hover:bg-primary/90 hover:scale-105 transition-all shadow-[0_0_15px_rgba(255,176,32,0.3)] hover:shadow-[0_0_25px_rgba(255,176,32,0.5)]"
            >
              Save Anime
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
