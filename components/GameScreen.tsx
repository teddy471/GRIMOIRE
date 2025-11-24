
import React, { useState, useEffect, useRef } from 'react';
import { Message, Sender, PlayerStats, SkillType, DiceRoll, ImageSize, CodexType } from '../types';
import { ArrowUp, X, Shield, Zap, ScrollText, Sparkles, Sword, BookOpen, MessageCircle, Wrench, Crown, Users, RefreshCw, Edit2, Power, Check, Heart, Backpack, Map, Camera, Settings2, Dices, Book, Save, CheckCircle } from 'lucide-react';

interface GameScreenProps {
  messages: Message[];
  onSendMessage: (text: string) => void;
  isProcessing: boolean;
  worldName: string;
  playerStats: PlayerStats;
  onExit: () => void;
  onManualSave: () => void;
  onEditMessage: (id: string, newText: string) => void;
  onRegenerate: (msgId: string) => void;
  onGenerateImage: (size: ImageSize) => void;
  latestDiceRoll: DiceRoll | null;
}

export const GameScreen: React.FC<GameScreenProps> = ({ 
  messages, 
  onSendMessage, 
  isProcessing, 
  worldName, 
  playerStats,
  onExit,
  onManualSave,
  onEditMessage,
  onRegenerate,
  onGenerateImage,
  latestDiceRoll
}) => {
  const [inputText, setInputText] = useState('');
  const [showStats, setShowStats] = useState(false);
  const [activeTab, setActiveTab] = useState<'skills' | 'factions' | 'characters' | 'inventory' | 'quests' | 'codex'>('skills');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  
  // Image Generation State
  const [showImgSettings, setShowImgSettings] = useState(false);
  const [imgSize, setImgSize] = useState<ImageSize>('1K');

  // Dice Animation State
  const [showDiceAnim, setShowDiceAnim] = useState(false);
  
  // Save feedback
  const [showSaveFeedback, setShowSaveFeedback] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const editInputRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (!editingId) {
      scrollToBottom();
    }
  }, [messages, isProcessing, editingId]);

  useEffect(() => {
    if (latestDiceRoll && latestDiceRoll.reason) {
        setShowDiceAnim(true);
        const timer = setTimeout(() => setShowDiceAnim(false), 4000); // Hide after animation
        return () => clearTimeout(timer);
    }
  }, [latestDiceRoll]);

  useEffect(() => {
    if (editingId && editInputRef.current) {
      editInputRef.current.focus();
      editInputRef.current.style.height = 'auto';
      editInputRef.current.style.height = `${editInputRef.current.scrollHeight}px`;
    }
  }, [editingId]);

  const handleSend = () => {
    if (inputText.trim() && !isProcessing) {
      onSendMessage(inputText);
      setInputText('');
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    }
  };
  
  const handleManualSaveClick = () => {
      onManualSave();
      setShowSaveFeedback(true);
      setTimeout(() => setShowSaveFeedback(false), 2000);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputText(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = `${Math.min(e.target.scrollHeight, 150)}px`;
  };

  const handleStartEdit = (msg: Message) => {
    setEditingId(msg.id);
    setEditText(msg.text);
  };

  const handleSaveEdit = (id: string) => {
    if (editText.trim()) {
      onEditMessage(id, editText);
      setEditingId(null);
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditText('');
  };

  const handleEditKeyDown = (e: React.KeyboardEvent, id: string) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSaveEdit(id);
      }
      if (e.key === 'Escape') {
          setEditingId(null);
      }
  };

  const getSkillIcon = (type: SkillType) => {
    switch (type) {
      case 'Combat': return <Sword size={16} className="text-red-400" />;
      case 'Magic': return <Sparkles size={16} className="text-violet-400" />;
      case 'Social': return <MessageCircle size={16} className="text-blue-400" />;
      case 'Knowledge': return <BookOpen size={16} className="text-amber-400" />;
      case 'Utility': return <Wrench size={16} className="text-slate-400" />;
      default: return <Zap size={16} className="text-white" />;
    }
  };

  const getCodexBadgeColor = (type: CodexType) => {
      switch(type) {
          case 'Person': return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
          case 'Place': return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
          case 'Lore': return 'bg-violet-500/20 text-violet-300 border-violet-500/30';
          case 'Creature': return 'bg-red-500/20 text-red-300 border-red-500/30';
          case 'Artifact': return 'bg-amber-500/20 text-amber-300 border-amber-500/30';
          default: return 'bg-slate-500/20 text-slate-300';
      }
  };

  // --- Text Formatting Helper ---
  const formatMessageText = (text: string) => {
    if (!text) return null;

    return text.split('\n').map((line, lineIndex) => {
      const codeParts = line.split(/(`[^`]+`)/g);
      
      return (
        <div key={lineIndex} className={`${line.trim() === '' ? 'h-4' : 'min-h-[1.5em]'}`}>
          {codeParts.map((codePart, cIdx) => {
            if (codePart.startsWith('`') && codePart.endsWith('`') && codePart.length > 1) {
              return (
                <code key={`c-${cIdx}`} className="font-mono text-sm bg-black/40 text-amber-400 px-1.5 py-0.5 rounded border border-amber-500/20 mx-1">
                  {codePart.slice(1, -1)}
                </code>
              );
            }
            const boldParts = codePart.split(/(\*\*[^*]+\*\*)/g);
            return boldParts.map((boldPart, bIdx) => {
              if (boldPart.startsWith('**') && boldPart.endsWith('**') && boldPart.length > 3) {
                return (
                  <strong key={`b-${cIdx}-${bIdx}`} className="font-bold text-violet-200 drop-shadow-[0_0_10px_rgba(139,92,246,0.5)]">
                    {boldPart.slice(2, -2)}
                  </strong>
                );
              }
              const italicParts = boldPart.split(/(\*[^*]+\*|_[^_]+_)/g);
              return italicParts.map((italicPart, iIdx) => {
                if ((italicPart.startsWith('*') && italicPart.endsWith('*')) || 
                    (italicPart.startsWith('_') && italicPart.endsWith('_'))) {
                  if (italicPart.length > 2) {
                     return (
                      <em key={`i-${cIdx}-${bIdx}-${iIdx}`} className="italic text-indigo-300/90">
                        {italicPart.slice(1, -1)}
                      </em>
                    );
                  }
                }
                return <span key={`t-${cIdx}-${bIdx}-${iIdx}`}>{italicPart}</span>;
              });
            });
          })}
        </div>
      );
    });
  };

  return (
    <div className="flex flex-col h-screen bg-[#050510] relative overflow-hidden font-sans text-gray-100 selection:bg-violet-500/30">
      {/* Ambient Background Effects */}
      <div className="absolute top-[-20%] left-[-10%] w-[800px] h-[800px] bg-violet-900/10 rounded-full blur-[120px] pointer-events-none mix-blend-screen animate-pulse" style={{ animationDuration: '8s' }}></div>
      <div className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] bg-indigo-900/10 rounded-full blur-[100px] pointer-events-none mix-blend-screen animate-pulse" style={{ animationDuration: '12s' }}></div>
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-5 pointer-events-none"></div>

      {/* Dice Animation Overlay */}
      {showDiceAnim && latestDiceRoll && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
           <div className="flex flex-col items-center animate-bounce">
              <Dices size={120} className="text-violet-400 drop-shadow-[0_0_30px_rgba(139,92,246,0.8)] animate-spin" style={{ animationDuration: '0.5s' }} />
              <div className="mt-8 text-4xl font-serif font-bold text-white tracking-widest bg-black/50 px-8 py-4 rounded-xl border border-violet-500/50">
                {latestDiceRoll.reason}
              </div>
              <div className="mt-4 flex gap-4 text-2xl font-mono text-slate-300">
                 <span>Result: <span className={`font-bold ${latestDiceRoll.isCritical ? 'text-amber-400' : latestDiceRoll.isFumble ? 'text-red-500' : 'text-white'}`}>{latestDiceRoll.result}</span></span>
                 <span>+ {latestDiceRoll.modifier}</span>
                 <span>vs DC {latestDiceRoll.difficultyClass}</span>
              </div>
           </div>
        </div>
      )}

      {/* Header */}
      <header className="bg-[#0a0a15]/80 backdrop-blur-xl border-b border-white/5 p-4 flex justify-between items-center z-20 shadow-lg sticky top-0">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-br from-violet-600 to-indigo-600 rounded-lg shadow-lg shadow-violet-500/20">
            <Sparkles size={20} className="text-white" />
          </div>
          <div className="hidden md:block">
            <h2 className="text-violet-100 font-serif text-xl tracking-wider font-bold drop-shadow-sm">{worldName}</h2>
          </div>
        </div>

        {/* Vital Bars */}
        <div className="flex-1 max-w-md mx-4 flex flex-col gap-2">
            {/* Health Bar */}
            <div className="relative h-3 bg-slate-800/50 rounded-full overflow-hidden border border-white/5">
                <div 
                    className="absolute top-0 left-0 h-full bg-gradient-to-r from-red-900 to-red-600 transition-all duration-700"
                    style={{ width: `${(playerStats.health.current / playerStats.health.max) * 100}%` }}
                ></div>
                 <div className="absolute inset-0 flex items-center justify-center text-[8px] font-bold text-white/80 tracking-widest">
                    HP {playerStats.health.current} / {playerStats.health.max}
                </div>
            </div>
            {/* Energy Bar */}
            <div className="relative h-3 bg-slate-800/50 rounded-full overflow-hidden border border-white/5">
                <div 
                    className="absolute top-0 left-0 h-full bg-gradient-to-r from-blue-900 to-blue-500 transition-all duration-700"
                    style={{ width: `${(playerStats.energy.current / playerStats.energy.max) * 100}%` }}
                ></div>
                <div className="absolute inset-0 flex items-center justify-center text-[8px] font-bold text-white/80 tracking-widest uppercase">
                    {playerStats.energy.label} {playerStats.energy.current} / {playerStats.energy.max}
                </div>
            </div>
        </div>

        <div className="flex items-center gap-2">
            <button
                onClick={handleManualSaveClick}
                className={`flex items-center gap-2 px-3 py-2 md:py-2 rounded-xl transition-all mr-2 relative border border-transparent ${
                    showSaveFeedback 
                    ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' 
                    : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10 hover:border-white/10'
                }`}
                title="Save Game"
            >
                {showSaveFeedback ? <CheckCircle size={18} /> : <Save size={18} />}
                <span className="hidden md:inline text-xs font-bold uppercase">{showSaveFeedback ? 'Saved' : 'Save'}</span>
            </button>
            <button 
                onClick={onExit}
                className="p-2 md:p-2.5 rounded-xl bg-red-500/5 text-red-400/70 border border-red-500/10 hover:bg-red-500/20 hover:text-red-300 hover:border-red-500/30 transition-all mr-2"
                title="Exit to Menu"
            >
                <Power size={18} />
            </button>
            <button 
            onClick={() => setShowStats(!showStats)}
            className={`group relative p-2 md:p-2.5 rounded-xl transition-all duration-300 border ${
                showStats 
                ? 'bg-violet-600/20 border-violet-500 text-violet-300 shadow-[0_0_15px_rgba(139,92,246,0.3)]' 
                : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10 hover:text-violet-300'
            }`}
            title="Grimoire"
            >
            <ScrollText size={20} />
            {/* Notification Dot */}
            {playerStats.quests.some(q => q.status === 'Active') && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-amber-400 rounded-full animate-pulse"></span>
            )}
            </button>
        </div>
      </header>

      {/* Character Sheet Drawer (Grimoire) */}
      <div 
        className={`fixed inset-y-0 right-0 w-full md:w-[450px] bg-[#0a0a15]/95 backdrop-blur-2xl border-l border-violet-500/20 shadow-2xl transform transition-transform duration-500 cubic-bezier(0.16, 1, 0.3, 1) z-40 overflow-hidden flex flex-col ${
          showStats ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="p-6 pb-0">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-3xl font-serif font-bold bg-clip-text text-transparent bg-gradient-to-r from-violet-200 to-indigo-200">Grimoire</h3>
            <button onClick={() => setShowStats(false)} className="text-slate-500 hover:text-white transition-colors">
              <X size={24} />
            </button>
          </div>

          <div className="flex gap-1 p-1 bg-white/5 rounded-lg mb-4 overflow-x-auto custom-scrollbar">
            {/* Tabs Navigation */}
            {[
                { id: 'skills', icon: <Zap size={14} />, label: 'Skills' },
                { id: 'inventory', icon: <Backpack size={14} />, label: 'Items' },
                { id: 'quests', icon: <Map size={14} />, label: 'Journal' },
                { id: 'codex', icon: <Book size={14} />, label: 'Codex' },
                { id: 'factions', icon: <Shield size={14} />, label: 'Factions' },
                { id: 'characters', icon: <Users size={14} />, label: 'People' },
            ].map(tab => (
                <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex-1 min-w-[60px] flex flex-col items-center justify-center gap-1 py-2 rounded-md text-[10px] font-bold uppercase tracking-wide transition-all ${
                    activeTab === tab.id 
                    ? 'bg-violet-600 text-white shadow-lg' 
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
                >
                {tab.icon}
                <span>{tab.label}</span>
                </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
          
          {/* SKILLS TAB */}
          {activeTab === 'skills' && (
            <div className="space-y-4 animate-fade-in">
              {playerStats.skills.map((skill, idx) => (
                <div key={idx} className="bg-white/[0.02] border border-white/10 rounded-xl p-4 hover:bg-white/[0.05] transition-colors group">
                   <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-black/40 border border-white/10">
                          {getSkillIcon(skill.type)}
                        </div>
                        <div>
                          <span className="block font-bold text-indigo-100 font-serif tracking-wide">{skill.name}</span>
                          <span className="text-[10px] text-slate-500 uppercase tracking-wider">{skill.type}</span>
                        </div>
                      </div>
                      <div className="text-center">
                         <div className="text-xs text-slate-500 uppercase font-bold">Lvl</div>
                         <div className="text-xl font-serif font-bold text-amber-400">{skill.level}</div>
                      </div>
                    </div>
                    <div className="relative w-full h-1.5 bg-slate-800/50 rounded-full overflow-hidden mb-2">
                       <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
                       <div className="h-full bg-gradient-to-r from-violet-600 to-amber-400" style={{ width: `${skill.progress}%` }}></div>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed border-t border-white/5 pt-2">{skill.description}</p>
                </div>
              ))}
            </div>
          )}

          {/* INVENTORY TAB */}
          {activeTab === 'inventory' && (
              <div className="grid grid-cols-2 gap-3 animate-fade-in">
                  {playerStats.inventory.length === 0 ? (
                      <div className="col-span-2 text-center text-slate-600 py-10 italic">Empty Pockets</div>
                  ) : (
                      playerStats.inventory.map((item, idx) => (
                          <div key={idx} className="bg-white/[0.03] border border-white/10 rounded-xl p-3 hover:border-violet-500/30 flex flex-col justify-between h-32 relative group overflow-hidden">
                              <div className="absolute top-0 right-0 p-1.5 bg-black/40 rounded-bl-lg text-xs font-mono text-slate-300 border-l border-b border-white/5">
                                  x{item.quantity}
                              </div>
                              <div>
                                  <h4 className="font-bold text-sm text-indigo-100 mb-1">{item.name}</h4>
                                  <span className="text-[10px] text-slate-500 uppercase border border-slate-700 px-1 rounded">{item.type}</span>
                              </div>
                              <p className="text-[10px] text-slate-400 line-clamp-2">{item.description}</p>
                          </div>
                      ))
                  )}
              </div>
          )}

          {/* QUESTS TAB */}
          {activeTab === 'quests' && (
              <div className="space-y-4 animate-fade-in">
                   {playerStats.quests.length === 0 ? (
                      <div className="text-center text-slate-600 py-10 italic">No Active Quests</div>
                  ) : (
                      playerStats.quests.map((quest, idx) => (
                          <div key={idx} className={`bg-white/[0.02] border rounded-xl p-4 relative overflow-hidden ${
                              quest.status === 'Completed' ? 'border-green-500/20 opacity-60' : 
                              quest.status === 'Failed' ? 'border-red-500/20 opacity-60' : 
                              'border-amber-500/20 shadow-[0_0_10px_rgba(245,158,11,0.05)]'
                          }`}>
                              <div className="flex justify-between items-start mb-2 relative z-10">
                                  <h4 className={`font-serif font-bold ${quest.status === 'Completed' ? 'text-green-400 line-through' : quest.status === 'Failed' ? 'text-red-400 line-through' : 'text-amber-100'}`}>
                                      {quest.title}
                                  </h4>
                                  <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${
                                      quest.status === 'Active' ? 'bg-amber-500/10 text-amber-400' : 'bg-slate-800 text-slate-500'
                                  }`}>
                                      {quest.status}
                                  </span>
                              </div>
                              <p className="text-xs text-slate-400 leading-relaxed relative z-10">{quest.description}</p>
                          </div>
                      ))
                  )}
              </div>
          )}

          {/* CODEX TAB */}
          {activeTab === 'codex' && (
              <div className="space-y-3 animate-fade-in">
                  {(!playerStats.codex || playerStats.codex.length === 0) ? (
                      <div className="text-center text-slate-600 py-10 italic">The pages are blank...</div>
                  ) : (
                      playerStats.codex.map((entry, idx) => (
                          <div key={idx} className="bg-[#0f0f15] border border-white/5 border-l-2 border-l-violet-500/50 rounded-r-xl p-4 shadow-sm hover:bg-[#131320] transition-all">
                              <div className="flex justify-between items-start mb-2">
                                  <span className="font-serif font-bold text-slate-200">{entry.name}</span>
                                  <span className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded border ${getCodexBadgeColor(entry.type)}`}>
                                      {entry.type}
                                  </span>
                              </div>
                              <p className="text-xs text-slate-400 leading-relaxed font-serif text-justify">
                                  {entry.description}
                              </p>
                          </div>
                      ))
                  )}
              </div>
          )}

          {/* FACTIONS TAB */}
          {activeTab === 'factions' && (
            <div className="space-y-4 animate-fade-in">
               {playerStats.factions.map((faction, idx) => (
                  <div key={idx} className="bg-white/[0.02] border border-white/10 rounded-xl p-4">
                     <div className="flex justify-between mb-2">
                        <span className="font-bold text-indigo-100">{faction.name}</span>
                        <span className="text-xs text-slate-400">{faction.status}</span>
                     </div>
                     <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden mb-2">
                         <div className={`h-full ${faction.value > 0 ? 'bg-green-500' : 'bg-red-500'}`} style={{ width: `${Math.abs(faction.value)}%`, marginLeft: faction.value < 0 ? 0 : 'auto', marginRight: faction.value > 0 ? 0 : 'auto' }}></div>
                     </div>
                     <p className="text-xs text-slate-500 italic">"{faction.description}"</p>
                  </div>
               ))}
            </div>
          )}
          
           {/* CHARACTERS TAB */}
           {activeTab === 'characters' && (
            <div className="space-y-4 animate-fade-in">
               {playerStats.characters.map((char, idx) => (
                  <div key={idx} className="bg-white/[0.02] border border-white/10 rounded-xl p-4">
                     <div className="flex justify-between mb-2">
                        <span className="font-bold text-indigo-100">{char.name}</span>
                        <span className="text-xs text-slate-400">{char.status}</span>
                     </div>
                     <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden mb-2">
                         <div className={`h-full ${char.value > 0 ? 'bg-blue-500' : 'bg-orange-500'}`} style={{ width: `${Math.abs(char.value)}%` }}></div>
                     </div>
                     <p className="text-xs text-slate-500 italic">"{char.description}"</p>
                  </div>
               ))}
            </div>
          )}

        </div>
      </div>

      {/* Main Chat Area - Updated Structure for Scrollbar */}
      <div className="flex-1 w-full relative overflow-hidden" dir="ltr">
        <div className="absolute inset-0 overflow-y-auto custom-scrollbar scroll-smooth p-4 pb-24" dir="ltr">
          <div className="container mx-auto max-w-3xl space-y-8" dir="rtl">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === Sender.USER ? 'items-end' : 'items-start'} animate-fade-in-up`}
              >
                {/* System Notification */}
                {msg.sender === Sender.SYSTEM && (
                  <div className="w-full flex justify-center my-4">
                    <div className="flex items-center gap-2 bg-[#0f0f20] text-amber-400/90 text-xs px-4 py-1.5 rounded-full border border-amber-500/20 shadow-[0_0_15px_rgba(0,0,0,0.5)] font-mono tracking-wide">
                      <Sparkles size={10} />
                      {msg.text}
                    </div>
                  </div>
                )}

                {/* Message Bubbles */}
                {msg.sender !== Sender.SYSTEM && (
                  <div className={`relative group max-w-[90%] md:max-w-[85%] ${msg.sender === Sender.USER ? 'ml-12' : 'mr-12'}`}>
                    
                    {/* Tools Overlay */}
                    {editingId !== msg.id && !isProcessing && (
                        <div className={`absolute -top-8 ${msg.sender === Sender.USER ? 'right-0' : 'left-0'} opacity-0 group-hover:opacity-100 transition-all duration-300 flex gap-2 bg-[#0a0a15]/90 rounded-lg p-1.5 border border-white/10 shadow-lg transform translate-y-2 group-hover:translate-y-0 z-10`}>
                          <button onClick={() => handleStartEdit(msg)} className="p-1.5 text-slate-400 hover:text-white hover:bg-white/10 rounded-md transition-colors"><Edit2 size={14} /></button>
                          {msg.sender === Sender.USER && (
                              <button onClick={() => onRegenerate(msg.id)} className="p-1.5 text-slate-400 hover:text-violet-400 hover:bg-white/10 rounded-md transition-colors"><RefreshCw size={14} /></button>
                          )}
                        </div>
                    )}
                    
                    {/* Render Content */}
                    <div
                      className={`
                        relative px-6 py-5 shadow-lg backdrop-blur-sm text-lg leading-8 overflow-hidden
                        ${msg.sender === Sender.USER
                          ? 'bg-gradient-to-br from-slate-800 to-slate-900 text-slate-200 border border-slate-700/50 rounded-2xl rounded-tr-md'
                          : 'bg-[#0f0f1a]/90 text-slate-300 border-l-2 border-violet-500 shadow-[0_4px_20px_rgba(0,0,0,0.2)] rounded-2xl rounded-tl-md'
                        }
                        ${editingId === msg.id ? 'ring-2 ring-violet-500/50' : ''}
                      `}
                    >
                      {msg.type === 'image' ? (
                          <div className="rounded-lg overflow-hidden border border-white/10">
                              <img src={msg.text} alt="Generated Scene" className="w-full h-auto object-cover" />
                              <div className="p-2 bg-black/50 text-xs text-slate-400 flex items-center gap-2">
                                  <Camera size={12} />
                                  <span>AI Generated Visualization</span>
                              </div>
                          </div>
                      ) : (
                          editingId === msg.id ? (
                            <div className="flex flex-col gap-3 min-w-[300px]">
                                <textarea
                                    ref={editInputRef}
                                    value={editText}
                                    onChange={(e) => {
                                        setEditText(e.target.value);
                                        e.target.style.height = 'auto';
                                        e.target.style.height = `${e.target.scrollHeight}px`;
                                    }}
                                    onKeyDown={(e) => handleEditKeyDown(e, msg.id)}
                                    className="w-full bg-black/30 text-slate-200 p-2 rounded border border-white/10 focus:outline-none focus:border-violet-500/50 resize-none font-serif"
                                    rows={1}
                                />
                                <div className="flex justify-end gap-2">
                                    <button onClick={handleCancelEdit} className="p-1.5 rounded hover:bg-white/10 text-slate-400 transition-colors"><X size={16} /></button>
                                    <button onClick={() => handleSaveEdit(msg.id)} className="p-1.5 rounded bg-violet-600 hover:bg-violet-500 text-white transition-colors"><Check size={16} /></button>
                                </div>
                            </div>
                          ) : (
                            <div className="font-light font-serif leading-relaxed">
                                {formatMessageText(msg.text)}
                            </div>
                          )
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
            {isProcessing && (
              <div className="flex justify-start pl-4">
                <div className="flex items-center gap-3 px-6 py-4 bg-[#0f0f1a]/50 rounded-2xl border-l-2 border-violet-500/30">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-violet-500 rounded-full animate-bounce" style={{ animationDelay: '0s' }}></div>
                      <div className="w-2 h-2 bg-violet-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                      <div className="w-2 h-2 bg-violet-300 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                    </div>
                    <span className="text-sm font-serif text-violet-400/70 italic tracking-wide">The universe shifts...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>
      </div>

      {/* Input Area */}
      <div className="fixed bottom-0 left-0 w-full bg-gradient-to-t from-[#050510] via-[#050510] to-transparent pb-6 pt-12 px-4 z-30 pointer-events-none">
        <div className="container mx-auto max-w-3xl relative group pointer-events-auto">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-violet-600 to-indigo-600 rounded-2xl opacity-20 group-hover:opacity-40 transition duration-500 blur"></div>
          
          <div className="relative bg-[#0a0a15] rounded-2xl flex items-end p-2 ring-1 ring-white/10 shadow-2xl">
            {/* Image Gen Button */}
            <div className="relative">
                <button
                    onClick={() => setShowImgSettings(!showImgSettings)}
                    className="p-3 mb-1.5 ml-1.5 rounded-xl bg-slate-800/50 hover:bg-violet-600/20 text-slate-400 hover:text-violet-300 transition-all border border-transparent hover:border-violet-500/30"
                    title="Visualize Scene"
                >
                    <Camera size={20} strokeWidth={2} />
                </button>
                {showImgSettings && (
                    <div className="absolute bottom-full left-0 mb-2 bg-[#0a0a15] border border-white/10 rounded-xl p-2 shadow-2xl flex flex-col gap-1 w-32 animate-fade-in-up">
                        <div className="text-[10px] uppercase font-bold text-slate-500 px-2 py-1">Resolution</div>
                        {(['1K', '2K', '4K'] as ImageSize[]).map((size) => (
                            <button
                                key={size}
                                onClick={() => { setImgSize(size); setShowImgSettings(false); onGenerateImage(size); }}
                                className={`text-left px-3 py-1.5 rounded text-xs font-mono hover:bg-violet-600 hover:text-white transition-colors ${imgSize === size ? 'text-violet-400' : 'text-slate-300'}`}
                            >
                                {size}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            <textarea
              ref={textareaRef}
              value={inputText}
              onChange={handleInput}
              onKeyDown={handleKeyDown}
              placeholder="What action will you take?"
              className="w-full bg-transparent text-slate-200 placeholder-slate-600 p-4 min-h-[60px] max-h-[200px] resize-none focus:outline-none custom-scrollbar font-serif text-lg"
              rows={1}
              disabled={isProcessing}
            />
            <button
              onClick={handleSend}
              disabled={!inputText.trim() || isProcessing}
              className={`p-3 mb-1.5 mr-1.5 rounded-xl transition-all duration-300 flex items-center justify-center ${
                inputText.trim() && !isProcessing
                  ? 'bg-violet-600 text-white hover:bg-violet-500 shadow-[0_0_15px_rgba(124,58,237,0.4)] hover:scale-105'
                  : 'bg-slate-800/50 text-slate-600 cursor-not-allowed'
              }`}
            >
              <ArrowUp size={20} strokeWidth={3} />
            </button>
          </div>
          
          <div className="text-center mt-3 flex justify-center gap-4 opacity-40 text-[10px] tracking-widest text-slate-500 font-mono">
             <span>GEMINI 3.0 PRO</span>
             <span>•</span>
             <span>THINKING ENABLED</span>
          </div>
        </div>
      </div>
    </div>
  );
};
