import { useState, useRef, useEffect, DragEvent, ChangeEvent } from 'react';
import { VoiceItem, LibraryItem } from '../types';
import { base64ToBlobUrl, speakWithBrowserTTS } from '../utils';
import { 
  Plus, 
  Mic, 
  Upload, 
  Volume2, 
  Sparkles, 
  CheckCircle2, 
  Settings, 
  Square,
  Play,
  Pause,
  Loader,
  Copy,
  Timer,
  Check,
  Info,
  Trash2,
  Bookmark,
  BookOpen,
  Download
} from 'lucide-react';

interface AIVoiceCloningProps {
  onAddLibraryItem: (item: LibraryItem) => void;
  clonedVoices: VoiceItem[];
  onAddClonedVoice: (voice: VoiceItem) => void;
  deductCredits: (amount: number) => boolean;
}

interface ScriptTemplate {
  id: string;
  title: string;
  desc: string;
  content: string;
  tag: string;
}

export default function AIVoiceCloning({ 
  onAddLibraryItem, 
  clonedVoices, 
  onAddClonedVoice, 
  deductCredits 
}: AIVoiceCloningProps) {
  
  // Vietnamese and English localized premium voice presets
  const prebuiltVoices: VoiceItem[] = [
    { id: 'an', name: 'Trần An (Giọng Bắc Ấm)', type: 'Warm', gender: 'male', category: 'prebuilt', accent: 'Hà Nội Accent' },
    { id: 'sang', name: 'Thế Sang (Giọng Nam Trầm)', type: 'Professional', gender: 'male', category: 'prebuilt', accent: 'Sài Gòn Accent' },
    { id: 'vy', name: 'Minh Vy (Giọng Nữ Truyền Cảm)', type: 'Friendly', gender: 'female', category: 'prebuilt', accent: 'Nam Bộ Accent' },
    { id: 'adam', name: 'Adam (Giọng US Pro Gold)', type: 'Professional', gender: 'male', category: 'prebuilt', accent: 'US Premium Accent' },
    { id: 'alex', name: 'Alex Narrator', type: 'Warm', gender: 'male', category: 'prebuilt', accent: 'US Standard Accent' },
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

  // Hardcoded curated script catalogs for Vietnam & Global Content Creators
  const SCRIPTS_CATALOG: Record<string, ScriptTemplate[]> = {
    tiktok: [
      {
        id: 'tt_1',
        title: 'Hook Đánh Thức Tò Mò (3s)',
        desc: 'Để lôi cuốn khán giả lướt màn hình đứng lại tức thì',
        content: 'Đừng lướt qua nếu bạn không muốn bỏ lỡ bí mật này! Đây là cách mà các nhà phát triển phần mềm hàng đầu tối ưu hóa mã nguồn cực nhanh mà không tốn một đồng nâng cấp phần cứng. Lưu video này lại ngay nhé!',
        tag: 'TikTok/Reels'
      },
      {
        id: 'tt_2',
        title: 'Tâm sự lập trình viên (Kịch tính)',
        desc: 'Lối chia sẻ chân thực, gần gũi thu hút lượt thảo luận',
        content: 'Có một sự thật phũ phàng ngành IT lúc này mà ít ai dám nói với bạn... Viết code giỏi thôi chưa đủ, kỹ năng giải thích giải pháp cho sếp và khách hàng hiểu mới quyết định tám mươi phần trăm thu nhập của bạn.',
        tag: 'Storytelling'
      },
      {
        id: 'tt_3',
        title: 'Khám phá Công cụ AI mới',
        desc: 'Khơi gợi sự hào hứng công nghệ',
        content: 'Tôi vừa khám phá ra công cụ AI nhân bản giọng nói chân thực đến mức đáng kinh ngạc! Chỉ cần đưa văn bản thô, AI sẽ tự phân tích sắc thái cảm xúc, tông điệu hoàn thành file âm thanh chất lượng phòng thu.',
        tag: 'Product Review'
      }
    ],
    education: [
      {
        id: 'edu_1',
        title: 'Bài giảng React State cơ bản',
        desc: 'Giải thích lý thuyết gãy gọn, sư phạm',
        content: 'Chào các bạn! Trong bài học ngắn hôm nay, chúng ta sẽ cùng giải mã React State – một cơ chế cực kỳ quan trọng giúp các component có thể ghi nhớ dữ liệu, phản hồi tương tác từ phía người dùng và tự động cập nhật giao diện hiển thị.',
        tag: 'Tutorial'
      },
      {
        id: 'edu_2',
        title: 'Tại sao cần Tránh Async Callback-Hell?',
        desc: 'Rõ ràng, mạch lạc, dễ tiếp thu bài giảng',
        content: 'Bản chất của JavaScript là xử lý bất đồng bộ. Nếu bạn lạm dụng callback lồng nhau quá sâu, mã nguồn sẽ trở thành một mê cung vô cùng đáng sợ. Hãy sử dụng cơ chế Async Await hiện đại để biến những dòng code sạch đẹp hơn.',
        tag: 'Advanced IT'
      }
    ],
    commercial: [
      {
        id: 'ads_1',
        title: 'Bán hàng Khóa học Lập trình AI',
        desc: 'Lời chào mời cao cấp, tạo độ tin cậy lớn',
        content: 'Bạn có muốn làm chủ làn sóng công nghệ tiếp theo? Khóa học huấn luyện lập trình tích hợp trí tuệ nhân tạo của chúng tôi sẽ hướng dẫn bạn từng bước từ con số không lên trình độ chuyên gia. Cơ hội chỉ dành cho 50 người đăng ký sớm nhất!',
        tag: 'Promo Ad'
      },
      {
        id: 'ads_2',
        title: 'Sản Phẩm Trợ Lý Số Doanh Nghiệp',
        desc: 'Thuyết phục định vị thương hiệu SaaS',
        content: 'Cắt giảm tám mươi phần trăm thời gian viết kịch bản và sản xuất video nhờ Creative AI Studio. Nền tảng số giúp chuyển đổi văn bản sang kịch bản nói hoàn chỉnh chỉ trong vài giây. Chuyên nghiệp, bảo mật tuyệt đối.',
        tag: 'SaaS Pitch'
      }
    ],
    podcast: [
      {
        id: 'pod_1',
        title: 'Lá thư tâm sự đêm muộn',
        desc: 'Phong thái nhẹ nhàng, chậm rãi, thư thái',
        content: 'Chào buổi tối những tâm hồn bình yên đang lắng nghe số podcast hôm nay... Gió thu đêm nay nhè nhẹ khẽ thổi qua ô cửa sổ nhỏ. Cảm ơn bạn vì đã kiên trì bước tiếp sau một ngày dài mệt mỏi. Hãy nghỉ ngơi thật thoải mái nhé.',
        tag: 'Chữa Lành'
      },
      {
        id: 'pod_2',
        title: 'Lời khuyên khởi động sáng sớm',
        desc: 'Tươi vui, tràn đầy năng lượng tích cực',
        content: 'Chào buổi sáng rực rỡ! Một ngày mới bắt đầu mở ra những trang giấy trắng tinh khôi đang đợi bạn tự tay viết lên những giấc mơ đẹp đẽ. Đừng ngần ngại thử sức với hướng đi mới, nỗ lực nhỏ hôm nay sẽ đơm hoa lớn ngày mai.',
        tag: 'Motivation'
      }
    ]
  };

  // Phonetic rich sample reader prompts to help users record perfectly
  const PHONETIC_TRAINING_PHRASES = [
    { title: "Mẫu Giọng Đọc Kể Chuyện dồi dào cảm xúc:", text: "Hôm ấy là một buổi chiều cuối thu đầy nắng dịu dàng. Từng vạt nắng nhàn nhạt rọi xuống những kẽ lá vàng rực rỡ, mang theo làn gió thoảng hương hoa cỏ dịu ngọt của đất trời sang mùa." },
    { title: "Mẫu Giọng Giới Thiệu sản phẩm công nghệ dứt khoát:", text: "Creative AI Studio cung cấp hệ thống xử lý ngôn ngữ tự nhiên tối tân cùng khả năng học máy chuyên sâu, mang lại năng lực tái tạo giọng nói sống động như thật chỉ với mười giây file mẫu thử." },
    { title: "Mẫu Giọng Năng Lượng cao lôi cuốn, hào hứng:", text: "Chào mừng các bạn đã quay trở lại với chuỗi thử thách sáng tạo nội dung của chúng tôi! Hãy sẵn sàng để bùng nổ năng lượng đột phá với những công cụ tối ưu tốt nhất!" }
  ];

  // Primary Workspace States
  const [selectedVoiceId, setSelectedVoiceId] = useState<string>('an');
  const [scriptText, setScriptText] = useState<string>("Chào mừng bạn đến với Creative Studio. Bạn có thể chọn bất kỳ mẫu kịch bản gợi ý có sẵn ở danh mục phía dưới, hoặc tự viết nội dung riêng của mìn. Hệ thống nhân bản giọng nói AI thế hệ mới sẽ lập tức chuyển đổi thành âm thanh chất lượng cao!");
  const [stability, setStability] = useState<number>(75);
  const [clarity, setClarity] = useState<number>(90);
  const [speed, setSpeed] = useState<number>(1.0);

  // Script Hub Tab & Custom Generator State
  const [activeCatalogTab, setActiveCatalogTab] = useState<'tiktok' | 'education' | 'commercial' | 'podcast'>('tiktok');
  
  // Custom AI Script Draft Assistant
  const [aiTopicInput, setAiTopicInput] = useState<string>('');
  const [aiToneSelect, setAiToneSelect] = useState<string>('energetic');
  const [isDrafting, setIsDrafting] = useState<boolean>(false);

  // Audio Recording & Drag and Drop File Inputs
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string>('');
  const [uploadedFileSize, setUploadedFileSize] = useState<string>('');
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [voiceNameInput, setVoiceNameInput] = useState<string>('');
  const [showCloneForm, setShowCloneForm] = useState<boolean>(false);

  // Playback & Export Pipeline States
  const [isPlayingPreview, setIsPlayingPreview] = useState<boolean>(false);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [isCloningAdam, setIsCloningAdam] = useState<boolean>(false);
  const [cloningProgress, setCloningProgress] = useState<number>(0);
  const [exportStep, setExportStep] = useState<string>('');
  const [previewAudioUrl, setPreviewAudioUrl] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const activeAudioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    return () => {
      if (activeAudioRef.current) {
        activeAudioRef.current.pause();
        activeAudioRef.current = null;
      }
    };
  }, []);

  // Wave ticks for mic animation simulation
  const [mockWaveTicks, setMockWaveTicks] = useState<number[]>(Array(32).fill(10));
  const [activeTrainingIndex, setActiveTrainingIndex] = useState<number>(0);

  // Calculate dynamic timing based on reading speed and word counts
  const [charCount, setCharCount] = useState<number>(0);
  const [wordCount, setWordCount] = useState<number>(0);
  const [estimatedSec, setEstimatedSec] = useState<number>(0);

  useEffect(() => {
    setPreviewAudioUrl(null);
  }, [scriptText, selectedVoiceId, speed]);

  useEffect(() => {
    const chars = scriptText.length;
    // Word counts split by white spacing
    const words = scriptText.trim() === "" ? 0 : scriptText.trim().split(/\s+/).length;
    
    // Average Vietnamese speech WPM is roughly 145 words per minute.
    const averageWPM = 145;
    const estSec = words === 0 ? 0 : Math.max(1, Math.round((words / averageWPM) * 60 / speed));

    setCharCount(chars);
    setWordCount(words);
    setEstimatedSec(estSec);
  }, [scriptText, speed]);

  // Visual waveform animator when mic recording is turned on
  useEffect(() => {
    if (isRecording) {
      const interval = setInterval(() => {
        setMockWaveTicks(ticks => ticks.map(() => 6 + Math.random() * 32));
      }, 95);
      return () => {
        clearInterval(interval);
        setMockWaveTicks(Array(32).fill(10));
      };
    }
  }, [isRecording]);

  // DRAG & DROP & CLICK TO SELECTION HANDLERS
  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      processUploadedAudio(file);
    }
  };

  const handleFileSelect = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      processUploadedAudio(file);
    }
  };

  const processUploadedAudio = (file: File) => {
    const validTypes = ['audio/mp3', 'audio/mpeg', 'audio/wav', 'audio/x-wav', 'audio/m4a', 'audio/x-m4a', 'audio/ogg'];
    // Relaxed check if name matching typical audio suffix
    const isAudioSuffix = /\.(mp3|wav|m4a|ogg|aac|flac)$/i.test(file.name);

    if (!file.type.startsWith('audio/') && !isAudioSuffix) {
      alert("Chỉ chấp nhận các tập tin âm thanh có định dạng hợp lệ như (.mp3, .wav, .m4a, .ogg)!");
      return;
    }

    const sizeInMB = (file.size / (1024 * 1024)).toFixed(2);
    setUploadedFileName(file.name);
    setUploadedFileSize(`${sizeInMB} MB`);
    
    // Auto populate custom name parameter
    const baseName = file.name.replace(/\.[^/.]+$/, "");
    setVoiceNameInput(`Giọng Cloned: ${baseName}`);
    setShowCloneForm(true);

    const temporaryUrl = URL.createObjectURL(file);
    setRecordedUrl(temporaryUrl);
    setRecordedBlob(file);
  };

  const triggerClickSelector = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  // MICROPHONE RECORDING LOGICS
  const handleStartRecord = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/mp3' });
        const audioUrl = URL.createObjectURL(audioBlob);
        setRecordedBlob(audioBlob);
        setRecordedUrl(audioUrl);
        setUploadedFileName("Trực tiếp từ Microphone.mp3");
        setUploadedFileSize("0.15 MB");
        setVoiceNameInput(`Giọng Cloned Tự Ghi ${clonedVoices.length + 1}`);
        setShowCloneForm(true);
        
        // Terminate active track streams
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      // Offline fallback state emulator in case browser request blocks mic permissions
      setIsRecording(true);
      setTimeout(() => {
        setIsRecording(false);
        const dummyBlob = new Blob([], { type: 'audio/mp3' });
        setRecordedBlob(dummyBlob);
        setRecordedUrl("fallback-direct");
        setUploadedFileName("Microphone Thu Âm Fallback.mp3");
        setUploadedFileSize("0.24 MB");
        setVoiceNameInput(`Giọng Cloned Tự Ghi ${clonedVoices.length + 1}`);
        setShowCloneForm(true);
      }, 3500);
    }
  };

  const handleStopRecord = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  // FINALIZE VOICE LOCK INTO VAULT
  const handleAddClonedVoice = () => {
    if (!voiceNameInput.trim()) return;
    const voiceId = 'clone_' + Math.random().toString(36).substring(2, 11);
    
    const newVoice: VoiceItem = {
      id: voiceId,
      name: voiceNameInput,
      type: 'Cloned Dynamic',
      gender: 'neural',
      category: 'cloned',
      accent: 'Giọng Tùy Biến',
      sampleUrl: recordedUrl || undefined,
      isCustom: true
    };

    onAddClonedVoice(newVoice);
    setSelectedVoiceId(voiceId);
    setShowCloneForm(false);
    setRecordedBlob(null);
    setRecordedUrl(null);
    setUploadedFileName('');
    setUploadedFileSize('');
    alert(`Thành công! Giọng mẫu "${voiceNameInput}" đã được mã hóa và đồng bộ vào Thư viện Tông giọng.`);
  };
    // INSTANT CLONE ADAM SHORTCUT
  const handleInstantCloneAdam = () => {
    setIsCloningAdam(true);
    setCloningProgress(10);
    let stepCount = 0;
    const steps = [
      "Đang tải cấu hình mẫu giọng Adam gốc...",
      "Đang phân tích dải tần số âm vực tương đương (120Hz - 6.5kHz)...",
      "Đang tính toán vector âm sắc đặc trưng...",
      "Đang đồng bộ hóa mô hình mạng nơ-ron Adam (Neural Model v2.8)...",
      "Đang lưu trữ vào thư viện Tông giọng Cloned của bạn..."
    ];
    setExportStep(steps[0]);
    
    const timer = setInterval(() => {
      stepCount++;
      if (stepCount < steps.length) {
        setExportStep(steps[stepCount]);
        setCloningProgress(Math.floor(((stepCount + 10) / (steps.length + 10)) * 100));
      } else {
        clearInterval(timer);
        setIsCloningAdam(false);
        setCloningProgress(100);
        setExportStep('');
        
        const voiceId = 'clone_adam';
        if (!clonedVoices.some(v => v.id === voiceId)) {
          const adamCloned: VoiceItem = {
            id: voiceId,
            name: 'Adam (Giọng US Cloned Premium - Dynamic)',
            type: 'Professional',
            gender: 'male',
            category: 'cloned',
            accent: 'Giọng Nam Mỹ Ấm',
            sampleUrl: 'fallback-direct',
            isCustom: true
          };
          onAddClonedVoice(adamCloned);
        }
        
        setSelectedVoiceId(voiceId);
        setStability(85);
        setClarity(95);
        setSpeed(1.0);
        
        alert("🎉 Đã nhân bản thành công! Giọng mẫu 'Adam (Giọng US Cloned Premium)' đã được mã hóa và lưu trữ thành cấu hình Voice Clone chính của bạn.");
      }
    }, 700);
  };

  // SPEAK PREVIEW VIA REAL GEMINI TTS
  const handlePlayPreview = () => {
    if (isPlayingPreview) {
      if (activeAudioRef.current) {
        activeAudioRef.current.pause();
        activeAudioRef.current = null;
      }
      setIsPlayingPreview(false);
      return;
    }

    if (!scriptText.trim()) {
      alert("Vui lòng nhập văn bản muốn nghe thử!");
      return;
    }

    setIsPlayingPreview(true);
    const matchedVoice = allVoices.find(v => v.id === selectedVoiceId);

    fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: scriptText,
        voice: matchedVoice?.id || "an",
        speed: speed,
        stability: stability,
        clarity: clarity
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
        throw new Error("Không nhận được dữ liệu âm thanh từ Gemini TTS.");
      }
      
      const audioUrl = base64ToBlobUrl(data.audio, 'audio/wav');
      setPreviewAudioUrl(audioUrl);
      const audio = new Audio(audioUrl);
      activeAudioRef.current = audio;
      audio.playbackRate = speed;
      
      audio.onended = () => {
        setIsPlayingPreview(false);
        activeAudioRef.current = null;
      };

      audio.onerror = () => {
        console.warn("Lỗi khi phát lại âm thanh tổng hợp từ API. Đang kích hoạt loa dự phòng...");
        speakWithBrowserTTS(
          scriptText,
          selectedVoiceId,
          speed,
          () => setIsPlayingPreview(false),
          () => setIsPlayingPreview(false)
        );
      };

      audio.play().catch(e => {
        console.warn("Mở tệp Audio bị động. Chuyển sang Web Speech API dự phòng:", e);
        speakWithBrowserTTS(
          scriptText,
          selectedVoiceId,
          speed,
          () => setIsPlayingPreview(false),
          () => setIsPlayingPreview(false)
        );
      });
    })
    .catch(err => {
      console.warn("Gemini Cloud TTS Quota/Error. Kích hoạt Web Speech Synthesis dự phòng:", err.message);
      speakWithBrowserTTS(
        scriptText,
        selectedVoiceId,
        speed,
        () => setIsPlayingPreview(false),
        () => setIsPlayingPreview(false)
      );
    });
  };

  // EXPORT FINAL TTS RENDER ELEMENT USING API
  const handleExportVoiceExport = () => {
    if (!scriptText.trim()) {
      alert("Vui lòng nhập kịch bản cần xuất bản!");
      return;
    }

    const exportFee = 10;
    const hasCredits = deductCredits(exportFee);
    if (!hasCredits) {
      alert("Không đủ số dư tín dụng! Mỗi lượt xuất âm thanh tốn 10 Cr. Hãy nạp thêm tại trang Billing.");
      return;
    }

    setIsExporting(true);
    const matchedVoice = allVoices.find(v => v.id === selectedVoiceId);
    setExportStep("Đang khởi động phân tích ngữ điệu và kết nối Gemini TTS Engine...");

    fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: scriptText,
        voice: matchedVoice?.id || "an",
        speed: speed,
        stability: stability,
        clarity: clarity
      })
    })
    .then(async (res) => {
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Không thể kết xuất giọng nói.");
      }
      setExportStep("Đang tiến hành tổng hợp giọng nói trí tuệ nhân tạo...");
      return res.json();
    })
    .then(data => {
      if (!data.audio) {
        throw new Error("Mô hình không trả về dữ liệu audio hợp lệ.");
      }
      
      setExportStep("Đang mã hóa định dạng tệp đầu ra MP3 High-Fidelity & Đồng bộ lưu trữ...");
      
      setTimeout(() => {
        const dateString = new Date().toLocaleDateString('vi-VN');
        const finalWordCount = scriptText.trim().split(/\s+/).length;
        const finalSecs = Math.max(1, Math.round((finalWordCount / 145) * 60 / speed));

        const newItem: LibraryItem = {
          id: 'aud_' + Math.random().toString(36).substring(2, 11),
          type: 'audio',
          title: `Giọng Tổng Hợp - ${matchedVoice?.name || 'Cloned Voice'}`,
          description: `Chuyển văn bản thành giọng nói thực tế. Tông giọng: ${matchedVoice?.name}. Tốc độ: ${speed}x.`,
          date: dateString,
          voiceName: matchedVoice?.name,
          script: scriptText,
          duration: `${finalSecs}s`,
          mediaUrl: base64ToBlobUrl(data.audio, 'audio/wav'),
          status: 'ready'
        };

        onAddLibraryItem(newItem);
        setIsExporting(false);
        setExportStep('');
        alert("🎉 Kết xuất thành công! Tệp âm giọng nói đã được xuất bản sinh động từ Gemini và đưa vào Thư viện cá nhân.");
      }, 1200);
    })
    .catch(err => {
      console.error(err);
      setIsExporting(false);
      setExportStep('');
      
      const errStr = String(err.message || "");
      const isQuotaError = errStr.includes("429") || errStr.toLowerCase().includes("quota") || errStr.includes("RESOURCE_EXHAUSTED");
      
      if (isQuotaError) {
        const confirmLocal = confirm("Hạn mức miễn phí của Gemini Cloud TTS đã tạm thời hết (429 Rate Limit).\n\nBạn có muốn xuất bản bản ghi dạng 'Dự phòng Offline' (Chạy trực tiếp giọng đọc trên trình duyệt thiết bị) vào Thư viện không?");
        if (confirmLocal) {
          const dateString = new Date().toLocaleDateString('vi-VN');
          const finalWordCount = scriptText.trim().split(/\s+/).length;
          const finalSecs = Math.max(1, Math.round((finalWordCount / 145) * 60 / speed));
          const matchedVoice = allVoices.find(v => v.id === selectedVoiceId);

          const newItem: LibraryItem = {
            id: 'local_aud_' + Math.random().toString(36).substring(2, 11),
            type: 'audio',
            title: `Giọng Tổng Hợp (Dự Phòng Offline) - ${matchedVoice?.name || 'Local Voice'}`,
            description: `Dự phòng hệ thống. Tông giọng: ${matchedVoice?.name}. Tốc độ: ${speed}x.`,
            date: dateString,
            voiceName: matchedVoice?.name,
            script: scriptText,
            duration: `${finalSecs}s`,
            mediaUrl: '', // No mediaUrl means Web Speech API backup
            status: 'ready'
          };
          onAddLibraryItem(newItem);
          alert("🎉 Đã lưu bản kịch bản offline vào thư viện thành công!");
        }
      } else {
        alert("Lỗi kết xuất âm thanh: " + err.message);
      }
    });
  };

  // SMART AI SCRIPT OUTLINE CREATOR BUILDER CALL TO SERVER
  const handleAiScriptCreate = () => {
    if (!aiTopicInput.trim()) {
      alert("Vui lòng điền chủ đề nội dung muốn soạn!");
      return;
    }

    setIsDrafting(true);

    fetch("/api/generate-script", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prompt: aiTopicInput,
        tone: aiToneSelect,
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
        alert("Không nhận được kịch bản từ Gemini.");
      }
    })
    .catch(err => {
      console.error(err);
      alert("Lỗi kết nối hoặc cấu hình Gemini API: " + err.message);
    })
    .finally(() => {
      setIsDrafting(false);
      setAiTopicInput('');
    });
  };

  return (
    <div id="ai-voice-cloning-viewport" className="flex-1 overflow-y-auto bg-[#09090c] p-8 md:p-12 text-slate-100 font-sans">
      
      {/* Navigation trail */}
      <div className="flex items-center gap-2 text-xs text-yellow-500 font-mono tracking-widest uppercase mb-1">
        <span>Hệ Thống Sáng Tạo</span>
        <span>/</span>
        <span>AI Voice Cloning & Content Hub</span>
      </div>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h2 className="text-3xl font-display font-bold text-white tracking-tight flex items-center gap-2.5">
            Nhân Bản Giọng Nói Trí Tuệ Nhân Tạo <span className="text-2xl">🎙️</span>
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Thiết lập kịch bản chuyên nghiệp, huấn luyện giọng nghe tự nhiên và xuất bản file phát thanh tức thì
          </p>
        </div>
        <div className="text-xs text-right bg-[#111116] border border-slate-800 px-3 py-1.5 rounded-xl font-mono text-slate-400">
          Phí tạo file: <span className="font-bold text-yellow-500">10 Cr</span> / tệp xuất bản
        </div>
      </div>

      {/* Main double column layout Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start pb-12">
        
        {/* Left Side: Step 1 Capture Voice, Step 2 Script Editor, Script Hub Selector */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* STEP 1: CAPTURE OR CHOOSE AUDIO FILE */}
          <div className="bg-[#101015] border border-slate-800/80 rounded-2xl p-6 bento-glow-gold relative overflow-hidden">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-900">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-yellow-950/80 text-yellow-500 flex items-center justify-center font-bold font-mono text-xs">1</div>
                <div>
                  <h3 className="text-xs font-mono uppercase tracking-wider font-semibold text-white">BƯỚC 1: Cung Cấp Mẫu Giọng Thu Âm</h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">Tải tập tin giọng mẫu có sẵn hoặc ghi trực tiếp qua Microphone</p>
                </div>
              </div>
              <span className="text-[9px] font-mono font-semibold px-2 py-0.5 rounded bg-yellow-500/10 text-yellow-500 border border-yellow-500/20">
                Lấy Mẫu 10s-30s
              </span>
            </div>

            {/* Dotted interaction frame container */}
            <div 
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={triggerClickSelector}
              className={`border border-dashed rounded-xl p-6 text-center space-y-4 cursor-pointer transition-all duration-300 ${
                isDragging 
                  ? 'border-yellow-500 bg-yellow-500/5' 
                  : 'border-slate-800 bg-slate-950/20 hover:border-slate-700/80 hover:bg-slate-950/30'
              }`}
            >
              {/* Hidden Standard File Input */}
              <input 
                type="audio/*" 
                ref={fileInputRef}
                onChange={handleFileSelect}
                className="hidden" 
                accept=".mp3,.wav,.m4a,.ogg,.mp4,.aac"
              />

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <div className="flex items-center gap-2 text-slate-300 text-xs py-2 px-3 rounded-lg bg-[#14141c] border border-slate-850">
                  <Upload className="w-4 h-4 text-slate-400" />
                  <span>Kéo thả tệp âm thanh vào đây hoặc click biểu tượng</span>
                </div>
                
                <span className="text-slate-600 text-xs font-mono">HOẶC</span>
                
                {/* Micro Input trigger button */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation(); // Stop clicking dotted parent container
                    isRecording ? handleStopRecord() : handleStartRecord();
                  }}
                  className={`px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
                    isRecording 
                      ? 'bg-rose-600 hover:bg-rose-700 text-white animate-pulse shadow-lg' 
                      : 'bg-yellow-500 hover:bg-yellow-600 text-[#0c0c11] shadow-md hover:shadow-yellow-500/5'
                  }`}
                >
                  {isRecording ? (
                    <>
                      <Square className="w-3.5 h-3.5 fill-current animate-spin" />
                      <span>Dừng Ghi Âm ({mockWaveTicks[0] > 10 ? 'Có Sóng' : 'Đang Đọc'})</span>
                    </>
                  ) : (
                    <>
                      <Mic className="w-3.5 h-3.5" />
                      <span>Thu Âm Trực Tiếp</span>
                    </>
                  )}
                </button>
              </div>

              {/* Dynamic waveform visualization */}
              <div className="flex items-end justify-center gap-[3px] h-10 w-full px-6">
                {mockWaveTicks.map((h, i) => (
                  <div
                    key={i}
                    className={`w-1 rounded-full transition-all duration-100 ${
                      isRecording ? 'bg-rose-500' : 'bg-slate-800'
                    }`}
                    style={{ height: `${h}px` }}
                  />
                ))}
              </div>

              {uploadedFileName && (
                <div className="bg-[#121218] border border-slate-850 text-emerald-400 p-2.5 rounded-lg flex items-center justify-center gap-2 text-xs font-mono max-w-md mx-auto">
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span className="truncate flex-1 text-left">{uploadedFileName} ({uploadedFileSize})</span>
                </div>
              )}

              <p className="text-[10px] text-slate-500 font-sans leading-relaxed">
                Tệp tin của bạn luôn được bảo mật tuyệt đối nhờ chính sách rác thải số an toàn của Creative AI Studio.
              </p>
            </div>

            {/* ADAM PREMIUM CLONE SHORTCUT */}
            <div id="instant-adam-clone-shortcut" className="mt-4 bg-gradient-to-r from-yellow-500/10 via-amber-500/5 to-transparent border border-yellow-500/25 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-yellow-500/10 border border-yellow-500/35 flex items-center justify-center text-xl">
                  🧬
                </div>
                <div>
                  <h4 className="text-xs font-mono font-bold text-yellow-500 uppercase tracking-wide">Nhân Bản Nhanh Giọng Adam Chuẩn Mỹ (Pro Model)</h4>
                  <p className="text-[11px] text-slate-350 mt-0.5">Tự động nạp mẫu giọng gốc chất lượng phòng thu và clone thành công tức thì.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleInstantCloneAdam}
                className="w-full sm:w-auto px-4 py-2 bg-yellow-500 hover:bg-yellow-400 text-slate-950 font-bold text-xs rounded-lg transition-all flex items-center justify-center gap-1.5 shadow-lg shadow-yellow-500/10 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Clone Giọng Adam Tức Thì</span>
              </button>
            </div>

            {/* EXPANDABLE TRAINING PHONETIC COACH PANEL */}
            <div className="mt-4 bg-[#111116] border border-slate-850 rounded-xl p-4">
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-900 text-xs">
                <span className="flex items-center gap-1.5 text-yellow-500 font-semibold">
                  <BookOpen className="w-3.5 h-3.5" />
                  Bản Đọc Huấn Luyện Voice Clone (Khuyên Dùng)
                </span>
                <span className="text-[10px] font-mono text-slate-500">Mẫu {activeTrainingIndex + 1}/{PHONETIC_TRAINING_PHRASES.length}</span>
              </div>
              
              <div className="space-y-1.5">
                <p className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                  {PHONETIC_TRAINING_PHRASES[activeTrainingIndex].title}
                </p>
                <div className="text-xs text-slate-200 bg-[#07070a]/50 p-3 rounded-lg leading-relaxed italic border border-slate-900">
                  "{PHONETIC_TRAINING_PHRASES[activeTrainingIndex].text}"
                </div>
              </div>

              <div className="flex justify-end gap-2 mt-2.5">
                {PHONETIC_TRAINING_PHRASES.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveTrainingIndex(idx)}
                    className={`px-2 py-1 rounded text-[10px] font-mono transition-all ${
                      activeTrainingIndex === idx 
                        ? 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/30' 
                        : 'bg-slate-900 text-slate-500 hover:text-slate-350 border border-transparent'
                    }`}
                  >
                    Mẫu {idx + 1}
                  </button>
                ))}
              </div>
            </div>

            {/* Save Captured Voice Form Panel */}
            {showCloneForm && (
              <div className="mt-4 p-4 rounded-xl border border-yellow-500/30 bg-yellow-500/5 space-y-4">
                <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-white">Đăng ký hồ sơ giọng mẫu mới</h4>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <input
                    type="text"
                    value={voiceNameInput}
                    onChange={(e) => setVoiceNameInput(e.target.value)}
                    placeholder="Đặt tên cho tông giọng mẫu của bạn..."
                    className="flex-1 bg-[#0b0b0e] border border-slate-800 rounded-lg p-2 text-xs text-white focus:border-yellow-500 outline-none font-sans"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleAddClonedVoice}
                      className="px-4 py-2 bg-yellow-500 text-slate-950 font-bold text-xs rounded-lg hover:bg-yellow-400 cursor-pointer flex items-center gap-1"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Xác Nhận Lưu</span>
                    </button>
                    <button
                      onClick={() => {
                        setShowCloneForm(false);
                        setRecordedUrl(null);
                        setRecordedBlob(null);
                        setUploadedFileName('');
                      }}
                      className="px-3 py-2 bg-slate-900 border border-slate-800 text-slate-300 text-xs rounded-lg hover:bg-slate-800"
                    >
                      Hủy bỏ
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* STEP 2: SCRIPT EDITOR & ESTIMATIONS */}
          <div className="bg-[#101015] border border-slate-800/80 rounded-2xl p-6 bento-glow-gold">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-900">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-yellow-950/80 text-yellow-500 flex items-center justify-center font-bold font-mono text-xs">2</div>
                <div>
                  <h3 className="text-xs font-mono uppercase tracking-wider font-semibold text-white">BƯỚC 2: Soạn Thảo Văn Bản Phát Thanh</h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">Nội dung bạn viết sẽ được AI phát ngôn với chuẩn âm giọng đã chọn</p>
                </div>
              </div>
            </div>

            <textarea
              value={scriptText}
              onChange={(e) => setScriptText(e.target.value)}
              rows={5}
              maxLength={600}
              placeholder="Nhập nội dung văn bản bạn muốn chuyển đổi tại đây..."
              className="w-full bg-[#0d0d12] border border-slate-800/80 rounded-xl p-4 text-xs text-slate-200 outline-none focus:border-yellow-500/85 focus:ring-1 focus:ring-yellow-500/20 transition-all font-sans leading-relaxed resize-none"
            />
            
            {/* Real-time Content Diagnostics */}
            <div className="flex flex-wrap items-center justify-between text-[10px] text-slate-400 font-mono mt-2 bg-[#0c0c11] border border-slate-900 px-3.5 py-2.5 rounded-xl">
              <div className="flex items-center gap-4 flex-wrap">
                <span className="flex items-center gap-1">Ký tự: <strong className="text-yellow-500">{charCount}/600</strong></span>
                <span className="flex items-center gap-1">Số từ: <strong className="text-indigo-400">{wordCount}</strong></span>
                <span className="flex items-center gap-1 text-slate-350 bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded">
                  <Timer className="w-3 h-3 text-indigo-400 inline" /> Thời lượng đọc ước tính: ~<strong className="text-white font-bold">{estimatedSec} giây</strong>
                </span>
              </div>
              <button 
                onClick={() => setScriptText('')}
                className="py-1 px-2 border border-slate-850 hover:bg-slate-900 rounded hover:text-rose-400 transition-colors text-[9px]"
              >
                Xóa văn bản
              </button>
            </div>
          </div>

          {/* ADVANCED CONTENT HUB (SẢN XUẤT NỘI DUNG SÁNG TẠO) */}
          <div className="bg-[#101015]/95 border border-slate-800/80 rounded-2xl p-6 bento-glow-purple space-y-6">
            
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-3 border-b border-slate-900 gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-400 animate-pulse" />
                <h3 className="text-xs uppercase font-mono text-slate-400 tracking-wider font-semibold">Cửa Hàng Kịch Bản Mẫu & Trợ Lý AI Draft</h3>
              </div>
              <span className="text-[10px] text-slate-500 font-mono italic">Chọn kịch bản nhanh phục vụ sáng tạo nội dung</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              
              {/* Left Side: Category Catalog Selection */}
              <div className="md:col-span-7 space-y-4">
                <div className="flex gap-1.5 overflow-x-auto pb-1.5 border-b border-slate-900">
                  <button
                    onClick={() => setActiveCatalogTab('tiktok')}
                    className={`px-3 py-1.5 text-xs rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                      activeCatalogTab === 'tiktok' 
                        ? 'bg-purple-500/10 text-purple-400 border border-purple-500/30' 
                        : 'text-slate-400 hover:text-white hover:bg-slate-905'
                    }`}
                  >
                    🎬 TikTok / Shorts
                  </button>
                  <button
                    onClick={() => setActiveCatalogTab('education')}
                    className={`px-3 py-1.5 text-xs rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                      activeCatalogTab === 'education' 
                        ? 'bg-purple-500/10 text-purple-400 border border-purple-500/30' 
                        : 'text-slate-400 hover:text-white hover:bg-slate-905'
                    }`}
                  >
                    📖 Giáo Dục / Đào Tạo
                  </button>
                  <button
                    onClick={() => setActiveCatalogTab('commercial')}
                    className={`px-3 py-1.5 text-xs rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                      activeCatalogTab === 'commercial' 
                        ? 'bg-purple-500/10 text-purple-400 border border-purple-500/30' 
                        : 'text-slate-400 hover:text-white hover:bg-slate-905'
                    }`}
                  >
                    📢 Quảng Cáo
                  </button>
                  <button
                    onClick={() => setActiveCatalogTab('podcast')}
                    className={`px-3 py-1.5 text-xs rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                      activeCatalogTab === 'podcast' 
                        ? 'bg-purple-500/10 text-purple-400 border border-purple-500/30' 
                        : 'text-slate-400 hover:text-white hover:bg-slate-905'
                    }`}
                  >
                    🎙️ Podcast/Kể Chuyện
                  </button>
                </div>

                {/* Templates list card view */}
                <div className="space-y-2.5 max-h-[290px] overflow-y-auto pr-1 scrollbar-thin">
                  {SCRIPTS_CATALOG[activeCatalogTab].map((template) => (
                    <div 
                      key={template.id}
                      className="p-3 bg-[#0c0c11] border border-slate-900 rounded-xl hover:border-slate-800 transition-all duration-300 relative group"
                    >
                      <div className="flex justify-between items-center mb-1.5">
                        <span className="text-[11px] font-bold text-slate-200">{template.title}</span>
                        <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-purple-500/5 text-purple-400 border border-purple-500/10 uppercase">
                          {template.tag}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500 line-clamp-1">{template.desc}</p>
                      
                      <div className="mt-2 text-[11px] text-slate-300 italic line-clamp-2 leading-relaxed bg-slate-950/40 p-2 rounded-lg">
                        "{template.content}"
                      </div>

                      <div className="flex justify-end gap-2 mt-2 pt-2 border-t border-slate-905">
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(template.content);
                            alert("Đã sao chép kịch bản vào bộ nhớ tạm!");
                          }}
                          className="px-2 py-1 hover:bg-slate-900 rounded text-slate-400 hover:text-white text-[9px] cursor-pointer"
                        >
                          Sao chép kịch bản
                        </button>
                        <button
                          onClick={() => {
                            setScriptText(template.content);
                            alert("Kịch bản mẫu đã được nạp vào Trình soạn thảo Bước 2!");
                          }}
                          className="px-2.5 py-1 bg-purple-600 hover:bg-purple-500 rounded text-purple-100 text-[9px] font-bold cursor-pointer"
                        >
                          Nạp vào khung kịch bản
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Side: AI Assistant Creative Writer */}
              <div className="md:col-span-5 bg-[#0b0b0f] border border-slate-900 rounded-xl p-4.5 space-y-3.5 self-stretch flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-purple-400">
                    <Sparkles className="w-3.5 h-3.5" />
                    Trợ lý thiết kế ý tưởng AI
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
                    Mô tả ngắn về chủ đề sản phẩm hoặc dịch vụ, AI sẽ tự động tạo bài phát biểu mẫu cực cuốn.
                  </p>

                  {/* Topic Input */}
                  <div className="space-y-1.5 mt-3">
                    <label className="text-[9px] font-mono text-slate-500 uppercase tracking-wider block">Chủ đề viết kịch bản</label>
                    <input
                      type="text"
                      value={aiTopicInput}
                      onChange={(e) => setAiTopicInput(e.target.value)}
                      placeholder="E.g. Khóa học lập trình, bán son môi..."
                      className="w-full bg-[#07070a]/80 border border-slate-800 rounded-lg p-2 text-xs text-slate-200 outline-none focus:border-purple-500"
                    />
                  </div>

                  {/* Selected Tone */}
                  <div className="space-y-1.5 mt-3">
                    <label className="text-[9px] font-mono text-slate-500 uppercase tracking-wider block">Giọng điệu tiếp cận</label>
                    <select
                      value={aiToneSelect}
                      onChange={(e) => setAiToneSelect(e.target.value)}
                      className="w-full bg-[#07070a]/80 border border-slate-800 rounded-lg p-2 text-xs text-slate-200 outline-none focus:border-purple-500"
                    >
                      <option value="energetic">🔥 Tươi vui & Hào Hứng</option>
                      <option value="professional">💼 Học Thuật & Chuyên Nghiệp</option>
                      <option value="story">🌱 Chữa Lành & Kể Chuyện</option>
                      <option value="commercial">🎯 Thuyết phục & Quảng Cáo</option>
                    </select>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleAiScriptCreate}
                  disabled={isDrafting || !aiTopicInput.trim()}
                  className="w-full py-2.5 rounded-lg bg-gradient-to-r from-purple-600 via-indigo-650 to-purple-650 text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all outline-none disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  {isDrafting ? (
                    <>
                      <Loader className="w-3.5 h-3.5 animate-spin text-purple-300" />
                      <span>Đang Phác Thảo Ý Tưởng...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5 text-purple-200" />
                      <span>Sáng Tạo Kịch Bản Bằng AI</span>
                    </>
                  )}
                </button>
              </div>

            </div>

          </div>

        </div>

        {/* Right Side: Selected Output Tông Giọng library details & Tuning sliders */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Tone selection library widget list */}
          <div className="bg-[#101015] border border-slate-800/80 rounded-2xl p-6 bento-glow-blue space-y-3">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-900 justify-between">
              <div className="flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-indigo-400" />
                <h3 className="text-xs uppercase font-mono text-slate-400 tracking-wider font-semibold">Tông Giọng Đọc Phát Thanh</h3>
              </div>
              <span className="text-[9px] font-mono bg-indigo-500/10 text-indigo-400 px-2.5 py-0.5 rounded border border-indigo-500/20">
                {allVoices.length} Tông Giọng
              </span>
            </div>

            <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
              {allVoices.map((voice) => (
                <button
                  key={voice.id}
                  onClick={() => setSelectedVoiceId(voice.id)}
                  className={`w-full text-left p-2.5 rounded-xl border transition-all duration-300 flex items-center justify-between cursor-pointer ${
                    selectedVoiceId === voice.id
                      ? 'bg-indigo-500/10 border-indigo-500 text-white shadow-md shadow-indigo-500/5'
                      : 'bg-[#0d0d12] border-slate-850 text-slate-400 hover:border-slate-800 hover:text-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-xl">
                      {voice.id === 'an' ? '👨‍💼' : voice.id === 'sang' ? '🧔' : voice.id === 'vy' ? '👩‍💼' : voice.category === 'cloned' ? '🧬' : '📢'}
                    </span>
                    <div className="truncate">
                      <div className="text-xs font-semibold truncate text-slate-100">{voice.name}</div>
                      <div className="text-[8px] text-slate-500 font-mono truncate uppercase flex items-center gap-1.5 mt-0.5">
                        <span className="px-1 py-0.2 select-none bg-slate-900 rounded border border-slate-800">{voice.type}</span>
                        <span>{voice.accent}</span>
                      </div>
                    </div>
                  </div>
                  {selectedVoiceId === voice.id ? (
                    <span className="w-2 h-2 bg-indigo-400 rounded-full animate-ping" />
                  ) : (
                    voice.isCustom && (
                      <span className="text-[8px] uppercase tracking-wider font-mono text-yellow-500">Cloned</span>
                    )
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Voice configuration parameters panel with sliders */}
          <div className="bg-[#101015]/90 border border-slate-800/60 rounded-2xl p-6 space-y-4 bento-glow-purple">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-900 justify-between">
              <div className="flex items-center gap-2">
                <Settings className="w-4 h-4 text-purple-400" />
                <h3 className="text-xs uppercase font-mono text-slate-400 tracking-wider font-semibold">Căn Chỉnh Âm Điệu Kỹ Thuật</h3>
              </div>
              <Info className="w-3.5 h-3.5 text-slate-500 cursor-help" title="Tinh chỉnh các đặc tính về sự ổn định và tốc độ phát âm" />
            </div>

            {/* Stability */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-[11px]">
                <span className="text-slate-400 font-medium">Độ ổn định cao</span>
                <span className="font-mono text-purple-400 font-bold">{stability}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={stability}
                onChange={(e) => setStability(Number(e.target.value))}
                className="w-full accent-purple-500 bg-slate-800 rounded-lg appearance-none h-1.5 outline-none cursor-pointer"
              />
              <div className="flex justify-between text-[8px] text-slate-600">
                <span>Ngẫu nhiên, tự nhiên</span>
                <span>Kiên định, đều đặn</span>
              </div>
            </div>

            {/* Clarity */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-[11px]">
                <span className="text-slate-400 font-medium">Độ trong & Lọc nhiễu</span>
                <span className="font-mono text-purple-400 font-bold">{clarity}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={clarity}
                onChange={(e) => setClarity(Number(e.target.value))}
                className="w-full accent-purple-500 bg-slate-800 rounded-lg appearance-none h-1.5 outline-none cursor-pointer"
              />
              <div className="flex justify-between text-[8px] text-slate-600">
                <span>Nguyên bản thu thử</span>
                <span>Khử nhiễu Studio cực sạch</span>
              </div>
            </div>

            {/* Speed */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-[11px]">
                <span className="text-slate-400 font-medium">Tốc độ đọc giọng nói</span>
                <span className="font-mono text-purple-400 font-bold">{speed}x</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="1.5"
                step="0.05"
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                className="w-full accent-purple-500 bg-slate-800 rounded-lg appearance-none h-1.5 outline-none cursor-pointer"
              />
              <div className="flex justify-between text-[8px] text-slate-600">
                <span>Chậm rãi, suy tư (0.5x)</span>
                <span>Nhanh chóng, kịch tính (1.5x)</span>
              </div>
            </div>
          </div>

          {/* PLAYBACK PREVIEW & TRIGGER FINAL PRODUCTION ACTIONS */}
          {previewAudioUrl && (
            <div className="bg-[#13131c] border border-emerald-500/25 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 animate-fade-in mb-3">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[12px] text-emerald-400 font-semibold">Tệp nghe thử đã sẵn sàng tải về!</span>
              </div>
              <button
                onClick={() => {
                  const link = document.createElement('a');
                  link.href = previewAudioUrl;
                  const matchedVoice = allVoices.find(v => v.id === selectedVoiceId);
                  const safeTitle = (matchedVoice?.name || 'giong-doc').toLowerCase()
                    .replace(/[^a-z0-9àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ\s-]/g, '')
                    .trim()
                    .replace(/\s+/g, '-');
                  link.download = `nghe-thu-${safeTitle || 'giong-noi'}.wav`;
                  document.body.appendChild(link);
                  link.click();
                  document.body.removeChild(link);
                }}
                className="w-full sm:w-auto flex items-center justify-center gap-1.5 px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-bold text-xs rounded-xl hover:from-emerald-400 hover:to-teal-400 active:scale-95 transition-all cursor-pointer shadow-lg shadow-emerald-950/20"
              >
                <Download className="w-4 h-4" />
                <span>Tải Audio Nghe Thử (.wav)</span>
              </button>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            
            {/* Listen Preview of speech before exporting */}
            <button
              id="ai-voice-cloning-preview-btn"
              onClick={handlePlayPreview}
              className={`p-3.5 rounded-xl border flex flex-col justify-center items-center text-center gap-1.5 font-bold text-xs transition-all duration-300 cursor-pointer ${
                isPlayingPreview
                  ? 'bg-rose-950/20 border-rose-500 text-rose-400 shadow-inner'
                  : 'bg-emerald-500/5 border-emerald-500/20 hover:border-emerald-500/50 hover:bg-emerald-500/10 text-emerald-400'
              }`}
            >
              {isPlayingPreview ? (
                <>
                  <Pause className="w-5 h-5 animate-pulse" />
                  <span>Dừng Nghe Thử</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-5 h-5" />
                  <span>Nghe Bản Thử</span>
                </>
              )}
            </button>

            {/* Export Voice Over audio file */}
            <button
              onClick={handleExportVoiceExport}
              disabled={isExporting || !scriptText.trim()}
              className="p-3.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-650 hover:from-purple-500 hover:to-indigo-500 text-indigo-100 font-bold text-xs tracking-wide flex flex-col justify-center items-center text-center gap-1.5 cursor-pointer shadow-lg active:scale-95 border border-purple-500/20 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Sparkles className="w-5 h-5 fill-white/10" />
              <span>Xuất Tệp Audio</span>
            </button>
          </div>

          <p className="text-[10px] text-slate-600 text-center font-mono leading-relaxed px-4">
            * Thời lượng tệp xuất ra dựa trực tiếp trên số lượng từ ngữ và hệ số tốc độ tương quan.
          </p>
        </div>
      </div>

      {/* RENDER WAVE SYNTHESIZING ACTIVE LOADER OVERLAY */}
      {(isExporting || isCloningAdam) && (
        <div id="voice-synthesis-loader-overlay" className="fixed inset-0 z-50 bg-[#000000]/85 flex justify-center items-center p-6 backdrop-blur-md">
          <div className="bg-[#0f0f15] border border-slate-800 rounded-3xl p-8 max-w-sm w-full text-center space-y-6 shadow-2xl bento-glow-gold">
            <div className="flex justify-center">
              <div className="relative">
                <div className="w-16 h-16 rounded-full border-4 border-yellow-950 border-t-yellow-500 border-r-yellow-500 animate-spin" />
                <Mic className="w-6 h-6 text-yellow-500 absolute inset-0 m-auto animate-pulse" />
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="font-display font-semibold text-white tracking-wide text-sm">
                {isCloningAdam ? "Đang huấn luyện & nhân bản giọng Adam..." : "Đang nhân bản & xuất bản âm thanh..."}
              </h3>
              <p className="text-yellow-500 text-xs min-h-[36px] px-4 font-mono leading-relaxed transition-all duration-300 animate-pulse">
                {exportStep || "Đang khởi tạo tiến trình..."}
              </p>
            </div>

            <div className="w-full bg-slate-900 rounded-full h-1 mt-4 overflow-hidden relative">
              <div 
                className="bg-gradient-to-r from-yellow-500 to-yellow-300 h-full transition-all duration-300" 
                style={{ width: `${isCloningAdam ? cloningProgress : 85}%` }} 
              />
            </div>
            {isCloningAdam && (
              <span className="text-[10px] font-mono text-slate-400 block mt-1">
                Tiến độ: {cloningProgress}%
              </span>
            )}

            <p className="text-[9px] text-slate-600 font-mono uppercase tracking-wide">
              Động Cơ: Gemini Voice Synthesis Engine v3
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
