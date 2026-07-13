import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  UploadCloud, 
  Tv, 
  BookOpen, 
  Trash2, 
  Plus, 
  Bell, 
  Settings, 
  Film, 
  CheckCircle, 
  AlertCircle,
  FileText,
  Send,
  ExternalLink,
  X
} from 'lucide-react';
import { ContentItem, Episode, Chapter, Announcement, User } from '../types';

interface AdminDashboardProps {
  currentUser: User | null;
  contentItems: ContentItem[];
  fetchContentItems: () => void;
  announcements: Announcement[];
  fetchAnnouncements: () => void;
}

export default function AdminDashboard({
  currentUser,
  contentItems,
  fetchContentItems,
  announcements,
  fetchAnnouncements
}: AdminDashboardProps) {
  const [activeSubTab, setActiveSubTab] = useState<'upload' | 'chapters' | 'announcements' | 'library'>('upload');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // New Content Form State
  const [contentType, setContentType] = useState<'manhwa' | 'manga' | 'webtoon'>('manhwa');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [posterUrl, setPosterUrl] = useState('');
  const [bannerUrl, setBannerUrl] = useState('');
  const [genres, setGenres] = useState('');
  const [rating, setRating] = useState('8.5');
  const [status, setStatus] = useState<'Ongoing' | 'Completed' | 'Upcoming'>('Ongoing');
  const [releaseYear, setReleaseYear] = useState('2026');

  // Chapter Manage State
  const [selectedContentId, setSelectedContentId] = useState('');
  const [chapterTitle, setChapterTitle] = useState('');
  const [chapterNumber, setChapterNumber] = useState('1');
  const [chapterPages, setChapterPages] = useState('');
  const [selectedContentChapters, setSelectedContentChapters] = useState<Chapter[]>([]);

  // File Upload State
  const [posterUploading, setPosterUploading] = useState(false);
  const [bannerUploading, setBannerUploading] = useState(false);
  const [pagesUploading, setPagesUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState('');

  // Announcement Form State
  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');

  // Filter content based on selection
  const selectedContent = contentItems.find(c => c.id === selectedContentId);

  useEffect(() => {
    if (contentItems.length > 0 && !selectedContentId) {
      setSelectedContentId(contentItems[0].id);
    }
  }, [contentItems, selectedContentId]);

  // Fetch chapters for selected content item
  useEffect(() => {
    if (selectedContentId) {
      fetch(`/api/content/${selectedContentId}`)
        .then(res => res.json())
        .then(data => {
          if (data && Array.isArray(data.chapters)) {
            setSelectedContentChapters(data.chapters);
          }
        })
        .catch(err => console.error('Error loading chapters:', err));
    } else {
      setSelectedContentChapters([]);
    }
  }, [selectedContentId, contentItems]);

  const uploadFile = async (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const base64Data = reader.result as string;
          const response = await fetch('/api/upload', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              email: currentUser?.email,
              password: currentUser?.password,
              file: base64Data,
              name: file.name
            })
          });
          const data = await response.json();
          if (!response.ok) {
            throw new Error(data.error || 'Failed to upload file');
          }
          resolve(data.url);
        } catch (err: any) {
          reject(err);
        }
      };
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });
  };

  const clearMessages = () => {
    setError(null);
    setSuccess(null);
  };

  const handleCreateContent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description) {
      setError('Title and Description are required.');
      return;
    }

    setLoading(true);
    clearMessages();

    try {
      const response = await fetch('/api/content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: currentUser?.email,
          password: currentUser?.password,
          item: {
            type: contentType,
            title,
            description,
            poster: posterUrl,
            banner: bannerUrl,
            genres: genres.split(',').map(g => g.trim()).filter(g => g.length > 0),
            rating: parseFloat(rating),
            status,
            releaseDate: releaseYear
          }
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to create content');
      }

      setSuccess(`Successfully created ${contentType} "${title}"!`);
      // Reset Form
      setTitle('');
      setDescription('');
      setPosterUrl('');
      setBannerUrl('');
      setGenres('');
      fetchContentItems();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateChapter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedContentId) {
      setError('Please select a content item first.');
      return;
    }

    setLoading(true);
    clearMessages();

    try {
      const response = await fetch(`/api/content/${selectedContentId}/chapters`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: currentUser?.email,
          password: currentUser?.password,
          chapter: {
            title: chapterTitle,
            chapterNumber: parseInt(chapterNumber),
            pages: chapterPages
          }
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to add chapter');
      }

      setSuccess(`Added Chapter ${chapterNumber}: "${chapterTitle || 'untitled'}" successfully!`);
      setChapterTitle('');
      setChapterNumber((parseInt(chapterNumber) + 1).toString());
      setChapterPages('');
      fetchContentItems();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle || !annContent) {
      setError('Title and Content are required for announcements.');
      return;
    }

    setLoading(true);
    clearMessages();

    try {
      const response = await fetch('/api/announcements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: currentUser?.email,
          password: currentUser?.password,
          announcement: {
            title: annTitle,
            content: annContent
          }
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to publish announcement');
      }

      setSuccess('Announcement published site-wide successfully!');
      setAnnTitle('');
      setAnnContent('');
      fetchAnnouncements();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteContent = async (id: string) => {
    if (!window.confirm('Are you absolutely sure you want to delete this content item? This will remove all associated episodes/chapters as well.')) {
      return;
    }

    setLoading(true);
    clearMessages();

    try {
      const queryParams = new URLSearchParams({
        email: currentUser?.email || '',
        password: currentUser?.password || ''
      });
      const response = await fetch(`/api/content/${id}?${queryParams.toString()}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: currentUser?.email,
          password: currentUser?.password
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to delete content');
      }

      setSuccess('Content deleted successfully.');
      fetchContentItems();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteChapter = async (chapterId: string) => {
    if (!window.confirm('Are you sure you want to delete this chapter? This action is irreversible.')) {
      return;
    }

    setLoading(true);
    clearMessages();

    try {
      const queryParams = new URLSearchParams({
        email: currentUser?.email || '',
        password: currentUser?.password || ''
      });
      const response = await fetch(`/api/chapters/${chapterId}?${queryParams.toString()}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: currentUser?.email,
          password: currentUser?.password
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to delete chapter');
      }

      setSuccess('Chapter deleted successfully!');
      
      // Instantly refresh the chapters list for this specific content item
      if (selectedContentId) {
        const res = await fetch(`/api/content/${selectedContentId}`);
        const freshData = await res.json();
        if (freshData && Array.isArray(freshData.chapters)) {
          setSelectedContentChapters(freshData.chapters);
        }
      }
      fetchContentItems();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAnnouncement = async (annId: string) => {
    if (!window.confirm('Are you sure you want to delete this announcement?')) {
      return;
    }

    setLoading(true);
    clearMessages();

    try {
      const queryParams = new URLSearchParams({
        email: currentUser?.email || '',
        password: currentUser?.password || ''
      });
      const response = await fetch(`/api/announcements/${annId}?${queryParams.toString()}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: currentUser?.email,
          password: currentUser?.password
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to delete announcement');
      }

      setSuccess('Announcement deleted successfully!');
      fetchAnnouncements();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 pt-10 pb-32">
      
      {/* Title & Stats */}
      <div className="mb-8">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-500 shadow-xl">
            <Settings className="w-8 h-8" />
          </div>
          <div>
            <h1 className="font-display font-black text-3xl tracking-tight text-white flex items-center gap-2">
              Manhwa Reader <span className="text-red-500">Control Center</span>
            </h1>
            <p className="text-xs text-gray-400">
              Welcome, Administrator <span className="text-red-500 font-semibold">{currentUser?.name}</span>
            </p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
          <div className="glass-panel rounded-2xl p-4 flex flex-col justify-between">
            <span className="text-[10px] text-gray-500 uppercase tracking-wider font-semibold font-mono">Manhwa & Webtoons</span>
            <span className="font-display font-bold text-2xl text-white mt-1">
              {contentItems.filter(c => c.type === 'manhwa' || c.type === 'webtoon').length}
            </span>
          </div>
          <div className="glass-panel rounded-2xl p-4 flex flex-col justify-between">
            <span className="text-[10px] text-gray-500 uppercase tracking-wider font-semibold font-mono">Manga Titles</span>
            <span className="font-display font-bold text-2xl text-white mt-1">
              {contentItems.filter(c => c.type === 'manga').length}
            </span>
          </div>
          <div className="glass-panel rounded-2xl p-4 flex flex-col justify-between">
            <span className="text-[10px] text-gray-500 uppercase tracking-wider font-semibold font-mono">System Broadcasts</span>
            <span className="font-display font-bold text-2xl text-white mt-1">
              {announcements.length}
            </span>
          </div>
          <div className="glass-panel rounded-2xl p-4 flex flex-col justify-between border-red-500/20 bg-red-500/5">
            <span className="text-[10px] text-red-500 uppercase tracking-wider font-semibold font-mono">Access Privileges</span>
            <span className="font-display font-bold text-sm text-red-500 mt-1 flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse"></span>
              Super Admin
            </span>
          </div>
        </div>
      </div>

      {/* Sub Tabs Navigation */}
      <div className="flex border-b border-white/10 mb-6 gap-2 flex-wrap">
        {[
          { id: 'upload', label: 'Upload Content', icon: UploadCloud },
          { id: 'chapters', label: 'Add Chapters', icon: Plus },
          { id: 'announcements', label: 'System Announcements', icon: Bell },
          { id: 'library', label: 'Content Library', icon: FileText },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setActiveSubTab(tab.id as any);
                clearMessages();
              }}
              className={`px-4 py-3 text-xs font-semibold tracking-wide border-b-2 flex items-center gap-1.5 transition-all cursor-pointer ${
                isActive 
                  ? 'border-red-600 text-white bg-white/5' 
                  : 'border-transparent text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Messages */}
      {error && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }} 
          animate={{ opacity: 1, y: 0 }} 
          className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </motion.div>
      )}

      {success && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }} 
          animate={{ opacity: 1, y: 0 }} 
          className="mb-6 p-4 rounded-xl bg-green-500/10 border border-green-500/20 text-green-400 text-xs flex items-center gap-2"
        >
          <CheckCircle className="w-4 h-4 flex-shrink-0" />
          <span>{success}</span>
        </motion.div>
      )}

      {/* Forms Area */}
      <div className="glass-panel rounded-2xl p-6">
        
        {/* TAB 1: UPLOAD CONTENT */}
        {activeSubTab === 'upload' && (
          <form onSubmit={handleCreateContent} className="space-y-6">
            <h3 className="font-display font-bold text-lg text-white mb-2">Publish New Media Item</h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Left Column: Core Fields */}
              <div className="md:col-span-2 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1.5">Type</label>
                  <div className="flex gap-2">
                    {[
                      { id: 'manhwa', label: 'Manhwa', icon: BookOpen },
                      { id: 'manga', label: 'Manga Novel', icon: BookOpen },
                      { id: 'webtoon', label: 'Webtoon', icon: BookOpen },
                    ].map((t) => (
                      <button
                        type="button"
                        key={t.id}
                        onClick={() => setContentType(t.id as any)}
                        className={`flex-1 py-2.5 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                          contentType === t.id
                            ? 'bg-red-600/20 text-red-500 border-red-500/40 shadow-inner'
                            : 'bg-black/20 text-gray-400 border-white/5 hover:text-white'
                        }`}
                      >
                        <t.icon className="w-3.5 h-3.5" />
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1.5">Title</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Solo Leveling, Omniscient Reader"
                    className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white text-xs focus:outline-none focus:border-red-600 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1.5">Description Summary</label>
                  <textarea
                    required
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Provide an engaging plot, storyline or synopsis for the readers..."
                    rows={4}
                    className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white text-xs focus:outline-none focus:border-red-600 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1.5">Genres (Comma separated)</label>
                  <input
                    type="text"
                    required
                    value={genres}
                    onChange={(e) => setGenres(e.target.value)}
                    placeholder="e.g. Action, Fantasy, Shounen, Drama"
                    className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white text-xs focus:outline-none focus:border-red-600 transition-all"
                  />
                </div>
              </div>

              {/* Right Column: Imagery & Meta */}
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1.5">Rating (0.0 - 10.0)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="10"
                    required
                    value={rating}
                    onChange={(e) => setRating(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white text-xs focus:outline-none focus:border-red-600 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1.5">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white text-xs focus:outline-none focus:border-red-600 transition-all"
                  >
                    <option value="Ongoing" className="bg-slate-950">Ongoing</option>
                    <option value="Completed" className="bg-slate-950">Completed</option>
                    <option value="Upcoming" className="bg-slate-950">Upcoming</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1.5">Release Year</label>
                  <input
                    type="text"
                    required
                    value={releaseYear}
                    onChange={(e) => setReleaseYear(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white text-xs focus:outline-none focus:border-red-600 transition-all"
                  />
                </div>
              </div>
            </div>

            {/* Poster & Banner Assets */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1.5">Poster Artwork (URL or Upload)</label>
                <div className="space-y-2">
                  <input
                    type="text"
                    value={posterUrl}
                    onChange={(e) => setPosterUrl(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full px-4 py-2 rounded-xl bg-black/40 border border-white/10 text-white text-xs focus:outline-none focus:border-red-600 transition-all font-mono"
                  />
                  <div className="flex items-center gap-3">
                    <label className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-red-600/10 border border-red-500/20 text-red-500 hover:bg-red-500/20 transition-all cursor-pointer text-xs font-bold">
                      <UploadCloud className="w-4 h-4" />
                      {posterUploading ? 'Uploading poster...' : 'Select Poster Image'}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={async (e) => {
                          if (e.target.files && e.target.files[0]) {
                            setPosterUploading(true);
                            clearMessages();
                            try {
                              const url = await uploadFile(e.target.files[0]);
                              setPosterUrl(url);
                              setSuccess('Poster uploaded successfully!');
                            } catch (err: any) {
                              setError(`Poster upload failed: ${err.message}`);
                            } finally {
                              setPosterUploading(false);
                            }
                          }
                        }}
                        className="hidden"
                      />
                    </label>
                    {posterUrl && (
                      <div className="relative group">
                        <img src={posterUrl} alt="Poster preview" className="w-9 h-12 object-cover rounded border border-white/10" />
                        <button type="button" onClick={() => setPosterUrl('')} className="absolute -top-1 -right-1 bg-red-600 rounded-full p-0.5 text-white hover:bg-red-500 shadow-md">
                          <X className="w-2.5 h-2.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1.5">Banner Backdrop (URL or Upload)</label>
                <div className="space-y-2">
                  <input
                    type="text"
                    value={bannerUrl}
                    onChange={(e) => setBannerUrl(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full px-4 py-2 rounded-xl bg-black/40 border border-white/10 text-white text-xs focus:outline-none focus:border-red-600 transition-all font-mono"
                  />
                  <div className="flex items-center gap-3">
                    <label className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-rose-600/10 border border-rose-500/20 text-rose-500 hover:bg-rose-500/20 transition-all cursor-pointer text-xs font-bold">
                      <UploadCloud className="w-4 h-4" />
                      {bannerUploading ? 'Uploading banner...' : 'Select Banner Image'}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={async (e) => {
                          if (e.target.files && e.target.files[0]) {
                            setBannerUploading(true);
                            clearMessages();
                            try {
                              const url = await uploadFile(e.target.files[0]);
                              setBannerUrl(url);
                              setSuccess('Banner uploaded successfully!');
                            } catch (err: any) {
                              setError(`Banner upload failed: ${err.message}`);
                            } finally {
                              setBannerUploading(false);
                            }
                          }
                        }}
                        className="hidden"
                      />
                    </label>
                    {bannerUrl && (
                      <div className="relative group">
                        <img src={bannerUrl} alt="Banner preview" className="w-16 h-10 object-cover rounded border border-white/10" />
                        <button type="button" onClick={() => setBannerUrl('')} className="absolute -top-1 -right-1 bg-red-600 rounded-full p-0.5 text-white hover:bg-red-500 shadow-md">
                          <X className="w-2.5 h-2.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-white/5">
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:brightness-110 shadow-lg shadow-red-600/20 font-bold text-xs tracking-wider uppercase text-white flex items-center gap-2 cursor-pointer transition-all disabled:opacity-50"
              >
                {loading ? 'Processing...' : 'Publish Content Listing'}
              </button>
            </div>
          </form>
        )}

        {/* TAB 2: ADD CHAPTERS */}
        {activeSubTab === 'chapters' && (
          <div className="space-y-6">
            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-1.5">Select Target Title</label>
              <select
                value={selectedContentId}
                onChange={(e) => setSelectedContentId(e.target.value)}
                className="w-full max-w-md px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white text-xs focus:outline-none focus:border-red-600 transition-all"
              >
                {contentItems.map((item) => (
                  <option key={item.id} value={item.id} className="bg-slate-950">
                    [{item.type.toUpperCase()}] {item.title}
                  </option>
                ))}
              </select>
            </div>

            {selectedContent ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-t border-white/5 pt-6">
                
                {/* Form column */}
                <div>
                  <form onSubmit={handleCreateChapter} className="space-y-4">
                    <h4 className="font-display font-semibold text-white text-sm flex items-center gap-1.5">
                      <BookOpen className="w-4 h-4 text-red-500" /> Add New Chapter
                    </h4>

                    <div className="grid grid-cols-3 gap-4">
                      <div className="col-span-2">
                        <label className="block text-[10px] text-gray-400 mb-1 font-semibold">Chapter Title</label>
                        <input
                          type="text"
                          required
                          value={chapterTitle}
                          onChange={(e) => setChapterTitle(e.target.value)}
                          placeholder="e.g. Arrival in the Dungeon"
                          className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white text-xs focus:outline-none focus:border-red-600 transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-gray-400 mb-1 font-semibold">Chapter #</label>
                        <input
                          type="number"
                          required
                          min="1"
                          value={chapterNumber}
                          onChange={(e) => setChapterNumber(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white text-xs focus:outline-none focus:border-red-600 transition-all"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] text-gray-400 mb-1 font-semibold">Chapter Pages (URLs, one per line or select/drag files below)</label>
                      <textarea
                        required
                        value={chapterPages}
                        onChange={(e) => setChapterPages(e.target.value)}
                        placeholder="https://images.unsplash.com/photo-1...\nhttps://images.unsplash.com/photo-2..."
                        rows={6}
                        className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white text-xs focus:outline-none focus:border-red-600 font-mono transition-all mb-2.5"
                      />
                      
                      {/* Direct Multi-file Uploader */}
                      <div>
                        <label className="flex flex-col items-center justify-center p-4 rounded-xl border-2 border-dashed border-white/10 hover:border-red-500/40 hover:bg-red-500/5 transition-all cursor-pointer text-center">
                          <UploadCloud className="w-6 h-6 text-red-500 mb-1.5" />
                          <span className="text-[11px] font-bold text-white">Drag & Drop or Select Multiple Pages</span>
                          <span className="text-[9px] text-gray-500 mt-0.5">Uploads JPG, PNG, WEBP files directly</span>
                          {pagesUploading && (
                            <span className="mt-2 text-[10px] text-red-400 font-mono animate-pulse bg-red-950/40 px-2.5 py-0.5 rounded border border-red-500/20">
                              {uploadProgress}
                            </span>
                          )}
                          <input
                            type="file"
                            multiple
                            accept="image/*"
                            disabled={pagesUploading}
                            onChange={async (e) => {
                              if (e.target.files && e.target.files.length > 0) {
                                setPagesUploading(true);
                                clearMessages();
                                const filesList = Array.from(e.target.files) as File[];
                                // Sort files alphabetically to ensure they upload in correct reading sequence (e.g. page_01, page_02, etc.)
                                filesList.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' }));

                                let appendedUrls = '';
                                for (let i = 0; i < filesList.length; i++) {
                                  const file = filesList[i];
                                  setUploadProgress(`Uploading page ${i + 1} of ${filesList.length}: ${file.name}`);
                                  try {
                                    const url = await uploadFile(file);
                                    appendedUrls += (appendedUrls || chapterPages ? '\n' : '') + url;
                                  } catch (err: any) {
                                    setError(`Failed to upload ${file.name}: ${err.message}`);
                                    break;
                                  }
                                }
                                if (appendedUrls) {
                                  setChapterPages(prev => prev + (prev ? '\n' : '') + appendedUrls);
                                  setSuccess(`Successfully uploaded and added ${filesList.length} pages to the list!`);
                                }
                                setPagesUploading(false);
                                setUploadProgress('');
                              }
                            }}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="px-5 py-2.5 rounded-xl bg-red-600 hover:brightness-110 text-white font-bold text-xs tracking-wider uppercase transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      <Plus className="w-4 h-4" /> Add Chapter
                    </button>
                  </form>
                </div>

                {/* Right Column: Dynamic Preview / Details */}
                <div className="bg-slate-950/40 p-4 rounded-xl border border-white/5 h-fit">
                  <h4 className="text-xs font-bold text-gray-300 mb-3">Item Details & Specs</h4>
                  <div className="space-y-3">
                    <div className="flex gap-3">
                      <img
                        src={selectedContent.poster}
                        alt="poster"
                        className="w-16 h-22 object-cover rounded-lg border border-white/10"
                      />
                      <div className="space-y-1">
                        <p className="text-xs font-bold text-white leading-tight">{selectedContent.title}</p>
                        <p className="text-[10px] text-gray-400 capitalize">{selectedContent.type} • {selectedContent.status}</p>
                        <p className="text-[10px] text-red-500 font-semibold">Rating: ★ {selectedContent.rating}</p>
                      </div>
                    </div>

                    <p className="text-[10px] text-gray-500 line-clamp-3 leading-relaxed border-t border-white/5 pt-2">
                      {selectedContent.description}
                    </p>
                  </div>

                  {/* List of current chapters with delete button */}
                  <div className="border-t border-white/5 mt-4 pt-3 space-y-2">
                    <h5 className="text-[11px] font-bold text-gray-300">
                      Uploaded Chapters ({selectedContentChapters.length})
                    </h5>
                    {selectedContentChapters.length === 0 ? (
                      <p className="text-[10px] text-gray-500 italic">No chapters uploaded yet.</p>
                    ) : (
                      <div className="space-y-1.5 max-h-[220px] overflow-y-auto pr-1">
                        {selectedContentChapters.map((ch) => (
                          <div 
                            key={ch.id} 
                            className="flex items-center justify-between p-2 rounded-lg bg-black/30 border border-white/5 group hover:border-red-500/20 transition-all"
                          >
                            <div className="truncate pr-2">
                              <p className="text-[10px] font-bold text-white truncate">Ch {ch.chapterNumber}: {ch.title}</p>
                              <p className="text-[8px] text-gray-500 font-mono">{ch.pages.length} Pages</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleDeleteChapter(ch.id)}
                              disabled={loading}
                              className="p-1 rounded-md text-gray-500 hover:text-red-500 hover:bg-white/5 transition-colors cursor-pointer"
                              title="Delete Chapter"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

              </div>
            ) : (
              <p className="text-xs text-gray-500 py-6">Please create a title or listing first to insert chapters.</p>
            )}
          </div>
        )}

        {/* TAB 3: SYSTEM ANNOUNCEMENTS */}
        {activeSubTab === 'announcements' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            {/* Announcement Form */}
            <form onSubmit={handleCreateAnnouncement} className="md:col-span-2 space-y-4">
              <h3 className="font-display font-bold text-lg text-white">Broadcast site Announcement</h3>
              <p className="text-[10px] text-gray-400">Post notifications, updates, or maintenance windows that users see immediately on their profile dashboard.</p>
              
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1.5">Announcement Title</label>
                <input
                  type="text"
                  required
                  value={annTitle}
                  onChange={(e) => setAnnTitle(e.target.value)}
                  placeholder="🚀 Version 1.0 Global Rollout!"
                  className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white text-xs focus:outline-none focus:border-red-600 transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1.5">Announcement Body Content</label>
                <textarea
                  required
                  value={annContent}
                  onChange={(e) => setAnnContent(e.target.value)}
                  placeholder="Detail the update specs, chapter links or reader player modifications here..."
                  rows={5}
                  className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white text-xs focus:outline-none focus:border-red-600 transition-all"
                />
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:brightness-110 text-white font-bold text-xs tracking-wider uppercase flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Bell className="w-4 h-4" /> Broadcast Announcement
                </button>
              </div>
            </form>

            {/* List of current announcements */}
            <div className="bg-slate-950/40 p-4 rounded-xl border border-white/5 space-y-4 overflow-y-auto max-h-[350px]">
              <h4 className="text-xs font-bold text-gray-300 flex items-center gap-1.5 mb-2">
                <Bell className="w-3.5 h-3.5 text-red-500" /> Active Feeds ({announcements.length})
              </h4>
              <div className="space-y-3">
                {announcements.map((ann) => (
                  <div key={ann.id} className="border-b border-white/5 pb-2 last:border-b-0 flex justify-between items-start gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-white truncate">{ann.title}</p>
                      <p className="text-[9px] text-gray-500 font-mono mt-0.5">{ann.date} • {ann.authorName}</p>
                      <p className="text-[10px] text-gray-400 line-clamp-2 leading-relaxed mt-1">{ann.content}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteAnnouncement(ann.id)}
                      disabled={loading}
                      className="p-1 rounded-md text-gray-500 hover:text-red-500 hover:bg-white/5 transition-colors flex-shrink-0 cursor-pointer"
                      title="Delete Announcement"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* TAB 4: CONTENT LIBRARY LIST */}
        {activeSubTab === 'library' && (
          <div className="space-y-4">
            <h3 className="font-display font-bold text-lg text-white mb-2">Platform Media Catalog</h3>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/10 text-gray-400 text-[10px] uppercase font-mono tracking-wider">
                    <th className="py-3 px-4">Poster / Title</th>
                    <th className="py-3 px-4">Type</th>
                    <th className="py-3 px-4">Rating</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Views</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="text-xs text-gray-200 divide-y divide-white/5">
                  {contentItems.map((item) => (
                    <tr key={item.id} className="hover:bg-white/5 transition-all">
                      <td className="py-3 px-4 flex items-center gap-3">
                        <img
                          src={item.poster}
                          alt=""
                          className="w-10 h-14 object-cover rounded-md border border-white/5"
                        />
                        <div className="max-w-[200px] truncate">
                          <span className="font-semibold text-white block truncate">{item.title}</span>
                          <span className="text-[10px] text-gray-500 font-mono">{item.id}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 capitalize">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          item.type === 'manhwa' ? 'bg-red-500/20 text-red-400' :
                          item.type === 'webtoon' ? 'bg-orange-500/20 text-orange-400' : 'bg-rose-500/20 text-rose-400'
                        }`}>
                          {item.type}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-bold text-red-500">★ {item.rating}</td>
                      <td className="py-3 px-4 font-medium">{item.status}</td>
                      <td className="py-3 px-4 text-gray-400 font-mono">{(item.views || 0).toLocaleString()}</td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => handleDeleteContent(item.id)}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-red-400 hover:bg-white/5 transition-colors cursor-pointer"
                          title="Delete Content Listing"
                        >
                          <Trash2 className="w-4.5 h-4.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {contentItems.length === 0 && (
              <p className="text-center text-xs text-gray-500 py-12">No content items loaded. Try adding list items above.</p>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
