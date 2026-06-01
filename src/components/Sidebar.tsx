import { ActiveTab, BillingSettings } from '../types';
import { 
  Home, 
  Video, 
  User, 
  Mic, 
  FolderHeart, 
  Settings, 
  Coins, 
  Sparkles,
  Layers,
  Menu,
  ChevronRight,
  Image as ImageIcon
} from 'lucide-react';

interface SidebarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  billing: BillingSettings;
}

export default function Sidebar({ activeTab, setActiveTab, billing }: SidebarProps) {
  const menuItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'video-agent', label: 'AI Video Agent', icon: Layers },
    { id: 'video-avatar', label: 'AI Video Avatar', icon: Video },
    { id: 'image-video', label: 'Image Slideshow', icon: ImageIcon },
    { id: 'avatar', label: 'Avatar', icon: User },
    { id: 'voice-cloning', label: 'AI Voice Cloning', icon: Mic },
    { id: 'library', label: 'My Library', icon: FolderHeart },
  ] as const;

  return (
    <aside id="sidebar-container" className="w-72 bg-[#0d0d11]/90 border-r border-slate-800/80 flex flex-col h-full text-slate-300 font-sans backdrop-blur-md">
      {/* Sidebar Header */}
      <div id="sidebar-header" className="p-6 border-b border-slate-800/60 flex items-center gap-3">
        <div id="ai-studio-logo-badge" className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-blue-500 flex items-center justify-center shadow-lg shadow-purple-500/20">
          <Sparkles className="w-5 h-5 text-white animate-pulse" />
        </div>
        <div>
          <h1 id="sidebar-brand-title" className="font-display font-bold text-lg text-white tracking-wide">AI Studio</h1>
          <p id="sidebar-brand-subtitle" className="text-[10px] text-slate-500 font-mono tracking-widest uppercase">Creative Suite</p>
        </div>
      </div>

      {/* Main Navigation Menu */}
      <nav id="sidebar-nav-menu" className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        <div className="text-[10px] font-mono tracking-wider uppercase text-slate-500 px-3 mb-2">Navigation</div>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              id={`sidebar-item-${item.id}`}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl transition-all duration-300 group text-sm ${
                isActive 
                  ? 'bg-gradient-to-r from-slate-800/80 to-slate-900/60 border border-slate-700/80 text-white shadow-inner shadow-white/5' 
                  : 'hover:bg-slate-950/60 hover:text-slate-100 border border-transparent'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-[18px] h-[18px] transition-transform duration-300 group-hover:scale-110 ${
                  isActive ? 'text-indigo-400' : 'text-slate-400 group-hover:text-slate-300'
                }`} />
                <span className="font-medium tracking-wide">{item.label}</span>
              </div>
              <ChevronRight className={`w-3.5 h-3.5 transition-transform duration-300 ${
                isActive ? 'text-indigo-400 translate-x-0' : 'text-slate-600 group-hover:text-slate-400 group-hover:translate-x-0.5'
              }`} />
            </button>
          );
        })}
      </nav>

      {/* Sidebar Account & Billing Footer */}
      <div id="sidebar-footer" className="p-4 border-t border-slate-800/60 bg-[#07070a]/40 space-y-3 font-sans">
        <div className="text-[10px] font-mono tracking-wider uppercase text-slate-500 px-2">Account</div>
        
        {/* User & Billing Trigger */}
        <button
          id="sidebar-billing-settings-btn"
          onClick={() => setActiveTab('billing')}
          className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all duration-300 text-left text-xs ${
            activeTab === 'billing'
              ? 'bg-slate-800/80 border-slate-700 font-semibold text-white'
              : 'bg-[#121217] border-slate-800/80 hover:bg-[#1a1a24] hover:border-slate-700/60'
          }`}
        >
          <div className="w-8 h-8 rounded-lg bg-indigo-950/80 border border-indigo-900/60 text-indigo-400 flex items-center justify-center font-bold">
            AX
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-medium text-slate-200 truncate">Alex Narrator</p>
            <p className="text-[10px] text-indigo-400 tracking-wide font-mono">User & Billing Settings</p>
          </div>
          <Settings className="w-3.5 h-3.5 text-slate-500 group-hover:text-slate-400" />
        </button>

        {/* Available Credits Dashboard Widget */}
        <div id="sidebar-credits-widget" className="p-3 bg-[#111116] rounded-xl border border-yellow-500/25 space-y-2 bento-glow-gold">
          <div className="flex items-center justify-between text-[11px] font-medium text-slate-400">
            <div className="flex items-center gap-1.5">
              <Coins className="w-3.5 h-3.5 text-yellow-500 animate-spin-slow" />
              <span>Available Credits</span>
            </div>
            <span className="font-mono text-yellow-500 font-bold bg-yellow-500/10 px-1.5 py-0.5 rounded">
              {billing.credits.toLocaleString()}
            </span>
          </div>
          <div className="w-full bg-slate-800/60 rounded-full h-1.5 overflow-hidden">
            <div 
              className="bg-gradient-to-r from-yellow-600 to-yellow-400 h-1.5 rounded-full"
              style={{ width: `${(billing.credits / billing.maxCredits) * 100}%` }}
            />
          </div>
          <p className="text-[9px] text-slate-500 text-right">
            Refreshes in {billing.nextRenewal}
          </p>
        </div>
      </div>
    </aside>
  );
}
