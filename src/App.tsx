import { MusicPlayer } from './components/MusicPlayer';
import { SnakeGame } from './components/SnakeGame';
import { Terminal } from 'lucide-react';

export default function App() {
  return (
    <div className="min-h-screen bg-[#050505] text-slate-200 selection:bg-cyan-500/30 flex flex-col font-sans overflow-hidden relative">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-cyan-900/20 via-[#050505] to-black pointer-events-none" />
      <div className="absolute top-0 w-full h-1 bg-gradient-to-r from-cyan-500 via-fuchsia-500 to-green-500 shadow-[0_0_20px_rgba(232,121,249,0.5)]" />
      
      {/* Noise overlay for retro feel */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }}></div>

      {/* Header */}
      <header className="relative z-10 w-full p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-br from-cyan-500 to-fuchsia-500 rounded-lg shadow-[0_0_15px_rgba(232,121,249,0.4)]">
            <Terminal className="w-6 h-6 text-black" />
          </div>
          <h1 className="text-2xl font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-fuchsia-400 to-green-400 font-mono drop-shadow-[0_0_10px_rgba(34,211,238,0.5)]">
            SNAKE//WAVE
          </h1>
        </div>
        
        {/* Hidden on very small screens, displayed normally otherwise */}
        <div className="hidden md:flex text-xs font-mono text-cyan-500/60 items-center gap-2">
          <span className="inline-block w-2 h-2 rounded-full bg-green-500 animate-pulse shadow-[0_0_8px_#22c55e]" />
          SYSTEM.ONLINE
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 flex flex-col xl:flex-row items-center justify-center p-4 gap-8 md:gap-12 w-full max-w-7xl mx-auto">
        
        {/* Left Column - Game */}
        <div className="flex-1 flex justify-center w-full">
          <SnakeGame />
        </div>

        {/* Right Column - Music Player */}
        <div className="w-full xl:w-auto flex justify-center xl:justify-end xl:mb-0 mb-8">
          <MusicPlayer />
        </div>

      </main>

      {/* Footer */}
      <footer className="relative z-10 p-4 text-center text-xs font-mono text-gray-600 border-t border-white/5">
        &copy; {new Date().getFullYear()} NEURAL ENTERTAINMENT SYS.
      </footer>
    </div>
  );
}
