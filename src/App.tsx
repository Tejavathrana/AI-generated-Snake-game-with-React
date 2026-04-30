/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';
import { Gamepad2, Github } from 'lucide-react';
import { motion } from 'motion/react';

export default function App() {
  const [currentScore, setCurrentScore] = useState(0);

  return (
    <div id="root-container" className="h-screen w-full bg-[#050505] text-[#e0e0e0] font-sans flex flex-col overflow-hidden relative border-4 border-[#1a1a1a] selection:bg-[#00ff9f] selection:text-black">
      {/* Neon Top Bar */}
      <header className="h-16 flex items-center justify-between px-8 bg-[#0a0a0a] border-b border-[#333] z-50">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-[#00ff9f] rounded-sm shadow-[0_0_10px_#00ff9f] animate-pulse"></div>
          <h1 className="text-xl font-black tracking-tighter italic uppercase">Synth<span className="text-[#00ff9f]">Snake</span> v1.0</h1>
        </div>
        <div className="flex items-center gap-8">
          <div className="flex flex-col items-end">
            <span className="text-[10px] uppercase text-[#666] tracking-[0.2em] font-mono">System Status</span>
            <span className="text-[10px] text-[#00ff9f] font-mono animate-pulse">CONNECTED_PLAYING</span>
          </div>
          <div className="w-10 h-10 rounded-full border border-[#333] bg-gradient-to-br from-[#1a1a1a] to-[#000] flex items-center justify-center">
            <div className="w-2 h-2 rounded-full bg-[#00ff9f] shadow-[0_0_5px_#00ff9f]"></div>
          </div>
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden">
        {/* Sidebar Left: Music Library */}
        <aside className="w-72 bg-[#080808] border-r border-[#1a1a1a] p-6 flex flex-col gap-6">
          <div>
            <h2 className="text-[10px] uppercase tracking-[0.2em] text-[#666] mb-4 font-black">Neural Playlist</h2>
            <div className="space-y-3">
              {['Neon Pulse', 'Electric Dreams', 'Cybernetic Heart'].map((track, i) => (
                <div key={track} className={`p-3 text-left transition-all rounded-r flex flex-col gap-1 cursor-pointer ${i === 0 ? 'bg-[#111] border-l-2 border-[#00ff9f]' : 'bg-transparent hover:bg-[#111] border-l-2 border-transparent'}`}>
                  <span className={`text-sm font-medium ${i === 0 ? 'text-white' : 'text-[#999]'}`}>{track}</span>
                  <span className={`text-[10px] font-mono ${i === 0 ? 'text-[#00ff9f]' : 'text-[#444]'}`}>03:{20 + i * 15} / AI_GEN</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-auto">
            <div className="w-full aspect-square bg-[#111] border border-[#222] rounded-lg relative overflow-hidden flex items-center justify-center group">
               <div className="absolute inset-0 bg-gradient-to-tr from-[#00ff9f11] to-transparent group-hover:opacity-100 transition-opacity"></div>
               <div className="text-center z-10 flex flex-col items-center">
                  <div className="text-[10px] text-[#666] uppercase tracking-widest mb-4 font-mono">Neural Visualizer</div>
                  <div className="flex items-end gap-[2px] h-12">
                    {[4, 8, 5, 10, 3, 6, 9, 4].map((h, i) => (
                      <motion.div
                        key={i}
                        animate={{ height: [h * 4, (h + 3) * 4, h * 4] }}
                        transition={{ duration: 0.5 + i * 0.1, repeat: Infinity }}
                        className="w-1.5 bg-[#00ff9f] shadow-[0_0_8px_#00ff9f]"
                      />
                    ))}
                  </div>
               </div>
            </div>
          </div>
        </aside>

        {/* Center: Snake Game Window */}
        <section className="flex-1 bg-black flex flex-col items-center justify-center p-8 relative">
          <div className="absolute inset-0 bg-grid-neon opacity-5 pointer-events-none"></div>
          
          <div className="relative w-full max-w-[550px] aspect-square">
            <SnakeGame onScoreChange={setCurrentScore} />
          </div>
        </section>

        {/* Sidebar Right: Leaderboard */}
        <aside className="w-64 bg-[#080808] border-l border-[#1a1a1a] p-6 flex flex-col">
          <h2 className="text-[10px] uppercase tracking-[0.2em] text-[#666] mb-6 font-black">Global Data</h2>
          <div className="space-y-4 flex-1">
            {[
              { name: 'NEO_RUNNER', score: 12400 },
              { name: 'NULL_P', score: 9150 },
              { name: 'GHOST_DEV', score: 8320 },
              { name: 'VOID_S', score: 7100 },
            ].map((user, i) => (
              <div key={user.name} className="flex justify-between items-center group cursor-pointer">
                <span className="text-[10px] font-mono text-[#444] group-hover:text-white transition-colors">{i+1}. {user.name}</span>
                <span className="text-[10px] font-mono text-[#00ff9f] drop-shadow-[0_0_5px_rgba(0,255,159,0.3)]">{user.score.toLocaleString()}</span>
              </div>
            ))}
            <div className="h-[1px] bg-[#222] my-4"></div>
            <div className="p-3 border border-[#333] rounded bg-gradient-to-b from-[#111] to-black">
              <div className="text-[10px] text-[#666] uppercase mb-1 font-mono">Personal Best</div>
              <div className="text-xl font-black font-mono text-[#ff00ff] drop-shadow-[0_0_8px_rgba(255,0,255,0.4)]">{(currentScore * 2).toLocaleString()}</div>
            </div>
          </div>
          
          <div className="mt-8 p-4 bg-[#0a0a0a] border border-[#222] rounded flex flex-col gap-2">
            <div className="flex justify-between items-center">
              <span className="text-[10px] text-[#444] uppercase font-mono">Archive</span>
              <span className="text-[10px] text-[#00ff9f] font-mono">SYNCED</span>
            </div>
            <div className="h-1 w-full bg-[#111] rounded-full overflow-hidden">
               <motion.div 
                 initial={{ width: 0 }}
                 animate={{ width: '85%' }}
                 transition={{ duration: 2 }}
                 className="h-full bg-gradient-to-r from-[#00ff9f] to-[#ff00ff]" 
               />
            </div>
          </div>
        </aside>
      </main>

      <MusicPlayer />
    </div>
  );
}

