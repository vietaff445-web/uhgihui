import { useState } from 'react';
import { AvatarPreset } from '../types';
import { Sparkles, User, UserPlus, Check, ChevronRight, Award, RefreshCw } from 'lucide-react';

interface CustomAvatarCreatorProps {
  onAddCustomAvatar: (avatar: AvatarPreset) => void;
}

export default function CustomAvatarCreator({ onAddCustomAvatar }: CustomAvatarCreatorProps) {
  // Creator form inputs
  const [avatarName, setAvatarName] = useState<string>('Marcus');
  const [avatarRole, setAvatarRole] = useState<string>('Creative Director');
  const [selectedEmoji, setSelectedEmoji] = useState<string>('🧑‍🎨');
  
  const emojiChoices = ['👩‍💼', '👨‍💼', '👩‍🦱', '🧑‍🎨', '👨‍🚀', '👩‍🔬', '🧙', '🦸', '🧛'];

  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generatedCount, setGeneratedCount] = useState<number>(0);

  // Handle addition
  const handleCreateAvatar = () => {
    if (!avatarName.trim() || !avatarRole.trim()) return;

    setIsGenerating(true);

    setTimeout(() => {
      const newAvatar: AvatarPreset = {
        id: 'cust_' + Math.random().toString(36).substr(2, 9),
        name: avatarName,
        emoji: selectedEmoji,
        role: avatarRole,
        avatarType: 'custom'
      };

      onAddCustomAvatar(newAvatar);
      setIsGenerating(false);
      setGeneratedCount(prev => prev + 1);
      alert(`Avatar "${avatarName}" created successfully! It is now selectable in the AI Video Avatar tab list.`);
    }, 1200);
  };

  return (
    <div id="custom-avatar-viewport" className="flex-1 overflow-y-auto bg-[#09090c] p-8 md:p-12 text-slate-100 font-sans">
      
      {/* Tab contexts */}
      <div className="flex items-center gap-2 text-xs text-indigo-400 font-mono tracking-widest uppercase mb-1">
        <span>Creation Modules</span>
        <span>/</span>
        <span>Avatar Creator</span>
      </div>

      <div className="mb-8">
        <h2 className="text-3xl font-display font-bold text-white tracking-tight flex items-center gap-2.5">
          Design Your Custom Avatar <span className="text-2xl">👤</span>
        </h2>
        <p className="text-slate-400 text-sm mt-1">
          Synthesize customized digital twins to narrate complex copy with custom role templates
        </p>
      </div>

      {/* Grid workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 max-w-4xl pb-12">
        
        {/* Left Form config */}
        <div className="lg:col-span-7 bg-[#101015] border border-slate-800/80 rounded-2xl p-6 space-y-6 bento-glow-purple">
          
          <div className="flex items-center gap-2.5 pb-4 border-b border-slate-905">
            <UserPlus className="w-5 h-5 text-purple-400" />
            <h3 className="text-sm font-semibold text-white tracking-wide">Avatar Specifications</h3>
          </div>

          {/* Character Name */}
          <div className="space-y-1.5">
            <label className="text-xs text-slate-400 font-mono uppercase tracking-wider block">Avatar Portrait Name</label>
            <input
              type="text"
              value={avatarName}
              onChange={(e) => setAvatarName(e.target.value)}
              placeholder="E.g. Marcus, Diana, Professor Lee..."
              className="w-full bg-[#0d0d12] border border-slate-800 rounded-xl p-3 text-xs text-slate-200 outline-none focus:border-purple-500 transition-all"
            />
          </div>

          {/* Narrative Role */}
          <div className="space-y-1.5">
            <label className="text-xs text-slate-400 font-mono uppercase tracking-wider block">Narrative Role / Style Vibe</label>
            <input
              type="text"
              value={avatarRole}
              onChange={(e) => setAvatarRole(e.target.value)}
              placeholder="E.g. Academic Educator, Host, Comic Presenter..."
              className="w-full bg-[#0d0d12] border border-slate-800 rounded-xl p-3 text-xs text-slate-200 outline-none focus:border-purple-500 transition-all font-sans"
            />
          </div>

          {/* Face Emoji Selection */}
          <div className="space-y-2">
            <label className="text-xs text-slate-400 font-mono uppercase tracking-wider block">Portrait Face Template</label>
            <div className="grid grid-cols-5 gap-3.5">
              {emojiChoices.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => setSelectedEmoji(emoji)}
                  className={`p-3.5 rounded-xl border text-3xl flex items-center justify-center transition-all ${
                    selectedEmoji === emoji
                      ? 'bg-purple-950/25 border-purple-500 text-white shadow-md shadow-purple-500/10'
                      : 'bg-[#15151b] border-slate-800/80 hover:border-slate-700 hover:bg-[#1a1a24]'
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          {/* Synthesis action button */}
          <button
            onClick={handleCreateAvatar}
            disabled={isGenerating || !avatarName.trim() || !avatarRole.trim()}
            className="w-full py-4 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-650 to-purple-650 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs uppercase tracking-widest shadow-xl shadow-purple-500/20 flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {isGenerating ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-purple-400" />
                <span>Synthesizing Twin Model...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-purple-300 animate-pulse" />
                <span>Lock & Generate Twin Portrait</span>
              </>
            )}
          </button>
        </div>

        {/* Right Preview Card */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center bg-[#101015]/40 border border-slate-805 rounded-2xl p-8 text-center space-y-4 relative overflow-hidden bento-glow-blue h-96">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 via-indigo-500 to-blue-500" />
          
          <div className="text-8xl select-none filter drop-shadow animate-bounce-slow">
            {selectedEmoji}
          </div>

          <div>
            <h3 className="font-display font-semibold text-lg text-white tracking-wide">
              {avatarName || 'Unnamed Twin'}
            </h3>
            <p className="text-xs text-purple-400 font-mono tracking-wide mt-1">
              {avatarRole || 'No Specified Role'}
            </p>
          </div>

          <div className="bg-[#121217] border border-slate-800 p-3 rounded-xl max-w-xs text-[11px] text-slate-400 font-sans leading-relaxed">
            * Generated models are compiled in the vector engine and synced with your AI Video Avatar choices instantly.
          </div>
        </div>
      </div>
    </div>
  );
}
