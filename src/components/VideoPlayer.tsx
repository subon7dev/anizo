import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Maximize, 
  Minimize, 
  Settings, 
  RotateCcw, 
  Expand, 
  Shrink,
  Volume1,
  Subtitles
} from 'lucide-react';

interface SubtitleItem {
  id: string;
  label: string;
  srclang: string;
  src: string;
}

interface VideoPlayerProps {
  videoUrl: string;
  title: string;
  subtitles?: SubtitleItem[];
  onProgressSave?: (progressPercent: number, currentTime: string) => void;
  savedProgressPercent?: number;
}

export default function VideoPlayer({
  videoUrl,
  title,
  subtitles = [],
  onProgressSave,
  savedProgressPercent = 0
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [showControls, setShowControls] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isTheater, setIsTheater] = useState(false);
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);
  const [subtitlesEnabled, setSubtitlesEnabled] = useState(false);

  const controlsTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    // Reset states on URL change
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
  }, [videoUrl]);

  // Handle auto-fade of controls on mouse inactivity
  const handleMouseMove = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) {
      window.clearTimeout(controlsTimeoutRef.current);
    }
    controlsTimeoutRef.current = window.setTimeout(() => {
      if (isPlaying) {
        setShowControls(false);
      }
    }, 3000);
  };

  useEffect(() => {
    return () => {
      if (controlsTimeoutRef.current) {
        window.clearTimeout(controlsTimeoutRef.current);
      }
    };
  }, [isPlaying]);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play().catch(err => console.log('Autoplay blocked:', err));
      setIsPlaying(true);
    }
    handleMouseMove();
  };

  // Skip progress once metadata is loaded
  const handleLoadedMetadata = () => {
    if (!videoRef.current) return;
    const dur = videoRef.current.duration;
    setDuration(dur);

    if (savedProgressPercent > 0 && dur > 0) {
      const targetTime = (savedProgressPercent / 100) * dur;
      videoRef.current.currentTime = targetTime;
      setCurrentTime(targetTime);
    }
  };

  const handleTimeUpdate = () => {
    if (!videoRef.current) return;
    const curr = videoRef.current.currentTime;
    setCurrentTime(curr);

    // Auto save watch progress to DB every 5 seconds
    if (onProgressSave && duration > 0 && Math.floor(curr) % 5 === 0) {
      const percent = (curr / duration) * 100;
      onProgressSave(percent, formatTime(curr));
    }
  };

  const handleSeekChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!videoRef.current) return;
    const val = parseFloat(e.target.value);
    const targetTime = (val / 100) * duration;
    videoRef.current.currentTime = targetTime;
    setCurrentTime(targetTime);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!videoRef.current) return;
    const val = parseFloat(e.target.value);
    setVolume(val);
    videoRef.current.volume = val;
    setIsMuted(val === 0);
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    const nextMute = !isMuted;
    setIsMuted(nextMute);
    videoRef.current.muted = nextMute;
  };

  const handleSpeedChange = (rate: number) => {
    if (!videoRef.current) return;
    setPlaybackRate(rate);
    videoRef.current.playbackRate = rate;
    setShowSpeedMenu(false);
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;

    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(err => console.log(err));
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  // Format seconds to MM:SS or HH:MM:SS
  const formatTime = (timeInSeconds: number) => {
    if (isNaN(timeInSeconds)) return '00:00';
    const hours = Math.floor(timeInSeconds / 3600);
    const minutes = Math.floor((timeInSeconds % 3600) / 60);
    const seconds = Math.floor(timeInSeconds % 60);

    const pad = (num: number) => num.toString().padStart(2, '0');

    if (hours > 0) {
      return `${hours}:${pad(minutes)}:${pad(seconds)}`;
    }
    return `${pad(minutes)}:${pad(seconds)}`;
  };

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div 
      ref={containerRef}
      onMouseMove={handleMouseMove}
      className={`relative group bg-black overflow-hidden select-none transition-all duration-500 rounded-2xl border border-white/5 ${
        isTheater ? 'w-full aspect-[21/9]' : 'w-full aspect-video max-w-4xl mx-auto'
      }`}
    >
      {/* Video Source Elements */}
      <video
        ref={videoRef}
        src={videoUrl}
        onClick={togglePlay}
        onLoadedMetadata={handleLoadedMetadata}
        onTimeUpdate={handleTimeUpdate}
        className="w-full h-full object-contain cursor-pointer"
        playsInline
      >
        {subtitles.map((sub) => (
          <track
            key={sub.id}
            kind="subtitles"
            label={sub.label}
            srcLang={sub.srclang}
            src={sub.src}
            default
          />
        ))}
      </video>

      {/* Screen Overlay (Big Centered Play Button when Paused) */}
      <AnimatePresence>
        {!isPlaying && (
          <motion.div
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            onClick={togglePlay}
            className="absolute inset-0 flex items-center justify-center bg-black/40 cursor-pointer"
          >
            <div className="relative flex items-center justify-center w-20 h-20 rounded-full bg-white/10 backdrop-blur-md border border-white/20 shadow-2xl transition-all duration-300 hover:scale-110 hover:bg-white/20 active:scale-95">
              <Play className="w-10 h-10 text-white fill-white ml-1" />
              <span className="absolute inset-0 rounded-full bg-brand-purple/20 animate-ping opacity-70"></span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Title Overlay */}
      <AnimatePresence>
        {showControls && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-0 inset-x-0 p-6 bg-gradient-to-b from-black/80 to-transparent flex items-center justify-between"
          >
            <div className="space-y-1">
              <p className="text-[10px] text-brand-cyan font-bold tracking-widest uppercase font-mono">Now Streaming</p>
              <h2 className="font-display font-bold text-white text-base md:text-lg drop-shadow">{title}</h2>
            </div>
            <button
              onClick={() => setIsTheater(!isTheater)}
              className="p-2 rounded-xl bg-white/5 border border-white/5 text-gray-300 hover:text-white hover:bg-white/10 transition-colors hidden md:block cursor-pointer"
              title={isTheater ? 'Default Screen Mode' : 'Theater Screen Mode'}
            >
              {isTheater ? <Shrink className="w-4 h-4" /> : <Expand className="w-4 h-4" />}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Frosted Glass Control Deck */}
      <AnimatePresence>
        {showControls && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="absolute bottom-0 inset-x-0 p-6 bg-gradient-to-t from-black/90 via-black/40 to-transparent flex flex-col justify-end gap-4"
          >
            
            {/* Timeline Drag Progress Bar */}
            <div className="flex items-center gap-3">
              <span className="text-[10px] text-gray-400 font-mono font-medium">{formatTime(currentTime)}</span>
              <div className="relative flex-1 group/timeline">
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={progressPercent}
                  onChange={handleSeekChange}
                  className="w-full h-1 bg-white/20 rounded-lg appearance-none cursor-pointer accent-purple-500 outline-none relative z-10 transition-all hover:h-1.5 focus:h-1.5"
                  style={{
                    background: `linear-gradient(to right, #a855f7 ${progressPercent}%, rgba(255,255,255,0.2) ${progressPercent}%)`
                  }}
                />
              </div>
              <span className="text-[10px] text-gray-400 font-mono font-medium">{formatTime(duration)}</span>
            </div>

            {/* Controls Row */}
            <div className="flex items-center justify-between gap-4">
              
              {/* Left Actions: Playback + Audio */}
              <div className="flex items-center gap-4">
                <button
                  onClick={togglePlay}
                  className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/5 text-white cursor-pointer active:scale-90 transition-all"
                >
                  {isPlaying ? <Pause className="w-4 h-4 fill-white" /> : <Play className="w-4 h-4 fill-white ml-0.5" />}
                </button>

                {/* Restart */}
                <button
                  onClick={() => {
                    if (videoRef.current) {
                      videoRef.current.currentTime = 0;
                    }
                  }}
                  className="p-2 text-gray-400 hover:text-white transition-colors cursor-pointer"
                  title="Restart"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>

                {/* Volume Section */}
                <div className="flex items-center gap-2 group/volume">
                  <button
                    onClick={toggleMute}
                    className="p-2 text-gray-400 hover:text-white transition-colors cursor-pointer"
                  >
                    {isMuted || volume === 0 ? <VolumeX className="w-4 h-4" /> : volume < 0.5 ? <Volume1 className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={isMuted ? 0 : volume}
                    onChange={handleVolumeChange}
                    className="w-0 h-1 rounded-lg appearance-none cursor-pointer outline-none transition-all group-hover/volume:w-16 accent-cyan-400 bg-white/20"
                    style={{
                      background: `linear-gradient(to right, #06b6d4 ${(isMuted ? 0 : volume) * 100}%, rgba(255,255,255,0.2) ${(isMuted ? 0 : volume) * 100}%)`
                    }}
                  />
                </div>
              </div>

              {/* Right Actions: Subs, Speed, Dimensions, Fullscreen */}
              <div className="flex items-center gap-3 relative">
                
                {/* Subtitles (if files loaded) */}
                {subtitles.length > 0 && (
                  <button
                    onClick={() => setSubtitlesEnabled(!subtitlesEnabled)}
                    className={`p-2 transition-colors cursor-pointer ${subtitlesEnabled ? 'text-cyan-400' : 'text-gray-400 hover:text-white'}`}
                    title="Toggle Subtitles"
                  >
                    <Subtitles className="w-4 h-4" />
                  </button>
                )}

                {/* Playback Rate Selector */}
                <div className="relative">
                  <button
                    onClick={() => setShowSpeedMenu(!showSpeedMenu)}
                    className="px-2 py-1.5 rounded-lg bg-white/5 border border-white/5 text-[10px] text-gray-300 hover:text-white hover:bg-white/10 font-mono font-bold transition-all cursor-pointer"
                    title="Playback Speed"
                  >
                    {playbackRate}x
                  </button>

                  <AnimatePresence>
                    {showSpeedMenu && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute bottom-10 right-0 glass-panel rounded-xl p-1.5 min-w-[70px] flex flex-col gap-0.5 z-20 shadow-2xl"
                      >
                        {[0.5, 1, 1.25, 1.5, 2].map((rate) => (
                          <button
                            key={rate}
                            onClick={() => handleSpeedChange(rate)}
                            className={`w-full py-1 rounded-lg text-[9px] font-mono text-center font-bold hover:bg-white/10 cursor-pointer ${
                              playbackRate === rate ? 'text-cyan-400 bg-cyan-400/10' : 'text-gray-300'
                            }`}
                          >
                            {rate}x
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <button
                  onClick={toggleFullscreen}
                  className="p-2 text-gray-400 hover:text-white transition-colors cursor-pointer"
                  title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
                >
                  {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
                </button>
              </div>

            </div>

          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
