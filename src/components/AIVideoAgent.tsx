import { useState } from 'react';
import { LibraryItem, AvatarPreset } from '../types';
import { 
  Sparkles, 
  Layers, 
  ArrowRight, 
  CheckCircle2, 
  Play, 
  Trash2, 
  PlayCircle,
  Database,
  Cpu,
  RefreshCw,
  Clock
} from 'lucide-react';

interface AIVideoAgentProps {
  onAddLibraryItem: (item: LibraryItem) => void;
  deductCredits: (amount: number) => boolean;
}

export default function AIVideoAgent({ onAddLibraryItem, deductCredits }: AIVideoAgentProps) {
  // Input states
  const [agentGoal, setAgentGoal] = useState<string>('Create a weekly TikTok sequence introducing new developers to React hooks and state optimizations.');
  const [agentPersona, setAgentPersona] = useState<string>('Energetic and relatable software trainer who uses high-speed humor and monospaced code overlays.');
  const [visualTone, setVisualTone] = useState<string>('cyberpunk');
  const [deliveriesCount, setDeliveriesCount] = useState<number>(3);

  // Status logs state
  const [isRunningAgent, setIsRunningAgent] = useState<boolean>(false);
  const [runningLogs, setRunningLogs] = useState<string[]>([]);
  const [campaignOutputs, setCampaignOutputs] = useState<LibraryItem[]>([]);

  // Deploy autonomous campaign
  const handleDeployAgent = () => {
    if (!agentGoal.trim() || !agentPersona.trim()) return;

    // Deduct credits
    const fee = 150;
    const hasSufficientCredits = deductCredits(fee);
    if (!hasSufficientCredits) {
      alert("Insufficient credits to deploy this Autonomous Agent Campaign (requires 150 Cr). Please head to Billing settings.");
      return;
    }

    setIsRunningAgent(true);
    setRunningLogs([]);

    const logMessages = [
      ">> Initializing autonomous core container on cluster thread G-700...",
      ">> Parsing agent goals and audience definitions...",
      ">> Triggering server-side Gemini search grounding for latest coding standards in React...",
      ">> Drafting daily video script storyboard blueprints...",
      ">> [Blueprints Drafted] Title: 'Deconstruct useEffect under 30s'",
      ">> [Blueprints Drafted] Title: 'Memoization secrets they dont tell you'",
      ">> Scheduling automated render pipelines for Day 1 through Day 3...",
      ">> Multiplexing voice profiles using neural speech anchors...",
      ">> Compiling export files in background thread...",
      ">> Deployed successfully! Campaign assets logged to My Library folder."
    ];

    let index = 0;
    const interval = setInterval(() => {
      setRunningLogs(prev => [...prev, logMessages[index]]);
      index++;

      if (index === logMessages.length) {
        clearInterval(interval);
        
        // Add multiple items to library for they represent a campaign!
        const dateStr = new Date().toLocaleDateString('vi-VN');

        const campaignItem1: LibraryItem = {
          id: 'agent_vid_' + Math.random().toString(36).substr(2, 9),
          type: 'video',
          title: "Agent Day 1: Deconstruct useEffect in 30s",
          description: `Autonomous agent daily export. Goal: hooks tutorial. Tone: ${agentPersona}. Video styling: ${visualTone}.`,
          date: dateStr,
          avatarEmoji: '⚡',
          avatarName: 'Agent Autonomous',
          voiceName: 'Neural Anchor 1',
          duration: '32s',
          script: `Hey React dev! Stop infinite loops in useEffect by tracking primitive values, or simply memoize callback hooks. Let's look at this syntax code snapshot together!`,
          status: 'ready'
        };

        const campaignItem2: LibraryItem = {
          id: 'agent_vid_' + Math.random().toString(36).substr(2, 9),
          type: 'video',
          title: "Agent Day 2: Memoization Secrets Demystified",
          description: `Autonomous agent campaign day 2. Goal: Hook performance. Tone: ${agentPersona}. Visual theme: ${visualTone}.`,
          date: dateStr,
          avatarEmoji: '⚡',
          avatarName: 'Agent Autonomous',
          voiceName: 'Neural Anchor 1',
          duration: '45s',
          script: `Memoization isn't free! Don't wrap simple mappings with useMemo. It adds memory overhead. Learn when to memoize and when to let React just render!`,
          status: 'ready'
        };

        onAddLibraryItem(campaignItem1);
        onAddLibraryItem(campaignItem2);
        
        setIsRunningAgent(false);
        alert("Campaign successfully dispatched! 2 video items crafted autonomously and logged in My Library.");
      }
    }, 850);
  };

  return (
    <div id="ai-video-agent-viewport" className="flex-1 overflow-y-auto bg-[#09090c] p-8 md:p-12 text-slate-100 font-sans">
      
      {/* Page Header */}
      <div className="flex items-center gap-2 text-xs text-indigo-400 font-mono tracking-widest uppercase mb-1">
        <span>Creation Modules</span>
        <span>/</span>
        <span>AI Video Agent</span>
      </div>

      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-display font-bold text-white tracking-tight flex items-center gap-2.5">
            Create Autonomous Video Agents <span className="text-2xl">🤖</span>
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Ditch manual editing. Instruct an agent, set campaign duration, and relax.
          </p>
        </div>
        <div className="text-xs text-right bg-[#111116] border border-slate-800 px-3 py-1.5 rounded-xl font-mono text-slate-400">
          Campaign Initializer Fee: <span className="font-bold text-indigo-400">150 Cr</span>
        </div>
      </div>

      {/* Main Form workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-12">
        
        {/* Left Side Form Fields */}
        <div className="lg:col-span-7 bg-[#101015] border border-slate-800/80 rounded-2xl p-6 space-y-6 bento-glow-blue">
          
          <div className="flex items-center gap-2.5 pb-4 border-b border-slate-900">
            <Layers className="w-5 h-5 text-indigo-400" />
            <h3 className="text-sm font-semibold text-white tracking-wide">Configure Campaign Goals</h3>
          </div>

          {/* Form Goal */}
          <div className="space-y-2">
            <label className="text-xs text-slate-350 font-medium font-mono uppercase tracking-wider block">Agent Campaign Goal</label>
            <textarea
              value={agentGoal}
              onChange={(e) => setAgentGoal(e.target.value)}
              rows={3}
              placeholder="E.g. Create a series of promotional TikTok videos for our API product launch..."
              className="w-full bg-[#0d0d12] border border-slate-805 rounded-xl p-3 text-xs text-slate-200 outline-none focus:border-indigo-500 transition-all font-sans leading-relaxed"
            />
          </div>

          {/* Form Persona */}
          <div className="space-y-2">
            <label className="text-xs text-slate-350 font-medium font-mono uppercase tracking-wider block">Agent Persona & Voice Style</label>
            <textarea
              value={agentPersona}
              onChange={(e) => setAgentPersona(e.target.value)}
              rows={3}
              placeholder="E.g. Highly analytical but energetic system architect, fast-paced speech, tech-puns..."
              className="w-full bg-[#0d0d12] border border-slate-805 rounded-xl p-3 text-xs text-slate-200 outline-none focus:border-indigo-500 transition-all font-sans leading-relaxed"
            />
          </div>

          {/* Background Scene Tone & duration count */}
          <div className="grid grid-cols-2 gap-4">
            
            <div className="space-y-2">
              <label className="text-xs text-slate-350 font-medium font-mono uppercase tracking-wider block">Scenic Template Theme</label>
              <select
                value={visualTone}
                onChange={(e) => setVisualTone(e.target.value)}
                className="w-full bg-[#0d0d12] border border-slate-805 rounded-xl p-3 text-xs text-slate-200 outline-none focus:border-indigo-500 transition-all"
              >
                <option value="cyberpunk">Cyberpunk Futuristic Slate</option>
                <option value="minimalist">Minimalist Office Boardroom</option>
                <option value="retro">80s Synth Retro Lounge</option>
                <option value="tech_lab">High Tech Datacenter Server Room</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs text-slate-350 font-medium font-mono uppercase tracking-wider block">Deliverables Count</label>
              <select
                value={deliveriesCount}
                onChange={(e) => setDeliveriesCount(Number(e.target.value))}
                className="w-full bg-[#0d0d12] border border-slate-805 rounded-xl p-3 text-xs text-slate-200 outline-none focus:border-indigo-500 transition-all"
              >
                <option value="1">1 Video</option>
                <option value="2">2 Videos (Full Cycle)</option>
                <option value="3">3 Videos (Enterprise Sprint)</option>
              </select>
            </div>
          </div>

          {/* Launch Trigger button */}
          <button
            onClick={handleDeployAgent}
            disabled={isRunningAgent || !agentGoal.trim() || !agentPersona.trim()}
            className="w-full py-4 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs uppercase tracking-widest shadow-lg shadow-indigo-500/10 cursor-pointer active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Deploy Autonomous Task Agent
          </button>
        </div>

        {/* Right Side Logs & live progress track console representation */}
        <div className="lg:col-span-5 flex flex-col h-[480px]">
          <div className="flex-1 bg-black/80 border border-slate-800 rounded-2xl p-5 font-mono text-xs text-emerald-400 flex flex-col justify-between overflow-hidden shadow-2xl bento-glow-green">
            
            {/* Console Header */}
            <div>
              <div className="flex items-center justify-between text-slate-500 pb-3 border-b border-slate-900 text-[10px] uppercase font-bold tracking-wider mb-4">
                <span className="flex items-center gap-2"><Database className="w-3.5 h-3.5 text-emerald-500 animate-pulse" /> Agent Console Log</span>
                <span>Thread LIVE</span>
              </div>

              {/* Log message boxes */}
              <div className="space-y-2 overflow-y-auto max-h-[340px] pr-1 scrollbar-thin scrollbar-thumb-slate-800">
                {runningLogs.length === 0 ? (
                  <p className="text-slate-600 select-none text-center pt-24 leading-relaxed">
                    [Console Idle]<br />Configure objectives on the left side and click Deploy to power agent engines.
                  </p>
                ) : (
                  runningLogs.map((log, i) => (
                    <div key={i} className="leading-relaxed animate-fade-in pl-1">
                      {log}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Spinner indicator when active */}
            {isRunningAgent && (
              <div className="flex items-center gap-3 text-slate-400 pt-3 border-t border-slate-900 bg-[#07070a]/40 p-2 rounded-xl">
                <RefreshCw className="w-4 h-4 text-emerald-400 animate-spin" />
                <span className="text-[10px] animate-pulse">Agent is generating video frames, text, and voice layers...</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
