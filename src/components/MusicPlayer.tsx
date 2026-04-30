import { useState, useRef, useEffect } from 'react';
import { TRACKS } from '../constants';
import { Play, Pause, SkipBack, SkipForward, Volume2, Music2 } from 'lucide-react';
import { motion } from 'motion/react';

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);

  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(e => console.error("Playback failed", e));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const skipForward = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setProgress(0);
  };

  const skipBackward = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setProgress(0);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const current = audioRef.current.currentTime;
      const total = audioRef.current.duration;
      setProgress((current / total) * 100);
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
    }
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (audioRef.current) {
      const bounds = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - bounds.left;
      const width = bounds.width;
      const percent = x / width;
      audioRef.current.currentTime = percent * duration;
    }
  };

  const formatTime = (time: number) => {
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <footer id="music-player" className="h-24 bg-[#0a0a0a] border-t border-[#333] flex items-center px-10 gap-12 relative overflow-hidden">
      <audio
        ref={audioRef}
        src={currentTrack.url}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={skipForward}
      />

      <div className="flex items-center gap-4 w-64">
        <div className="w-12 h-12 bg-[#111] border border-[#222] rounded flex items-center justify-center relative group overflow-hidden">
           <img
              src={currentTrack.cover}
              alt={currentTrack.title}
              className="absolute inset-0 w-full h-full object-cover opacity-40 group-hover:opacity-100 transition-opacity"
              referrerPolicy="no-referrer"
            />
          <div className="z-10 text-[#00ff9f]">
            {isPlaying ? (
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ repeat: Infinity, duration: 1 }}
              >
                <Music2 size={20} />
              </motion.div>
            ) : <Music2 size={20} />}
          </div>
        </div>
        <div className="overflow-hidden">
          <div className="text-sm font-semibold truncate w-40 text-white">{currentTrack.title}</div>
          <div className="text-[10px] text-[#666] uppercase tracking-widest truncate">{currentTrack.artist}</div>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center gap-2">
        <div className="flex items-center gap-8">
          <button 
            onClick={skipBackward}
            className="text-[#666] hover:text-[#00ff9f] transition-colors"
          >
            <SkipBack size={20} fill="currentColor" />
          </button>
          
          <button
            onClick={togglePlay}
            id="player-toggle"
            className="w-12 h-12 rounded-full border border-[#00ff9f] flex items-center justify-center bg-[#00ff9f] text-black shadow-[0_0_15px_#00ff9f] hover:scale-105 active:scale-95 transition-all"
          >
            {isPlaying ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" className="ml-1" />}
          </button>

          <button 
            onClick={skipForward}
            className="text-[#666] hover:text-[#00ff9f] transition-colors"
          >
            <SkipForward size={20} fill="currentColor" />
          </button>
        </div>

        <div className="w-full max-w-md flex items-center gap-3">
          <span className="text-[10px] font-mono text-[#444]">{formatTime(audioRef.current?.currentTime || 0)}</span>
          <div 
            className="flex-1 h-1 bg-[#222] rounded-full relative cursor-pointer group"
            onClick={handleProgressClick}
          >
            <div
              className="absolute top-0 left-0 h-full bg-[#00ff9f] shadow-[0_0_8px_#00ff9f] transition-all ease-out"
              style={{ width: `${progress}%` }}
            >
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-white opacity-0 group-hover:opacity-100 transition-opacity"></div>
            </div>
          </div>
          <span className="text-[10px] font-mono text-[#444]">{formatTime(duration)}</span>
        </div>
      </div>

      <div className="w-64 flex items-center justify-end gap-4 text-[#444]">
        <Volume2 size={16} />
        <div className="w-24 h-1 bg-[#222] rounded-full overflow-hidden">
          <div className="w-3/4 h-full bg-[#666]"></div>
        </div>
      </div>
    </footer>
  );
}
