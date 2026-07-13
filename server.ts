import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import { 
  User, 
  ContentItem, 
  Episode, 
  Chapter, 
  Comment, 
  Announcement, 
  SandboxEmail 
} from './src/types';

const PORT = 3000;
const DB_FILE = path.join(process.cwd(), 'db.json');

// Initialize Gemini Client Lazily
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    try {
      aiClient = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });
      console.log('Gemini AI Client initialized successfully.');
    } catch (err) {
      console.error('Error initializing Gemini AI client:', err);
    }
  }
  return aiClient;
}

// Ensure database file exists with rich seed data
function initializeDatabase() {
  if (fs.existsSync(DB_FILE)) {
    try {
      const data = JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
      // Check if admin exists, if not seed it
      const adminExists = data.users?.some((u: any) => u.email === 'subonramchiary3@gmail.com');
      if (!adminExists) {
        data.users = data.users || [];
        data.users.push({
          id: 'admin-subon',
          name: 'Subon Ramchiary',
          email: 'subonramchiary3@gmail.com',
          password: 'subon@99',
          role: 'admin',
          isVerified: true,
          favorites: [],
          watchHistory: [],
          readHistory: [],
          registeredAt: new Date().toISOString()
        });
        fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
      }
      return;
    } catch (err) {
      console.error('Error loading DB, re-initializing...', err);
    }
  }

  // Seed Data
  const seedUsers: User[] = [
    {
      id: 'admin-subon',
      name: 'Subon Ramchiary',
      email: 'subonramchiary3@gmail.com',
      password: 'subon@99',
      role: 'admin',
      isVerified: true,
      favorites: [],
      watchHistory: [],
      readHistory: [],
      registeredAt: new Date().toISOString()
    }
  ];

  const seedContent: ContentItem[] = [
    {
      id: 'solo-leveling',
      type: 'manhwa',
      title: 'Solo Leveling',
      description: 'In a world where hunters must battle deadly monsters to protect mankind, Sung Jinwoo, the weakest hunter of all mankind, finds himself in a struggle for survival. After narrowly surviving an overwhelmingly powerful double dungeon, he awakens with a unique system that allows him to level up without limits.',
      banner: 'https://images.unsplash.com/photo-1614850523459-c2f4c699c52e?w=1200&q=80',
      poster: 'https://images.unsplash.com/photo-1563089145-599997674d42?w=500&q=80',
      genres: ['Action', 'Fantasy', 'System', 'Adventure'],
      rating: 9.3,
      status: 'Completed',
      releaseDate: '2018',
      views: 124500,
      likes: 89000,
      chaptersCount: 2
    },
    {
      id: 'omniscient-reader',
      type: 'manhwa',
      title: 'Omniscient Reader\'s Viewpoint',
      description: 'Dokja was an average office worker whose only hobby was reading his favorite web novel "Three Ways to Survive the Apocalypse." But when the novel suddenly becomes reality, he is the only person who knows how the world will end. Armed with this knowledge, Dokja must navigate a dangerous new world of scenarios, constellations, and deadly monsters.',
      banner: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=1200&q=80',
      poster: 'https://images.unsplash.com/photo-1540959733332-eab4deceeaf7?w=500&q=80',
      genres: ['Action', 'Fantasy', 'Sci-Fi', 'Psychological'],
      rating: 9.1,
      status: 'Ongoing',
      releaseDate: '2020',
      views: 95400,
      likes: 62000,
      chaptersCount: 2
    },
    {
      id: 'tower-of-god',
      type: 'manhwa',
      title: 'Tower of God',
      description: 'What do you desire? Money and wealth? Honor and pride? Authority and power? Revenge? Or something that transcends them all? Whatever you desire—it is here, at the top of the Tower. Twenty-Fifth Bam enters the tower to find his friend Rachel, and his epic quest begins.',
      banner: 'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?w=1200&q=80',
      poster: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500&q=80',
      genres: ['Adventure', 'Fantasy', 'Mystery', 'Drama'],
      rating: 8.8,
      status: 'Ongoing',
      releaseDate: '2010',
      views: 312000,
      likes: 184000,
      chaptersCount: 2
    },
    {
      id: 'beginning-after-end',
      type: 'manhwa',
      title: 'The Beginning After The End',
      description: 'King Grey has unrivaled strength, wealth, and prestige in a world governed by martial ability. However, solitude lingers closely behind those with great power. Beneath the glamorous exterior of a powerful king lurks the shell of a man, devoid of purpose and will. Reincarnated into a new world filled with magic and monsters, the king has a second chance to live his life.',
      banner: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=1200&q=80',
      poster: 'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=500&q=80',
      genres: ['Action', 'Reincarnation', 'Fantasy', 'School Life'],
      rating: 8.9,
      status: 'Ongoing',
      releaseDate: '2018',
      views: 245000,
      likes: 142000,
      chaptersCount: 1
    }
  ];

  const seedEpisodes: Episode[] = [];

  const seedChapters: Chapter[] = [
    {
      id: 'ch-sl-1',
      contentId: 'solo-leveling',
      title: 'The Weakest Hunter of All Mankind',
      chapterNumber: 1,
      pages: [
        'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&q=80',
        'https://images.unsplash.com/photo-1604871000636-074fa5117945?w=800&q=80',
        'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=800&q=80',
        'https://images.unsplash.com/photo-1614850523459-c2f4c699c52e?w=800&q=80'
      ]
    },
    {
      id: 'ch-sl-2',
      contentId: 'solo-leveling',
      title: 'The Double Dungeon Threat',
      chapterNumber: 2,
      pages: [
        'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800&q=80',
        'https://images.unsplash.com/photo-1540959733332-eab4deceeaf7?w=800&q=80',
        'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=800&q=80'
      ]
    },
    {
      id: 'ch-orv-1',
      contentId: 'omniscient-reader',
      title: 'Three Ways to Survive',
      chapterNumber: 1,
      pages: [
        'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=800&q=80',
        'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&q=80',
        'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=800&q=80'
      ]
    },
    {
      id: 'ch-orv-2',
      contentId: 'omniscient-reader',
      title: 'The First Scenario Begins',
      chapterNumber: 2,
      pages: [
        'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=800&q=80',
        'https://images.unsplash.com/photo-1540959733332-eab4deceeaf7?w=800&q=80'
      ]
    },
    {
      id: 'ch-tog-1',
      contentId: 'tower-of-god',
      title: 'Rachel and Bam',
      chapterNumber: 1,
      pages: [
        'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=800&q=80',
        'https://images.unsplash.com/photo-1541963463532-d68292c34b19?w=800&q=80'
      ]
    },
    {
      id: 'ch-tbate-1',
      contentId: 'beginning-after-end',
      title: 'Light of the Reborn King',
      chapterNumber: 1,
      pages: [
        'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=800&q=80',
        'https://images.unsplash.com/photo-1563089145-599997674d42?w=800&q=80',
        'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=800&q=80'
      ]
    }
  ];

  const seedComments: Comment[] = [
    {
      id: 'comm-1',
      contentId: 'solo-leveling',
      userId: 'user-1',
      userName: 'ShadowMonarch',
      text: 'Solo leveling is the goat of all manhwa! The leveling mechanics and art are unmatched.',
      createdAt: new Date(Date.now() - 3600000 * 2).toISOString()
    },
    {
      id: 'comm-2',
      contentId: 'solo-leveling',
      userId: 'user-2',
      userName: 'WebtoonLover',
      text: 'That double dungeon entrance was so scary! Sung Jinwoo is about to be overpowered!',
      createdAt: new Date(Date.now() - 1800000).toISOString()
    }
  ];

  const seedAnnouncements: Announcement[] = [
    {
      id: 'ann-1',
      title: '🚀 Welcome to ANIZO Manhwa Portal!',
      content: 'We have updated Anizo to be a dedicated premium Manhwa and Webtoon reading portal. Enjoy continuous vertical webtoon-scroll layout, custom red-and-white accents, and persistent reader status indicators!',
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      authorName: 'Subon (Admin)'
    },
    {
      id: 'ann-2',
      title: '📢 Chapter Uploads: Solo Leveling & ORV',
      content: 'The first two chapters of Solo Leveling and Omniscient Reader\'s Viewpoint have been uploaded. Select chapters to begin reading immediately with our vertical webtoon viewer!',
      date: new Date(Date.now() - 86400000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      authorName: 'Subon (Admin)'
    }
  ];

  const defaultDb = {
    users: seedUsers,
    contentItems: seedContent,
    episodes: seedEpisodes,
    chapters: seedChapters,
    comments: seedComments,
    announcements: seedAnnouncements,
    emails: [] as SandboxEmail[]
  };

  fs.writeFileSync(DB_FILE, JSON.stringify(defaultDb, null, 2), 'utf-8');
  console.log('Database initialized with default seed data.');
}

// Ensure the DB exists
initializeDatabase();

// DB Access Helpers
function readDb() {
  try {
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
  } catch (err) {
    console.error('Error reading DB, returning empty defaults', err);
    return { users: [], contentItems: [], episodes: [], chapters: [], comments: [], announcements: [], emails: [] };
  }
}

function writeDb(data: any) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing DB file:', err);
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ limit: '50mb', extended: true }));

  // Ensure uploads directory exists and is served statically
  const uploadsPath = path.join(process.cwd(), 'uploads');
  if (!fs.existsSync(uploadsPath)) {
    fs.mkdirSync(uploadsPath, { recursive: true });
  }
  app.use('/uploads', express.static(uploadsPath));

  // File Upload API (accepts base64)
  app.post('/api/upload', (req, res) => {
    const { file, name, email, password } = req.body;
    const db = readDb();

    // Auth Check
    const adminUser = db.users?.find((u: User) => u.email === email && u.password === password && u.role === 'admin');
    if (!adminUser) {
      return res.status(403).json({ error: 'Unauthorized: Admin credentials required' });
    }

    if (!file || !name) {
      return res.status(400).json({ error: 'Missing file data or filename' });
    }

    try {
      const matches = file.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
      if (!matches || matches.length !== 3) {
        return res.status(400).json({ error: 'Invalid base64 string format' });
      }

      const buffer = Buffer.from(matches[2], 'base64');
      const ext = path.extname(name) || '.png';
      const cleanName = path.basename(name, ext).replace(/[^a-zA-Z0-9]/g, '_');
      const uniqueName = `${cleanName}_${Date.now()}${ext}`;
      const savePath = path.join(uploadsPath, uniqueName);

      fs.writeFileSync(savePath, buffer);
      
      const fileUrl = `/uploads/${uniqueName}`;
      res.json({ success: true, url: fileUrl });
    } catch (err: any) {
      console.error('File write error:', err);
      res.status(500).json({ error: 'Failed to write file to disk', details: err.message });
    }
  });

  // API Routes
  
  // Get all content items
  app.get('/api/content', (req, res) => {
    const db = readDb();
    res.json(db.contentItems || []);
  });

  // Get specific content details along with its episodes, chapters, and comments
  app.get('/api/content/:id', (req, res) => {
    const { id } = req.params;
    const db = readDb();
    
    const content = db.contentItems?.find((c: ContentItem) => c.id === id);
    if (!content) {
      return res.status(404).json({ error: 'Content not found' });
    }

    // Increment views
    content.views = (content.views || 0) + 1;
    writeDb(db);

    const episodes = db.episodes?.filter((e: Episode) => e.contentId === id) || [];
    const chapters = db.chapters?.filter((c: Chapter) => c.contentId === id) || [];
    const comments = db.comments?.filter((c: Comment) => c.contentId === id) || [];

    res.json({
      content,
      episodes: episodes.sort((a: Episode, b: Episode) => a.episodeNumber - b.episodeNumber),
      chapters: chapters.sort((a: Chapter, b: Chapter) => a.chapterNumber - b.chapterNumber),
      comments: comments.sort((a: Comment, b: Comment) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    });
  });

  // Upload/Create content item (Admin only)
  app.post('/api/content', (req, res) => {
    const { email, password, item } = req.body;
    const db = readDb();
    
    // Auth Check
    const adminUser = db.users?.find((u: User) => u.email === email && u.password === password && u.role === 'admin');
    if (!adminUser) {
      return res.status(403).json({ error: 'Unauthorized: Admin credentials required' });
    }

    const newItem: ContentItem = {
      id: item.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      type: item.type,
      title: item.title,
      description: item.description,
      poster: item.poster || 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=500&q=80',
      banner: item.banner || 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=1200&q=80',
      genres: Array.isArray(item.genres) ? item.genres : item.genres.split(',').map((g: string) => g.trim()),
      rating: parseFloat(item.rating) || 8.0,
      status: item.status || 'Ongoing',
      releaseDate: item.releaseDate || new Date().getFullYear().toString(),
      views: 0,
      likes: 0,
      trailerUrl: item.trailerUrl || '',
      episodesCount: item.type === 'anime' ? 0 : undefined,
      chaptersCount: item.type === 'manga' ? 0 : undefined,
      duration: item.type === 'movie' ? (item.duration || '120m') : undefined
    };

    db.contentItems = db.contentItems || [];
    db.contentItems.push(newItem);
    writeDb(db);

    res.status(201).json({ success: true, item: newItem });
  });

  // Delete content item (Admin only)
  app.delete('/api/content/:id', (req, res) => {
    const { id } = req.params;
    const email = req.body?.email || req.query?.email;
    const password = req.body?.password || req.query?.password;
    const db = readDb();

    // Auth Check
    const adminUser = db.users?.find((u: User) => u.email === email && u.password === password && u.role === 'admin');
    if (!adminUser) {
      return res.status(403).json({ error: 'Unauthorized: Admin credentials required' });
    }

    db.contentItems = db.contentItems?.filter((c: ContentItem) => c.id !== id) || [];
    db.episodes = db.episodes?.filter((e: Episode) => e.contentId !== id) || [];
    db.chapters = db.chapters?.filter((ch: Chapter) => ch.contentId !== id) || [];
    db.comments = db.comments?.filter((co: Comment) => co.contentId !== id) || [];

    writeDb(db);
    res.json({ success: true, message: 'Content deleted successfully' });
  });

  // Upload/Create episode (Admin only)
  app.post('/api/content/:contentId/episodes', (req, res) => {
    const { contentId } = req.params;
    const { email, password, episode } = req.body;
    const db = readDb();

    // Auth Check
    const adminUser = db.users?.find((u: User) => u.email === email && u.password === password && u.role === 'admin');
    if (!adminUser) {
      return res.status(403).json({ error: 'Unauthorized: Admin credentials required' });
    }

    const parent = db.contentItems?.find((c: ContentItem) => c.id === contentId);
    if (!parent) {
      return res.status(404).json({ error: 'Parent anime/movie not found' });
    }

    const newEp: Episode = {
      id: `ep-${contentId}-${Date.now()}`,
      contentId,
      title: episode.title || `Episode ${episode.episodeNumber}`,
      episodeNumber: parseInt(episode.episodeNumber) || 1,
      videoUrl: episode.videoUrl || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      duration: episode.duration || '24:00',
      thumbnail: episode.thumbnail || parent.banner || 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=600&q=80',
      subtitles: episode.subtitles || []
    };

    db.episodes = db.episodes || [];
    db.episodes.push(newEp);

    // Update parent count
    parent.episodesCount = (parent.episodesCount || 0) + 1;

    writeDb(db);
    res.status(201).json({ success: true, episode: newEp });
  });

  // Upload/Create chapter (Admin only)
  app.post('/api/content/:contentId/chapters', (req, res) => {
    const { contentId } = req.params;
    const { email, password, chapter } = req.body;
    const db = readDb();

    // Auth Check
    const adminUser = db.users?.find((u: User) => u.email === email && u.password === password && u.role === 'admin');
    if (!adminUser) {
      return res.status(403).json({ error: 'Unauthorized: Admin credentials required' });
    }

    const parent = db.contentItems?.find((c: ContentItem) => c.id === contentId);
    if (!parent) {
      return res.status(404).json({ error: 'Parent manga not found' });
    }

    const pagesRaw = chapter.pages;
    const pages = Array.isArray(pagesRaw) 
      ? pagesRaw 
      : pagesRaw.split('\n').map((p: string) => p.trim()).filter((p: string) => p.length > 0);

    const newCh: Chapter = {
      id: `ch-${contentId}-${Date.now()}`,
      contentId,
      title: chapter.title || `Chapter ${chapter.chapterNumber}`,
      chapterNumber: parseInt(chapter.chapterNumber) || 1,
      pages: pages.length > 0 ? pages : [
        'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&q=80',
        'https://images.unsplash.com/photo-1604871000636-074fa5117945?w=800&q=80',
        'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=800&q=80'
      ]
    };

    db.chapters = db.chapters || [];
    db.chapters.push(newCh);

    // Update parent count
    parent.chaptersCount = (parent.chaptersCount || 0) + 1;

    writeDb(db);
    res.status(201).json({ success: true, chapter: newCh });
  });

  // Comments
  app.post('/api/comments', (req, res) => {
    const { contentId, targetId, userId, userName, text } = req.body;
    if (!contentId || !userId || !userName || !text) {
      return res.status(400).json({ error: 'Missing required parameters' });
    }

    const db = readDb();
    const newComment: Comment = {
      id: `comm-${Date.now()}`,
      contentId,
      targetId: targetId || '',
      userId,
      userName,
      text,
      createdAt: new Date().toISOString()
    };

    db.comments = db.comments || [];
    db.comments.push(newComment);
    writeDb(db);

    res.status(201).json({ success: true, comment: newComment });
  });

  // Toggle Favorite
  app.post('/api/favorites/toggle', (req, res) => {
    const { userId, contentId } = req.body;
    const db = readDb();
    
    const user = db.users?.find((u: User) => u.id === userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    user.favorites = user.favorites || [];
    const index = user.favorites.indexOf(contentId);
    let favorited = false;

    if (index === -1) {
      user.favorites.push(contentId);
      favorited = true;
    } else {
      user.favorites.splice(index, 1);
    }

    // Also update content item likes
    const content = db.contentItems?.find((c: ContentItem) => c.id === contentId);
    if (content) {
      content.likes = Math.max(0, (content.likes || 0) + (favorited ? 1 : -1));
    }

    writeDb(db);
    res.json({ success: true, favorites: user.favorites, favorited });
  });

  // Save progress / history
  app.post('/api/history/save', (req, res) => {
    const { userId, type, contentId, targetId, progress, duration } = req.body;
    const db = readDb();

    const user = db.users?.find((u: User) => u.id === userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const listKey = type === 'manga' ? 'readHistory' : 'watchHistory';
    user[listKey] = user[listKey] || [];

    const existingIndex = user[listKey].findIndex((h: any) => h.contentId === contentId);
    const historyObj = {
      contentId,
      targetId,
      progress,
      duration,
      lastAccessedAt: new Date().toISOString()
    };

    if (existingIndex !== -1) {
      user[listKey][existingIndex] = historyObj;
    } else {
      user[listKey].push(historyObj);
    }

    writeDb(db);
    res.json({ success: true, history: user[listKey] });
  });

  // Auth: Register
  app.post('/api/auth/register', (req, res) => {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Missing name, email, or password' });
    }

    const db = readDb();
    const existing = db.users?.find((u: User) => u.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    // Generate 6 digit code
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const newUser: User = {
      id: `usr-${Date.now()}`,
      name,
      email,
      password,
      role: email.toLowerCase() === 'subonramchiary3@gmail.com' ? 'admin' : 'user',
      isVerified: false,
      verificationCode: code,
      favorites: [],
      watchHistory: [],
      readHistory: [],
      registeredAt: new Date().toISOString()
    };

    db.users = db.users || [];
    db.users.push(newUser);

    // Deliver Sandbox Email
    const sandboxEmail: SandboxEmail = {
      id: `email-${Date.now()}`,
      to: email,
      subject: '🔑 Verify your Anizo account',
      body: `Hi ${name},\n\nWelcome to Anizo - Premium Anime Streaming & Manga Reading! Your 6-digit verification code is:\n\n${code}\n\nEnjoy Watch, Read, Discover.\n\nWarm regards,\nAnizo Team`,
      code,
      sentAt: new Date().toLocaleTimeString()
    };

    db.emails = db.emails || [];
    db.emails.unshift(sandboxEmail);

    writeDb(db);

    // Filter sensitive fields for response (retaining password for admin dashboard authentication requests)
    const { verificationCode: __, ...responseUser } = newUser;
    res.json({ 
      success: true, 
      user: responseUser, 
      message: 'Verification code sent to your Anizo Sandbox Mailbox.' 
    });
  });

  // Auth: Verify code
  app.post('/api/auth/verify', (req, res) => {
    const { email, code } = req.body;
    if (!email || !code) {
      return res.status(400).json({ error: 'Email and code are required' });
    }

    const db = readDb();
    const user = db.users?.find((u: User) => u.email.toLowerCase() === email.toLowerCase());
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (user.isVerified) {
      return res.json({ success: true, message: 'User already verified', user });
    }

    if (user.verificationCode === code.trim()) {
      user.isVerified = true;
      delete user.verificationCode;
      writeDb(db);
      
      return res.json({ success: true, user });
    } else {
      return res.status(400).json({ error: 'Invalid verification code' });
    }
  });

  // Auth: Login
  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const db = readDb();
    const user = db.users?.find((u: User) => u.email.toLowerCase() === email.toLowerCase());
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    if (user.password !== password) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    if (!user.isVerified) {
      // Regenerate code & send mail if they lost it
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      user.verificationCode = code;

      const sandboxEmail: SandboxEmail = {
        id: `email-${Date.now()}`,
        to: email,
        subject: '🔑 Verify your Anizo account (New Request)',
        body: `Hi ${user.name},\n\nYour new 6-digit verification code is:\n\n${code}\n\nWarm regards,\nAnizo Team`,
        code,
        sentAt: new Date().toLocaleTimeString()
      };

      db.emails = db.emails || [];
      db.emails.unshift(sandboxEmail);
      writeDb(db);

      return res.json({ 
        success: false, 
        requireVerification: true, 
        email: user.email, 
        message: 'Email not verified. A new code has been sent to your Sandbox Mailbox.' 
      });
    }

    res.json({ success: true, user });
  });

  // Get Sandbox emails
  app.get('/api/auth/mailbox', (req, res) => {
    const db = readDb();
    res.json(db.emails || []);
  });

  // Clear mailbox
  app.delete('/api/auth/mailbox', (req, res) => {
    const db = readDb();
    db.emails = [];
    writeDb(db);
    res.json({ success: true });
  });

  // Get Announcements
  app.get('/api/announcements', (req, res) => {
    const db = readDb();
    res.json(db.announcements || []);
  });

  // Create Announcement (Admin only)
  app.post('/api/announcements', (req, res) => {
    const { email, password, announcement } = req.body;
    const db = readDb();

    // Auth Check
    const adminUser = db.users?.find((u: User) => u.email === email && u.password === password && u.role === 'admin');
    if (!adminUser) {
      return res.status(403).json({ error: 'Unauthorized: Admin credentials required' });
    }

    const newAnn: Announcement = {
      id: `ann-${Date.now()}`,
      title: announcement.title,
      content: announcement.content,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      authorName: adminUser.name + ' (Admin)'
    };

    db.announcements = db.announcements || [];
    db.announcements.unshift(newAnn);
    writeDb(db);

    res.status(201).json({ success: true, announcement: newAnn });
  });

  // Delete Announcement (Admin only)
  app.delete('/api/announcements/:id', (req, res) => {
    const { id } = req.params;
    const email = req.body?.email || req.query?.email;
    const password = req.body?.password || req.query?.password;
    const db = readDb();

    // Auth Check
    const adminUser = db.users?.find((u: User) => u.email === email && u.password === password && u.role === 'admin');
    if (!adminUser) {
      return res.status(403).json({ error: 'Unauthorized: Admin credentials required' });
    }

    db.announcements = (db.announcements || []).filter((ann: Announcement) => ann.id !== id);
    writeDb(db);
    res.json({ success: true, message: 'Announcement deleted successfully' });
  });

  // Delete Chapter (Admin only)
  app.delete('/api/chapters/:id', (req, res) => {
    const { id } = req.params;
    const email = req.body?.email || req.query?.email;
    const password = req.body?.password || req.query?.password;
    const db = readDb();

    // Auth Check
    const adminUser = db.users?.find((u: User) => u.email === email && u.password === password && u.role === 'admin');
    if (!adminUser) {
      return res.status(403).json({ error: 'Unauthorized: Admin credentials required' });
    }

    const chapterToDelete = (db.chapters || []).find((ch: Chapter) => ch.id === id);
    if (chapterToDelete) {
      const parent = db.contentItems?.find((c: ContentItem) => c.id === chapterToDelete.contentId);
      if (parent && parent.chaptersCount !== undefined) {
        parent.chaptersCount = Math.max(0, parent.chaptersCount - 1);
      }
    }

    db.chapters = (db.chapters || []).filter((ch: Chapter) => ch.id !== id);
    writeDb(db);
    res.json({ success: true, message: 'Chapter deleted successfully' });
  });

  // Get Telegram configuration URL
  app.get('/api/telegram', (req, res) => {
    const db = readDb();
    const settings = db.settings || { telegramUrl: 'https://t.me/AnizoManhwaPortal' };
    res.json(settings);
  });

  // Update/Save Telegram configuration URL (Admin only)
  app.post('/api/telegram', (req, res) => {
    const { email, password, telegramUrl } = req.body;
    const db = readDb();

    // Auth Check
    const adminUser = db.users?.find((u: User) => u.email === email && u.password === password && u.role === 'admin');
    if (!adminUser) {
      return res.status(403).json({ error: 'Unauthorized: Admin credentials required' });
    }

    db.settings = db.settings || {};
    db.settings.telegramUrl = telegramUrl || 'https://t.me/AnizoManhwaPortal';
    writeDb(db);

    res.json({ success: true, telegramUrl: db.settings.telegramUrl });
  });

  // Gemini AI Recommendation Engine (Server-side)
  app.post('/api/ai/recommend', async (req, res) => {
    const { favorites, type } = req.body;
    const gemini = getGeminiClient();

    if (!gemini) {
      return res.status(503).json({ 
        error: 'Gemini AI is not configured. Please supply a GEMINI_API_KEY secret.' 
      });
    }

    try {
      const prompt = `You are a professional Anime & Manga Otaku and Recommendation Expert for the platform "Anizo".
The user has the following favorite titles/genres: ${favorites ? favorites.join(', ') : 'None yet (Brand New User)'}.
They are looking for suggestions of type: "${type || 'any'}".

Please provide exactly 3 specific, highly customized suggestions.
Return ONLY a valid JSON array of objects, with no markdown code blocks, no backticks, and no other text.
The JSON structure MUST match this exact schema:
[
  {
    "title": "Anime or Manga Title",
    "type": "anime" or "manga" or "movie",
    "genres": ["Genre1", "Genre2"],
    "rating": 8.5,
    "description": "Short personalized hook explaining why they will love this based on their favorites.",
    "matchPercentage": 95
  }
]`;

      const response = await gemini.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: prompt,
        config: {
          temperature: 0.8,
          responseMimeType: 'application/json'
        }
      });

      const responseText = response.text || '[]';
      const cleanJson = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
      const recommendations = JSON.parse(cleanJson);
      res.json(recommendations);
    } catch (err: any) {
      console.error('Gemini Recommendation Error:', err);
      res.status(500).json({ error: 'Could not fetch AI recommendations', details: err.message });
    }
  });

  // Vite dev server mounting
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
    console.log('Vite middleware mounted in development mode.');
  } else {
    // Serve static files in production
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log('Serving static files from /dist in production.');
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Anizo Backend Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Error starting server:', err);
});
