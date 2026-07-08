import { v4 as uuidv4 } from 'uuid';

const COVER_COLORS = [
  'bg-gradient-to-br from-red-500 to-orange-500',
  'bg-gradient-to-br from-blue-500 to-cyan-500',
  'bg-gradient-to-br from-green-500 to-emerald-500',
  'bg-gradient-to-br from-purple-500 to-fuchsia-500',
  'bg-gradient-to-br from-pink-500 to-rose-500',
  'bg-gradient-to-br from-indigo-500 to-violet-500',
  'bg-gradient-to-br from-yellow-500 to-amber-500',
  'bg-gradient-to-br from-teal-500 to-cyan-500',
];

const getRotatingColor = (index) => COVER_COLORS[index % COVER_COLORS.length];

const seedTitles = [
  { title: "One Piece" },
  { title: "One Piece Film: Red", season: "Movie" },
  { title: "My Hero Academia" },
  { title: "Black Clover", season: "S1" },
  { title: "Naruto" },
  { title: "Naruto Shippuden" },
  { title: "Sword Art Online", season: "S1" },
  { title: "Sword Art Online", season: "S2" },
  { title: "Sword Art Online", season: "S3" },
  { title: "Sword Art Online", season: "S4" },
  { title: "Wistoria: Wand and Sword", season: "S1" },
  { title: "Wistoria: Wand and Sword", season: "S2" },
  { title: "Wind Breaker", season: "S1" },
  { title: "Wind Breaker", season: "S2" },
  { title: "Sakamoto Days" },
  { title: "Solo Leveling", season: "S1" },
  { title: "Solo Leveling", season: "S2" },
  { title: "Jujutsu Kaisen", season: "S1" },
  { title: "Jujutsu Kaisen", season: "S2" },
  { title: "One Punch Man", season: "S1" },
  { title: "One Punch Man", season: "S2" },
  { title: "Bleach" },
  { title: "Hell's Paradise", season: "S1" },
  { title: "Tougen Anki" },
  { title: "Spider-Man: Into the Spider-Verse", season: "Movie" },
  { title: "Spider-Man: Across the Spider-Verse", season: "Movie" }
];

export const INITIAL_DATA = seedTitles.map((item, index) => ({
  id: uuidv4(),
  title: item.title,
  season: item.season || "",
  status: "completed",
  rating: null,
  review: "",
  favorite: false,
  tags: [],
  upcomingNote: "",
  coverImageId: null,
  coverColor: getRotatingColor(index),
  dateAdded: new Date().toISOString(),
  lastUpdated: new Date().toISOString(),
  rewatchCount: 0
}));

export { COVER_COLORS };
