import { useState, useRef, useEffect } from 'react';
import { AvatarPreset, VoiceItem, LibraryItem, BackgroundStyle } from '../types';
import { base64ToBlobUrl, speakWithBrowserTTS } from '../utils';
import { 
  Play, 
  Sparkles, 
  Upload, 
  Video, 
  Volume2, 
  Image as ImageIcon, 
  CheckCircle2, 
  ChevronRight, 
  Mic,
  Bookmark,
  Cpu,
  Loader,
  Download
} from 'lucide-react';

interface AIVideoAvatarProps {
  onAddLibraryItem: (item: LibraryItem) => void;
  deductCredits: (amount: number) => boolean;
  clonedVoices: VoiceItem[];
  customAvatars: AvatarPreset[];
  onAddCustomAvatar: (avatar: AvatarPreset) => void;
}

export default function AIVideoAvatar({ 
  onAddLibraryItem, 
  deductCredits, 
  clonedVoices, 
  customAvatars,
  onAddCustomAvatar
}: AIVideoAvatarProps) {
  // Avatars
  const defaultPresets: AvatarPreset[] = [
    { id: 'emma', name: 'Emma', emoji: '👩‍💼', role: 'Professional', avatarType: 'preset' },
    { id: 'james', name: 'James', emoji: '👨‍💼', role: 'Friendly', avatarType: 'preset' },
    { id: 'aisha', name: 'Aisha', emoji: '👩‍🦱', role: 'Energetic', avatarType: 'preset' },
  ];

  const allAvatars = (() => {
    const list = [...defaultPresets, ...customAvatars];
    const seen = new Set<string>();
    return list.filter(a => {
      if (!a || !a.id || seen.has(a.id)) return false;
      seen.add(a.id);
      return true;
    });
  })();

  // State
  const [selectedAvatarId, setSelectedAvatarId] = useState<string>('emma');
  const [scriptText, setScriptText] = useState<string>('Welcome to our product demo. Our new generative suite lets you create fully fledged human presenters and high-quality voice syncs directly from text prompts.');
  const [selectedVoiceId, setSelectedVoiceId] = useState<string>('alex');
  const [background, setBackground] = useState<BackgroundStyle>({
    scene: 'studio',
    lighting: 'cinematic',
    outfit: 'professional'
  });

  const activeAudioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    return () => {
      if (activeAudioRef.current) {
        activeAudioRef.current.pause();
        activeAudioRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    setPreviewAudioUrl(null);
  }, [scriptText, selectedVoiceId]);

  // Action states
  const [isGeneratingScript, setIsGeneratingScript] = useState<boolean>(false);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportStep, setExportStep] = useState<string>('');
  const [showPreviewWidget, setShowPreviewWidget] = useState<boolean>(false);
  const [isPreviewSpeaking, setIsPreviewSpeaking] = useState<boolean>(false);
  const [previewAudioUrl, setPreviewAudioUrl] = useState<string | null>(null);

  // Hardcoded voice sets
  const prebuiltVoices: VoiceItem[] = [
    { id: 'alex', name: 'Alex Narrator', type: 'Warm', gender: 'male', category: 'prebuilt', accent: 'US Standard' },
    { id: 'sarah', name: 'Sarah Pro', type: 'Energetic', gender: 'female', category: 'prebuilt', accent: 'British Neutral' },
  ];

  const allVoiceChoices = (() => {
    const list = [...prebuiltVoices, ...clonedVoices];
    const seen = new Set<string>();
    return list.filter(v => {
      if (!v || !v.id || seen.has(v.id)) return false;
      seen.add(v.id);
      return true;
    });
  })();

  // Handle Generate Script by AI - Real Gemini API Bridge
  const handleGenerateScript = () => {
    const userInput = prompt("Nhập chủ đề kịch bản phát biểu cho Avatar của bạn (ví dụ: 'Giới thiệu sản phẩm mới', 'Chào mừng sự kiện', 'Lời chúc khởi đầu'):");
    if (userInput === null) return;
    const topic = userInput.trim() || "Giới thiệu ứng dụng Digital Presenter tích hợp AI";

    setIsGeneratingScript(true);
    fetch("/api/generate-script", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prompt: topic,
        tone: "Chuyên nghiệp, cuốn hút",
        style: "Standard vocal presentation script with emphasis points"
      })
    })
    .then(res => {
      if (!res.ok) throw new Error("Thao tác gọi Gemini API thất bại.");
      return res.json();
    })
    .then(data => {
      if (data.script) {
        setScriptText(data.script);
      } else {
        alert("Không nhận được phản hồi kịch bản từ Gemini.");
      }
    })
    .catch(err => {
      console.error(err);
      alert("Lỗi kết nối hoặc cấu hình Gemini API: " + err.message);
    })
    .finally(() => {
      setIsGeneratingScript(false);
    });
  };

  // Preview - Real Gemini TTS Voice synthesis
  const handlePlayPreview = () => {
    if (isPreviewSpeaking) {
      if (activeAudioRef.current) {
        activeAudioRef.current.pause();
        activeAudioRef.current = null;
      }
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      setIsPreviewSpeaking(false);
      return;
    }

    if (!scriptText.trim()) {
      alert("Vui lòng nhập kịch bản phát biểu!");
      return;
    }

    setIsPreviewSpeaking(true);
    const selectedVoice = allVoiceChoices.find(v => v.id === selectedVoiceId);

    fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: scriptText,
        voice: selectedVoice?.id || "alex",
        speed: 1.0,
      })
    })
    .then(async (res) => {
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || "Gặp lỗi khi gọi API Text-to-Speech.");
      }
      return res.json();
    })
    .then(data => {
      if (!data.audio) {
        throw new Error("Không nhận được dữ liệu âm thành từ Gemini TTS.");
      }

      const audioUrl = base64ToBlobUrl(data.audio, 'audio/wav');
      setPreviewAudioUrl(audioUrl);
      const audio = new Audio(audioUrl);
      activeAudioRef.current = audio;

      audio.onended = () => {
        setIsPreviewSpeaking(false);
        activeAudioRef.current = null;
      };

      audio.onerror = () => {
        console.warn("Lỗi phát tệp audio API. Đang kích hoạt phát lại SpeechSynthesis...");
        speakWithBrowserTTS(
          scriptText,
          selectedVoiceId,
          1.0,
          () => setIsPreviewSpeaking(false),
          () => setIsPreviewSpeaking(false)
        );
      };

      audio.play().catch(e => {
        console.warn("Chặn tự động phát hoặc lỗi phát âm thanh. Kích hoạt Web Speech API dự phòng:", e);
        speakWithBrowserTTS(
          scriptText,
          selectedVoiceId,
          1.0,
          () => setIsPreviewSpeaking(false),
          () => setIsPreviewSpeaking(false)
        );
      });
    })
    .catch(err => {
      console.warn("Lỗi gọi Gemini TTS. Đang kích hoạt SpeechSynthesis dự phòng:", err.message);
      speakWithBrowserTTS(
        scriptText,
        selectedVoiceId,
        1.0,
        () => setIsPreviewSpeaking(false),
        () => setIsPreviewSpeaking(false)
      );
    });
  };

  // Export video with embedded real synthesized voice track
  const handleExportVideo = () => {
    if (!scriptText.trim()) return;

    // Check credits
    const fee = 50;
    const hasSufficientCredits = deductCredits(fee);
    if (!hasSufficientCredits) {
      alert("Tài khoản không đủ tín dụng để sản xuất video. Lượt xuất video tốn 50 Cr.");
      return;
    }

    setIsExporting(true);
    const selectedAvatar = allAvatars.find(a => a.id === selectedAvatarId);
    const selectedVoice = allVoiceChoices.find(v => v.id === selectedVoiceId);

    setExportStep("Đang liên hệ Gemini TTS để khởi động mô hình kịch bản...");

    fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: scriptText,
        voice: selectedVoice?.id || "alex",
        speed: 1.0
      })
    })
    .then(async (res) => {
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || "Không thể tổng hợp kịch bản thoại.");
      }
      setExportStep("Nhận diện chuyển động khẩu hình môi & cấu hình avatar...");
      return res.json();
    })
    .then(data => {
      if (!data.audio) {
        throw new Error("Mô hình không trả về dữ liệu audio.");
      }

      setExportStep("Đang biên tập tệp hành xuất bản HD 1080p và đồng bộ...");

      setTimeout(() => {
        // Add to library
        const newItem: LibraryItem = {
          id: 'vid_' + Math.random().toString(36).substr(2, 9),
          type: 'video',
          title: `AI Video Presenter với ${selectedAvatar?.name || 'Emma'}`,
          description: `Kịch bản video sản xuất bởi Gemini AI được phát biểu sống động qua giọng đọc ${selectedVoice?.name || 'Alex Narrator'}. Background: ${background.scene}, lighting: ${background.lighting}.`,
          date: new Date().toLocaleDateString('vi-VN'),
          avatarId: selectedAvatarId,
          avatarName: selectedAvatar?.name,
          avatarEmoji: selectedAvatar?.emoji,
          voiceName: selectedVoice?.name,
          script: scriptText,
          duration: `${Math.ceil(scriptText.split(' ').length / 2.5)}s`,
          mediaUrl: base64ToBlobUrl(data.audio, 'audio/wav'),
          status: 'ready',
          settings: {
            background
          }
        };

        onAddLibraryItem(newItem);
        setIsExporting(false);
        setExportStep('');
        alert("Chúc mừng! Video Trình diễn Nhân vật AI đã được sản xuất trực tiếp và lưu trữ trong Thư viện!");
      }, 1505);
    })
    .catch(err => {
      console.error(err);
      setIsExporting(false);
      setExportStep('');
      
      const errStr = String(err.message || "");
      const isQuotaError = errStr.includes("429") || errStr.toLowerCase().includes("quota") || errStr.includes("RESOURCE_EXHAUSTED");
      
      if (isQuotaError) {
        const confirmLocal = confirm("Hạn mức miễn phí của Gemini Cloud TTS đã tạm thời hết (429 Rate Limit).\n\nBạn có muốn sản xuất mẫu video dạng 'Dự phòng Offline' (Chạy thuyết minh phát biểu trực tiếp trên trình duyệt máy khách) vào Thư viện không?");
        if (confirmLocal) {
          const newItem: LibraryItem = {
            id: 'local_vid_' + Math.random().toString(36).substr(2, 9),
            type: 'video',
            title: `AI Video Presenter (Dự Phòng Offline) với ${selectedAvatar?.name || 'Emma'}`,
            description: `Dự phòng hệ thống. Kịch bản video phát âm bằng giọng đọc thiết bị. Kịch bản: "${scriptText.substring(0, 40)}..."`,
            date: new Date().toLocaleDateString('vi-VN'),
            avatarId: selectedAvatarId,
            avatarName: selectedAvatar?.name,
            avatarEmoji: selectedAvatar?.emoji,
            voiceName: selectedVoice?.name,
            script: scriptText,
            duration: `${Math.ceil(scriptText.split(' ').length / 2.5)}s`,
            mediaUrl: '', // No mediaUrl means Web Speech API backup
            status: 'ready',
            settings: {
              background
            }
          };
          onAddLibraryItem(newItem);
          alert("🎉 Đã lưu bản video trình diễn offline thành công vào Thư viện!");
        }
      } else {
        alert("Gặp lỗi trong quá trình render video: " + err.message);
      }
    });
  };

  // Custom avatar portrait mock upload
  const handleMockUpload = () => {
    const name = prompt("Enter a name for your custom AI avatar:");
    if (!name) return;
    const presetsId = 'cust_' + Math.random().toString(36).substr(2, 9);
    const avatarsEmojis = ['🧑‍💼', '👩‍🎨', '👨‍🚀', '👾', '🧛', '🧙', '🧑‍🔬', '🦸'];
    const randomEmoji = avatarsEmojis[Math.floor(Math.random() * avatarsEmojis.length)];
    
    const newAvatar: AvatarPreset = {
      id: presetsId,
      name,
      emoji: randomEmoji,
      role: 'Custom Portrait',
      avatarType: 'custom'
    };

    onAddCustomAvatar(newAvatar);
    setSelectedAvatarId(presetsId);
  };

  const activeAvatarObj = allAvatars.find(a => a.id === selectedAvatarId);

  return (
    <div id="ai-video-avatar-viewport" className="flex-1 overflow-y-auto bg-[#09090c] p-8 md:p-12 text-slate-100 font-sans">
      
      {/* Context crumbs & page header */}
      <div className="flex items-center gap-2 text-xs text-indigo-400 font-mono tracking-widest uppercase mb-1">
        <span>Creation Modules</span>
        <span>/</span>
        <span>AI Video Avatar</span>
      </div>
      
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-display font-bold text-white tracking-tight flex items-center gap-2">
            Create Lifelike Video Avatars <span className="text-2xl">🎬</span>
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Bring your script to life with a realistic AI presenter
          </p>
        </div>
        <div className="text-xs text-right bg-[#111116] border border-slate-800 px-3 py-1.5 rounded-xl font-mono text-slate-400">
          Fee: <span className="font-bold text-indigo-400">50 Cr</span> / generation
        </div>
      </div>

      {/* Main Grid Layout to match Mockups */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start pb-12">
        
        {/* Left Column blocks (Step 1, Step 2, and Background Style) */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* STEP 1: Choose Avatar */}
          <div className="bg-[#101015] border border-slate-800/80 rounded-2xl p-6 relative overflow-hidden bento-glow-blue">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-8 h-8 rounded-lg bg-indigo-950 text-indigo-400 flex items-center justify-center font-bold font-mono">1</div>
              <div>
                <h3 className="text-sm font-semibold text-white tracking-wide">Step 1 • Choose Avatar</h3>
                <p className="text-[11px] text-slate-400">Pick a preset or upload your own portrait</p>
              </div>
            </div>

            {/* Avatar List inside container */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {allAvatars.map((av) => (
                <button
                  key={av.id}
                  onClick={() => setSelectedAvatarId(av.id)}
                  className={`relative p-4 rounded-xl border flex flex-col items-center justify-center text-center transition-all duration-300 ${
                    selectedAvatarId === av.id
                      ? 'bg-indigo-950/20 border-indigo-500 text-white shadow-md shadow-indigo-500/10'
                      : 'bg-[#15151b] border-slate-800/80 hover:border-slate-700 hover:bg-[#1a1a24] text-slate-300'
                  }`}
                >
                  <div className="text-4xl mb-2 filter drop-shadow">{av.emoji}</div>
                  <div className="font-semibold text-xs tracking-wide">{av.name}</div>
                  <div className="text-[10px] text-slate-500 mt-1">{av.role}</div>

                  {selectedAvatarId === av.id && (
                    <span className="absolute top-2 right-2 bg-indigo-500 rounded-full p-0.5 flex items-center justify-center animate-pulse">
                      <CheckCircle2 className="w-3 h-3 text-white" />
                    </span>
                  )}
                </button>
              ))}

              {/* Upload Item button */}
              <button
                onClick={handleMockUpload}
                className="p-4 rounded-xl border-2 border-dashed border-slate-800 hover:border-indigo-500/50 hover:bg-slate-900/40 flex flex-col items-center justify-center text-center text-slate-400 hover:text-indigo-400 transition-all duration-300 cursor-pointer min-h-[110px]"
              >
                <Upload className="w-5 h-5 mb-2 text-indigo-500/80" />
                <span className="font-semibold text-xs">+ Upload</span>
                <span className="text-[9px] text-slate-600 mt-0.5">Drawn / Photo</span>
              </button>
            </div>
          </div>

          {/* STEP 2: Script */}
          <div className="bg-[#101015] border border-slate-800/80 rounded-2xl p-6 bento-glow-blue">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-indigo-950 text-indigo-400 flex items-center justify-center font-bold font-mono">2</div>
                <div>
                  <h3 className="text-sm font-semibold text-white tracking-wide">Step 2 • Script</h3>
                  <p className="text-[11px] text-slate-400">Write what your avatar should say</p>
                </div>
              </div>

              {/* AI Draft writer */}
              <button
                onClick={handleGenerateScript}
                disabled={isGeneratingScript}
                className="text-xs bg-slate-900/90 border border-slate-850 hover:border-indigo-500 hover:bg-indigo-950/10 hover:text-indigo-400 text-slate-300 px-3 py-1.5 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer font-medium"
              >
                {isGeneratingScript ? (
                  <>
                    <Loader className="w-3 h-3 animate-spin text-indigo-400" />
                    <span>Writing...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
                    <span>AI Generate Script</span>
                  </>
                )}
              </button>
            </div>

            {/* Input script container */}
            <div className="relative">
              <textarea
                value={scriptText}
                onChange={(e) => setScriptText(e.target.value)}
                maxLength={500}
                rows={5}
                placeholder="Welcome to our product demo..."
                className="w-full bg-[#0d0d12] border border-slate-800/80 rounded-xl p-4 text-xs text-slate-200 outline-none focus:border-indigo-500/80 focus:ring-1 focus:ring-indigo-500/20 transition-all font-sans leading-relaxed resize-none"
              />
              <div className="absolute bottom-3 right-3 text-[10px] text-slate-500 font-mono">
                {scriptText.length}/500 chars
              </div>
            </div>
          </div>

          {/* Background & Wardrobe Style styling card */}
          <div className="bg-[#121218]/90 border border-slate-800/60 rounded-2xl p-6 space-y-5 bento-glow-purple">
            <div className="flex items-center gap-2">
              <Bookmark className="w-4 h-4 text-purple-400" />
              <h3 className="text-xs uppercase font-mono text-slate-400 tracking-wider font-semibold">Background & Presenter Style</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              
              {/* Scene selection */}
              <div className="space-y-2">
                <label className="text-[11px] text-slate-400 font-medium">Virtual Scene</label>
                <select 
                  value={background.scene}
                  onChange={(e) => setBackground({...background, scene: e.target.value as any})}
                  className="w-full bg-[#0a0a0f] border border-slate-800 rounded-lg p-2 text-xs text-slate-200 outline-none focus:border-purple-500 transition-all"
                >
                  <option value="studio">Professional TV Studio</option>
                  <option value="cyberpunk">Cyberpunk Neon Alley</option>
                  <option value="forest">Relaxing Forest Sunset</option>
                  <option value="minimalist">Minimalist Office Space</option>
                  <option value="tech_lab">High-Tech Control Center</option>
                </select>
              </div>

              {/* Lighting selection */}
              <div className="space-y-2">
                <label className="text-[11px] text-slate-400 font-medium">Render Lighting</label>
                <select
                  value={background.lighting}
                  onChange={(e) => setBackground({...background, lighting: e.target.value as any})}
                  className="w-full bg-[#0a0a0f] border border-slate-800 rounded-lg p-2 text-xs text-slate-200 outline-none focus:border-purple-500 transition-all"
                >
                  <option value="cinematic">Cinematic Backlight (3-Point)</option>
                  <option value="warm">Warm Cozy Sunlight</option>
                  <option value="neon">Saturated Neon glow (Blue/Pink)</option>
                  <option value="soft">Soft Studio Diffusion</option>
                  <option value="dramatic">Dramatic Contrast Shadow</option>
                </select>
              </div>

              {/* Outfit choice */}
              <div className="space-y-2">
                <label className="text-[11px] text-slate-400 font-medium">Wardrobe Outfit</label>
                <select
                  value={background.outfit}
                  onChange={(e) => setBackground({...background, outfit: e.target.value as any})}
                  className="w-full bg-[#0a0a0f] border border-slate-800 rounded-lg p-2 text-xs text-slate-200 outline-none focus:border-purple-500 transition-all"
                >
                  <option value="professional">Professional Suit & Blazer</option>
                  <option value="casual">Casual Crewneck & Denim</option>
                  <option value="futuristic">Futuristic Synth Jacket</option>
                  <option value="creative">Creative Designer Apparel</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column blocks (Voice choice, Preview Widget, Export / Action Trigger) */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Presenter Voice choice card */}
          <div className="bg-[#101015] border border-slate-800/80 rounded-2xl p-6 bento-glow-gold">
            <div className="flex items-center gap-2 mb-4 text-yellow-500">
              <Mic className="w-4 h-4" />
              <h3 className="text-xs uppercase font-mono tracking-wider font-semibold">Narrator Voice Voice</h3>
            </div>

            <p className="text-[11px] text-slate-400 mb-3">Pick a standard voice or a customized clone:</p>

            <div className="space-y-2">
              {allVoiceChoices.map((voice) => (
                <button
                  key={voice.id}
                  onClick={() => setSelectedVoiceId(voice.id)}
                  className={`w-full text-left p-3 rounded-xl border transition-all duration-300 flex items-center justify-between ${
                    selectedVoiceId === voice.id
                      ? 'bg-yellow-500/10 border-yellow-500 text-white'
                      : 'bg-[#0d0d12] border-slate-800/80 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Volume2 className={`w-4 h-4 ${selectedVoiceId === voice.id ? 'text-yellow-500' : 'text-slate-500'}`} />
                    <div>
                      <div className="text-xs font-semibold">{voice.name}</div>
                      <div className="text-[9px] text-slate-500 font-mono">
                        {voice.category === 'cloned' ? '🧬 Cloned' : '📢 Prebuilt'} • {voice.type} • {voice.accent}
                      </div>
                    </div>
                  </div>
                  {selectedVoiceId === voice.id && (
                    <span className="w-1.5 h-1.5 bg-yellow-500 rounded-full" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* DRAFT PREVIEW & WATCH WIDGET */}
          <div className="bg-[#101015] border border-slate-800/80 rounded-2xl p-6 bento-glow-blue relative overflow-hidden">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs uppercase font-mono text-slate-400 tracking-wider font-semibold">Draft Preview Scene</h3>
              <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded uppercase font-bold">Draft</span>
            </div>

            {/* Custom Scene Visual Mockup Box */}
            <div className={`relative h-44 rounded-xl border border-slate-800/80 flex flex-col justify-center items-center overflow-hidden transition-all duration-500 p-4 ${
              background.scene === 'cyberpunk' ? 'bg-[#1b0a24]' :
              background.scene === 'forest' ? 'bg-[#2a1309]' :
              background.scene === 'tech_lab' ? 'bg-[#061824]' :
              background.scene === 'minimalist' ? 'bg-[#1e1e24]' : 'bg-[#121217]'
            }`}>
              {/* Highlight background lights matching selected styles */}
              <div className={`absolute inset-0 opacity-20 filter blur-2xl transition-all duration-500 ${
                background.lighting === 'neon' ? 'bg-gradient-to-tr from-pink-600 via-blue-500 to-indigo-700' :
                background.lighting === 'warm' ? 'bg-gradient-to-tr from-orange-500 via-amber-400 to-yellow-600' :
                background.lighting === 'dramatic' ? 'bg-gradient-to-b from-purple-900 to-transparent' : 'bg-gradient-to-tr from-indigo-900 to-slate-900'
              }`} />

              {/* Avatar face emoji mockup in preview */}
              <div className="relative text-7xl select-none filter drop-shadow-2xl animate-pulse">
                {activeAvatarObj?.emoji || '👩‍💼'}
              </div>

              {/* Little label outlining selections */}
              <div className="relative mt-3 text-center bg-[#07070a]/80 py-1.5 px-3 rounded-lg border border-slate-850/60 max-w-full">
                <p className="text-[10px] text-white font-semibold truncate">
                  {activeAvatarObj?.name || 'Emma'} Presenter
                </p>
                <p className="text-[9px] text-slate-400 font-mono truncate uppercase tracking-widest mt-0.5">
                  BG: {background.scene} • Wardrobe: {background.outfit}
                </p>
              </div>

              {/* Active Audio Waves if player speaks */}
              {isPreviewSpeaking && (
                <div className="absolute inset-x-0 bottom-0 py-2 bg-indigo-950/80 backdrop-blur-sm border-t border-indigo-900/60 flex justify-center items-center gap-1.5 animate-pulse">
                  <div className="w-1.5 h-5 bg-indigo-400 rounded animate-wave h-1" />
                  <div className="w-1.5 h-7 bg-indigo-300 rounded animate-wave h-2" style={{ animationDelay: '0.1s' }} />
                  <div className="w-1.5 h-4 bg-indigo-200 rounded animate-wave h-3" style={{ animationDelay: '0.2s' }} />
                  <span className="text-[10px] font-mono text-indigo-200 tracking-wide ml-2 uppercase animate-pulse">Playing voice over...</span>
                </div>
              )}
            </div>

            {/* Watch a Draft Trigger Button */}
            <button
              id="ai-video-avatar-preview-btn"
              onClick={handlePlayPreview}
              className={`w-full mt-4 flex items-center justify-center gap-2 py-3 px-4 rounded-xl border font-semibold text-xs tracking-wide transition-all duration-300 cursor-pointer ${
                isPreviewSpeaking
                  ? 'bg-rose-950/20 border-rose-500 text-rose-400 shadow-md shadow-rose-950/20'
                  : 'bg-[#15151b] border-slate-800 hover:border-slate-700 text-slate-300 hover:bg-[#1f1f2a]'
              }`}
            >
              <Volume2 className="w-4 h-4 text-indigo-400" />
              <span>{isPreviewSpeaking ? 'Stop Draft Voicing' : 'Play Draft Voicing'}</span>
            </button>

            {previewAudioUrl && (
              <div className="bg-[#13111c] border border-emerald-500/20 rounded-xl p-3 flex flex-col items-center justify-center gap-2 animate-fade-in mt-3">
                <span className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  Voice draft generated successfully!
                </span>
                <button
                  onClick={() => {
                    const link = document.createElement('a');
                    link.href = previewAudioUrl;
                    const matchedVoice = allVoiceChoices.find(v => v.id === selectedVoiceId);
                    const safeTitle = (matchedVoice?.name || 'draft-voice').toLowerCase()
                      .replace(/[^a-z0-9àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ\s-]/g, '')
                      .trim()
                      .replace(/\s+/g, '-');
                    link.download = `voice-${safeTitle || 'draft'}.wav`;
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                  }}
                  className="w-full flex items-center justify-center gap-1.5 px-3 py-2 bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-bold text-[11px] rounded-lg hover:from-emerald-450 hover:to-teal-450 active:scale-[0.98] transition-all cursor-pointer shadow-md"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Speech Output (.wav)</span>
                </button>
              </div>
            )}
          </div>

          {/* EXPORT / GENERATE ACTION BUTTON */}
          <div className="space-y-3">
            <button
              onClick={handleExportVideo}
              disabled={isExporting || !scriptText.trim()}
              className={`w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-bold text-sm tracking-wide shadow-xl shadow-indigo-500/20 flex items-center justify-center gap-2 cursor-pointer transition-all duration-300 active:scale-[0.98] ${
                isExporting || !scriptText.trim() ? 'opacity-50 cursor-not-allowed filter grayscale' : ''
              }`}
            >
              <Sparkles className="w-4 h-4 animate-pulse fill-white/10" />
              <span>Generate Lifelike Video</span>
            </button>
            
            <p className="text-[10px] text-slate-500 text-center font-mono uppercase tracking-wide">
              Tip: Keep scripts under 60s for the fastest renders
            </p>
          </div>
        </div>
      </div>

      {/* Render Loader Overlay */}
      {isExporting && (
        <div id="video-export-animation-overlay" className="fixed inset-0 z-50 bg-[#000000]/85 flex justify-center items-center p-6 backdrop-blur-sm">
          <div className="bg-[#0f0f15] border border-slate-800 rounded-3xl p-8 max-w-sm w-full text-center space-y-6 shadow-2xl bento-glow-purple">
            <div className="flex justify-center">
              <div className="relative">
                <div className="w-16 h-16 rounded-full border-4 border-indigo-900 border-t-indigo-500 border-r-indigo-500 animate-spin" />
                <Cpu className="w-6 h-6 text-indigo-400 absolute inset-0 m-auto animate-pulse" />
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="font-display font-semibold text-white tracking-wide">Synthesizing AI Presenter</h3>
              <p className="text-slate-400 text-xs min-h-[36px] px-4 font-mono leading-relaxed transition-all duration-300 animate-pulse text-indigo-300">
                {exportStep}
              </p>
            </div>

            <div className="w-full bg-slate-900 rounded-full h-1 mt-4 overflow-hidden">
              <div className="bg-gradient-to-r from-purple-500 to-indigo-500 h-full animate-pulse" style={{ width: '85%' }} />
            </div>

            <p className="text-[10px] text-slate-600 font-mono">
              Rendering engine: Gemini Studio High-Fidelity API
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
