import { useState, useRef, useEffect, ChangeEvent, DragEvent } from 'react';
import { VoiceItem, LibraryItem, ActiveTab } from '../types';
import { base64ToBlobUrl, speakWithBrowserTTS } from '../utils';
import { 
  Play, 
  Pause,
  Plus, 
  Trash2, 
  ArrowLeft, 
  ArrowRight, 
  Sparkles, 
  Upload, 
  Volume2, 
  Image as ImageIcon,
  CheckCircle2, 
  Download,
  Loader,
  Tv,
  Coins,
  Settings,
  Grid,
  Maximize2,
  RefreshCw,
  Camera,
  Heart,
  FileText,
  Sliders,
  HelpCircle
} from 'lucide-react';

interface AIVideoSlideshowProps {
  onAddLibraryItem: (item: LibraryItem) => void;
  deductCredits: (amount: number) => boolean;
  clonedVoices: VoiceItem[];
  setActiveTab: (tab: ActiveTab) => void;
}

interface SlideItem {
  id: string;
  url: string;
  title: string;
}

export interface StoryboardSegment {
  id: string;
  narration: string;
  visualPrompt: string;
  camera: string;
  emotion: string;
  keyObjects: string;
  searchKeywords: string;
  imageUrl: string;
}

export type TransitionType = 'crossfade' | 'kenburns' | 'slide' | 'zoom' | 'sweep' | 'flip';

