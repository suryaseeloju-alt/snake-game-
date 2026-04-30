import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, Music, Volume1 } from 'lucide-react';

const TRACKS = [
  {
    id: 1,
    title: 'Neon Drift (AI Generated)',
    artist: 'Neural Synth',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    duration: '6:12'
  },
  {
    id: 2,
    title: 'Cyberpunk Awakening (AI Generated)',
    artist: 'Deep Groove',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    duration: '7:05'
  },
  {
    id: 3,
    title: 'Digital Horizon (AI Generated)',
    artist: 'Algo-Rythm',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    duration: '5:44'
  }
];

export function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(e => {
          console.error("Audio playback prevented:", e);
          setIsPlaying(false);
        });
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrackIndex]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const skipForward = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setProgress(0);
  };

  const skipBack = () => {
    setCurrentTrackIndex((prev) => (prev === 0 ? TRACKS.length - 1 : prev - 1));
    setProgress(0);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const current = audioRef.current.currentTime;
      const duration = audioRef.current.duration;
      if (duration > 0) {
        setProgress((current / duration) * 100);
      }
    }
  };

  const handleTrackEnded = () => {
    skipForward();
  };
  
  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (audioRef.current) {
      const bounds = e.currentTarget.getBoundingClientRect();
      const percent = (e.clientX - bounds.left) / bounds.width;
      audioRef.current.currentTime = percent * audioRef.current.duration;
      setProgress(percent * 100);
    }
  };

  return (
    <div className="bg-black/60 backdrop-blur-md border border-cyan-500/30 rounded-xl p-4 shadow-[0_0_20px_rgba(6,182,212,0.2)] flex flex-col gap-4 w-full max-w-sm">
      <audio
        ref={audioRef}
        src={currentTrack.url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleTrackEnded}
      />
      
      {/* Now Playing Header */}
      <div className="flex items-center gap-3 border-b border-cyan-500/20 pb-3">
        <div className={`p-2 rounded-lg bg-cyan-500/10 ${isPlaying ? 'animate-pulse' : ''} shadow-[0_0_10px_rgba(6,182,212,0.3)]`}>
          <Music className="w-5 h-5 text-cyan-400" />
        </div>
        <div className="flex flex-col min-w-0 flex-1">
          <p className="text-xs text-cyan-500/80 font-mono uppercase tracking-wider mb-1">Now Playing</p>
          <h3 className="text-white font-medium text-sm truncate">{currentTrack.title}</h3>
          <p className="text-cyan-400/60 text-xs truncate">{currentTrack.artist}</p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="flex flex-col gap-1">
        <div 
          className="h-1.5 bg-gray-800 rounded-full overflow-hidden cursor-pointer flex items-center relative group"
          onClick={handleProgressClick}
        >
          <div 
            className="absolute h-full bg-gradient-to-r from-cyan-600 to-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.8)] transition-all duration-100 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-cyan-400">
          <button onClick={() => setIsMuted(!isMuted)} className="p-1 hover:text-white hover:bg-cyan-900/40 rounded transition-colors duration-200">
            {isMuted || volume === 0 ? <VolumeX className="w-4 h-4" /> : volume < 0.5 ? <Volume1 className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <input 
            type="range" 
            min="0" 
            max="1" 
            step="0.01" 
            value={isMuted ? 0 : volume}
            onChange={(e) => {
              setVolume(parseFloat(e.target.value));
              if (isMuted) setIsMuted(false);
            }}
            className="w-16 h-1 bg-gray-800 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-cyan-400 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:shadow-[0_0_8px_rgba(34,211,238,0.8)]"
          />
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={skipBack}
            className="p-2 text-cyan-500 hover:text-cyan-300 hover:bg-cyan-900/30 rounded-full transition-all duration-200"
          >
            <SkipBack className="w-5 h-5" />
          </button>
          
          <button 
            onClick={togglePlay}
            className="p-3 bg-cyan-500 hover:bg-cyan-400 text-black rounded-full shadow-[0_0_15px_rgba(6,182,212,0.6)] transition-all duration-200 hover:scale-105 active:scale-95"
          >
            {isPlaying ? <Pause className="w-6 h-6" fill="currentColor" /> : <Play className="w-6 h-6 ml-1" fill="currentColor" />}
          </button>
          
          <button 
            onClick={skipForward}
            className="p-2 text-cyan-500 hover:text-cyan-300 hover:bg-cyan-900/30 rounded-full transition-all duration-200"
          >
            <SkipForward className="w-5 h-5" />
          </button>
        </div>
      </div>
      
      {/* Playlist Preview */}
      <div className="mt-2 space-y-1">
        {TRACKS.map((track, idx) => (
          <div 
            key={track.id} 
            onClick={() => {
              setCurrentTrackIndex(idx);
              setIsPlaying(true);
            }}
            className={`flex items-center gap-2 p-2 rounded cursor-pointer transition-colors duration-200 text-xs ${idx === currentTrackIndex ? 'bg-cyan-900/40 text-cyan-300 border-l-2 border-cyan-400' : 'text-gray-500 hover:bg-gray-800/60 hover:text-gray-300'}`}
          >
            {idx === currentTrackIndex && isPlaying ? (
              <div className="w-3 flex justify-center gap-px h-3 items-end">
                <div className="w-[2px] h-full bg-cyan-400 animate-[bounce_0.8s_infinite] origin-bottom rounded-t-sm" />
                <div className="w-[2px] h-[60%] bg-cyan-400 animate-[bounce_1.2s_infinite] origin-bottom rounded-t-sm" />
                <div className="w-[2px] h-[80%] bg-cyan-400 animate-[bounce_1s_infinite] origin-bottom rounded-t-sm" />
              </div>
            ) : (
              <span className="w-3 text-center">{idx + 1}</span>
            )}
            <span className="flex-1 truncate">{track.title}</span>
            <span className="opacity-60">{track.duration}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
