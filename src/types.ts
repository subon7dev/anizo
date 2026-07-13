export type ContentType = 'manhwa' | 'manga' | 'webtoon';

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string; // Stored server-side, filtered client-side
  role: 'admin' | 'user';
  isVerified: boolean;
  verificationCode?: string;
  favorites: string[]; // array of content IDs
  watchHistory: HistoryItem[];
  readHistory: HistoryItem[];
  registeredAt: string;
}

export interface ContentItem {
  id: string;
  type: ContentType;
  title: string;
  description: string;
  banner: string; // large backdrop image
  poster: string; // portrait poster image
  genres: string[];
  rating: number; // e.g. 8.7
  status: 'Ongoing' | 'Completed' | 'Upcoming';
  releaseDate: string;
  views: number;
  likes: number;
  trailerUrl?: string;
  episodesCount?: number; // for anime
  chaptersCount?: number; // for manga
  duration?: string; // for movie (e.g., "125m")
}

export interface SubtitleItem {
  id: string;
  label: string; // e.g. "English", "Spanish"
  srclang: string; // e.g. "en", "es"
  src: string; // url to vtt
}

export interface Episode {
  id: string;
  contentId: string;
  title: string;
  episodeNumber: number;
  videoUrl: string;
  duration: string; // e.g., "24:00"
  thumbnail: string;
  subtitles: SubtitleItem[];
}

export interface Chapter {
  id: string;
  contentId: string;
  title: string;
  chapterNumber: number;
  pages: string[]; // URLs or placeholder generated images
}

export interface Comment {
  id: string;
  contentId: string;
  targetId?: string; // episodeId, chapterId, or empty if general
  userId: string;
  userName: string;
  text: string;
  createdAt: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  date: string;
  authorName: string;
}

export interface HistoryItem {
  contentId: string;
  targetId: string; // episodeId or chapterId
  progress: number; // percentage (0-100) or page number
  duration?: string; // duration of watch
  lastAccessedAt: string;
}

export interface SandboxEmail {
  id: string;
  to: string;
  subject: string;
  body: string;
  code: string;
  sentAt: string;
}
