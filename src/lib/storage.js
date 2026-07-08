import { get, set, del } from 'idb-keyval';
import { v4 as uuidv4 } from 'uuid';

const STORAGE_KEY = 'anilog_data';

export const loadWatchlist = () => {
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) return null;
  try {
    return JSON.parse(data);
  } catch (e) {
    console.error("Error parsing localStorage data:", e);
    return null;
  }
};

export const saveWatchlist = (watchlist) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(watchlist));
};

export const saveImage = async (file) => {
  if (!file) return null;
  const imageId = `cover_${uuidv4()}`;
  
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 800;
        let width = img.width;
        let height = img.height;

        if (width > MAX_WIDTH) {
          height = Math.round((height * MAX_WIDTH) / width);
          width = MAX_WIDTH;
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob(async (blob) => {
          if (blob) {
            try {
              await set(imageId, blob);
              resolve(imageId);
            } catch (err) {
              reject(err);
            }
          } else {
            reject(new Error("Canvas to Blob failed"));
          }
        }, 'image/jpeg', 0.85); // Compress slightly
      };
      img.src = event.target.result;
    };
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(file);
  });
};

export const getImage = async (imageId) => {
  if (!imageId) return null;
  try {
    const blob = await get(imageId);
    if (!blob) return null;
    return URL.createObjectURL(blob);
  } catch (e) {
    console.error("Error getting image from IndexedDB:", e);
    return null;
  }
};

export const getRawBlob = async (imageId) => {
  if (!imageId) return null;
  try {
    return await get(imageId);
  } catch (e) {
    console.error("Error getting raw blob from IndexedDB:", e);
    return null;
  }
};

export const saveRawBlob = async (blob) => {
  if (!blob) return null;
  const imageId = `cover_${uuidv4()}`;
  try {
    await set(imageId, blob);
    return imageId;
  } catch (e) {
    console.error("Error saving raw blob to IndexedDB:", e);
    return null;
  }
};

export const deleteImage = async (imageId) => {
  if (!imageId) return;
  try {
    await del(imageId);
  } catch (e) {
    console.error("Error deleting image from IndexedDB:", e);
  }
};
