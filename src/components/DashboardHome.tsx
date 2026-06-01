import { ActiveTab, BillingSettings, LibraryItem } from '../types';
import { 
  Video, 
  User, 
  Mic, 
  FolderHeart, 
  Layers, 
  Plus, 
  ArrowRight,
  Zap,
  Sparkles,
  Award,
  Image as ImageIcon
} from 'lucide-react';

interface DashboardHomeProps {
  setActiveTab: (tab: ActiveTab) => void;
  billing: BillingSettings;
  library: LibraryItem[];
}

export default function DashboardHome({ setActiveTab, billing, library }: DashboardHomeProps) {
  // Stats
  const videosCount = library.filter((item) => item.type === 'video').length;
  const voicesCount = library.filter((item) => item.type === 'audio').length;
  const customAvatarsCount = library.filter((item) => item.type === 'avatar').length;

  const bentoCards = [
    {
      id: 'video-agent',
      title: 'AI Video Agent',
      desc: 'Create autonomous video agents with persistent goals',
      icon: Layers,
      colorClass: 'border-blue-500/20 hover:border-blue-500/50 hover:bg-blue-950/15 group bento-glow-blue',
      iconColor: 'text-blue-400 group-hover:scale-110 group-hover:text-blue-300',
      tag: 'Autonomous',
      tagColor: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
      activeText: 'Create AGENT'
    },
    {
      id: 'video-avatar',
      title: 'AI Video Avatar',
      desc: 'Generate lifelike video presenters from text scripts',
      icon: Video,
      colorClass: 'border-indigo-500/20 hover:border-indigo-500/50 hover:bg-indigo-950/15 group bento-glow-blue',
      iconColor: 'text-indigo-400 group-hover:scale-110 group-hover:text-indigo-300',
      tag: 'Lifelike Presenter',
      tagColor: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
      activeText: 'Design Presenter'
    },
    {
      id: 'image-video',
      title: 'Image to Video Slideshow',
      desc: 'Design beautiful video presentations with professional slide transition effects',
      icon: ImageIcon,
      colorClass: 'border-pink-500/25 hover:border-pink-500/50 hover:bg-pink-950/10 group bento-glow-pink',
      iconColor: 'text-pink-400 group-hover:scale-110 group-hover:text-pink-300',
      tag: 'Transitions',
      tagColor: 'bg-pink-500/10 text-pink-400 border-pink-500/20',
      activeText: 'Create Slideshow'
    },
    {
      id: 'avatar',
      title: 'Avatar',
      desc: 'Design and synthesize your custom digital twin',
      icon: User,
      colorClass: 'border-purple-500/20 hover:border-purple-500/50 hover:bg-purple-950/15 group bento-glow-purple',
      iconColor: 'text-purple-400 group-hover:scale-110 group-hover:text-purple-300',
      tag: 'Digital Twin',
      tagColor: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
      activeText: 'Customize Twin'
    },
    {
      id: 'voice-cloning',
      title: 'AI Voice Cloning',
      desc: 'Clone any unique voice with short 10s audio samples',
      icon: Mic,
      colorClass: 'border-yellow-500/20 hover:border-yellow-500/50 hover:bg-yellow-950/10 group bento-glow-gold',
      iconColor: 'text-yellow-400 group-hover:scale-110 group-hover:text-yellow-300',
      tag: 'Instant Clone',
      tagColor: 'bg-yellow-500/10 text-yellow-500/80 border-yellow-500/20',
      activeText: 'Clone Voice'
    },
    {
      id: 'library',
      title: 'My Library',
      desc: 'Browse, playback, and export your previous generations',
      icon: FolderHeart,
      colorClass: 'border-emerald-500/20 hover:border-emerald-500/50 hover:bg-emerald-950/10 group bento-glow-green',
      iconColor: 'text-emerald-400 group-hover:scale-110 group-hover:text-emerald-300',
      tag: 'Vault',
      tagColor: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
      activeText: 'Open Library'
    },
  ] as const;

  return (
    <div id="dashboard-home-viewport" className="flex-1 overflow-y-auto bg-[#09090c] p-8 md:p-12 text-slate-100 font-sans">
      
      {/* Upper header section */}
      <header id="dashboard-home-header" className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-slate-900 pb-8">
        <div>
          <div className="flex items-center gap-2 text-xs text-indigo-400 font-mono tracking-widest uppercase mb-1">
            <span>Studio Hub</span>
            <span className="text-slate-700">•</span>
            <span>Dashboard Home</span>
          </div>
          <h2 id="dashboard-home-welcome-title" className="text-3xl md:text-4xl font-display font-bold text-white tracking-tight flex items-center gap-3">
            Welcome back, Alex <span className="animate-bounce-slow">👋</span>
          </h2>
          <p id="dashboard-home-subtitle" className="text-slate-400 text-sm mt-1.5 max-w-xl">
            Create, edit, and orchestrate lifelike virtual actors, voice profiles, and active generative campaigns in one unified canvas.
          </p>
        </div>

        {/* Live system status panel */}
        <div id="system-status-indicator" className="bg-[#121217]/60 border border-slate-800/80 rounded-2xl p-4 flex items-center gap-4 text-xs">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse" />
            <div className="text-slate-300">
              <span className="font-semibold block">System Engine Online</span>
              <span className="text-[10px] text-slate-500 font-mono">Gemini Studio core • 2.4</span>
            </div>
          </div>
          <div className="border-l border-slate-800 h-8" />
          <div>
            <span className="font-semibold block text-slate-300">{billing.credits} Cr</span>
            <span className="text-[10px] text-slate-500 uppercase tracking-widest block">Level: Pro</span>
          </div>
        </div>
      </header>

      {/* Hero highlights / Quick guide of credits and items */}
      <section className="mb-10 grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-[#111116]/80 p-4 rounded-xl border border-slate-800/60 text-center">
          <p className="text-[10px] uppercase font-mono tracking-wider text-slate-500">Video Creations</p>
          <p className="text-2xl font-bold text-white mt-1">{videosCount} <span className="text-xs text-slate-500">renders</span></p>
        </div>
        <div className="bg-[#111116]/80 p-4 rounded-xl border border-slate-800/60 text-center">
          <p className="text-[10px] uppercase font-mono tracking-wider text-slate-500">Cloned Voices</p>
          <p className="text-2xl font-bold text-white mt-1">{voicesCount} <span className="text-xs text-slate-500">sample sets</span></p>
        </div>
        <div className="bg-[#111116]/80 p-4 rounded-xl border border-slate-800/60 text-center">
          <p className="text-[10px] uppercase font-mono tracking-wider text-slate-500">Custom Avatars</p>
          <p className="text-2xl font-bold text-white mt-1">{customAvatarsCount} <span className="text-xs text-slate-500">models</span></p>
        </div>
        <div className="bg-[#111116]/80 p-4 rounded-xl border border-slate-800/60 text-center flex flex-col justify-center items-center">
          <div className="text-yellow-500/80 font-mono text-[10px] flex items-center gap-1">
            <Zap className="w-3 h-3 fill-yellow-500/20" /> Active Session
          </div>
          <p className="font-semibold text-slate-200 mt-1 uppercase text-xs">AISTUDIO_PREVIEW</p>
        </div>
      </section>

      {/* Main Bento Grid */}
      <div id="bento-grid-container" className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        
        {bentoCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.id}
              id={`bento-card-${card.id}`}
              onClick={() => setActiveTab(card.id as ActiveTab)}
              className={`bg-[#0f0f14] border rounded-2xl p-6 flex flex-col justify-between cursor-pointer transition-all duration-300 relative overflow-hidden h-60 min-h-[220px] ${card.colorClass}`}
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-white/5 to-transparent rounded-full filter blur-xl opacity-30 transform translate-x-8 -translate-y-8" />
              
              <div>
                <div className="flex justify-between items-start mb-4">
                  <div className="p-3 bg-slate-950/90 rounded-xl border border-slate-800/50">
                    <Icon className={`w-6 h-6 ${card.iconColor}`} />
                  </div>
                  <span className={`text-[9px] font-mono font-bold tracking-widest uppercase px-2 py-0.5 rounded border ${card.tagColor}`}>
                    {card.tag}
                  </span>
                </div>
                
                <h3 className="text-lg font-display font-semibold text-white tracking-wide mb-2 group-hover:text-indigo-300 transition-colors">
                  {card.title}
                </h3>
                <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                  {card.desc}
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs font-medium text-slate-400 group-hover:text-white transition-colors pt-4 border-t border-slate-900">
                <span>{card.activeText}</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          );
        })}

        {/* Dashboard 6th Slot: Creative Custom "New Project" card with dashed border */}
        <div
          id="bento-card-new-project"
          onClick={() => setActiveTab('video-avatar')}
          className="border-2 border-dashed border-slate-800/80 hover:border-indigo-500/50 rounded-2xl p-6 flex flex-col justify-center items-center text-center cursor-pointer hover:bg-indigo-950/5 group transition-all duration-300 bg-[#0c0c11]/40 h-60 min-h-[220px]"
        >
          <div className="w-12 h-12 rounded-full border border-dashed border-slate-700/80 group-hover:border-indigo-400/60 flex items-center justify-center mb-4 transition-all duration-300 group-hover:scale-110">
            <Plus className="w-6 h-6 text-slate-500 group-hover:text-indigo-400" />
          </div>
          <h3 className="text-sm font-semibold text-slate-300 group-hover:text-white transition-colors tracking-wide">
            New Project
          </h3>
          <p className="text-xs text-slate-500 max-w-[180px] mt-1.5 leading-relaxed group-hover:text-slate-400 transition-colors">
            Start something amazing and synthesize fresh assets instantly.
          </p>
        </div>
      </div>

      {/* Grid footer action-note */}
      <footer id="dashboard-home-footer" className="text-center font-sans">
        <p className="inline-flex items-center gap-2 text-xs text-slate-500 font-medium py-2 px-4 rounded-full bg-[#111116]/40 border border-slate-900">
          <Award className="w-3.5 h-3.5 text-indigo-400" />
          <span>Tip: Click any card to load its respective workspace module immediately.</span>
        </p>
      </footer>
    </div>
  );
}
