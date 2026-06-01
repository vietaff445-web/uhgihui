import { useState, useRef, useEffect } from 'react';
import { LibraryItem } from '../types';
import { 
  Play, 
  Pause, 
  Trash2, 
  Download, 
  Volume2, 
  Film, 
  User, 
  Clock, 
  Sparkles,
  RefreshCw,
  X,
  PlayCircle
} from 'lucide-react';

interface MyLibraryProps {
  library: LibraryItem[];
  onRemoveItem: (id: string) => void;
}

export default function MyLibrary({ library, onRemoveItem }: MyLibraryProps) {
  const [activePlayId, setActivePlayId] = useState<string | null>(null);
  
  // Dialog state for full simulated Video presenter video player
  const [activeVideoModalItem, setActiveVideoModalItem] = useState<LibraryItem | null>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState<boolean>(false);

  const activeAudioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    return () => {
      if (activeAudioRef.current) {
        activeAudioRef.current.pause();
        activeAudioRef.current = null;
      }
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Play audio item using real audio data if present, otherwise browser synthesis
  const handlePlayAudio = (item: LibraryItem) => {
    if (activePlayId === item.id) {
      if (activeAudioRef.current) {
        activeAudioRef.current.pause();
        activeAudioRef.current = null;
      }
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      setActivePlayId(null);
      return;
    }

    // Safety clear any current playing
    if (activeAudioRef.current) {
      activeAudioRef.current.pause();
      activeAudioRef.current = null;
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }

    if (item.mediaUrl) {
      // 1. Play real pre-synthesized high-quality MP3 returned by Gemini!
      const audio = new Audio(item.mediaUrl);
      activeAudioRef.current = audio;
      audio.onended = () => {
        setActivePlayId(null);
        activeAudioRef.current = null;
      };
      audio.onerror = () => {
        console.warn("Lỗi phát audio lưu trữ, chuyển sang loa SpeechSynthesis dự phòng");
        if (item.script && 'speechSynthesis' in window) {
          const utterance = new SpeechSynthesisUtterance(item.script);
          const isFemale = item.voiceName?.toLowerCase().includes('sarah') || item.avatarEmoji === '👩‍💼' || item.avatarEmoji === '👩‍🦱';
          utterance.pitch = isFemale ? 1.3 : 0.95;
          utterance.onend = () => setActivePlayId(null);
          utterance.onerror = () => setActivePlayId(null);
          window.speechSynthesis.speak(utterance);
        } else {
          setActivePlayId(null);
          activeAudioRef.current = null;
        }
      };
      setActivePlayId(item.id);
      audio.play().catch(err => {
        console.warn("Chặn tự động phát hoặc lỗi nguồn âm thanh, sử dụng Web Speech API dự phòng", err);
        if (item.script && 'speechSynthesis' in window) {
          const utterance = new SpeechSynthesisUtterance(item.script);
          const isFemale = item.voiceName?.toLowerCase().includes('sarah') || item.avatarEmoji === '👩‍💼' || item.avatarEmoji === '👩‍🦱';
          utterance.pitch = isFemale ? 1.3 : 0.95;
          utterance.onend = () => setActivePlayId(null);
          utterance.onerror = () => setActivePlayId(null);
          window.speechSynthesis.speak(utterance);
        } else {
          setActivePlayId(null);
        }
      });
    } else {
      // 2. Fallback to standard speech synthesis if it's a prebaked mock template item with no mediaUrl
      if (!item.script) return;
      if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(item.script);
        const isFemale = item.voiceName?.toLowerCase().includes('sarah') || item.avatarEmoji === '👩‍💼' || item.avatarEmoji === '👩‍🦱';
        utterance.pitch = isFemale ? 1.3 : 0.95;
        
        utterance.onend = () => {
          setActivePlayId(null);
        };
        utterance.onerror = () => {
          setActivePlayId(null);
        };

        setActivePlayId(item.id);
        window.speechSynthesis.speak(utterance);
      } else {
        setActivePlayId(item.id);
        setTimeout(() => {
          setActivePlayId(null);
        }, 3000);
      }
    }
  };

  // Play simulated Video presenter
  const handleOpenVideoPlayer = (item: LibraryItem) => {
    setActiveVideoModalItem(item);
    setIsVideoPlaying(false);
  };

  const handleStartModalVideoPlay = () => {
    if (!activeVideoModalItem) return;

    if (isVideoPlaying) {
      if (activeAudioRef.current) {
        activeAudioRef.current.pause();
        activeAudioRef.current = null;
      }
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      setIsVideoPlaying(false);
      return;
    }

    if (activeAudioRef.current) {
      activeAudioRef.current.pause();
      activeAudioRef.current = null;
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }

    if (activeVideoModalItem.mediaUrl) {
      const audio = new Audio(activeVideoModalItem.mediaUrl);
      activeAudioRef.current = audio;
      audio.onended = () => {
        setIsVideoPlaying(false);
        activeAudioRef.current = null;
      };
      audio.onerror = () => {
        setIsVideoPlaying(false);
        activeAudioRef.current = null;
      };
      setIsVideoPlaying(true);
      audio.play().catch(e => {
        console.error("Playback failed", e);
        setIsVideoPlaying(false);
      });
    } else {
      if (!activeVideoModalItem.script) return;
      if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(activeVideoModalItem.script);
        const isFemale = activeVideoModalItem.voiceName?.toLowerCase().includes('sarah') || activeVideoModalItem.avatarEmoji === '👩‍💼' || activeVideoModalItem.avatarEmoji === '👩‍🦱';
        utterance.pitch = isFemale ? 1.3 : 0.95;
        utterance.onend = () => {
          setIsVideoPlaying(false);
        };
        utterance.onerror = () => {
          setIsVideoPlaying(false);
        };
        setIsVideoPlaying(true);
        window.speechSynthesis.speak(utterance);
      } else {
        setIsVideoPlaying(true);
        setTimeout(() => {
          setIsVideoPlaying(false);
        }, 4000);
      }
    }
  };

  const handleCloseVideoPlayer = () => {
    if (activeAudioRef.current) {
      activeAudioRef.current.pause();
      activeAudioRef.current = null;
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setActiveVideoModalItem(null);
    setIsVideoPlaying(false);
  };

  return (
    <div id="library-viewport" className="flex-1 overflow-y-auto bg-[#09090c] p-8 md:p-12 text-slate-100 font-sans">
      
      {/* Context navigation */}
      <div className="flex items-center gap-2 text-xs text-indigo-400 font-mono tracking-widest uppercase mb-1">
        <span>My Creations</span>
        <span>/</span>
        <span>My Library Vault</span>
      </div>

      <div className="mb-8">
        <h2 className="text-3xl font-display font-bold text-white tracking-tight flex items-center gap-2.5">
          My Saved Library <span className="text-2xl">📁</span>
        </h2>
        <p className="text-slate-400 text-sm mt-1">
          Review, trigger, and manage your synthesized virtual human presenters and audio logs
        </p>
      </div>

      {library.length === 0 ? (
        <div className="border border-dashed border-slate-800 rounded-3xl p-16 text-center max-w-xl mx-auto space-y-4 pt-24 pb-24">
          <Film className="w-12 h-12 text-slate-600 mx-auto animate-pulse" />
          <h3 className="text-sm font-semibold text-white tracking-wide uppercase">Your Library Vault is Empty</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
            Head over to the AI Video Avatar or AI Voice Cloning tabs to synthesize brand new digital presenters and audio clips!
          </p>
        </div>
      ) : (
        <div id="library-items-grid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-12">
          {library.map((item) => {
            const isVideo = item.type === 'video';
            const isPlaying = activePlayId === item.id;
            
            return (
              <div
                key={item.id}
                className="bg-[#101015] border border-slate-800/80 rounded-2xl p-5 flex flex-col justify-between h-72 hover:border-slate-700/60 transition-all duration-300 bento-glow-purple relative overflow-hidden group"
              >
                {/* Visual highlights layer based on creation type */}
                <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br rounded-full filter blur-xl opacity-20 transform translate-x-6 -translate-y-6 ${
                  isVideo ? 'from-indigo-600 to-transparent' : 'from-yellow-600 to-transparent'
                }`} />

                <div>
                  {/* Top category row */}
                  <div className="flex items-center justify-between mb-4">
                    <span className={`text-[9px] font-mono font-bold tracking-widest uppercase px-2 py-0.5 rounded border ${
                      isVideo 
                        ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' 
                        : 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'
                    }`}>
                      {isVideo ? '🎬 MP4 Video' : '🎙️ MP3 Audio'}
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono">{item.date}</span>
                  </div>

                  {/* Title card */}
                  <h3 className="text-sm font-semibold text-white truncate max-w-xs">{item.title}</h3>
                  <p className="text-[11px] text-slate-400 line-clamp-2 mt-1.5 leading-relaxed min-h-[32px]">{item.description}</p>

                  {/* Written script snippet section */}
                  {item.script && (
                    <div className="bg-[#0b0b0e] border border-slate-900 rounded-lg p-2.5 mt-3 text-[10px] text-slate-500 font-sans leading-relaxed line-clamp-2 italic">
                      "{item.script}"
                    </div>
                  )}
                </div>

                {/* Footer action trigger line */}
                <div className="flex justify-between items-center pt-3 border-t border-slate-900 mt-4 text-xs font-medium">
                  {/* Playback handles */}
                  {isVideo ? (
                    <button
                      onClick={() => handleOpenVideoPlayer(item)}
                      className="px-3 py-1.5 bg-indigo-500/10 border border-indigo-500/25 hover:bg-indigo-500 hover:text-white hover:border-indigo-500 text-indigo-400 font-semibold rounded-lg text-[11px] transition-all duration-300 cursor-pointer flex items-center gap-1.5"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Launch Presenter</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => handlePlayAudio(item)}
                      className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold border transition-all duration-300 cursor-pointer flex items-center gap-1.5 ${
                        isPlaying
                          ? 'bg-rose-950/20 border-rose-500 text-rose-400'
                          : 'bg-[#15151b] border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-[#1a1a24]'
                      }`}
                    >
                      {isPlaying ? (
                        <>
                          <Pause className="w-3.5 h-3.5" />
                          <span>Mute Clip</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3.5 h-3.5 text-yellow-500" />
                          <span>Speak Synthesized</span>
                        </>
                      )}
                    </button>
                  )}

                  {/* Action icons like delete */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onRemoveItem(item.id)}
                      className="p-1.5 hover:bg-rose-950/30 border border-transparent hover:border-rose-900/60 text-slate-500 hover:text-rose-400 rounded-lg transition-colors cursor-pointer"
                      title="Delete Creation Log"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        if (item.mediaUrl) {
                          const link = document.createElement('a');
                          link.href = item.mediaUrl;
                          const safeTitle = item.title.toLowerCase()
                            .replace(/[^a-z0-9àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ\s-]/g, '')
                            .trim()
                            .replace(/\s+/g, '-');
                          link.download = `${safeTitle || 'audio-creation'}.wav`;
                          document.body.appendChild(link);
                          link.click();
                          document.body.removeChild(link);
                        } else {
                          alert("Mẫu demo không hỗ trợ tải trực tiếp. Bạn vui lòng tạo giọng nói mới bằng tính năng AI Voice Cloning hoặc Video Avatar để tải về.");
                        }
                      }}
                      className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-slate-200 rounded-lg transition-colors cursor-pointer"
                      title="Download Audio/Video file"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* FULL-SCALE VIDEO PLAYER OVERLAY MODAL */}
      {activeVideoModalItem && (
        <div id="library-video-modal" className="fixed inset-0 z-50 bg-black/90 flex justify-center items-center p-6 backdrop-blur-md">
          <div className="bg-[#0f0f15] border border-slate-800 rounded-3xl p-6 max-w-2xl w-full text-center space-y-6 shadow-2xl relative bento-glow-blue">
            
            {/* Close trigger */}
            <button
              onClick={handleCloseVideoPlayer}
              className="absolute top-4 right-4 p-1.5 hover:bg-slate-900 rounded-full border border-slate-800 hover:border-slate-700 text-slate-400 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Simulated TV / Stage wrapper */}
            <div className="relative border border-slate-850 bg-black/80 rounded-2xl h-80 flex flex-col justify-center items-center overflow-hidden p-6 shadow-inner">
              
              {/* Saturated backdrop lighting filter */}
              <div className="absolute inset-0 bg-gradient-to-tr from-indigo-950 via-slate-950 to-indigo-950 opacity-60" />
              
              <div className="relative z-10 text-9xl select-none filter drop-shadow-2xl">
                {/* Lip Sync speaking bounce animation */}
                <div className={`transition-all duration-300 ${isVideoPlaying ? 'animate-bounce-slow scale-105' : 'scale-100'}`}>
                  {activeVideoModalItem.avatarEmoji || '👩‍💼'}
                </div>
              </div>

              {/* Narrated subtitle line */}
              <div className="absolute inset-x-8 bottom-6 z-10 px-4 py-2.5 rounded-xl bg-slate-950/80 border border-slate-900 backdrop-blur text-xs select-none min-h-[46px] flex items-center justify-center">
                <p className="text-slate-200 italic font-medium leading-relaxed">
                  {isVideoPlaying ? `"${activeVideoModalItem.script}"` : "[Video Presenter Offline] Click play below to watch speaking presenter."}
                </p>
              </div>

              {/* Wave visualizer */}
              {isVideoPlaying && (
                <div className="absolute top-6 inset-x-12 flex justify-center items-center gap-1">
                  {Array(18).fill(0).map((_, i) => (
                    <div 
                      key={i} 
                      className="w-1 rounded-full bg-gradient-to-t from-indigo-500 to-indigo-300 animate-wave h-4" 
                      style={{ height: `${8 + Math.random() * 24}px`, animationDelay: `${i * 0.05}s` }}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Video metadata information */}
            <div className="text-left bg-[#13131a] p-4 rounded-xl space-y-1 border border-slate-900">
              <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-indigo-400">Presenter Specifications</h4>
              <p className="text-sm font-semibold text-white mt-1">Presenter name: {activeVideoModalItem.avatarName || 'Emma'}</p>
              <p className="text-xs text-slate-400">Narration Profile: {activeVideoModalItem.voiceName || 'Alex Narrator'} • Render limit: {activeVideoModalItem.duration}</p>
            </div>

            {/* Speak triggering toolbar */}
            <div className="flex gap-4">
              <button
                onClick={handleStartModalVideoPlay}
                className={`flex-1 py-3 px-4 font-bold rounded-xl text-xs tracking-wider transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer border ${
                  isVideoPlaying
                    ? 'bg-rose-950/20 border-rose-500 text-rose-400'
                    : 'bg-indigo-600 hover:bg-indigo-500 border-indigo-500 text-white shadow-lg shadow-indigo-500/10'
                }`}
              >
                {isVideoPlaying ? (
                  <>
                    <Pause className="w-4 h-4" />
                    <span>Mute Presentation Video</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-white" />
                    <span>Play Speaking Presentation</span>
                  </>
                )}
              </button>
              <button
                onClick={handleCloseVideoPlayer}
                className="py-3 px-6 bg-slate-900 hover:bg-slate-800 border border-slate-805 text-slate-300 font-bold text-xs rounded-xl cursor-pointer"
              >
                Close Screen
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