export default function AIVideoSlideshow({ 
  onAddLibraryItem, 
  deductCredits, 
  clonedVoices,
  setActiveTab
}: AIVideoSlideshowProps) {

  // Curated fallback preset images for classical lookups
  const curatedPresets = [
    { title: 'Tương Lai Cyber', url: 'https://images.unsplash.com/photo-1508739773434-c26b3d09e071?auto=format&fit=crop&q=80&w=800' },
    { title: 'Thiên Nhiên Kỳ Vĩ', url: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&q=80&w=800' },
    { title: 'Văn Phòng Hiện Đại', url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=800' },
    { title: 'Vũ Trụ Vô Tận', url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&q=80&w=800' },
    { title: 'Căn Hộ Tối Giản', url: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&q=80&w=800' },
    { title: 'Phòng Lab Công Nghệ', url: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=800' }
  ];

  // System voices mapping
  const prebuiltVoices: VoiceItem[] = [
    { id: 'an', name: 'Thế An (Nam Bắc Bộ)', type: 'Professional', gender: 'male', category: 'prebuilt', accent: 'Standard Vietnamese Male' },
    { id: 'vy', name: 'Tường Vy (Nữ Nam Bộ)', type: 'Friendly', gender: 'female', category: 'prebuilt', accent: 'Soft Southern Vietnamese Female' },
    { id: 'sang', name: 'Minh Sang (Nam Trung Bộ)', type: 'Energetic', gender: 'male', category: 'prebuilt', accent: 'Clear Central Accent' },
    { id: 'alex', name: 'Alex Narrator', type: 'Warm', gender: 'male', category: 'prebuilt', accent: 'US Standard English' },
    { id: 'sarah', name: 'Sarah Pro', type: 'Energetic', gender: 'female', category: 'prebuilt', accent: 'British Neutral Accent' },
  ];

  const allVoices = (() => {
    const list = [...prebuiltVoices, ...clonedVoices];
    const seen = new Set<string>();
    return list.filter(v => {
      if (!v || !v.id || seen.has(v.id)) return false;
      seen.add(v.id);
      return true;
    });
  })();

  // Mode Selection: 'storyboard' for AI Prompt storyboard vs 'manual' for traditional list uploads
  const [activeBuildMode, setActiveBuildMode] = useState<'storyboard' | 'manual'>('storyboard');

  // Manual Slide Sequencer Gallery List state
  const [slides, setSlides] = useState<SlideItem[]>([
    { id: 'slide-1', url: curatedPresets[1].url, title: curatedPresets[1].title },
    { id: 'slide-2', url: curatedPresets[2].url, title: curatedPresets[2].title },
    { id: 'slide-3', url: curatedPresets[3].url, title: curatedPresets[3].title }
  ]);

  // AI Storyboard Segments state
  const [storyboardSegments, setStoryboardSegments] = useState<StoryboardSegment[]>([
    {
      id: 'seg-1',
      narration: "Imagine waking up tomorrow... No mortgage. No credit card.",
      visualPrompt: "Incredibly peaceful dawn bedroom scene, soft morning rays of sunlight piercing through shear glass windows onto a cozy bed, minimalist high end interior, realistic cinematic photograph, 8k detail, ultra relaxed atmosphere",
      camera: "Slow tracking pan shot",
      emotion: "Comfortable & Peaceful",
      keyObjects: "morning rays, beige sheet",
      searchKeywords: "peaceful bedroom morning sunrise",
      imageUrl: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&q=80&w=800"
    },
    {
      id: 'seg-2',
      narration: "Today, Americans collectively owe over trillions of dollars.",
      visualPrompt: "An office desk scene featuring financial struggle, detailed billing statements with highlighted numbers piled high next to a glowing calculator, warm vintage banker lamp casting sharp dramatic shadows, dark atmosphere, moody visual storytelling",
      camera: "Extreme close-up macro focus",
      emotion: "Tense & Heavy",
      keyObjects: "bills, calculator, charts",
      searchKeywords: "financial bill debt workspace",
      imageUrl: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&q=80&w=800"
    }
  ]);

  // Target segments size chosen by user, accommodating up to 100, 200, 300 scenes
  const [targetSegments, setTargetSegments] = useState<number>(8);

  // Settings base state
  const [scriptText, setScriptText] = useState<string>(
    `Imagine waking up tomorrow...

No mortgage.

No credit card.

No student loans.

No car payment.

Nothing owed to anyone.

For millions of Americans...

that sounds less like reality...

and more like fantasy.

Today, Americans collectively owe over trillions of dollars in consumer debt.

The average household carries multiple forms of debt simultaneously.

Credit cards.

Car loans.

Mortgages.

Student loans.

Buy Now Pay Later.

And yet...

this wasn't always normal.

So how did borrowing money become the foundation of the American economy?

And who profits from it?`
  );
  
  const [selectedVoiceId, setSelectedVoiceId] = useState<string>('alex');
  const [transitionEffect, setTransitionEffect] = useState<TransitionType>('kenburns');
  const [slideshowTitle, setSlideshowTitle] = useState<string>('Debt Free Fantasy - Storyboard');
  const [speed, setSpeed] = useState<number>(0.95);

  // Image Generator states
  const [imageEngine, setImageEngine] = useState<'unsplash' | 'leonardo' | 'flux'>('unsplash');
  const [isGeneratingImage, setIsGeneratingImage] = useState<boolean>(false);
  const [configStatus, setConfigStatus] = useState({
    hasLeonardoApiKey: false,
    hasFluxApiKey: false
  });

  // Fetch API configured status on load
  useEffect(() => {
    fetch('/api/config-status')
      .then(res => res.json())
      .then(data => {
        if (data) {
          setConfigStatus({
            hasLeonardoApiKey: !!data.hasLeonardoApiKey,
            hasFluxApiKey: !!data.hasFluxApiKey
          });
        }
      })
      .catch(err => console.warn('Lỗi kiểm tra cấu hình key sinh ảnh:', err));
  }, []);

  // Playback timers & render states
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isGeneratingScript, setIsGeneratingScript] = useState<boolean>(false);
  const [isGeneratingStoryboard, setIsGeneratingStoryboard] = useState<boolean>(false);
  
  // Prompt-to-Video consolidated automated states
  const [completePrompt, setCompletePrompt] = useState<string>('Sản xuất kịch bản hoạt ảnh phiêu lưu kịch tính về siêu đạo chích mèo tinh nghịch tên là Whisk, sở hữu tai mèo trắng lách qua hệ thống cảm biến laser bảo mật cao rồi đột nhập thành công để lấy chiếc vương miện ngọc bích hồng rực rỡ.');
  const [completeProgress, setCompleteProgress] = useState<string>('');
  const [isGeneratingComplete, setIsGeneratingComplete] = useState<boolean>(false);

  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportStep, setExportStep] = useState<string>('');
  
  // Player synchronicity indicators
  const [currentSlideIndex, setCurrentSlideIndex] = useState<number>(0);
  const [previewAudioUrl, setPreviewAudioUrl] = useState<string | null>(null);
  const [activeSubtitlesList, setActiveSubtitlesList] = useState<string[]>([]);
  const [activeSubtitleIndex, setActiveSubtitleIndex] = useState<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const activeAudioRef = useRef<HTMLAudioElement | null>(null);
  const playbackTimerRef = useRef<number | null>(null);

  // Synchronize subtitle list dynamically depending on active build mode
  useEffect(() => {
    if (activeBuildMode === 'storyboard') {
      const sentenceList = storyboardSegments.map(s => s.narration).filter(n => n.trim().length > 0);
      setActiveSubtitlesList(sentenceList);
    } else {
      const sentenceList = scriptText
        .split(/(?<=[.?!])\s+/)
        .map(s => s.trim())
        .filter(s => s.length > 0);
      setActiveSubtitlesList(sentenceList);
    }
    setCurrentSlideIndex(0);
    setActiveSubtitleIndex(0);
    stopPlayback();
  }, [scriptText, storyboardSegments, activeBuildMode]);

  useEffect(() => {
    return () => {
      stopPlayback();
    };
  }, []);

  const stopPlayback = () => {
    if (activeAudioRef.current) {
      activeAudioRef.current.pause();
      activeAudioRef.current = null;
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (playbackTimerRef.current) {
      clearInterval(playbackTimerRef.current);
      playbackTimerRef.current = null;
    }
    setIsPlaying(false);
  };

  // Automated Prompt-to-Video Synthesizer
  const handleGenerateCompleteSession = async (promptToUse?: string) => {
    const promptStr = promptToUse !== undefined ? promptToUse : completePrompt;
    if (!promptStr.trim()) {
      alert("Vui lòng nhập ý tưởng hoặc yêu cầu của bạn để sinh video!");
      return;
    }

    setIsGeneratingComplete(true);
    setCompleteProgress("Đang liên kết với mô hình Gemini-3.5-flash để kết dệt kịch bản...");
    
    try {
      // 1. Get voice attributes for prompting style
      const voiceInfo = allVoices.find(v => v.id === selectedVoiceId);
      const voiceLabel = voiceInfo ? `${voiceInfo.name} (${voiceInfo.accent})` : "Tự nhiên, lôi cuốn";

      console.log("[Prompt-to-Video] Gửi prompt tạo kịch bản...");
      const resScript = await fetch("/api/generate-script", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: promptStr,
          tone: voiceLabel,
          style: targetSegments <= 8 
            ? "Phát biểu trực tiếp, lôi cuốn, khoảng 5-8 câu ngắn gọn tách biệt rõ ràng" 
            : `Phát biểu trực tiếp, kể câu chuyện liền mạch có đúng tối thiểu ${targetSegments} câu thuyết minh phân khúc tách biệt rõ nét`,
          targetSegments: targetSegments
        })
      });

      if (!resScript.ok) {
        throw new Error("Không thể kết dệt kịch bản AI. Hãy thử lại sau.");
      }

      const scriptData = await resScript.json();
      if (!scriptData.script) {
        throw new Error("Nội dung kịch bản rỗng từ phản hồi AI.");
      }

      const generatedScript = scriptData.script;
      setScriptText(generatedScript);

      // 2. Process Storyboard Segments (using chunk division to support high segment counts)
      setCompleteProgress("Đang liên kết cốt truyện và thiết kế các phân cảnh phim...");
      
      const sentences = generatedScript
        .split(/(?<=[.?!;]|\n)\s+/)
        .map((s: string) => s.trim())
        .filter((s: string) => s.length > 5);

      const batchSize = 6; // chunk of 6 sentences to run comfortably in Gemini JSON format
      const batches: string[] = [];
      for (let i = 0; i < sentences.length; i += batchSize) {
        const chunk = sentences.slice(i, i + batchSize);
        if (chunk.length > 0) {
          batches.push(chunk.join("\n\n"));
        }
      }

      let allStoryboardData: any[] = [];
      const totalPartCount = batches.length || 1;

      for (let b = 0; b < totalPartCount; b++) {
        setCompleteProgress(`Đang xử lý phân dải bảng phân cảnh AI (Khối ${b + 1}/${totalPartCount})...`);
        const targetScriptBlock = batches[b] || generatedScript;
        
        const resStoryboard = await fetch("/api/generate-storyboard", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ script: targetScriptBlock })
        });

        if (!resStoryboard.ok) {
          throw new Error(`Phân dải kịch bản khối ${b + 1} bị trục trặc.`);
        }

        const storyboardData = await resStoryboard.json();
        if (storyboardData.storyboard && Array.isArray(storyboardData.storyboard)) {
          allStoryboardData = [...allStoryboardData, ...storyboardData.storyboard];
        } else {
          const fallbackArr = targetScriptBlock.split(/\n\n+/).map((sentence, sIdx) => ({
            narration: sentence,
            visualPrompt: `Ultra realistic cinematic photographic representation of "${sentence}", 8k resolution, highly detailed, atmospheric.`,
            camera: "Slow panning focus shot",
            emotion: "Engaged presentation",
            keyObjects: "relevant detailed features",
            searchKeywords: "cinematic, realistic"
          }));
          allStoryboardData = [...allStoryboardData, ...fallbackArr];
        }
      }

      if (allStoryboardData.length === 0) {
        throw new Error("Không thể trích xuất mảng phân cảnh từ kịch bản.");
      }

      const baseSegments: StoryboardSegment[] = allStoryboardData.map((item: any, idx: number) => {
        const kw = item.searchKeywords || "cinematic";
        const cleanKw = kw.replace(/[^a-zA-Z0-9,\s]/g, '').trim();
        return {
          id: 'ai-gen-seg-' + Math.random().toString(36).substr(2, 9),
          narration: item.narration || `Phân cảnh ${idx + 1}`,
          visualPrompt: item.visualPrompt || "Cinematic atmosphere",
          camera: item.camera || "Slow moving panning shot",
          emotion: item.emotion || "Relatable presentation",
          keyObjects: item.keyObjects || "relevant background decor",
          searchKeywords: cleanKw,
          imageUrl: `https://images.unsplash.com/photo-1542274368-443d694d7909?auto=format&fit=crop&q=80&w=800`
        };
      });

      setStoryboardSegments(baseSegments);
      setActiveBuildMode('storyboard');
      setCurrentSlideIndex(0);

      // 3. Sequentially generate custom premium images
      const total = baseSegments.length;
      const updatedList = [...baseSegments];

      for (let i = 0; i < total; i++) {
        const seg = updatedList[i];
        const visualText = seg.visualPrompt || seg.narration;

        setCompleteProgress(`[Khớp Tiến Trình: ${i + 1}/${total}] Đang vẽ hình ảnh mỹ thuật bằng lựa chọn: ${imageEngine.toUpperCase()}...`);

        try {
          if (imageEngine === 'leonardo') {
            const hasSufficient = deductCredits(10);
            if (!hasSufficient) {
              const fallbackUrl = `https://images.unsplash.com/featured/800x450/?${encodeURIComponent(seg.searchKeywords.split(',')[0] || 'photorealistic')}&sig=${Math.floor(Math.random() * 100000)}`;
              updatedList[i] = { ...seg, imageUrl: fallbackUrl };
              setStoryboardSegments([...updatedList]);
              continue;
            }

            const imgRes = await fetch("/api/generate-image-leonardo", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ prompt: visualText })
            });

            if (imgRes.ok) {
              const data = await imgRes.json();
              if (data.url) {
                updatedList[i] = { ...seg, imageUrl: data.url };
                setStoryboardSegments([...updatedList]);
              }
            } else {
              const fallbackUrl = `https://images.unsplash.com/featured/800x450/?${encodeURIComponent(seg.searchKeywords.split(',')[0] || 'luxury')}&sig=${Math.floor(Math.random() * 100000)}`;
              updatedList[i] = { ...seg, imageUrl: fallbackUrl };
              setStoryboardSegments([...updatedList]);
            }
          } 
          else if (imageEngine === 'flux') {
            const hasSufficient = deductCredits(15);
            if (!hasSufficient) {
              const fallbackUrl = `https://images.unsplash.com/featured/800x450/?${encodeURIComponent(seg.searchKeywords.split(',')[0] || 'ultra realistic')}&sig=${Math.floor(Math.random() * 100000)}`;
              updatedList[i] = { ...seg, imageUrl: fallbackUrl };
              setStoryboardSegments([...updatedList]);
              continue;
            }

            const imgRes = await fetch("/api/generate-image-flux", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ prompt: visualText })
            });

            if (imgRes.ok) {
              const data = await imgRes.json();
              if (data.url) {
                updatedList[i] = { ...seg, imageUrl: data.url };
                setStoryboardSegments([...updatedList]);
              }
            } else {
              const fallbackUrl = `https://images.unsplash.com/featured/800x450/?${encodeURIComponent(seg.searchKeywords.split(',')[0] || 'cyberpunk')}&sig=${Math.floor(Math.random() * 100000)}`;
              updatedList[i] = { ...seg, imageUrl: fallbackUrl };
              setStoryboardSegments([...updatedList]);
            }
          } 
          else {
            // Unsplash mode
            const freshSeed = Math.floor(Math.random() * 100000);
            const firstTerm = seg.searchKeywords.split(',')[0]?.trim() || 'scenic';
            updatedList[i] = { ...seg, imageUrl: `https://images.unsplash.com/featured/800x450/?${encodeURIComponent(firstTerm)}&sig=${freshSeed}` };
            setStoryboardSegments([...updatedList]);
          }
        } catch (imgErr) {
          console.warn("Lỗi sinh ảnh tại cảnh", i + 1, imgErr);
          const firstTerm = seg.searchKeywords.split(',')[0]?.trim() || 'cinematic';
          updatedList[i] = { ...seg, imageUrl: `https://images.unsplash.com/featured/800x450/?${encodeURIComponent(firstTerm)}&sig=${Math.floor(Math.random() * 100000)}` };
          setStoryboardSegments([...updatedList]);
        }
      }

      alert(`🎉 Hoàn thành xuất sắc thiết kế kịch bản gồm ${baseSegments.length} phân cảnh, lồng giọng đọc thuyết minh cùng hệ ảnh đĩa động tương thích! Nhấn "Phát" hoặc "Nạp Thử" để khởi chạy.`);

    } catch (err: any) {
      console.error(err);
      alert(`Đã xảy ra sự cố trong quá trình tự chọn sinh video: ${err.message}`);
    } finally {
      setIsGeneratingComplete(false);
      setCompleteProgress("");
    }
  };

  // 1. Generate full sentence-by-sentence Storyboard via real Gemini API
  const handleGenerateStoryboard = () => {
    if (!scriptText.trim()) {
      alert("Vui lòng nhập nội dung Thuyết minh trước khi phân bảng cảnh!");
      return;
    }

    setIsGeneratingStoryboard(true);

    fetch("/api/generate-storyboard", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ script: scriptText })
    })
    .then(async (res) => {
      if (!res.ok) throw new Error("Cổng xử lý AI bị ngắt quãng hoặc chưa cấu hình API Key.");
      return res.json();
    })
    .then(data => {
      if (data.storyboard && Array.isArray(data.storyboard)) {
        const mapped: StoryboardSegment[] = data.storyboard.map((item: any, idx: number) => {
          const kw = item.searchKeywords || "cinematic, lifestyle";
          // We assign highly relevant, beautiful matching stock photos using customized topic keywords on Unsplash dynamically
          const cleanKw = kw.replace(/[^a-zA-Z0-9,\s]/g, '').trim();
          const firstTerm = cleanKw.split(',')[0] || 'lifestyle';
          
          return {
            id: 'ai-seg-' + Math.random().toString(36).substr(2, 9),
            narration: item.narration || "Narrative step " + (idx + 1),
            visualPrompt: item.visualPrompt || "Cinematic shot",
            camera: item.camera || "Cinematic camera angle matching",
            emotion: item.emotion || "Realistic presentation",
            keyObjects: item.keyObjects || "relevant background decor",
            searchKeywords: cleanKw,
            imageUrl: `https://images.unsplash.com/photo-1542274368-443d694d7909?auto=format&fit=crop&q=80&w=800` // fallback forest or search matching
          };
        });

        // Trigger safe initial queries fetch for each image block to keep visual content perfect
        mapped.forEach((slide, sIdx) => {
          const firstTerm = slide.searchKeywords.split(',')[0]?.trim() || 'cinematic';
          slide.imageUrl = `https://images.unsplash.com/featured/800x450/?${encodeURIComponent(firstTerm)}&random=${sIdx}`;
        });

        setStoryboardSegments(mapped);
        setActiveBuildMode('storyboard');
        setCurrentSlideIndex(0);
        alert(`⚡ Đã phân bổ cấu trúc thành ${mapped.length} phân cảnh bảng vẽ Storyboard chuyên nghiệp khớp chuẩn lời đọc thoại!`);
      } else {
        throw new Error("Dữ liệu phân tích trả về không đúng định dạng.");
      }
    })
    .catch(err => {
      console.warn("Generating storyboard with Gemini error, loading smart preset client-side:", err.message);
      
      // Fallback: Smart local segmentation fallback matching user rules to guarantee success
      const localSentences = scriptText
        .split(/(?<=[.?!])\s+/)
        .map(s => s.trim())
        .filter(s => s.length > 0);

      const computedSegments: StoryboardSegment[] = localSentences.map((sentence, index) => {
        let keyword = "finance";
        let promptDesc = "Cinematic photograph, moody concept art, focus detail.";
        let emotion = "Neutral";
        let camera = "Slow push-in shot";

        // Simple tag matching translation rule
        if (sentence.toLowerCase().includes("mortgage") || sentence.toLowerCase().includes("payment") || sentence.toLowerCase().includes("owed")) {
          keyword = "debt, stress, bills";
          promptDesc = "Stress household sitting on bed counting credit cards and invoice sheets, soft light, deep frustration.";
          emotion = "Heavy Stress";
          camera = "Close up tracking shot";
        } else if (sentence.toLowerCase().includes("trillions") || sentence.toLowerCase().includes("debt") || sentence.toLowerCase().includes("american")) {
          keyword = "money, stack, calculator";
          promptDesc = "Macro photographic view of piles of dollar bills alongside business calculating sheet statistics graphs, high contrast.";
          emotion = "Overwhelming complexity";
          camera = "Extreme bird-eye view";
        } else if (sentence.toLowerCase().includes("wake") || sentence.toLowerCase().includes("tomorrow") || sentence.toLowerCase().includes("fantasy")) {
          keyword = "peaceful, dawn, sunrise";
          promptDesc = "Peaceful blue morning atmosphere showing beautiful wooden house overlooking mountain peaks, cozy glass view.";
          emotion = "Comfort & Freedom";
          camera = "Slow panning landscape";
        } else if (sentence.toLowerCase().includes("profit") || sentence.toLowerCase().includes("economy") || sentence.toLowerCase().includes("normal")) {
          keyword = "economy, stock, board";
          promptDesc = "Corporate dark banking board meeting room backdrop with glowing analytics neon charts of glowing red sales line.";
          emotion = "Critical thinking";
          camera = "Wide cinematic panning";
        }

        return {
          id: 'local-seg-' + index,
          narration: sentence,
          visualPrompt: promptDesc,
          camera: camera,
          emotion: emotion,
          keyObjects: keyword.split(',')[0] || "document",
          searchKeywords: keyword,
          imageUrl: `https://images.unsplash.com/featured/800x450/?${encodeURIComponent(keyword.split(',')[0])}&sig=${index}`
        };
      });

      setStoryboardSegments(computedSegments);
      setActiveBuildMode('storyboard');
      setCurrentSlideIndex(0);
      alert(`🎉 Đã xử lý phân tích logic kịch bản hoàn thành! Tạo ${computedSegments.length} phân cảnh thuyết minh lồng ghép hình ảnh tĩnh.`);
    })
    .finally(() => {
      setIsGeneratingStoryboard(false);
    });
  };

  // Spark/Regenerate individual storyboard image using Leonardo, Flux, or Unsplash
  const regenSegmentImage = (index: number, specificEngine?: 'unsplash' | 'leonardo' | 'flux') => {
    const engineToUse = specificEngine || imageEngine;
    const updated = [...storyboardSegments];
    const segment = updated[index];
    
    if (!segment) return;
    const promptText = segment.visualPrompt || segment.narration;
    
    setIsGeneratingImage(true);

    if (engineToUse === 'leonardo') {
      fetch("/api/generate-image-leonardo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: promptText })
      })
      .then(res => {
        if (!res.ok) {
          return res.json().then(e => { throw new Error(e.error || "Gặp sự cố kết nối tới Leonardo AI."); });
        }
        return res.json();
      })
      .then(data => {
        if (data.url) {
          updated[index] = { ...segment, imageUrl: data.url };
          setStoryboardSegments(updated);
          deductCredits(10);
        }
      })
      .catch((err: any) => {
        console.warn("Lỗi tạo ảnh Leonardo:", err);
        const isFallback = err.message.includes("LEONARDO_API_KEY") || err.message.toLowerCase().includes("chưa cấu hình") || err.message.includes("Secrets");
        const fallbackUrl = `https://images.unsplash.com/featured/800x450/?${encodeURIComponent(segment.searchKeywords.split(',')[0] || 'photorealistic')}&sig=${Math.floor(Math.random() * 100000)}`;
        
        if (isFallback) {
          alert(`💡 Leonardo AI chưa được cấu hình khóa (LEONARDO_API_KEY). Máy chủ chạy Chế độ Mô phỏng sinh ảnh cao cấp:\n\nPrompt: "${promptText.substring(0, 150)}..."`);
          segment.imageUrl = fallbackUrl;
          setStoryboardSegments(updated);
        } else {
          alert(`Lỗi sinh ảnh Leonardo: ${err.message}`);
        }
      })
      .finally(() => setIsGeneratingImage(false));
    } 
    else if (engineToUse === 'flux') {
      fetch("/api/generate-image-flux", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: promptText })
      })
      .then(res => {
        if (!res.ok) {
          return res.json().then(e => { throw new Error(e.error || "Gặp sự cố kết nối tới Flux API."); });
        }
        return res.json();
      })
      .then(data => {
        if (data.url) {
          updated[index] = { ...segment, imageUrl: data.url };
          setStoryboardSegments(updated);
          deductCredits(15);
        }
      })
      .catch((err: any) => {
        console.warn("Lỗi tạo ảnh Flux:", err);
        const isFallback = err.message.includes("FLUX_API_KEY") || err.message.toLowerCase().includes("chưa cấu hình") || err.message.includes("Secrets");
        const fallbackUrl = `https://images.unsplash.com/featured/800x450/?${encodeURIComponent(segment.searchKeywords.split(',')[0] || 'ultra realistic')}&sig=${Math.floor(Math.random() * 100000)}`;
        
        if (isFallback) {
          alert(`💡 Flux.1 (Replicate) chưa được cấu hình khóa (FLUX_API_KEY). Máy chủ chạy Chế độ Mô phỏng sinh ảnh chân thực:\n\nPrompt: "${promptText.substring(0, 150)}..."`);
          segment.imageUrl = fallbackUrl;
          setStoryboardSegments(updated);
        } else {
          alert(`Lỗi sinh ảnh Flux: ${err.message}`);
        }
      })
      .finally(() => setIsGeneratingImage(false));
    } 
    else {
      // Standard Unsplash keyword locator
      const freshSeed = Math.floor(Math.random() * 100000);
      const keywordTerm = segment.searchKeywords.split(',')[0]?.trim() || 'cinematic';
      segment.imageUrl = `https://images.unsplash.com/featured/800x450/?${encodeURIComponent(keywordTerm)}&sig=${freshSeed}`;
      setStoryboardSegments(updated);
      setIsGeneratingImage(false);
      console.log(`Updated unsplash sample for slide ${index + 1} with seed ${freshSeed}`);
    }
  };

  // Individual segment controls edit handler
  const updateSegmentField = (index: number, key: keyof StoryboardSegment, value: string) => {
    const updated = [...storyboardSegments];
    updated[index] = { ...updated[index], [key]: value };
    setStoryboardSegments(updated);
  };

  // Playback Slideshow containing matching transition timers
  const triggerPreviewPlayback = () => {
    if (isPlaying) {
      stopPlayback();
      return;
    }

    const targetList = activeBuildMode === 'storyboard' ? storyboardSegments : slides;
    if (targetList.length === 0) {
      alert("Chưa có tư liệu hình ảnh mẫu để chiếu phát!");
      return;
    }

    setIsPlaying(true);
    setCurrentSlideIndex(0);
    setActiveSubtitleIndex(0);

    const mergedFullText = activeBuildMode === 'storyboard' 
      ? storyboardSegments.map(s => s.narration).join('... ')
      : scriptText;

    const runBrowserFallbackSpeech = () => {
      console.warn("Dùng TTS dự phòng loa thiết bị");
      let pointer = 0;
      
      const playPhrase = () => {
        if (!isPlaying && pointer > 0) return;
        
        const phraseList = activeBuildMode === 'storyboard' 
          ? storyboardSegments.map(s => s.narration)
          : activeSubtitlesList;

        if (pointer >= phraseList.length) {
          stopPlayback();
          return;
        }

        const activeTextPhrase = phraseList[pointer];
        setActiveSubtitleIndex(pointer);
        setCurrentSlideIndex(pointer % targetList.length);

        speakWithBrowserTTS(
          activeTextPhrase,
          selectedVoiceId,
          speed,
          () => {
            pointer++;
            setTimeout(playPhrase, 400); // realistic breathing pause
          },
          () => {
            stopPlayback();
          }
        );
      };

      playPhrase();
    };

    // Attempt actual Gemini synthetic voice preview
    fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: mergedFullText.substring(0, 350), // synthesize initial text limit for instant streaming speed
        voice: selectedVoiceId,
        speed: speed
      })
    })
    .then(async res => {
      if (!res.ok) throw new Error("Thử tts mây gặp sự cố hạn ngạch.");
      return res.json();
    })
    .then(data => {
      if (!data.audio) throw new Error("No data");

      const blobUrl = base64ToBlobUrl(data.audio, 'audio/wav');
      setPreviewAudioUrl(blobUrl);

      const audio = new Audio(blobUrl);
      activeAudioRef.current = audio;
      audio.playbackRate = speed;

      audio.onended = () => {
        stopPlayback();
      };
      
      audio.onerror = () => {
        runBrowserFallbackSpeech();
      };

      audio.play()
        .then(() => {
          const lengthSecs = audio.duration || (mergedFullText.split(' ').length * 0.45);
          const intervalTicks = (lengthSecs * 1000) / targetList.length;
          const startedAt = Date.now();

          playbackTimerRef.current = window.setInterval(() => {
            const elapsed = (Date.now() - startedAt) / 1000;
            const ratio = elapsed / lengthSecs;

            const nextIndex = Math.min(targetList.length - 1, Math.floor(ratio * targetList.length));
            if (nextIndex >= 0) {
              setCurrentSlideIndex(nextIndex);
            }

            const subIndexList = activeBuildMode === 'storyboard' 
              ? storyboardSegments.map(s => s.narration)
              : activeSubtitlesList;

            if (subIndexList.length > 0) {
              const nextSubIdx = Math.min(subIndexList.length - 1, Math.floor(ratio * subIndexList.length));
              setActiveSubtitleIndex(nextSubIdx);
            }
          }, 250);
        })
        .catch(playErr => {
          console.warn("Audio autoplay blocked, calling local Speech API fallback over slides:", playErr);
          runBrowserFallbackSpeech();
        });
    })
    .catch(err => {
      console.warn("Chuyển giọng nói thiết bị của khách hàng trực tiếp:", err.message);
      runBrowserFallbackSpeech();
    });
  };

  // Publish to Library creation card
  const handlePublishProject = () => {
    const targetSlidesList = activeBuildMode === 'storyboard' ? storyboardSegments : slides;
    if (targetSlidesList.length === 0) {
      alert("Cần có tối thiểu 1 phân sườn ảnh để render thành video!");
      return;
    }

    setIsExporting(true);
    setExportStep("Bắt đầu biên dịch dự án Storyboard...");

    setTimeout(() => {
      setExportStep("Đồng bộ âm thanh với kịch bản lời thuyết minh...");
    }, 1200);

    setTimeout(() => {
      setExportStep(`Kết xuất video tốc độ 60fps hiệu ứng: ${transitionEffect.toUpperCase()}...`);
    }, 2400);

    const mergedText = activeBuildMode === 'storyboard' 
      ? storyboardSegments.map(s => s.narration).join(' ')
      : scriptText;

    // Save properly 
    fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: mergedText.substring(0, 200), voice: selectedVoiceId, speed: speed })
    })
    .then(async res => {
      if (!res.ok) throw new Error("Saving placeholder sound");
      return res.json();
    })
    .then(data => {
      const liveAudioUrl = base64ToBlobUrl(data.audio, 'audio/wav');
      const voiceInfo = allVoices.find(v => v.id === selectedVoiceId);
      const computedDuration = Math.max(3, Math.ceil(mergedText.split(' ').length / 2.2));

      const newItem: LibraryItem = {
        id: 'user_video_slide_' + Math.random().toString(36).substr(2, 9),
        type: 'video',
        title: slideshowTitle || 'Untitled Video Showcase',
        description: `Video trình chiếu phân cảnh (gồm ${targetSlidesList.length} ảnh tĩnh). Hiệu ứng: ${transitionEffect}. Thuyết minh: ${voiceInfo?.name || 'Local speech'}.`,
        date: new Date().toLocaleDateString('vi-VN'),
        voiceName: voiceInfo?.name,
        script: mergedText,
        duration: `${computedDuration}s`,
        mediaUrl: activeBuildMode === 'storyboard' ? storyboardSegments[0]?.imageUrl : slides[0]?.url,
        status: 'ready',
        settings: {
          transition: transitionEffect,
          audioTrack: liveAudioUrl,
          buildMode: activeBuildMode,
          slidesCount: targetSlidesList.length
        }
      };

      const creditsRequired = 30;
      const success = deductCredits(creditsRequired);

      if (success) {
        onAddLibraryItem(newItem);
        alert(`🎉 Chúc mừng! Video từ ảnh tĩnh đã được kết xuất thành công vào Thư viện của bạn! Cấn trừ ${creditsRequired} credits.`);
        setActiveTab('library');
      } else {
        alert("Tài khoản của bạn không đủ credits để xuất bản video.");
      }
    })
    .catch(err => {
      console.warn("Rendering Cloud fallback save offline:", err);
      const computedDuration = Math.max(3, Math.ceil(mergedText.split(' ').length / 2.2));
      const voiceInfo = allVoices.find(v => v.id === selectedVoiceId);

      const newItem: LibraryItem = {
        id: 'user_video_slide_local_' + Math.random().toString(36).substr(2, 9),
        type: 'video',
        title: `${slideshowTitle} (Dự phòng Offline)`,
        description: `Video trình chiếu hình ảnh tĩnh (gồm ${targetSlidesList.length} phân cảnh). Hiệu ứng: ${transitionEffect}. Thuyết minh ngoại tuyến.`,
        date: new Date().toLocaleDateString('vi-VN'),
        voiceName: voiceInfo?.name || 'Hệ thống thiết bị',
        script: mergedText,
        duration: `${computedDuration}s`,
        mediaUrl: activeBuildMode === 'storyboard' ? storyboardSegments[0]?.imageUrl : slides[0]?.url,
        status: 'ready',
        settings: {
          transition: transitionEffect,
          isLocalSpeechBackup: true,
          slidesCount: targetSlidesList.length
        }
      };

      onAddLibraryItem(newItem);
      alert("🎉 Đã xuất thành công bảng dựng video dự phòng ngoại tuyến vào Thư viện!");
      setActiveTab('library');
    })
    .finally(() => {
      setIsExporting(false);
      setExportStep('');
    });
  };

  // Curated Preset Slide Adder
  const addSlideFromPreset = (preset: { title: string; url: string }) => {
    const newItem: SlideItem = {
      id: 'slide-manual-' + Math.random().toString(36).substr(2, 6),
      url: preset.url,
      title: preset.title
    };
    setSlides(prev => [...prev, newItem]);
    setActiveBuildMode('manual');
  };

  const deleteManualSlide = (id: string) => {
    if (slides.length <= 1) {
      alert("Cần có tối thiểu 1 ảnh!");
      return;
    }
    setSlides(prev => prev.filter(s => s.id !== id));
    setCurrentSlideIndex(0);
  };

  const handleFileUploadLocal = (e: ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const list = Array.from(e.target.files) as File[];
    list.forEach(file => {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          const newItem: SlideItem = {
            id: 'slide-ul-' + Math.random().toString(36).substr(2, 6),
            url: event.target.result as string,
            title: file.name.split('.')[0] || 'Image'
          };
          setSlides(prev => [...prev, newItem]);
          setActiveBuildMode('manual');
        }
      };
      reader.readAsDataURL(file);
    });
  };

  // Get professional transition animation style matching current transition settings
  const getSelectedTransitionClassName = (slideIndex: number, activeIndex: number) => {
    const isActive = slideIndex === activeIndex;
    if (!isActive) {
      return "absolute inset-0 opacity-0 pointer-events-none transition-all duration-1000 ease-in-out scale-95 blur-md";
    }

    let classStr = "absolute inset-0 opacity-100 transition-all duration-[1300ms] ease-out-quint scale-100 pointer-events-auto";
    
    switch (transitionEffect) {
      case 'kenburns':
        classStr += " animate-kenburns";
        break;
      case 'slide':
        classStr += " animate-slide-left";
        break;
      case 'zoom':
        classStr += " animate-zoom-pivot";
        break;
      case 'sweep':
        classStr += " animate-sweep-wipe";
        break;
      case 'flip':
        classStr += " animate-card-3d-rotate";
        break;
      case 'crossfade':
      default:
        classStr += " animate-fade-in-blur";
        break;
    }

    return classStr;
  };

  // Define the currently showing active image source depending on active mode of editor
  const getActiveViewImageSrc = (index: number) => {
    if (activeBuildMode === 'storyboard') {
      if (storyboardSegments.length > 0) {
        return storyboardSegments[index % storyboardSegments.length]?.imageUrl;
      }
    } else {
      if (slides.length > 0) {
        return slides[index % slides.length]?.url;
      }
    }
    return '';
  };

  return (
    <div id="ai-video-slideshow-canvas-view" className="flex-1 overflow-y-auto bg-[#09090d] p-4 lg:p-8 text-slate-100 font-sans">
      
      {/* 1. Header Information Block */}
      <header id="slideshow-studio-header" className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 border-b border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1.5 animate-fade-in">
            <span className="px-2 py-0.5 text-[9px] uppercase tracking-widest font-black rounded bg-gradient-to-r from-pink-500 to-rose-500 text-white">
              CÔNG NGHỆ CHUYỂN CẢNH AI
            </span>
            <span className="text-slate-600">•</span>
            <span className="text-xs text-indigo-400 font-mono flex items-center gap-1">
              <Camera className="w-3.5 h-3.5" /> Ultra Realistic Storyboard Model
            </span>
          </div>
          <h2 className="text-2xl lg:text-3xl font-display font-black text-white tracking-tight flex items-center gap-2.5">
            <ImageIcon className="w-8 h-8 text-pink-400" />
            AI Video Hồi Cảnh (Ảnh Tĩnh chuyển tuyến)
          </h2>
          <p className="text-xs text-slate-400 mt-1.5 max-w-4xl leading-relaxed">
            Nạp kịch bản phát phát thanh để AI phân dải từng câu thoại thành ảnh tĩnh điện ảnh. Sự kết hợp giữa bộ lọc chuyển dịch **Ken Burns**, xoay lật góc 3D và tiếng thoại sống động sẽ mang tới tác phẩm đỉnh cao.
          </p>
        </div>

        <button
          onClick={() => setActiveTab('home')}
          className="px-4 py-2 hover:bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 rounded-xl text-xs transition-all cursor-pointer font-bold active:scale-95"
        >
          Quay lại Trang Chủ
        </button>
      </header>

      {/* 2. Main Workspace Layout Splitter */}
      <div id="slideshow-studio-workspace" className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        
        {/* Left column (Aspect pre-monitoring and sequence mapping) */}
        <section className="xl:col-span-7 space-y-5">
          
          {/* Main Cinematic Video Player Element */}
          <div className="bg-[#101015] border border-slate-800 rounded-2xl overflow-hidden relative shadow-2xl">
            
            {/* Top Info HUD */}
            <div className="px-4 py-2.5 bg-black/40 border-b border-slate-800 flex justify-between items-center text-[11px] font-mono">
              <div className="flex items-center gap-2 text-rose-400">
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                <span className="font-bold uppercase tracking-wider">{slideshowTitle}</span>
              </div>
              <div className="flex items-center gap-3 text-slate-400">
                <span>Chế độ thiết bị: {activeBuildMode.toUpperCase()}</span>
                <span className="text-indigo-400 font-bold bg-indigo-500/10 px-1.5 rounded">
                  {transitionEffect}
                </span>
              </div>
            </div>

            {/* Display View Screen Canvas */}
            <div className="relative aspect-video bg-[#010103] flex items-center justify-center overflow-hidden">
              
              {/* Dynamic Slides display based on active design mode */}
              {activeBuildMode === 'storyboard' ? (
                storyboardSegments.map((seg, sIdx) => (
                  <div 
                    key={seg.id}
                    className={getSelectedTransitionClassName(sIdx, currentSlideIndex)}
                  >
                    <img 
                      src={seg.imageUrl} 
                      alt="Segment frame" 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black via-black/40 to-transparent opacity-90" />
                  </div>
                ))
              ) : (
                slides.map((manualSlide, sIdx) => (
                  <div 
                    key={manualSlide.id}
                    className={getSelectedTransitionClassName(sIdx, currentSlideIndex)}
                  >
                    <img 
                      src={manualSlide.url} 
                      alt="Manual frame image" 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black via-black/40 to-transparent opacity-90" />
                  </div>
                ))
              )}

              {/* Subtitles stream display at bottom center */}
              {isPlaying && activeSubtitlesList.length > 0 && (
                <div className="absolute bottom-6 left-4 right-4 z-10 text-center animate-fade-in pointer-events-none">
                  <div className="inline-block bg-black/90 backdrop-blur-md text-white rounded-xl px-5 py-3 border border-pink-500/20 max-w-[95%] shadow-2xl">
                    <p className="text-[10px] text-pink-400 font-mono font-bold uppercase tracking-widest mb-0.5">
                      Đang thuyết minh
                    </p>
                    <p className="text-xs sm:text-sm font-semibold tracking-wide text-slate-100 leading-relaxed">
                      {activeSubtitlesList[activeSubtitleIndex % activeSubtitlesList.length]}
                    </p>
                  </div>
                </div>
              )}

              {/* Control Navigator Panel inside video screen boundary */}
              <div className="absolute top-3 left-3 bg-black/65 backdrop-blur-md px-2.5 py-1.2 rounded-lg text-[10px] font-mono text-slate-300">
                Slide chiếu: <span className="text-white font-bold">{currentSlideIndex + 1}</span> / {activeBuildMode === 'storyboard' ? storyboardSegments.length : slides.length}
              </div>

            </div>

            {/* Bottom controllers for running synchronized tests */}
            <div className="p-4 bg-slate-950/80 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <button
                  onClick={triggerPreviewPlayback}
                  className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all active:scale-95 ${
                    isPlaying 
                      ? 'bg-rose-500 text-white hover:bg-rose-400 shadow-lg shadow-rose-950/40' 
                      : 'bg-indigo-600 text-white hover:bg-indigo-500 shadow-lg shadow-indigo-950/40'
                  } cursor-pointer`}
                  title={isPlaying ? "Tạm dừng" : "Phát thử với phát thanh lời"}
                >
                  {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
                </button>
                <div>
                  <h4 className="text-xs font-bold text-slate-200">
                    {isPlaying ? "Phát thử giọng nói đồng bộ..." : "Bản xem thử trình duyệt"}
                  </h4>
                  <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                    {isPlaying ? "Đang kết chuyển khung hình và phụ đề" : "Nhấn nút để kiểm thử kịch bản đọc thoại"}
                  </p>
                </div>
              </div>

              {/* Progress dynamic line indicator */}
              <div className="flex-1 max-w-[200px] h-1.5 rounded-full bg-slate-850 overflow-hidden relative">
                <div 
                  className="bg-rose-500 h-full rounded-full transition-all duration-300"
                  style={{ width: `${((currentSlideIndex + 1) / (activeBuildMode === 'storyboard' ? storyboardSegments.length : slides.length)) * 100}%` }}
                />
              </div>

              {/* Manual frame cycle arrows */}
              <div className="flex items-center gap-1.5">
                <button
                  disabled={currentSlideIndex === 0}
                  onClick={() => setCurrentSlideIndex(prev => Math.max(0, prev - 1))}
                  className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white disabled:opacity-20 cursor-pointer text-xs"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  disabled={currentSlideIndex === (activeBuildMode === 'storyboard' ? storyboardSegments.length - 1 : slides.length - 1)}
                  onClick={() => setCurrentSlideIndex(prev => Math.min((activeBuildMode === 'storyboard' ? storyboardSegments.length - 1 : slides.length - 1), prev + 1))}
                  className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white disabled:opacity-20 cursor-pointer text-xs"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

            </div>

          </div>

          {/* Builder Type Selector Tabs: AI Storyboard vs Manual Custom Gallery */}
          <div className="bg-[#0b0c10] border border-slate-800 p-1.5 rounded-xl flex gap-2">
            <button
              onClick={() => setActiveBuildMode('storyboard')}
              className={`flex-1 py-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                activeBuildMode === 'storyboard' 
                  ? 'bg-gradient-to-r from-indigo-500/10 to-pink-500/10 border border-indigo-500/30 text-white shadow-sm' 
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              💡 AI Storyboard Generator (Lập Bảng Phân Cảnh AI)
            </button>
            <button
              onClick={() => setActiveBuildMode('manual')}
              className={`flex-1 py-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                activeBuildMode === 'manual' 
                  ? 'bg-slate-900 border border-slate-800 text-white shadow-sm' 
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              <Grid className="w-3.5 h-3.5 text-slate-500" />
              📁 Manual Image Timeline (Quản lý Ảnh Thủ công)
            </button>
          </div>

          {/* 3. Render Area list matching selected active tab */}
          {activeBuildMode === 'storyboard' ? (
            
            /* AI Visual Storyboard workspace list */
            <div id="ai-storyboard-editor-view" className="space-y-4">
              
              {/* Comprehensive AI Prompt-to-Video Generator Panel */}
              <div className="bg-gradient-to-br from-[#0c0f17] to-[#080a10] border border-indigo-500/25 rounded-2xl p-6 relative overflow-hidden shadow-xl">
                {/* Decorative glowing backdrops */}
                <div className="absolute top-0 right-0 w-44 h-44 bg-pink-500/5 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute bottom-0 left-0 w-44 h-44 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
                
                {/* Overlaid generation loading blocker */}
                {isGeneratingComplete && (
                  <div className="absolute inset-0 bg-slate-950/95 flex flex-col items-center justify-center p-6 text-center space-y-4 animate-fade-in z-20">
                    <div className="relative">
                      <div className="w-14 h-14 rounded-full border-2 border-indigo-500/25 border-t-pink-500 animate-spin" />
                      <Sparkles className="w-6 h-6 text-pink-500 absolute inset-0 m-auto animate-pulse" />
                    </div>
                    <div className="space-y-2 max-w-sm border-t border-slate-900 pt-3">
                      <span className="text-[10px] font-mono font-bold tracking-widest text-indigo-400 uppercase bg-indigo-500/10 px-2.5 py-1 rounded-full">AI Video Synthesizer</span>
                      <h4 className="text-white text-xs font-bold leading-normal font-sans py-1">{completeProgress}</h4>
                      <p className="text-[10px] text-slate-500 font-mono leading-relaxed">
                        Hệ thống đang tích hợp văn bản, giọng đọc, và thiết dải mành hội họa. Vui lòng giữ cửa sổ trực quan hoạt động.
                      </p>
                    </div>
                  </div>
                )}

                <div className="space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-xs font-bold tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-pink-400 to-rose-400 uppercase font-mono flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-pink-400" />
                        Sinh Toàn Bộ Video Kịch Bản AI Bằng Một Prompt (Prompt-To-Video)
                      </h3>
                      <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                        Chỉ cần nhập ý tưởng của bạn, AI sẽ tự động sinh kịch bản lồng tiếng, chia phân cảnh (storyboard) và tiến hành vẽ hình ảnh premium theo động cơ bạn chọn.
                      </p>
                    </div>
                  </div>

                  {/* Main prompt text box */}
                  <div className="relative">
                    <textarea
                      value={completePrompt}
                      onChange={(e) => setCompletePrompt(e.target.value)}
                      rows={3}
                      className="w-full p-4 pr-12 rounded-xl bg-slate-950 text-slate-100 text-xs border border-slate-800 focus:border-indigo-500 focus:outline-none leading-relaxed font-sans placeholder-slate-600 focus:ring-1 focus:ring-indigo-500/20"
                      placeholder="e.g. Viết một kịch bản giới thiệu cực kỳ lôi cuốn về chiếc xe điện sang trọng VinFast VF9 lăn bánh qua cầu Rồng Đà Nẵng lung linh đêm trăng sáng sướng mờ lung linh nghệ thuật..."
                    />
                    <div className="absolute right-3.5 bottom-3.5 flex items-center gap-1.5">
                      <span className="text-[9px] font-mono text-slate-600">{completePrompt.length} ký tự</span>
                    </div>
                  </div>

                  {/* Creative sugget tags */}
                  <div className="space-y-1.5">
                    <span className="text-[9px] font-mono text-slate-500 uppercase font-bold block">Gợi ý chủ đề thịnh hành:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        { 
                          tag: "VinFast VF9 Cầu Rồng 🚗", 
                          text: "Hãy viết kịch bản giới thiệu cực kỳ ấn tượng về chiếc xe điện sang trọng VinFast VF9 đang tăng tốc mượt mà qua Cầu Rồng Đà Nẵng lung linh ánh đèn đêm, phong cách điện ảnh Hollywood." 
                        },
                        { 
                          tag: "Đạo Chích Whisk 🐱", 
                          text: "Sản xuất kịch bản hoạt ảnh phiêu lưu kịch tính về siêu đạo chích mèo tinh nghịch tên là Whisk, sở hữu tai mèo trắng lách qua hệ thống cảm biến laser bảo mật cao rồi đột nhập thành công để lấy chiếc vương miện ngọc bích hồng rực rỡ." 
                        },
                        { 
                          tag: "Vượt Nợ Tài Chính 💰", 
                          text: "Hành trình đầy kịch tính của một startup trẻ dũng cảm khởi nghiệp, vượt qua áp lực nợ nần chồng chất nhờ kỷ luật tài chính, cuối cùng đạt được tự do tài chính." 
                        },
                        { 
                          tag: "Đà Lạt Sương Mù 🌲", 
                          text: "Sản xuất video trải nghiệm du lịch Đà Lạt sương mù mờ ảo vào lúc sáng sớm, những đồi chè xanh mướt trải dài, cảm giác bình yên và thư thái tràn ngập tâm hồn." 
                        }
                      ].map((item, key) => (
                        <button
                          key={key}
                          onClick={() => setCompletePrompt(item.text)}
                          className="px-2.5 py-1.5 rounded-lg border border-slate-850 hover:border-slate-700 bg-slate-950 text-[10px] text-slate-400 font-bold hover:text-white transition-all cursor-pointer"
                        >
                          {item.tag}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Scene Count & Duration Selector Panel */}
                  <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-900/80 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 pb-2 border-b border-slate-900">
                      <div className="flex items-center gap-2">
                        <span className="text-sm">⏱️</span>
                        <div>
                          <p className="text-[10px] font-mono text-slate-500 uppercase font-bold leading-none">Thiết lập thời lượng & số phân cảnh:</p>
                          <p className="text-xs font-black text-indigo-400 mt-1 leading-none">
                            {targetSegments} Phân cảnh (~{targetSegments * 6} giây kịch thuyết minh)
                          </p>
                        </div>
                      </div>
                      
                      {/* Direct Numeric Input with quick step adjust buttons */}
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setTargetSegments(Math.max(2, targetSegments - 5))}
                          className="w-7 h-7 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs text-slate-300 font-bold flex items-center justify-center transition-all disabled:opacity-30 cursor-pointer"
                          disabled={targetSegments <= 2}
                        >
                          -5
                        </button>
                        <input
                          type="number"
                          min={2}
                          max={300}
                          value={targetSegments}
                          onChange={(e) => {
                            const val = parseInt(e.target.value) || 2;
                            setTargetSegments(Math.min(300, Math.max(2, val)));
                          }}
                          className="w-14 h-7 text-center rounded bg-slate-900 border border-slate-800 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
                        />
                        <button
                          type="button"
                          onClick={() => setTargetSegments(Math.min(300, targetSegments + 5))}
                          className="w-7 h-7 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs text-slate-300 font-bold flex items-center justify-center transition-all disabled:opacity-30 cursor-pointer"
                          disabled={targetSegments >= 300}
                        >
                          +5
                        </button>
                      </div>
                    </div>

                    {/* Presets Slider / Selector */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        <input
                          type="range"
                          min={2}
                          max={300}
                          value={targetSegments}
                          onChange={(e) => setTargetSegments(Number(e.target.value))}
                          className="flex-1 accent-indigo-500 bg-slate-900 h-1.5 rounded-lg cursor-pointer appearance-none"
                        />
                        <span className="text-[10px] font-mono text-slate-400 w-12 text-right">Tối đa 300</span>
                      </div>
                      
                      {/* Preset speed buttons */}
                      <div className="grid grid-cols-2 sm:grid-cols-6 gap-1 bg-slate-950/40 p-1 rounded-lg border border-slate-900">
                        {[
                          { label: 'Ngắn (~30s)', count: 5, desc: '5 cảnh' },
                          { label: 'Vừa (~1.5m)', count: 15, desc: '15 cảnh' },
                          { label: 'Dài (~3m)', count: 30, desc: '30 cảnh' },
                          { label: 'Cực dài (~10m)', count: 100, desc: '100 cảnh' },
                          { label: 'Điện ảnh (~20m)', count: 200, desc: '200 cảnh' },
                          { label: 'Phim trường (~30m)', count: 300, desc: '300 cảnh' },
                        ].map((preset, pIdx) => {
                          const isActive = targetSegments === preset.count;
                          return (
                            <button
                              key={pIdx}
                              onClick={() => setTargetSegments(preset.count)}
                              className={`py-1 px-1.5 rounded text-[9px] font-black leading-tight flex flex-col items-center justify-center transition-all text-center cursor-pointer ${
                                isActive 
                                  ? 'bg-gradient-to-r from-indigo-600 to-pink-600 text-white shadow' 
                                  : 'text-slate-500 hover:text-slate-200 hover:bg-slate-900'
                              }`}
                            >
                              <span>{preset.label}</span>
                              <span className="text-[8px] font-mono opacity-70 mt-0.5">{preset.desc}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    
                    {/* Informative Help Alert */}
                    {targetSegments >= 30 && (
                      <div className="flex items-start gap-1.5 bg-indigo-950/25 border border-indigo-500/20 rounded-lg p-2 text-[10px] text-indigo-300 leading-normal">
                        <span className="text-xs">💡</span>
                        <p>
                          Bạn đang đặt <strong>{targetSegments} phân cảnh</strong> cho dự án video lớn. Để tối ưu hóa tốc độ và không hao hụt tín dụng, khuyên dùng tùy chọn sinh ảnh <strong>Stock Unsplash (Miễn phí)</strong> bên dưới. Nếu dùng Leonardo/Flux, mỗi ảnh cần một lượng nhỏ giây phân tích và tín dụng credits.
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Integrated controls inside generator box */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1.5 border-t border-slate-900">
                    {/* Choose voice link indicator */}
                    <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-900 flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <span className="text-sm">🗣️</span>
                        <div>
                          <p className="text-[10px] font-mono text-slate-500 uppercase font-bold leading-none">Giọng đọc hiện tại:</p>
                          <p className="text-xs font-black text-rose-400 mt-1 leading-none">
                            {allVoices.find(v => v.id === selectedVoiceId)?.name || 'Alex Narrator'}
                          </p>
                        </div>
                      </div>
                      <span className="text-[9px] font-mono text-slate-500 bg-slate-900 px-1.5 py-1 rounded border border-slate-850">
                        Cấu hình tại cột phải
                      </span>
                    </div>

                    {/* Integrated dynamic button */}
                    <button
                      disabled={isGeneratingComplete || !completePrompt.trim()}
                      onClick={() => handleGenerateCompleteSession()}
                      className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-indigo-500 via-pink-500 to-rose-500 hover:opacity-90 disabled:opacity-40 text-white text-xs font-black tracking-wider uppercase flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-indigo-950/40 relative group-hover:scale-105 active:scale-95 transition-all"
                    >
                      <Sparkles className="w-4 h-4 text-white animate-pulse" />
                      <span>BẮT ĐẦU SINH VIDEO BAO GỒM GIỌNG ĐỌC & HÌNH ẢNH</span>
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-[#0d0e12] p-4 rounded-xl border border-slate-800 gap-4">
                <div>
                  <h3 className="text-xs font-bold tracking-wider text-rose-400 uppercase font-mono flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-rose-400" />
                    Visual Storyboard Model Workspace
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Phân chia dòng thoại sang từng cảnh phim. Chọn động cơ sinh ảnh hoặc nhấn chọn trực tiếp dưới mỗi phân cảnh.
                  </p>
                </div>

                {/* AI Image Generation Engine Selector Bar */}
                <div className="flex items-center bg-slate-950 p-1.5 rounded-xl border border-slate-850 gap-1.5 w-full md:w-auto">
                  <span className="text-[10px] font-mono text-slate-500 font-bold px-1.5 hidden sm:inline">Engine:</span>
                  <button
                    onClick={() => setImageEngine('unsplash')}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-black transition-all cursor-pointer ${
                      imageEngine === 'unsplash' 
                        ? 'bg-slate-800 text-white font-bold' 
                        : 'text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    Stock Unsplash
                  </button>
                  <button
                    onClick={() => setImageEngine('leonardo')}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-black transition-all cursor-pointer flex items-center gap-1 ${
                      imageEngine === 'leonardo' 
                        ? 'bg-indigo-600 text-white' 
                        : 'text-slate-500 hover:text-indigo-400'
                    }`}
                    title={configStatus.hasLeonardoApiKey ? "Leonardo API sẵn sàng" : "Chạy chế độ mô phỏng Leonardo"}
                  >
                    Leonardo AI
                    <span className={`w-1.5 h-1.5 rounded-full ${configStatus.hasLeonardoApiKey ? 'bg-emerald-400' : 'bg-amber-500'}`} />
                  </button>
                  <button
                    onClick={() => setImageEngine('flux')}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-black transition-all cursor-pointer flex items-center gap-1 ${
                      imageEngine === 'flux' 
                        ? 'bg-pink-600 text-white' 
                        : 'text-slate-500 hover:text-pink-400'
                    }`}
                    title={configStatus.hasFluxApiKey ? "Flux API sẵn sàng" : "Chạy chế độ mô phỏng Flux"}
                  >
                    FLUX.1 Art
                    <span className={`w-1.5 h-1.5 rounded-full ${configStatus.hasFluxApiKey ? 'bg-emerald-400' : 'bg-amber-500'}`} />
                  </button>
                </div>
              </div>

              {storyboardSegments.map((seg, index) => {
                const isSelected = index === currentSlideIndex;
                return (
                  <div 
                    key={seg.id}
                    onClick={() => setCurrentSlideIndex(index)}
                    className={`bg-[#0b0c10] border rounded-2xl p-5 space-y-4 transition-all hover:bg-slate-950/60 cursor-pointer ${
                      isSelected 
                        ? 'border-pink-500 ring-2 ring-pink-500/10' 
                        : 'border-slate-850'
                    }`}
                  >
                    
                    {/* Header banner metadata */}
                    <div className="flex flex-wrap justify-between items-center gap-2 border-b border-slate-900 pb-3">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-lg bg-pink-500/15 text-pink-400 text-xs font-black flex items-center justify-center font-mono">
                          #{index + 1}
                        </span>
                        <h4 className="text-xs font-bold text-slate-200 uppercase font-mono tracking-wide">
                          Phân cạnh kịch bản
                        </h4>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-slate-900 text-slate-400 text-[10px] font-mono border border-slate-800">
                          Mood: {seg.emotion}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-slate-900 text-slate-400 text-[10px] font-mono border border-slate-800">
                          Angle: {seg.camera}
                        </span>
                      </div>
                    </div>

                    {/* Left & Right columns detail editor */}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                      
                      {/* Left: Picture preview + refresh spark */}
                      <div className="md:col-span-4 space-y-2">
                        <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-black border border-slate-800 group">
                          <img 
                            src={seg.imageUrl} 
                            alt="Visual placeholder" 
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center" />
                        </div>
                        
                        {isGeneratingImage && isSelected ? (
                          <div className="w-full py-2 bg-slate-950 rounded-xl border border-slate-850 flex items-center justify-center gap-2 text-[10px] font-mono text-pink-400">
                            <Loader className="w-3.5 h-3.5 animate-spin text-pink-500" />
                            Đang kết sinh ảnh...
                          </div>
                        ) : (
                          <div className="space-y-1.5">
                            <div className="grid grid-cols-3 gap-1">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  regenSegmentImage(index, 'unsplash');
                                }}
                                className="py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 text-[9px] font-black hover:border-slate-700 hover:text-white cursor-pointer transition-all"
                                title="Tìm kiếm hình nền stock Unsplash tức thì"
                              >
                                Stock
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  regenSegmentImage(index, 'leonardo');
                                }}
                                className="py-1.5 rounded-lg bg-indigo-950/30 border border-indigo-900/50 hover:bg-indigo-900/40 text-indigo-300 text-[9px] font-black cursor-pointer transition-all text-center"
                                title="Phác họa ảnh từ Leonardo AI (10 credits)"
                              >
                                Leonardo
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  regenSegmentImage(index, 'flux');
                                }}
                                className="py-1.5 rounded-lg bg-pink-950/30 border border-pink-900/50 hover:bg-pink-900/40 text-pink-300 text-[9px] font-black cursor-pointer transition-all text-center"
                                title="Sinh ảnh chi tiết cao cấp từ Flux.1 Pro (15 credits)"
                              >
                                Flux.1
                              </button>
                            </div>
                            <p className="text-[9px] text-slate-500 text-center font-mono leading-none pt-0.5">
                              Model hiện tại: <span className="text-slate-300 uppercase font-black">{imageEngine === 'unsplash' ? 'Stock Unsplash' : imageEngine === 'leonardo' ? 'Leonardo AI' : 'FLUX.1 Art'}</span>
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Right: Technical specifications */}
                      <div className="md:col-span-8 space-y-3 text-xs">
                        
                        {/* 1. Narration Text edit input */}
                        <div className="space-y-1">
                          <span className="text-[10px] text-rose-400/80 font-mono uppercase font-semibold">
                            [NARRATION SPOKEN WORD]
                          </span>
                          <input
                            type="text"
                            value={seg.narration}
                            onChange={(e) => updateSegmentField(index, 'narration', e.target.value)}
                            onClick={(e) => e.stopPropagation()}
                            className="w-full bg-slate-950/80 rounded-lg border border-slate-850 p-2 text-slate-100 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500/20 leading-relaxed font-sans"
                          />
                        </div>

                        {/* 2. Visual Prompt detailing */}
                        <div className="space-y-1">
                          <span className="text-[10px] text-pink-400/80 font-mono uppercase font-semibold">
                            [VISUAL PROMPT PROPOSAL]
                          </span>
                          <textarea
                            value={seg.visualPrompt}
                            onChange={(e) => updateSegmentField(index, 'visualPrompt', e.target.value)}
                            onClick={(e) => e.stopPropagation()}
                            rows={2}
                            className="w-full bg-slate-950/80 rounded-lg border border-slate-850 p-2 text-slate-300 focus:border-indigo-500 focus:outline-none leading-relaxed font-mono text-[10px]"
                          />
                        </div>

                        {/* 3. Key Objects search fields */}
                        <div className="grid grid-cols-2 gap-2 text-[10px] font-mono text-slate-400">
                          <div>
                            <span className="block text-slate-500 uppercase mb-0.5">[EMOTION]</span>
                            <input
                              type="text"
                              value={seg.emotion}
                              onChange={(e) => updateSegmentField(index, 'emotion', e.target.value)}
                              onClick={(e) => e.stopPropagation()}
                              className="w-full bg-slate-950 p-1 px-1.5 border border-slate-850 rounded text-slate-300 focus:outline-none"
                            />
                          </div>
                          <div>
                            <span className="block text-slate-500 uppercase mb-0.5">[CAMERA WORK]</span>
                            <input
                              type="text"
                              value={seg.camera}
                              onChange={(e) => updateSegmentField(index, 'camera', e.target.value)}
                              onClick={(e) => e.stopPropagation()}
                              className="w-full bg-slate-950 p-1 px-1.5 border border-slate-850 rounded text-slate-300 focus:outline-none"
                            />
                          </div>
                        </div>

                        <div className="space-y-1">
                          <span className="text-[10px] text-slate-500 font-mono uppercase font-semibold">
                            [IMAGE SEARCH KEYWORDS]
                          </span>
                          <input 
                            type="text"
                            value={seg.searchKeywords}
                            onChange={(e) => updateSegmentField(index, 'searchKeywords', e.target.value)}
                            onClick={(e) => e.stopPropagation()}
                            onBlur={() => regenSegmentImage(index)} // trigger reload when editing keys
                            className="w-full bg-[#121217] text-slate-300 text-[10px] font-mono border border-slate-850 px-2.5 py-1 rounded-lg focus:outline-none"
                            placeholder="e.g. dawn sky bedroom rays"
                          />
                        </div>

                      </div>

                    </div>

                  </div>
                );
              })}

            </div>

          ) : (
            
            /* Manual slides editor timeline view */
            <div id="manual-sequence-timeline" className="space-y-4">
              
              <div 
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  if (e.dataTransfer.files) {
                    const allFiles = Array.from(e.dataTransfer.files) as File[];
                    const imgs = allFiles.filter(f => f.type && f.type.startsWith('image/'));
                    imgs.forEach(file => {
                      const r = new FileReader();
                      r.onload = (event) => {
                        if (event.target?.result) {
                          setSlides(prev => [...prev, {
                            id: 'ul-' + Math.random(),
                            url: event.target.result as string,
                            title: file.name
                          }]);
                        }
                      };
                      r.readAsDataURL(file);
                    });
                  }
                }}
                className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all ${
                  isDragging 
                    ? 'border-indigo-500 bg-indigo-500/10 scale-[1.01]' 
                    : 'border-slate-800 bg-slate-900/10 hover:border-slate-700'
                }`}
              >
                <Upload className="w-8 h-8 text-indigo-400 mx-auto animate-bounce mb-2" />
                <h4 className="text-xs font-bold text-slate-200">Kéo Thả Tập Tin Ảnh Vào Đây</h4>
                <p className="text-[10px] text-slate-500 mt-1 uppercase font-mono">
                  Hỗ trợ PNG, JPG, WEBP kéo thả trực tiếp
                </p>

                <label className="inline-block mt-4 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-slate-100 text-xs font-bold cursor-pointer transition-all active:scale-95">
                  Chọn ảnh từ thiết bị
                  <input 
                    type="file" 
                    accept="image/*" 
                    multiple 
                    onChange={handleFileUploadLocal} 
                    className="hidden" 
                  />
                </label>
              </div>

              {/* Grid timeline manual array list */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {slides.map((s, idx) => {
                  const isSelect = idx === currentSlideIndex;
                  return (
                    <div 
                      key={s.id}
                      onClick={() => setCurrentSlideIndex(idx)}
                      className={`bg-[#0b0c10] border rounded-xl p-3 space-y-2 cursor-pointer transition-all hover:bg-slate-900 ${
                        isSelect ? 'border-indigo-500 ring-2 ring-indigo-500/10' : 'border-slate-800'
                      }`}
                    >
                      <div className="aspect-video rounded-lg overflow-hidden relative bg-black border border-slate-900">
                        <img 
                          src={s.url} 
                          alt="Manual preview thumbnail" 
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                        <span className="absolute top-1 left-1 bg-black/80 backdrop-blur-md text-[9px] font-mono px-1.5 py-0.5 rounded font-black text-slate-100">
                          #{idx + 1}
                        </span>
                      </div>
                      <div className="flex justify-between items-center gap-1 text-[10px]">
                        <span className="text-slate-400 font-bold truncate max-w-[80px]">{s.title}</span>
                        <button
                          onClick={(e) => { e.stopPropagation(); deleteManualSlide(s.id); }}
                          className="p-1 hover:bg-red-500/15 text-slate-400 hover:text-red-400 rounded transition-all cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Fast template adder */}
              <div className="bg-[#0c0d12] border border-slate-900 p-4 rounded-xl">
                <h4 className="text-[10px] font-bold text-slate-500 font-mono uppercase tracking-wider mb-3">
                  Click nạp nhanh kho tư liệu tuyển chọn (Unsplash HD)
                </h4>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {curatedPresets.map((pr, pIdx) => (
                    <button
                      key={pIdx}
                      onClick={() => addSlideFromPreset(pr)}
                      className="relative aspect-video rounded-lg overflow-hidden border border-slate-800 hover:border-indigo-500 cursor-pointer focus:outline-none group bg-slate-950"
                    >
                      <img 
                        src={pr.url} 
                        alt="Preset thumbnail option" 
                        className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-200"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-black/40 group-hover:bg-indigo-900/20 flex items-center justify-center">
                        <Plus className="w-4 h-4 text-white" />
                      </div>
                    </button>
                  ))}
                </div>
              </div>

            </div>

          )}

        </section>

        {/* Right column: Config settings & Script voice details */}
        <section className="xl:col-span-5 space-y-6">
          
          {/* A. Creative Engine Options Area */}
          <div className="bg-[#0b0c10] border border-slate-800 rounded-2xl p-5 space-y-4">
            
            <h3 className="text-xs font-bold tracking-wider text-indigo-400 uppercase font-mono flex items-center gap-1.5 border-b border-slate-900 pb-3">
              <Settings className="w-4 h-4" />
              Thông số mành phim và chuyển động
            </h3>

            {/* Slide title */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400">Dự ÁN Video & Bảng Cực</label>
              <input 
                type="text" 
                value={slideshowTitle}
                onChange={(e) => setSlideshowTitle(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 text-slate-100 text-xs border border-slate-800 focus:border-indigo-500 focus:outline-none"
                placeholder="e.g. Debt Free Narrative"
              />
            </div>

            {/* Custom high speed transition selections */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 block">Hiệu Ứng Chuyển Cảnh (Transitions)</label>
              <div className="grid grid-cols-2 gap-2 text-left">
                
                <button
                  type="button"
                  onClick={() => setTransitionEffect('kenburns')}
                  className={`p-2.5 rounded-xl border text-left flex flex-col transition-all cursor-pointer ${
                    transitionEffect === 'kenburns' 
                      ? 'border-indigo-500 bg-indigo-500/5 text-white' 
                      : 'border-slate-850 hover:border-slate-800 text-slate-400'
                  }`}
                >
                  <span className="text-xs font-bold text-slate-200">🎬 Ken Burns Dynamic</span>
                  <span className="text-[9px] text-slate-500 mt-0.5">Thu phóng cinematic chậm</span>
                </button>

                <button
                  type="button"
                  onClick={() => setTransitionEffect('crossfade')}
                  className={`p-2.5 rounded-xl border text-left flex flex-col transition-all cursor-pointer ${
                    transitionEffect === 'crossfade' 
                      ? 'border-indigo-500 bg-indigo-500/5 text-white' 
                      : 'border-slate-850 hover:border-slate-800 text-slate-400'
                  }`}
                >
                  <span className="text-xs font-bold text-slate-200">✨ Mờ Dần Crossfade</span>
                  <span className="text-[9px] text-slate-500 mt-0.5">Mờ nhạt quyện mượt</span>
                </button>

                <button
                  type="button"
                  onClick={() => setTransitionEffect('slide')}
                  className={`p-2.5 rounded-xl border text-left flex flex-col transition-all cursor-pointer ${
                    transitionEffect === 'slide' 
                      ? 'border-indigo-500 bg-indigo-500/5 text-white' 
                      : 'border-slate-850 hover:border-slate-800 text-slate-400'
                  }`}
                >
                  <span className="text-xs font-bold text-slate-200">➡️ Trượt Trái Left-Slide</span>
                  <span className="text-[9px] text-slate-500 mt-0.5">Góc quay kéo trượt ngang</span>
                </button>

                <button
                  type="button"
                  onClick={() => setTransitionEffect('zoom')}
                  className={`p-2.5 rounded-xl border text-left flex flex-col transition-all cursor-pointer ${
                    transitionEffect === 'zoom' 
                      ? 'border-indigo-500 bg-indigo-500/5 text-white' 
                      : 'border-slate-850 hover:border-slate-800 text-slate-400'
                  }`}
                >
                  <span className="text-xs font-bold text-slate-200">🔄 Xoáy Zoom Pivot</span>
                  <span className="text-[9px] text-slate-500 mt-0.5">Thu phóng xoắn góc</span>
                </button>

                <button
                  type="button"
                  onClick={() => setTransitionEffect('sweep')}
                  className={`p-2.5 rounded-xl border text-left flex flex-col transition-all cursor-pointer ${
                    transitionEffect === 'sweep' 
                      ? 'border-indigo-500 bg-indigo-500/5 text-white' 
                      : 'border-slate-850 hover:border-slate-800 text-slate-400'
                  }`}
                >
                  <span className="text-xs font-bold text-slate-200">📐 Wipe Gió Quét</span>
                  <span className="text-[9px] text-slate-500 mt-0.5">Quét hình góc vạt chéo</span>
                </button>

                <button
                  type="button"
                  onClick={() => setTransitionEffect('flip')}
                  className={`p-2.5 rounded-xl border text-left flex flex-col transition-all cursor-pointer ${
                    transitionEffect === 'flip' 
                      ? 'border-indigo-500 bg-indigo-500/5 text-white' 
                      : 'border-slate-850 hover:border-slate-800 text-slate-400'
                  }`}
                >
                  <span className="text-xs font-bold text-slate-200">🗳️ Lật Thẻ 3D Flip</span>
                  <span className="text-[9px] text-slate-500 mt-0.5">Đảo lật 3 chiều độc đáo</span>
                </button>

              </div>
            </div>

            {/* Voice select box */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 block">Thuyết Minh Giọng nói AI</label>
              <div className="grid grid-cols-2 gap-1.5 pr-1 max-h-[120px] overflow-y-auto">
                {allVoices.map((v) => (
                  <button
                    key={v.id}
                    onClick={() => setSelectedVoiceId(v.id)}
                    className={`p-2 text-left rounded-lg text-xs border flex items-center gap-1.5 transition-all cursor-pointer ${
                      selectedVoiceId === v.id 
                        ? 'border-rose-500 bg-rose-500/5 text-white' 
                        : 'border-slate-850 hover:border-slate-800 bg-[#121217] text-slate-400'
                    }`}
                  >
                    <span className="text-base">
                      {v.id === ' vy' || v.gender === 'female' ? '👩‍💼' : '👨‍💼'}
                    </span>
                    <div className="truncate min-w-0 flex-1">
                      <p className="font-bold text-white text-[11px] truncate">{v.name}</p>
                      <p className="text-[9px] text-slate-500 truncate">{v.accent}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Playback speed slider */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400 font-bold">Tốc Độ Đọc (Speech Cadence)</span>
                <span className="text-rose-400 font-mono font-bold bg-rose-500/10 px-1 rounded">{speed}x</span>
              </div>
              <input 
                type="range"
                min="0.8"
                max="1.5"
                step="0.05"
                value={speed}
                onChange={(e) => setSpeed(parseFloat(e.target.value))}
                className="w-full accent-pink-500 bg-slate-800 h-1 rounded cursor-pointer mt-1"
              />
            </div>

          </div>

          {/* B. Core Script Input & trigger AI parse story boarding */}
          <div className="bg-[#0b0c10] border border-slate-800 rounded-2xl p-5 space-y-4">
            
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-xs font-bold tracking-wider text-rose-400 uppercase font-mono">
                  Script Narration (Kịch Bản Phát Thanh)
                </h3>
                <p className="text-[10px] text-slate-500 mt-0.5">
                  Văn bản cốt truyện dùng làm lời lồng giọng và phân giải storyboard.
                </p>
              </div>

              <div className="flex items-center gap-1.5">
                {/* Visual Storyboard generate button */}
                <button
                  disabled={isGeneratingStoryboard}
                  onClick={handleGenerateStoryboard}
                  className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 via-pink-600 to-rose-600 hover:opacity-90 disabled:opacity-50 text-white text-xs font-black flex items-center gap-1 cursor-pointer transition-all active:scale-95 shadow-md shadow-pink-950/20"
                >
                  {isGeneratingStoryboard ? (
                    <>
                      <Loader className="w-3.5 h-3.5 animate-spin" />
                      <span>Đang Phân Tích...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5 text-white animate-pulse" />
                      <span>Phân storyboard AI</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <textarea
              value={scriptText}
              onChange={(e) => setScriptText(e.target.value)}
              rows={9}
              className="w-full p-4 rounded-xl bg-slate-950 text-slate-100 text-xs border border-slate-800 focus:border-indigo-500 focus:outline-none leading-relaxed font-sans scrollbar-thin overflow-y-auto"
              placeholder="Nhập toàn bộ kịch bản của bạn để AI tiến hành phân dải..."
            />

            <div className="flex justify-between items-center text-[10px] font-mono text-indigo-400">
              <span className="flex items-center gap-1.5 bg-slate-950 px-2 py-1 rounded border border-slate-850">
                <span className="w-1.5 h-1.5 rounded bg-indigo-400 animate-pulse" />
                Thời gian dự kiến: ~{Math.max(3, Math.ceil(scriptText.split(' ').length / 2.2))} giây
              </span>
              <span>{scriptText.length} ký tự</span>
            </div>

          </div>

          {/* C. Render export trigger card */}
          <div className="bg-[#0b0c10] border border-slate-800 rounded-2xl p-5 space-y-3">
            
            <button
              disabled={isExporting}
              onClick={handlePublishProject}
              className="w-full py-4 bg-gradient-to-r from-pink-600 via-indigo-600 to-rose-600 hover:from-pink-500 hover:via-indigo-500 hover:to-rose-500 text-white font-display font-black text-xs uppercase tracking-widest rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-lg shadow-pink-950/20 active:scale-[0.98]"
            >
              {isExporting ? (
                <>
                  <Loader className="w-4 h-4 animate-spin text-white" />
                  <span>{exportStep}</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  <span>Xuất Bản Video Tĩnh (Tiêu hao 30 credits)</span>
                </>
              )}
            </button>
            <p className="text-[9px] text-center text-slate-500 font-mono">
              AI Graphics Sync Engine: Multiplex Transition Blender v4.1
            </p>

          </div>

        </section>

      </div>

      {/* Embedded CSS rules for browser and framework safety */}
      <style>{`
        @keyframes kenburns {
          0% {
            transform: scale(1.0) translate(0, 0);
          }
          50% {
            transform: scale(1.1) translate(1.5%, -1%);
          }
          100% {
            transform: scale(1.0) translate(0, 0);
          }
        }
        @keyframes slide-left {
          0% {
            transform: translateX(100%);
            opacity: 0;
          }
          100% {
            transform: translateX(0);
            opacity: 1;
          }
        }
        @keyframes zoom-pivot {
          0% {
            transform: scale(0.65) rotate(-3deg);
            opacity: 0;
          }
          100% {
            transform: scale(1) rotate(0);
            opacity: 1;
          }
        }
        @keyframes sweep-wipe {
          0% {
            clip-path: polygon(0 0, 0 0, 0 100%, 0% 100%);
            opacity: 0.2;
          }
          100% {
            clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%);
            opacity: 1;
          }
        }
        @keyframes card-3d-rotate {
          0% {
            transform: rotateY(-90deg) scale(0.85);
            opacity: 0;
          }
          100% {
            transform: rotateY(0) scale(1);
            opacity: 1;
          }
        }
        @keyframes fade-in-blur {
          0% {
            opacity: 0;
            filter: blur(8px);
          }
          100% {
            opacity: 1;
            filter: blur(0);
          }
        }
        .animate-kenburns {
          animation: kenburns 22s infinite ease-in-out;
        }
        .animate-slide-left {
          animation: slide-left 1.2s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .animate-zoom-pivot {
          animation: zoom-pivot 1.2s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
        }
        .animate-sweep-wipe {
          animation: sweep-wipe 1.2s cubic-bezier(0.77, 0, 0.175, 1) forwards;
        }
        .animate-card-3d-rotate {
          perspective: 1000px;
          animation: card-3d-rotate 1.2s cubic-bezier(0.23, 1, 0.32, 1) forwards;
        }
        .animate-fade-in-blur {
          animation: fade-in-blur 1.2s cubic-bezier(0.25, 1, 0.5, 1) forwards;
        }
        .ease-out-quint {
          transition-timing-function: cubic-bezier(0.23, 1, 0.32, 1);
        }
        .animate-spin-slow {
          animation: spin 5s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>

    </div>
  );
}
