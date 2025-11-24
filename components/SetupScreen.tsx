
import React, { useState } from 'react';
import { GameContext } from '../types';
import { Sparkles, Wand2, PlayCircle, Trash2, AlertCircle, BookOpen, Link, DownloadCloud } from 'lucide-react';
import { rpgService } from '../services/geminiService';

interface SetupScreenProps {
  onStartGame: (context: GameContext) => void;
  onContinueGame?: () => void;
  onDeleteSave?: () => void;
  hasSave?: boolean;
  isLoading: boolean;
}

export const SetupScreen: React.FC<SetupScreenProps> = ({ onStartGame, onContinueGame, onDeleteSave, hasSave, isLoading }) => {
  const [worldName, setWorldName] = useState('');
  const [characterName, setCharacterName] = useState('');
  const [characterDescription, setCharacterDescription] = useState('');
  const [loreContext, setLoreContext] = useState('');
  const [wikiUrl, setWikiUrl] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (worldName && characterName && characterDescription) {
      onStartGame({ worldName, characterName, characterDescription, loreContext });
    }
  };

  const handleAnalyzeUrl = async () => {
      if (!wikiUrl) return;
      setIsAnalyzing(true);
      try {
          const analysis = await rpgService.analyzeWorldFromUrl(wikiUrl);
          setLoreContext(prev => prev ? `${prev}\n\n--- Wiki Analysis ---\n${analysis}` : analysis);
          setWikiUrl(''); // clear input
      } catch (e) {
          alert("Failed to analyze URL. Please ensure it's a valid link.");
      } finally {
          setIsAnalyzing(false);
      }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-[#050510]">
      {/* Cinematic Background */}
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.03]"></div>
      <div className="absolute top-[-20%] left-1/2 transform -translate-x-1/2 w-[1000px] h-[1000px] bg-violet-900/20 rounded-full blur-[150px]"></div>
      
      <div className="max-w-xl w-full bg-[#0a0a15]/60 backdrop-blur-xl border border-white/5 shadow-2xl rounded-2xl p-8 space-y-6 relative z-10 animate-fade-in custom-scrollbar overflow-y-auto max-h-[95vh]">
        
        <div className="text-center space-y-3">
          <div className="inline-flex p-3 rounded-full bg-gradient-to-br from-violet-500/20 to-indigo-500/20 border border-violet-500/30 mb-2">
            <Wand2 size={32} className="text-violet-400" />
          </div>
          <h1 className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-violet-200 via-indigo-200 to-slate-200 font-serif tracking-wide drop-shadow-lg">
            GRIMOIRE
          </h1>
          <p className="text-slate-400 text-xs uppercase tracking-[0.3em] font-medium">Advanced AI Roleplaying Engine</p>
        </div>

        {/* Save Game Section */}
        {hasSave && onContinueGame && (
            <div className="bg-emerald-900/10 border border-emerald-500/20 rounded-xl p-4 animate-fade-in-up">
                <div className="flex items-center gap-2 mb-3 text-emerald-400 text-xs font-bold uppercase tracking-widest">
                    <AlertCircle size={14} />
                    <span>Existing Chronicle Found</span>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={onContinueGame}
                        disabled={isLoading}
                        className="flex-1 relative overflow-hidden group bg-gradient-to-r from-emerald-900/50 to-teal-900/50 hover:from-emerald-800/60 hover:to-teal-800/60 border border-emerald-500/30 text-emerald-100 font-bold py-3 rounded-lg shadow-lg shadow-emerald-900/10 transform transition-all duration-300 hover:-translate-y-0.5"
                    >
                        <div className="absolute top-0 -left-[100%] w-[50%] h-full bg-gradient-to-r from-transparent via-white/10 to-transparent transform skew-x-[-20deg] group-hover:animate-sheen"></div>
                        <span className="font-serif text-lg tracking-wide flex items-center justify-center gap-2">
                            <PlayCircle size={20} className="text-emerald-400" />
                            <span>Continue Journey</span>
                        </span>
                    </button>
                    
                    {onDeleteSave && (
                        <button
                            onClick={() => {
                                if(window.confirm("Are you sure you want to delete your save file? This cannot be undone.")) {
                                    onDeleteSave();
                                }
                            }}
                            disabled={isLoading}
                            className="px-4 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 rounded-lg transition-all duration-300 flex items-center justify-center gap-2 group/delete"
                            title="Delete Save"
                        >
                            <Trash2 size={20} className="group-hover/delete:text-red-300" />
                        </button>
                    )}
                </div>
            </div>
        )}

        <div className="flex items-center gap-4 my-2">
            <div className="h-px bg-white/10 flex-1"></div>
            <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">
                {hasSave ? 'Or Start New Adventure' : 'Start New Adventure'}
            </span>
            <div className="h-px bg-white/10 flex-1"></div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="group">
            <label className="block text-violet-200/70 text-xs font-bold mb-2 font-serif tracking-widest uppercase ml-1">Universe / Canon</label>
            <input
              type="text"
              value={worldName}
              onChange={(e) => setWorldName(e.target.value)}
              placeholder="e.g., One Piece, Cyberpunk 2077, Elden Ring..."
              className="w-full bg-[#13132b]/50 border border-white/10 text-indigo-100 rounded-xl p-3 focus:outline-none focus:border-violet-500/50 focus:bg-[#13132b] focus:shadow-[0_0_20px_rgba(124,58,237,0.1)] transition-all duration-300 placeholder-slate-600"
              required
            />
          </div>

          <div className="group">
            <label className="block text-violet-200/70 text-xs font-bold mb-2 font-serif tracking-widest uppercase ml-1">Character Identity</label>
            <input
              type="text"
              value={characterName}
              onChange={(e) => setCharacterName(e.target.value)}
              placeholder="Name your hero..."
              className="w-full bg-[#13132b]/50 border border-white/10 text-indigo-100 rounded-xl p-3 focus:outline-none focus:border-violet-500/50 focus:bg-[#13132b] focus:shadow-[0_0_20px_rgba(124,58,237,0.1)] transition-all duration-300 placeholder-slate-600"
              required
            />
          </div>

          <div className="group">
            <label className="block text-violet-200/70 text-xs font-bold mb-2 font-serif tracking-widest uppercase ml-1">Origin & Abilities</label>
            <textarea
              value={characterDescription}
              onChange={(e) => setCharacterDescription(e.target.value)}
              placeholder="Describe your appearance, skills, weaknesses, and goals..."
              className="w-full bg-[#13132b]/50 border border-white/10 text-indigo-100 rounded-xl p-3 h-24 focus:outline-none focus:border-violet-500/50 focus:bg-[#13132b] focus:shadow-[0_0_20px_rgba(124,58,237,0.1)] transition-all duration-300 resize-none placeholder-slate-600 leading-relaxed"
              required
            />
          </div>

           <div className="group">
            <div className="flex justify-between items-center mb-2">
                <label className="flex items-center gap-2 text-violet-200/70 text-xs font-bold font-serif tracking-widest uppercase ml-1">
                    <BookOpen size={12} />
                    <span>Lore Context / Wiki Data</span>
                </label>
                <div className="text-[10px] text-slate-500">Paste links or text</div>
            </div>
            
            {/* Wiki Importer */}
            <div className="flex gap-2 mb-2">
                <div className="flex-1 relative">
                    <input 
                        type="text" 
                        value={wikiUrl}
                        onChange={(e) => setWikiUrl(e.target.value)}
                        placeholder="Paste Wiki URL (e.g., Fandom link)"
                        className="w-full bg-[#0a0a10] border border-white/10 rounded-lg py-2 pl-8 pr-2 text-xs text-slate-300 focus:outline-none focus:border-violet-500/50"
                    />
                    <Link size={12} className="absolute left-2.5 top-2.5 text-slate-500" />
                </div>
                <button
                    type="button"
                    onClick={handleAnalyzeUrl}
                    disabled={!wikiUrl || isAnalyzing}
                    className={`px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wide flex items-center gap-1 transition-all ${
                        !wikiUrl || isAnalyzing ? 'bg-slate-800 text-slate-500' : 'bg-violet-600/20 text-violet-300 border border-violet-500/30 hover:bg-violet-600/40'
                    }`}
                >
                    {isAnalyzing ? <Sparkles size={12} className="animate-spin" /> : <DownloadCloud size={12} />}
                    {isAnalyzing ? 'Scanning...' : 'Import'}
                </button>
            </div>

            <textarea
              value={loreContext}
              onChange={(e) => setLoreContext(e.target.value)}
              placeholder="The AI will read this context. You can also paste text here directly if you don't use a link."
              className="w-full bg-[#13132b]/50 border border-white/10 text-amber-100/90 rounded-xl p-3 h-24 focus:outline-none focus:border-amber-500/50 focus:bg-[#13132b] focus:shadow-[0_0_20px_rgba(245,158,11,0.1)] transition-all duration-300 resize-none placeholder-slate-600 leading-relaxed text-sm custom-scrollbar"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading || isAnalyzing}
            className={`w-full relative overflow-hidden group bg-gradient-to-r from-violet-700 to-indigo-700 hover:from-violet-600 hover:to-indigo-600 text-white font-bold py-4 rounded-xl shadow-lg shadow-violet-900/30 transform transition-all duration-300 ${isLoading || isAnalyzing ? 'opacity-70 cursor-not-allowed' : 'hover:-translate-y-0.5 hover:shadow-violet-600/40'}`}
          >
             {/* Sheen Effect */}
            <div className="absolute top-0 -left-[100%] w-[50%] h-full bg-gradient-to-r from-transparent via-white/20 to-transparent transform skew-x-[-20deg] group-hover:animate-sheen"></div>
            
            {isLoading ? (
              <span className="flex items-center justify-center gap-3 font-serif tracking-wide">
                 <Sparkles className="animate-spin" size={18} />
                 <span>Conjuring World...</span>
              </span>
            ) : (
              <span className="font-serif text-lg tracking-wide flex items-center justify-center gap-2">
                <span>Begin Chronicle</span>
                <Wand2 size={18} className="opacity-70" />
              </span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
