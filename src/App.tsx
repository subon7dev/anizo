import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  Tv, 
  BookOpen, 
  Heart, 
  Search, 
  X, 
  ChevronRight, 
  Play, 
  Send, 
  AlertCircle,
  MessageSquare,
  Clock,
  ThumbsUp,
  Share2,
  Bookmark,
  Bell,
  Star
} from 'lucide-react';

import { ContentItem, Episode, Chapter, Comment, Announcement, SandboxEmail, User } from './types';
import Navigation from './components/Navigation';
import SandboxMailbox from './components/SandboxMailbox';
import AdminDashboard from './components/AdminDashboard';
import VideoPlayer from './components/VideoPlayer';
import MangaReader from './components/MangaReader';

export default function App() {
  // Navigation / Views Router
  const [activeTab, setActiveTab] = useState<string>('discover');
  
  // API Core states
  const [contentItems, setContentItems] = useState<ContentItem[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [sandboxEmails, setSandboxEmails] = useState<SandboxEmail[]>([]);
  
  // Active Content detailed states
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [selectedItemDetails, setSelectedItemDetails] = useState<{
    content: ContentItem;
    episodes: Episode[];
    chapters: Chapter[];
    comments: Comment[];
  } | null>(null);

  // Active Players / Readers
  const [activeEpisode, setActiveEpisode] = useState<Episode | null>(null);
  const [activeChapter, setActiveChapter] = useState<Chapter | null>(null);

  // Search & Filtering
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('All');

  // User Authentication
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const cached = localStorage.getItem('anizo_user');
    return cached ? JSON.parse(cached) : null;
  });

  // Auth Portal Modals
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register' | 'verify'>('login');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSuccess, setAuthSuccess] = useState<string | null>(null);
  
  const clearMessages = () => {
    setAuthError(null);
    setAuthSuccess(null);
  };
  
  // Auth Form fields
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [verifyCode, setVerifyCode] = useState('');

  // Comment input state
  const [commentText, setCommentText] = useState('');

  // Mailbox Drawer state
  const [mailboxOpen, setMailboxOpen] = useState(false);
  const [lastEmailCount, setLastEmailCount] = useState(0);

  // Telegram link state
  const [telegramUrl, setTelegramUrl] = useState('https://t.me/AnizoManhwaPortal');

  // Triggered on start
  useEffect(() => {
    fetchContentItems();
    fetchAnnouncements();
    fetchSandboxEmails();
    fetchTelegramUrl();
  }, []);

  // Fetch lists
  const fetchTelegramUrl = async () => {
    try {
      const res = await fetch('/api/telegram');
      const data = await res.json();
      if (data && data.telegramUrl) {
        setTelegramUrl(data.telegramUrl);
      }
    } catch (err) {
      console.error('Error fetching telegram url:', err);
    }
  };

  const fetchContentItems = async () => {
    try {
      const res = await fetch('/api/content');
      const data = await res.json();
      if (Array.isArray(data)) {
        setContentItems(data);
      }
    } catch (err) {
      console.error('Error fetching content items:', err);
    }
  };

  const fetchAnnouncements = async () => {
    try {
      const res = await fetch('/api/announcements');
      const data = await res.json();
      if (Array.isArray(data)) {
        setAnnouncements(data);
      }
    } catch (err) {
      console.error('Error fetching announcements:', err);
    }
  };

  const fetchSandboxEmails = async () => {
    try {
      const res = await fetch('/api/auth/mailbox');
      const data = await res.json();
      if (Array.isArray(data)) {
        setSandboxEmails(data);
        if (data.length > lastEmailCount && lastEmailCount > 0) {
          // Trigger a beautiful visual alert of a new developer code
          setMailboxOpen(true);
        }
        setLastEmailCount(data.length);
      }
    } catch (err) {
      console.error('Error fetching mailbox:', err);
    }
  };

  // Clear Sandbox Emails
  const handleClearMailbox = async () => {
    try {
      const res = await fetch('/api/auth/mailbox', { method: 'DELETE' });
      if (res.ok) {
        setSandboxEmails([]);
        setLastEmailCount(0);
      }
    } catch (err) {
      console.error('Error clearing mailbox:', err);
    }
  };

  // Fetch single content item details
  const fetchContentDetails = async (id: string) => {
    try {
      const res = await fetch(`/api/content/${id}`);
      if (!res.ok) return;
      const data = await res.json();
      setSelectedItemDetails(data);
      setSelectedItemId(id);
      
      // Sync global content list immediately to update views
      fetchContentItems();
      
      // Auto open first video if movie
      if (data.content.type === 'movie' && data.episodes.length > 0) {
        setActiveEpisode(data.episodes[0]);
      }
    } catch (err) {
      console.error('Error fetching details:', err);
    }
  };

  // Close item detail and return to active navigation view
  const handleCloseItemDetails = () => {
    setSelectedItemId(null);
    setSelectedItemDetails(null);
    setActiveEpisode(null);
    setActiveChapter(null);
  };

  // Session login / logout / register
  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('anizo_user');
    setActiveTab('discover');
    handleCloseItemDetails();
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSuccess(null);

    if (authMode === 'register') {
      if (!authName || !authEmail || !authPassword) {
        setAuthError('All registration fields are required.');
        return;
      }
      try {
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: authName, email: authEmail, password: authPassword })
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Registration failed');
        }

        setAuthSuccess(data.message);
        setAuthMode('verify');
        fetchSandboxEmails(); // Instantly fetch the code
      } catch (err: any) {
        setAuthError(err.message);
      }
    } else if (authMode === 'login') {
      if (!authEmail || !authPassword) {
        setAuthError('Email and Password are required.');
        return;
      }
      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: authEmail, password: authPassword })
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Login failed');
        }

        if (data.requireVerification) {
          setAuthError(data.message);
          setAuthMode('verify');
          fetchSandboxEmails();
          return;
        }

        setCurrentUser(data.user);
        localStorage.setItem('anizo_user', JSON.stringify(data.user));
        setAuthModalOpen(false);
      } catch (err: any) {
        setAuthError(err.message);
      }
    } else if (authMode === 'verify') {
      if (!verifyCode) {
        setAuthError('Please enter the 6-digit passcode.');
        return;
      }
      try {
        const res = await fetch('/api/auth/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: authEmail, code: verifyCode })
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Invalid verification passcode');
        }

        setAuthSuccess('Account verified successfully! You are now logged in.');
        setCurrentUser(data.user);
        localStorage.setItem('anizo_user', JSON.stringify(data.user));
        setTimeout(() => {
          setAuthModalOpen(false);
        }, 1500);
      } catch (err: any) {
        setAuthError(err.message);
      }
    }
  };

  // Direct code apply from Sandbox mailbox
  const handleAutoVerifyCode = (code: string) => {
    setVerifyCode(code);
    setAuthMode('verify');
    setAuthModalOpen(true);
  };

  // Favorite toggle endpoint
  const handleToggleFavorite = async (contentId: string) => {
    if (!currentUser) {
      setAuthMode('login');
      setAuthModalOpen(true);
      return;
    }

    try {
      const res = await fetch('/api/favorites/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.id, contentId })
      });
      const data = await res.json();
      if (res.ok) {
        // Sync state
        const updatedUser = { ...currentUser, favorites: data.favorites };
        setCurrentUser(updatedUser);
        localStorage.setItem('anizo_user', JSON.stringify(updatedUser));
        
        // Update local likes counter if in details
        if (selectedItemDetails && selectedItemDetails.content.id === contentId) {
          setSelectedItemDetails({
            ...selectedItemDetails,
            content: {
              ...selectedItemDetails.content,
              likes: selectedItemDetails.content.likes + (data.favorited ? 1 : -1)
            }
          });
        }
        fetchContentItems();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Progress/History Save
  const handleSaveProgress = async (type: 'anime' | 'manga', targetId: string, progress: number, durationStr?: string) => {
    if (!currentUser || !selectedItemId) return;

    try {
      const res = await fetch('/api/history/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.id,
          type,
          contentId: selectedItemId,
          targetId,
          progress: Math.round(progress),
          duration: durationStr
        })
      });
      const data = await res.json();
      if (res.ok) {
        const listKey = type === 'manga' ? 'readHistory' : 'watchHistory';
        const updatedUser = { ...currentUser, [listKey]: data.history };
        setCurrentUser(updatedUser);
        localStorage.setItem('anizo_user', JSON.stringify(updatedUser));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Submit Comments
  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !selectedItemId || !commentText.trim()) return;

    try {
      const res = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contentId: selectedItemId,
          targetId: activeEpisode?.id || activeChapter?.id || '',
          userId: currentUser.id,
          userName: currentUser.name,
          text: commentText
        })
      });

      const data = await res.json();
      if (res.ok) {
        if (selectedItemDetails) {
          setSelectedItemDetails({
            ...selectedItemDetails,
            comments: [data.comment, ...selectedItemDetails.comments]
          });
        }
        setCommentText('');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Helpers to get progress
  const getSavedProgress = (contentId: string, type: 'anime' | 'manga') => {
    if (!currentUser) return 0;
    const list = type === 'manga' ? currentUser.readHistory : currentUser.watchHistory;
    const record = list?.find(h => h.contentId === contentId);
    return record ? record.progress : 0;
  };

  // Filters items based on type, search, and genre tags
  const getFilteredItems = (type?: 'manhwa' | 'manga' | 'webtoon') => {
    return contentItems.filter(item => {
      const typeMatches = type ? item.type === type : true;
      const searchMatches = searchQuery 
        ? item.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
          item.description.toLowerCase().includes(searchQuery.toLowerCase())
        : true;
      const genreMatches = selectedGenre === 'All' 
        ? true 
        : item.genres.includes(selectedGenre);
      return typeMatches && searchMatches && genreMatches;
    });
  };

  // Collect all unique genres from database
  const allGenres = ['All', ...Array.from(new Set(contentItems.flatMap(i => i.genres)))];

  // Feature content for Home Page
  const featuredItem = contentItems.find(i => i.id === 'solo-leveling') || contentItems[0];

  return (
    <div className="min-h-screen bg-[#fcfcfd] text-gray-800 flex flex-col relative overflow-x-hidden">
      
      {/* Background Ambient Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-red-500/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-rose-500/5 rounded-full blur-[120px] pointer-events-none" />

      {/* BRAND HEADER LINE */}
      <header className="w-full max-w-7xl mx-auto px-6 py-5 flex items-center justify-between border-b border-red-500/10 relative z-10">
        <div 
          onClick={() => {
            handleCloseItemDetails();
            setActiveTab('discover');
          }} 
          className="flex items-center gap-2.5 cursor-pointer select-none"
        >
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-red-600 to-red-500 shadow-lg shadow-red-600/20">
            <span className="font-display font-black text-white text-lg">A</span>
            <span className="absolute -inset-0.5 rounded-xl bg-gradient-to-tr from-red-600 to-red-500 opacity-40 blur-sm"></span>
          </div>
          <div>
            <span className="font-display font-black text-2xl tracking-tighter bg-gradient-to-tr from-red-600 to-rose-600 bg-clip-text text-transparent">
              ANIZO
            </span>
            <span className="block text-[9px] text-red-600 font-mono font-bold uppercase tracking-widest mt-[-2px]">Manhwa Reader</span>
          </div>
        </div>

        {/* Global Search Bar */}
        <div className="relative w-full max-w-xs md:max-w-md mx-4">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search manhwa, chapters, genres..."
            className="w-full pl-11 pr-10 py-2 rounded-full bg-gray-100 border border-red-500/10 text-xs text-gray-800 focus:outline-none focus:border-red-500/50 focus:bg-white transition-all font-sans placeholder-gray-400"
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-600 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </header>

      {/* MAIN CONTAINER CONTENT VIEWPORT */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 py-6 relative z-10">
        <AnimatePresence mode="wait">
          
          {/* DETAILED CONTENT PAGE VIEWPORT */}
          {selectedItemId && selectedItemDetails ? (
            <motion.div
              key="details"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="space-y-8"
            >
              {/* Back Navigation Bar */}
              <div className="flex items-center justify-between border-b border-white/5 pb-4">
                <button
                  onClick={handleCloseItemDetails}
                  className="px-4 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 text-xs text-gray-300 hover:text-white transition-colors cursor-pointer flex items-center gap-1"
                >
                  ← Back to Home
                </button>
                <span className="text-[10px] text-gray-500 font-mono">Catalog ID: {selectedItemDetails.content.id}</span>
              </div>

              {/* MEDIA PLAYER OR COVER HERO SECTION */}
              {activeChapter ? (
                /* MOUNT MANGA CANVAS */
                <MangaReader
                  chapters={selectedItemDetails.chapters}
                  currentChapterId={activeChapter.id}
                  onChapterChange={(chId) => {
                    const ch = selectedItemDetails.chapters.find(c => c.id === chId);
                    if (ch) setActiveChapter(ch);
                  }}
                  title={selectedItemDetails.content.title}
                  onBack={() => setActiveChapter(null)}
                  savedPageNumber={1}
                  onProgressSave={(page) => handleSaveProgress('manga', activeChapter.id, page)}
                />
              ) : (
                /* IMMERSIVE HEADER BANNER */
                <div className="relative rounded-3xl overflow-hidden aspect-[21/9] w-full border border-white/5">
                  <img
                    src={selectedItemDetails.content.banner}
                    alt=""
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#050508] via-slate-950/40 to-transparent" />
                  
                  {/* Floating Specs */}
                  <div className="absolute bottom-6 left-6 md:left-10 max-w-lg md:max-w-2xl space-y-3">
                    <span className="px-2.5 py-1 rounded-full bg-red-600/20 border border-red-500/30 text-[9px] font-mono font-bold text-red-500 uppercase">
                      {selectedItemDetails.content.type}
                    </span>
                    <h1 className="font-display font-black text-2xl md:text-4xl text-white drop-shadow-md">
                      {selectedItemDetails.content.title}
                    </h1>
                    <p className="text-[11px] md:text-xs text-gray-300 drop-shadow line-clamp-3 leading-relaxed">
                      {selectedItemDetails.content.description}
                    </p>
                    
                    <div className="flex items-center gap-3 pt-2">
                      {selectedItemDetails.chapters.length > 0 && (
                        <button
                          onClick={() => setActiveChapter(selectedItemDetails.chapters[0])}
                          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 text-white text-xs font-bold tracking-wide flex items-center gap-1.5 shadow-lg shadow-red-600/20 cursor-pointer hover:scale-105 transition-all"
                        >
                          <BookOpen className="w-3.5 h-3.5" /> Read Chapter 1
                        </button>
                      )}

                      <button
                        onClick={() => handleToggleFavorite(selectedItemDetails.content.id)}
                        className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                          currentUser?.favorites.includes(selectedItemDetails.content.id)
                            ? 'bg-red-500/20 border-red-500/30 text-red-400 shadow-md'
                            : 'bg-white/5 border-white/5 text-gray-300 hover:text-white hover:bg-white/10'
                        }`}
                        title="Add to Favorites"
                      >
                        <Heart className={`w-4 h-4 ${currentUser?.favorites.includes(selectedItemDetails.content.id) ? 'fill-red-400' : ''}`} />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* TWO COLUMNS DETAIL INFO AND LISTINGS */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                
                {/* COLUMN 1 & 2: LISTINGS / COMMENTS */}
                <div className="md:col-span-2 space-y-6">
                  
                  {/* EPISODES OR CHAPTERS BLOCK */}
                  {!activeChapter && (
                    <div className="glass-panel rounded-2xl p-6">
                      <h3 className="font-display font-bold text-white text-sm md:text-base mb-4 flex items-center gap-1.5">
                        <BookOpen className="w-4 h-4 text-red-500" /> Graphic Chapters ({selectedItemDetails.chapters.length})
                      </h3>

                      {/* CHAPTERS GRID */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {selectedItemDetails.chapters.map((ch) => (
                          <div
                            key={ch.id}
                            onClick={() => setActiveChapter(ch)}
                            className={`glass-panel-light hover:bg-white/5 rounded-xl p-3 cursor-pointer border border-white/5 transition-all flex items-center justify-between group ${
                              activeChapter?.id === ch.id ? 'border-red-500/40 bg-red-500/5' : ''
                            }`}
                          >
                            <div>
                              <p className="text-xs font-bold text-white group-hover:text-red-500 transition-colors">
                                Chapter {ch.chapterNumber}: {ch.title}
                              </p>
                              <p className="text-[10px] text-gray-500 font-mono mt-0.5">{ch.pages.length} Pages</p>
                            </div>
                            <span className="p-1.5 rounded-lg bg-white/5 border border-white/5 text-gray-400 group-hover:text-white transition-colors">
                              <BookOpen className="w-3.5 h-3.5" />
                            </span>
                          </div>
                        ))}
                        {selectedItemDetails.chapters.length === 0 && (
                          <p className="text-xs text-gray-500 py-4 col-span-2">Chapters are currently offline.</p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* COMMENTS BLOCK */}
                  <div className="glass-panel rounded-2xl p-6 space-y-4">
                    <h3 className="font-display font-bold text-white text-sm md:text-base flex items-center gap-1.5">
                      <MessageSquare className="w-4 h-4 text-red-500" /> User Discussions ({selectedItemDetails.comments.length})
                    </h3>

                    {/* Add Comment Form */}
                    {currentUser ? (
                      <form onSubmit={handleSubmitComment} className="flex gap-2">
                        <input
                          type="text"
                          value={commentText}
                          onChange={(e) => setCommentText(e.target.value)}
                          placeholder="Express your thoughts or share some predictions..."
                          className="flex-1 px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-xs text-white focus:outline-none focus:border-red-600 transition-all"
                        />
                        <button
                          type="submit"
                          className="p-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:brightness-110 text-white cursor-pointer transition-all active:scale-95 flex-shrink-0"
                        >
                          <Send className="w-4 h-4" />
                        </button>
                      </form>
                    ) : (
                      <div className="p-3 bg-white/5 border border-white/5 rounded-xl text-center">
                        <p className="text-xs text-gray-400">
                          Please <span onClick={() => { setAuthMode('login'); setAuthModalOpen(true); }} className="text-red-500 hover:underline cursor-pointer font-bold">Sign In</span> to join this conversation feed.
                        </p>
                      </div>
                    )}

                    {/* Comments List */}
                    <div className="space-y-3.5 max-h-[400px] overflow-y-auto pr-1">
                      {selectedItemDetails.comments.map((comm) => (
                        <div key={comm.id} className="glass-panel-light rounded-xl p-3.5 space-y-1.5 border border-white/5 relative">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-gray-200">{comm.userName}</span>
                            <span className="text-[9px] text-gray-500 font-mono">{new Date(comm.createdAt).toLocaleDateString()}</span>
                          </div>
                          <p className="text-xs text-gray-300 leading-normal font-sans">{comm.text}</p>
                        </div>
                      ))}

                      {selectedItemDetails.comments.length === 0 && (
                        <p className="text-center text-xs text-gray-500 py-8 italic">Be the first to leave a comment!</p>
                      )}
                    </div>
                  </div>

                </div>

                {/* COLUMN 3: SPECS & META INFO */}
                <div className="space-y-6">
                  <div className="glass-panel rounded-2xl p-6 space-y-4">
                    <h3 className="font-display font-bold text-white text-sm md:text-base border-b border-white/5 pb-2">Information</h3>
                    
                    <div className="space-y-3 text-xs">
                      <div className="flex justify-between">
                        <span className="text-gray-400">RatingScore</span>
                        <span className="text-red-500 font-bold">★ {selectedItemDetails.content.rating} / 10</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Media Status</span>
                        <span className="text-white font-medium">{selectedItemDetails.content.status}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Release Year</span>
                        <span className="text-white font-medium">{selectedItemDetails.content.releaseDate}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Total Views</span>
                        <span className="text-white font-mono">{(selectedItemDetails.content.views || 0).toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Subscribers Likes</span>
                        <span className="text-white font-mono">{(selectedItemDetails.content.likes || 0).toLocaleString()}</span>
                      </div>
                    </div>

                    <div className="border-t border-white/5 pt-4 space-y-2">
                      <span className="text-[10px] text-gray-400 font-mono font-semibold uppercase tracking-wider block">Genres</span>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedItemDetails.content.genres.map((g) => (
                          <span
                            key={g}
                            onClick={() => {
                              setSelectedGenre(g);
                              handleCloseItemDetails();
                            }}
                            className="text-[10px] px-2.5 py-1 bg-white/5 border border-white/5 hover:border-red-500/20 rounded-lg text-gray-300 hover:text-white cursor-pointer transition-colors"
                          >
                            {g}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

              </div>
            </motion.div>
          ) : activeTab === 'admin' && currentUser?.role === 'admin' ? (
            /* CONTROL CENTER VIEW */
            <motion.div
              key="admin"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <AdminDashboard
                currentUser={currentUser}
                contentItems={contentItems}
                fetchContentItems={fetchContentItems}
                announcements={announcements}
                fetchAnnouncements={fetchAnnouncements}
              />
            </motion.div>
          ) : (
            /* STANDARD MAIN DISCOVER HUB */
            <motion.div
              key="discover"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-10"
            >
              {/* LANDING FEATURED HERO ACCENT BANNER (Only on Discover home page) */}
              {activeTab === 'discover' && !searchQuery && selectedGenre === 'All' && featuredItem && (
                <div className="relative rounded-3xl overflow-hidden aspect-[21/9] w-full border border-white/5 glow-red">
                  <img
                    src={featuredItem.banner}
                    alt=""
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#03000a] via-slate-950/30 to-transparent" />
                  
                  {/* Highlight Spec overlay */}
                  <div className="absolute bottom-6 left-6 md:left-10 max-w-lg md:max-w-2xl space-y-2.5">
                    <span className="px-2 py-0.5 rounded-full bg-red-600/20 border border-red-500/30 text-[9px] font-mono font-bold text-red-500 uppercase">
                      ⭐ Highlight Series
                    </span>
                    <h2 className="font-display font-black text-xl md:text-3xl text-white drop-shadow-md">
                      {featuredItem.title}
                    </h2>
                    <p className="text-[10px] md:text-xs text-gray-300 drop-shadow line-clamp-2 leading-relaxed">
                      {featuredItem.description}
                    </p>
                    <div className="flex gap-2 pt-1.5">
                      <button
                        onClick={() => fetchContentDetails(featuredItem.id)}
                        className="px-4 py-2 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 text-white text-xs font-bold tracking-wide flex items-center gap-1.5 shadow-md hover:scale-105 transition-all cursor-pointer"
                      >
                        <BookOpen className="w-3.5 h-3.5" /> Start Reading
                      </button>
                    </div>
                  </div>
                </div>
              )}



              {/* GENRES TAG FILTER ROW */}
              <div className="flex items-center gap-1.5 overflow-x-auto py-2 no-scrollbar border-b border-white/5">
                {allGenres.map((genre) => (
                  <button
                    key={genre}
                    onClick={() => setSelectedGenre(genre)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-all flex-shrink-0 border ${
                      selectedGenre === genre
                        ? 'bg-red-600/20 text-red-600 border-red-500/30 shadow-inner'
                        : 'bg-white/5 border-white/5 text-gray-400 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {genre}
                  </button>
                ))}
              </div>

              {/* MAIN CONTENT DIRECTORIES METADATA */}
              <div className="space-y-8">
                
                {/* UNIFIED MANHWA DIRECTORY */}
                {(activeTab === 'discover' || activeTab === 'manga') && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display font-black text-base md:text-lg text-white flex items-center gap-1.5">
                        <BookOpen className="w-4 h-4 text-red-500" /> Premium Manhwa & Webtoons
                      </h3>
                      <span className="text-[10px] text-red-500 font-mono font-bold tracking-widest uppercase">HD Readers</span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
                      {getFilteredItems().map((item) => (
                        <div
                          key={item.id}
                          onClick={() => fetchContentDetails(item.id)}
                          className="glass-panel hover:bg-white/5 rounded-2xl overflow-hidden cursor-pointer border border-white/5 hover:border-red-500/20 transition-all group flex flex-col hover:-translate-y-1 relative"
                        >
                          <div className="relative aspect-[3/4] w-full">
                            <img
                              src={item.poster}
                              alt={item.title}
                              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                            {/* Float Badge */}
                            <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-black/60 backdrop-blur border border-white/10 text-[9px] font-mono font-bold text-red-500">
                              ★ {item.rating}
                            </span>
                          </div>
                          <div className="p-3.5 flex-1 flex flex-col justify-between gap-1">
                            <div>
                              <span className="text-[8px] font-bold text-red-500 font-mono uppercase">{item.status} • {item.type}</span>
                              <h4 className="text-xs font-bold text-white group-hover:text-red-500 transition-colors line-clamp-1 mt-0.5">
                                {item.title}
                              </h4>
                            </div>
                            <p className="text-[10px] text-gray-500 font-mono mt-1">{(item.views || 0).toLocaleString()} Reads</p>
                          </div>
                        </div>
                      ))}
                      {getFilteredItems().length === 0 && (
                        <p className="text-xs text-gray-500 col-span-full py-6 text-center">No manhwa found matching your active criteria.</p>
                      )}
                    </div>
                  </div>
                )}

              </div>

              {/* ACTIVE BULLETINS AND SYSTEM ANNOUNCEMENTS */}
              {activeTab === 'discover' && announcements.length > 0 && (
                <div className="space-y-4">
                  <h3 className="font-display font-black text-base md:text-lg text-white flex items-center gap-1.5">
                    <Bell className="w-4 h-4 text-red-500" /> Updates & Broadcasts
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {announcements.slice(0, 4).map((ann) => (
                      <div key={ann.id} className="glass-panel rounded-2xl p-5 flex gap-4 relative overflow-hidden group">
                        {/* Red gradient border corner */}
                        <span className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-tr from-transparent to-red-500/10 opacity-0 group-hover:opacity-100 transition-opacity rounded-bl-full" />
                        <div className="p-3 h-fit rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 flex-shrink-0">
                          <Bell className="w-4 h-4" />
                        </div>
                        <div className="space-y-1">
                          <p className="text-xs font-bold text-gray-100">{ann.title}</p>
                          <p className="text-[9px] text-gray-500 font-mono font-semibold tracking-wider">{ann.date} • {ann.authorName}</p>
                          <p className="text-[11px] text-gray-400 leading-normal font-sans pt-1.5">{ann.content}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* FAVORITES VIEW TAB */}
              {activeTab === 'favorites' && (
                <div className="space-y-4">
                  <h3 className="font-display font-black text-base md:text-lg text-white flex items-center gap-1.5">
                    <Heart className="w-4 h-4 text-red-400 fill-red-400" /> My Saved Favorites
                  </h3>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
                    {contentItems.filter(item => currentUser?.favorites.includes(item.id)).map((item) => (
                      <div
                        key={item.id}
                        onClick={() => fetchContentDetails(item.id)}
                        className="glass-panel hover:bg-white/5 rounded-2xl overflow-hidden cursor-pointer border border-white/5 hover:border-red-500/20 transition-all group flex flex-col hover:-translate-y-1 relative"
                      >
                        <div className="relative aspect-[3/4] w-full">
                          <img
                            src={item.poster}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                          <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-black/60 backdrop-blur border border-white/10 text-[9px] font-mono font-bold text-red-500">
                            ★ {item.rating}
                          </span>
                        </div>
                        <div className="p-3.5 flex-1 flex flex-col justify-between">
                          <div>
                            <span className="text-[8px] font-bold text-red-500 font-mono uppercase">{item.type}</span>
                            <h4 className="text-xs font-bold text-white group-hover:text-red-500 transition-colors line-clamp-1 mt-0.5">
                              {item.title}
                            </h4>
                          </div>
                        </div>
                      </div>
                    ))}
                    {contentItems.filter(item => currentUser?.favorites.includes(item.id)).length === 0 && (
                      <div className="col-span-full text-center py-16 text-gray-500 bg-white/5 border border-dashed border-white/5 rounded-2xl">
                        <Heart className="w-8 h-8 text-gray-600 mx-auto mb-2" />
                        <p className="text-xs font-semibold">Your Favorites folder is empty.</p>
                        <p className="text-[10px] text-gray-600 max-w-xs mx-auto mt-1">Like manhwa titles to log them here for instant access.</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* USER PROGRESS WATCH READING HISTORY TAB */}
              {activeTab === 'history' && (
                <div className="space-y-6">
                  {/* Reading History */}
                  <div className="space-y-4">
                    <h3 className="font-display font-black text-base md:text-lg text-white flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-red-500" /> Manhwa Reading Progress
                    </h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {currentUser?.readHistory.map((hist) => {
                        const target = contentItems.find(item => item.id === hist.contentId);
                        if (!target) return null;
                        return (
                          <div
                            key={hist.contentId}
                            onClick={() => fetchContentDetails(hist.contentId)}
                            className="glass-panel hover:bg-white/5 rounded-2xl p-4 cursor-pointer transition-all border border-white/5 flex gap-4 relative group"
                          >
                            <img
                              src={target.poster}
                              alt=""
                              className="w-12 h-18 object-cover rounded-lg border border-white/10"
                            />
                            <div className="flex-1 flex flex-col justify-between py-0.5">
                              <div>
                                <h4 className="text-xs font-bold text-white group-hover:text-red-500 transition-colors truncate">{target.title}</h4>
                                <p className="text-[9px] text-gray-500 font-mono mt-0.5">Last read: {new Date(hist.lastAccessedAt).toLocaleDateString()}</p>
                              </div>
                              <div className="pt-2">
                                <span className="px-2 py-0.5 bg-red-500/15 border border-red-500/20 text-[9px] text-red-500 font-bold rounded-lg font-mono">
                                  Page {hist.progress} Read
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                      {currentUser?.readHistory.length === 0 && (
                        <p className="text-xs text-gray-500 py-4 italic">No reading logs saved yet.</p>
                      )}
                    </div>
                  </div>
                </div>
              )}

            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* FLOATING GLASS NAVIGATION COMPONENT */}
      <Navigation
        activeTab={activeTab}
        setActiveTab={(tab) => {
          handleCloseItemDetails();
          setActiveTab(tab);
        }}
        currentUser={currentUser}
        onLogout={handleLogout}
        onOpenAuth={() => {
          setAuthMode('login');
          setAuthError(null);
          setAuthSuccess(null);
          setAuthModalOpen(true);
        }}
        onOpenMailbox={() => setMailboxOpen(true)}
        unreadEmailsCount={sandboxEmails.length}
      />

      {/* DEVELOPER SANDBOX MAILBOX PANEL */}
      <SandboxMailbox
        isOpen={mailboxOpen}
        onClose={() => setMailboxOpen(false)}
        onVerifyCodeEntered={handleAutoVerifyCode}
        emails={sandboxEmails}
        fetchEmails={fetchSandboxEmails}
        onClearMailbox={handleClearMailbox}
      />

      {/* MODAL: AUTH PORTAL PANEL */}
      <AnimatePresence>
        {authModalOpen && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            
            {/* Backdrop click close */}
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }} 
              onClick={() => setAuthModalOpen(false)}
              className="absolute inset-0"
            />

            {/* Modal Body Container */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="glass-panel w-full max-w-md rounded-2xl overflow-hidden relative z-10 p-6 space-y-6"
            >
              {/* Top Row Close */}
              <div className="flex justify-between items-center border-b border-white/5 pb-3">
                <div className="flex items-center gap-1.5">
                  <div className="w-6 h-6 rounded bg-red-500/10 flex items-center justify-center">
                    <Sparkles className="w-3.5 h-3.5 text-red-500" />
                  </div>
                  <h3 className="font-display font-black text-white text-sm uppercase">
                    {authMode === 'login' ? 'Sign In Portal' : authMode === 'register' ? 'Register Account' : 'Verify Email Address'}
                  </h3>
                </div>
                <button 
                  onClick={() => setAuthModalOpen(false)}
                  className="p-1 rounded-lg hover:bg-white/5 text-gray-400 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Status Signals */}
              {authError && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-xl flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <p>{authError}</p>
                </div>
              )}
              {authSuccess && (
                <div className="p-3 bg-green-500/10 border border-green-500/20 text-green-400 text-xs rounded-xl flex items-center gap-2 animate-pulse">
                  <Sparkles className="w-4 h-4 flex-shrink-0" />
                  <p>{authSuccess}</p>
                </div>
              )}

              {/* Actual Fields Form */}
              <form onSubmit={handleAuthSubmit} className="space-y-4">
                {authMode === 'register' && (
                  <div>
                    <label className="block text-[10px] text-gray-400 font-semibold mb-1 font-mono uppercase tracking-wider">Display Name</label>
                    <input
                      type="text"
                      required
                      value={authName}
                      onChange={(e) => setAuthName(e.target.value)}
                      placeholder="Your Name"
                      className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white text-xs focus:outline-none focus:border-red-600 transition-all"
                    />
                  </div>
                )}

                {authMode !== 'verify' && (
                  <>
                    <div>
                      <label className="block text-[10px] text-gray-400 font-semibold mb-1 font-mono uppercase tracking-wider">Email Address</label>
                      <input
                        type="email"
                        required
                        value={authEmail}
                        onChange={(e) => setAuthEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white text-xs focus:outline-none focus:border-red-600 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-gray-400 font-semibold mb-1 font-mono uppercase tracking-wider">Password</label>
                      <input
                        type="password"
                        required
                        value={authPassword}
                        onChange={(e) => setAuthPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white text-xs focus:outline-none focus:border-red-600 transition-all"
                      />
                    </div>
                  </>
                )}

                {authMode === 'verify' && (
                  <div className="space-y-4 text-center">
                    <p className="text-xs text-gray-400 leading-relaxed">
                      An official 6-digit verification code has been dispatched to your email <span className="text-red-500 font-bold">{authEmail}</span>.
                      <br />
                      Please open the <span className="text-red-500 hover:underline font-bold cursor-pointer" onClick={() => setMailboxOpen(true)}>Sandbox Mailbox Drawer</span> in the floating navigation deck below to retrieve it!
                    </p>
                    
                    <div>
                      <label className="block text-[10px] text-gray-400 font-semibold mb-1 font-mono uppercase tracking-wider text-left">6-Digit Verification Code</label>
                      <input
                        type="text"
                        required
                        maxLength={6}
                        value={verifyCode}
                        onChange={(e) => setVerifyCode(e.target.value)}
                        placeholder="123456"
                        className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white text-center font-mono font-black text-lg tracking-widest focus:outline-none focus:border-red-600 transition-all"
                      />
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:brightness-110 text-white font-bold text-xs tracking-wider uppercase transition-all shadow-md shadow-red-600/20 cursor-pointer"
                >
                  {authMode === 'login' ? 'Unlock Account' : authMode === 'register' ? 'Submit Registration' : 'Confirm & Activate'}
                </button>
              </form>

              {/* Toggles */}
              <div className="text-center pt-2 border-t border-white/5 text-[10px]">
                {authMode === 'login' ? (
                  <p className="text-gray-400">
                    New to Anizo?{' '}
                    <span onClick={() => { setAuthMode('register'); clearMessages(); }} className="text-red-500 hover:underline cursor-pointer font-bold">
                      Create account
                    </span>
                  </p>
                ) : (
                  <p className="text-gray-400">
                    Already have an account?{' '}
                    <span onClick={() => { setAuthMode('login'); clearMessages(); }} className="text-red-500 hover:underline cursor-pointer font-bold">
                      Sign in
                    </span>
                  </p>
                )}
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
