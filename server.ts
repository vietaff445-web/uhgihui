import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini client with proper error handling
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not defined in the workspace environment variables. Please supply your API key in Settings > Secrets.");
  }
  return new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
};

// Real TTS Synthesis endpoint using gemini-3.1-flash-tts-preview
function pcmToWav(pcmBuffer: Buffer, sampleRate = 24000, numChannels = 1, bitsPerSample = 16): Buffer {
  const wavHeader = Buffer.alloc(44);
  
  // "RIFF"
  wavHeader.write("RIFF", 0);
  // File size - 8
  wavHeader.writeUInt32LE(36 + pcmBuffer.length, 4);
  // "WAVE"
  wavHeader.write("WAVE", 8);
  // "fmt "
  wavHeader.write("fmt ", 12);
  // Subchunk 1 size (16 for PCM)
  wavHeader.writeUInt32LE(16, 16);
  // Audio format (1 for PCM)
  wavHeader.writeUInt16LE(1, 20);
  // Number of channels (1)
  wavHeader.writeUInt16LE(numChannels, 22);
  // Sample rate (24000)
  wavHeader.writeUInt32LE(sampleRate, 24);
  // Byte rate = SampleRate * NumChannels * BitsPerSample/8
  wavHeader.writeUInt32LE(sampleRate * numChannels * (bitsPerSample / 8), 28);
  // Block align = NumChannels * BitsPerSample/8
  wavHeader.writeUInt16LE(numChannels * (bitsPerSample / 8), 32);
  // Bits per sample (16)
  wavHeader.writeUInt16LE(bitsPerSample, 34);
  // "data"
  wavHeader.write("data", 36);
  // Subchunk 2 size
  wavHeader.writeUInt32LE(pcmBuffer.length, 40);

  return Buffer.concat([wavHeader, pcmBuffer]);
}

// Resilient Rule-Based Fallback Content Engines in case of Gemini Rate/Demand limits (503/429)
const getFallbackScript = (prompt: string): string => {
  const pLower = prompt.toLowerCase();
  
  if (pLower.includes("whisk") || pLower.includes("mèo") || pLower.includes("đạo chích") || pLower.includes("trộm")) {
    return "Chào mừng bạn đến với thế giới của Whisk, một cô nàng mèo siêu đạo chích lanh lợi và bí ẩn tinh nghịch. Đêm nay, một nhiệm vụ đầy thử thách đang chờ đón cô nàng. Whisk bước đi lặng lẽ với đôi tai mèo trắng nhạy bén và bộ đồ đen ôm sát người. Cô khẽ lách qua hệ thống cảm biến laser bảo mật cao đỏ rực của dinh thự cổ. Chỉ bằng một bước nhảy hoàn hảo, Whisk đã tiếp cận thành công chiếc vương miện ngọc bích hồng lung linh rực rỡ dưới lớp kính bảo vệ. Nở nụ cười tinh quái mọc chiếc răng nanh nhỏ tuyệt đẹp, cô nhẹ nhàng vô hiệu hóa cảm biến và ôm lấy chiếc vương miện ngọc bích hồng rồi mất hút vào bóng đêm huyền diệu.";
  }
  
  if (pLower.includes("vinfast") || pLower.includes("vf9") || pLower.includes("xe điện") || pLower.includes("cầu rồng")) {
    return "Một buổi tối lung linh rực rỡ tại thành phố Đà Nẵng mộng mơ. Chiếc xe điện hạng sang VinFast VF9 màu xám anthracite huyền bí bắt đầu chuyển bánh đầy kiêu sa. Ánh trăng sáng rọi xuống dòng sông Hàn gợn sóng lấp lánh làm nổi bật dải đèn LED đặc trưng hình cánh chim của VF9. Xe từ từ lướt đi vô cùng mượt mà và êm ái tuyệt đối qua Cầu Rồng Đà Nẵng rực rỡ phun lửa hoành tráng. Không gian ngập trạng ánh sáng tương lai hòa quyện với gió biển trong lành. Đây là biểu tượng tự hào của công nghệ dẫn đầu, kiến tạo hành trình xanh đầy đẳng cấp và hứng khởi.";
  }
  
  if (pLower.includes("đà lạt") || pLower.includes("sương") || pLower.includes("du lịch") || pLower.includes("đồi chè")) {
    return "Bình minh thức giấc trên những đồi chè xanh mướt của thành phố sương mù Đà Lạt thơ mộng. Từng dải sương mù trắng xóa lững lờ trôi qua những tán rừng thông già lạnh giá và những căn nhà gỗ nhỏ. Không gian tĩnh lặng bình yên lạ thường, chỉ có tiếng gió khẽ lay động kẽ lá ngập bóng sương rọi. Những tia nắng sớm mai dịu nhẹ bắt đầu xuyên qua làn sương mờ ảo, mang đến hơi ấm trong trẻo lạ kỳ cho thung lũng sâu. Bước đi giữa thiên nhiên thơ mộng này, mọi áp lực mệt mỏi của cuộc sống dường như tan biến hoàn toàn, nhường chỗ cho sự an yên đích thực.";
  }
  
  if (pLower.includes("nợ") || pLower.includes("tài chính") || pLower.includes("startup") || pLower.includes("tiền") || pLower.includes("vượt nợ")) {
    return "Thử thách lớn nhất của tuổi trẻ chính là những gánh nặng tài chính khổng lồ cùng áp lực nợ nần đè nặng trên vai mỗi ngày trôi qua. Hình ảnh những chồng hóa đơn chất đầy bên chiếc máy tính bấm liên tục trong đêm tối muộn đã trở nên quá quen thuộc với nhiều người. Khắp nơi là áp lực vô hình nhưng quyết tâm vươn lên chưa bao giờ nguội tắt trong trái tim startup dũng cảm. Nhờ sự kiên trì, lập kế hoạch chi tiêu nghiêm ngặt và tinh thần không lùi bước trước giông bão, họ đã từng bước vượt qua khủng hoảng. Cuối cùng, cánh cửa tự do tài chính mở ra, đem đến thành quả xứng đáng sau những chuỗi ngày đầy dũng cảm dấn thân.";
  }

  // General default fallback script
  return `Chào mừng bạn đến với kịch bản trình chiếu tự động được cá nhân hóa đặc biệt theo ý tưởng: "${prompt}". Đây là không gian nghệ thuật nơi tinh hoa hình ảnh và chuyển động camera kết hợp chặt chẽ. Mỗi một giây trôi qua đều là kết tinh của dải ánh sáng rực rỡ cùng góc quay điện ảnh mượt mà tuyệt đối kể về câu chuyện lý tưởng của riêng bạn. Hãy cùng chúng tôi thư giãn lắng nghe và trải nghiệm bộ phim nghệ thuật lung linh sướng mờ phong cách Hollywood ngay sau đây.`;
};

const getFallbackStoryboard = (script: string) => {
  const sentences = script
    .split(/[.|!|?|#|:|;]|\n/)
    .map(s => s.trim())
    .filter(s => s.length > 5);

  const fallbackList: any[] = [];
  
  const whiskDesc = "a young female feline kemonomimi (humanoid anthropomorphic cat-thief girl) with bright yellow feline eyes, thick short white hair with fluffy white cat ears emerging from her hair, a slender white feline tail, dark brown skin, subtle white fangs when speaking, dressed in her signature slim-fit black trenchcoat with glowing gold buttons, black leather pants, long black boots, wearing a mysterious red bandana or red face mask covering her nose/mouth, active in vibrant twilight cyberpunk alleys, laser alarms, high-end vaults, or rooftop night landscapes";

  const targetSentences = sentences.length >= 3 ? sentences : [
    ...sentences,
    "Hãy cảm nhận sự hòa quyện tuyệt vời của từng thước phim đặc sắc.",
    "Hành trình kết dệt trải nghiệm điện ảnh đã hoàn thành viên mãn."
  ].slice(0, 4);

  targetSentences.forEach((sentence, idx) => {
    let visualPrompt = `Ultra realistic cinematic photography, 8k detail, Hollywood lighting, documentary style, ${sentence}`;
    let camera = "Slow moving panning shot";
    let emotion = "Relatable presentation";
    let keyObjects = "relevant background elements";
    let searchKeywords = "cinematic, realistic";

    const sLower = sentence.toLowerCase();

    if (sLower.includes("whisk") || sLower.includes("mèo") || sLower.includes("đạo chích") || sLower.includes("trộm")) {
      visualPrompt = `Close-up cinematic shot of ${whiskDesc}. She is actively performing a high tech heist under glowing neon lights, 8k resolution, volumetric smoke.`;
      camera = idx % 2 === 0 ? "Side profile tracking shot" : "Dramatic macro close-up of feline eyes";
      emotion = "Mischievous and clever";
      keyObjects = "whisk white hair cat ears, laser grid beam backdrop";
      searchKeywords = "cyberpunk cat girl thief, neon alleyway";
    } 
    else if (sLower.includes("vinfast") || sLower.includes("vf9") || sLower.includes("xe điện") || sLower.includes("cầu rồng") || sLower.includes("sông hàn")) {
      visualPrompt = `Stunning tracking shot of a sleek modern luxury electric SUV VinFast VF9 driving smoothly over the majestic Dragon Bridge in Da Nang at night, golden lights reflecting on the river, movie style, 8k resolution, shot on 35mm lens.`;
      camera = idx % 2 === 0 ? "Wide angle low drone shot" : "Three quarter dynamic tracking shot of vehicle front headlight";
      emotion = "Luxurious and futuristic";
      keyObjects = "VinFast VF9 electric SUV, glowing bridge LEDs, river ripples";
      searchKeywords = "luxury electric car night, bridge city sunset";
    }
    else if (sLower.includes("đà lạt") || sLower.includes("sương") || sLower.includes("rừng thông") || sLower.includes("đồi chè")) {
      visualPrompt = `Breathtaking morning sunrise view over the lush green pine valleys and tea plantations of Da Lat, soft golden mist creeping between rustic wooden cabins, ethereal lighting, high realism landscape photograph.`;
      camera = "Slow scenic aerial tilt shot";
      emotion = "Deeply serene and peaceful";
      keyObjects = "rolling hills, thick blanket of fog, forest sunrise";
      searchKeywords = "misty mountain forest morning, tea hill hills";
    }
    else if (sLower.includes("nợ") || sLower.includes("tài chính") || sLower.includes("hóa đơn") || sLower.includes("startup") || sLower.includes("tiền")) {
      visualPrompt = `Moody realistic scene of a stressed young person sitting at a desk late at night, surrounded by piles of bills, glowing budget charts on a laptop screen, single desk lamp casting strong shadows, emotional weight, cinematic photography.`;
      camera = "Static medium high-contrast shot";
      emotion = "Overwhelmed and determined";
      keyObjects = "financial charts, bills, computer, desk lamp light";
      searchKeywords = "office stress bills night, finance chart computer";
    }

    fallbackList.push({
      narration: sentence,
      visualPrompt: visualPrompt,
      camera: camera,
      emotion: emotion,
      keyObjects: keyObjects,
      searchKeywords: searchKeywords
    });
  });

  return fallbackList;
};

app.post("/api/tts", async (req, res) => {
  try {
    const { text, voice, pitch, stability, clarity, speed } = req.body;
    if (!text) {
      return res.status(400).json({ error: "Văn bản để tổng hợp giọng nói là bắt buộc!" });
    }

    const ai = getGeminiClient();

    // Map the selected app voice into one of Gemini's prebuilt voices: 'Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr'
    let ttsVoice = "Zephyr"; 
    const lowerVoice = (voice || "").toLowerCase();
    
    if (lowerVoice.includes("sarah") || lowerVoice.includes("vy") || lowerVoice.includes("sarah-pro") || lowerVoice.includes("female")) {
      ttsVoice = "Kore"; // Warm female voice
    } else if (lowerVoice.includes("alex") || lowerVoice.includes("an") || lowerVoice.includes("puck")) {
      ttsVoice = "Puck"; // standard narration male voice
    } else if (lowerVoice.includes("sang") || lowerVoice.includes("adam") || lowerVoice.includes("clone_adam") || lowerVoice.includes("zephyr")) {
      ttsVoice = "Zephyr"; // professional deep male voice
    } else {
      ttsVoice = "Charon"; // energetic general voice
    }

    // Design the audio prompt with contextual directives to adjust tone according to parameters
    const speechPrompt = `Please speak this text using professional pronunciation, keeping tone natural, stable, and clear: "${text}"`;

    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-tts-preview",
      contents: [{ parts: [{ text: speechPrompt }] }],
      config: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: ttsVoice },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      return res.status(500).json({ error: "Không thể lấy dữ liệu âm thanh tổng hợp từ mô hình Gemini." });
    }

    // Convert raw PCM to a valid WAV file
    const pcmBuffer = Buffer.from(base64Audio, "base64");
    const wavBuffer = pcmToWav(pcmBuffer);
    const base64Wav = wavBuffer.toString("base64");

    res.json({ audio: base64Wav });
  } catch (err: any) {
    console.error("Lỗi tổng hợp giọng nói Gemini TTS:", err);
    const errStr = String(err.message || "");
    const isQuota = errStr.includes("429") || errStr.toLowerCase().includes("quota") || errStr.includes("RESOURCE_EXHAUSTED") || errStr.includes("quota exceeded");
    if (isQuota) {
      return res.status(429).json({
        error: "Hạn mức miễn phí của mô hình Gemini-3.1-flash-tts đã tạm thời hết (Rate Limit 429). Đang chuyển hướng sang loa dự phòng Web Speech Synthesis của thiết bị..."
      });
    }
    // Return custom code for other server errors too to let the browser speak directly
    res.status(503).json({ error: "Dịch vụ đàm thoại Gemini TTS đang bận (503). Đang hướng luồng phát sang giọng nói thiết bị khách hàng trực tiếp..." });
  }
});

// Real AI Script Generation helper endpoint
app.post("/api/generate-script", async (req, res) => {
  const { prompt, tone, style, targetSegments } = req.body;
  if (!prompt) {
    return res.status(400).json({ error: "Yêu cầu ý tưởng/prompt bài viết!" });
  }

  try {
    const ai = getGeminiClient();
    const model = "gemini-3.5-flash";
    
    let lengthInstruction = "Hãy viết kịch bản sạch (không ghi chú phân cảnh vô ích, tập trung vào lời nói để đọc thoại dễ dàng).";
    if (targetSegments) {
      lengthInstruction = `QUAN TRỌNG: Kịch bản này BẮT BUỘC phải được cấu trúc để chia ra thành chính xác khoảng ${targetSegments} phân cảnh riêng biệt bằng cách viết đúng ${targetSegments} câu/đoạn thuyết minh ngắn độc lập (mỗi câu/đoạn viết trên một dòng, phân tách rõ bởi một dòng trống). Câu chuyện cần được phát triển mạch lạc từ đầu đến cuối tương ứng với đúng số lượng dòng thuyết minh được yêu cầu. Không để các nhãn như 'Phân cảnh 1', hãy chỉ để nội dung thuyết minh sạch dải liên tiếp.`;
    }

    const creativePrompt = `Hãy viết một kịch bản đọc thoại (Voice over script) hoặc kịch bản video chuyên nghiệp bằng tiếng Việt từ ý tưởng sau: "${prompt}".
Phong cách giọng đọc: ${tone || "Ấm áp, truyền cảm, chuyên nghiệp"}.
Cấu trúc kịch bản: ${style || "Trực tiếp, có điểm nhấn"}.
${lengthInstruction}
`;

    const response = await ai.models.generateContent({
      model,
      contents: creativePrompt,
    });

    res.json({ script: response.text });
  } catch (err: any) {
    console.warn("[FallBack Engine] Lỗi khi tạo kịch bản AI, kích hoạt kịch bản sao lưu dự phòng:", err.message || err);
    let fallbackScript = getFallbackScript(prompt);
    if (targetSegments && targetSegments > 5) {
      const sentences = fallbackScript.split(/[.?!]+/).map(s => s.trim()).filter(Boolean);
      let extendedSentences = [...sentences];
      while (extendedSentences.length < targetSegments) {
        extendedSentences = [...extendedSentences, ...sentences.map(s => s + " (Chuyển tiếp nhịp điệu phân đoạt mới.)")];
      }
      fallbackScript = extendedSentences.slice(0, targetSegments).join(".\n\n");
    }
    res.json({ script: fallbackScript, isFallback: true });
  }
});

// Real AI-driven visual storyboard generator sentence-by-sentence
app.post("/api/generate-storyboard", async (req, res) => {
  const { script } = req.body;
  if (!script) {
    return res.status(400).json({ error: "Yêu cầu kịch bản thuyết minh để tạo storyboard!" });
  }

  try {
    const ai = getGeminiClient();
    const model = "gemini-3.5-flash";

    const promptText = `
You are an expert Visual Storyboard AI.
Goal: Break down the provided narration script into consecutive narration segments (approximately 5-10 seconds of spoken script per segment, roughly one or two sentences).
For each segment, create a detailed, highly cinematic, consistent image visual prompt matching these rules:

1. Every visual prompt MUST directly represent the exact actions, people, locations, emotions, or financial concepts mentioned in the narration. No generic placeholders.
2. If the narration mentions numbers, debt, money, credit cards, or financial stress: visualize them literally using objects like dollar bills, cards, graphs, billing statements, computers, calculator, or realistic struggle portraits.
3. Keep visual style consistencies (Ultra realistic cinematic photography, 8k detail, Hollywood lighting, documentary storytelling, consistent atmosphere).
4. Provide English search terms to retrieve appropriate high-quality images from a curated asset library.
5. SPECIAL CHARACTER DESIGN RULE (Whisk): If the narration/script is about "Whisk" (the mischievous cat thief character), you MUST design her consistently in every frame. Whisk MUST be portrayed as: "a young female feline kemonomimi (humanoid anthropomorphic cat-thief girl) with bright yellow feline eyes, thick short white hair with fluffy white cat ears emerging from her hair, a slender white feline tail, dark brown skin, subtle white fangs when speaking, dressed in her signature slim-fit black trenchcoat with glowing gold buttons, black leather pants, long black boots, wearing a mysterious red bandana or red face mask covering her nose/mouth, holding thief lockpicks, high tech scanner devices, or a shining pink jewel, active in vibrant twilight cyberpunk alleys, laser alarms, high-end vaults, or rooftop night landscapes". Make every single visual prompt description for her extremely rich and detailed so image engines like Flux or Leonardo can render her flawlessly.

Your response MUST be a valid JSON array of objects, with NO surrounding explanation or notes. Ensure the output strictly conforms to this structure:
[
  {
    "narration": "Original Vietnamese narration text for this segment",
    "visualPrompt": "Very rich, detailed cinematic English image generation prompt (photorealistic, 8k, hollywood lighting, drama style, etc.)",
    "camera": "Camera movement or framing (e.g., 'Cinematic close-up', 'Wide angle establishing shot', 'Tracking medium shot')",
    "emotion": "Dominant emotion (e.g., 'Overwhelmed', 'Tense', 'Relieved', 'Skepticism', 'Curious', 'Frustrated')",
    "keyObjects": "Core visual items mentioned or depicted (e.g., 'Credit card pile, calculator, stacked bills')",
    "searchKeywords": "3-5 high-relevance English search words separated by commas for searching unspash/stock images (e.g. 'credit card debt stressed man, dollars, empty wallet')"
  }
]

NARATION SCRIPT TO PROCESS:
"${script}"
`;

    const response = await ai.models.generateContent({
      model,
      contents: promptText,
      config: {
        responseMimeType: "application/json",
      },
    });

    const outputJsonString = response.text || "[]";
    const parsedData = JSON.parse(outputJsonString);

    res.json({ storyboard: parsedData });
  } catch (err: any) {
    console.warn("[FallBack Engine] Lỗi kích hoạt phân dải mành phân cảnh dự phòng cho kịch bản:", err.message || err);
    try {
      const fallbackStoryboard = getFallbackStoryboard(script);
      res.json({ storyboard: fallbackStoryboard, isFallback: true });
    } catch (fallbackErr: any) {
      console.error("Lỗi kịch bản phân dải dự phòng:", fallbackErr);
      res.status(500).json({ error: "Không thể xử lý phân giải kịch bản, ngay cả bằng thuật toán sao lưu dự phòng." });
    }
  }
});

// Leonardo AI Image Generation proxy
app.post("/api/generate-image-leonardo", async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: "Yêu cầu prompt sinh ảnh!" });
    }

    const key = process.env.LEONARDO_API_KEY;
    if (!key) {
      return res.status(400).json({
        error: "Chưa cấu hình LEONARDO_API_KEY trong hệ thống. Hãy điền key của bạn trong tab Cài đặt Bảo mật để thực hiện.",
        fallback: true
      });
    }

    console.log("[Leonardo AI] Gọi API phác họa sinh ảnh...");
    const initRes = await fetch("https://cloud.leonardo.ai/api/rest/v1/generations", {
      method: "POST",
      headers: {
        "accept": "application/json",
        "content-type": "application/json",
        "authorization": `Bearer ${key}`
      },
      body: JSON.stringify({
        prompt: prompt,
        height: 576,
        width: 1024,
        num_images: 1,
        modelId: "b24e403d-143d-49d8-99e6-0be4e22e57b1", // PhotoReal V2 model signature
        presetStyle: "DYNAMIC",
        promptMagic: true
      })
    });

    if (!initRes.ok) {
      const errText = await initRes.text();
      return res.status(initRes.status).json({ error: `Leonardo API báo lỗi: ${initRes.status} - ${errText}` });
    }

    const initData: any = await initRes.json();
    const generationId = initData.sdGenerationJob?.generationId;

    if (!generationId) {
      return res.status(500).json({ error: "Không khởi tạo được tác vụ tạo ảnh của Leonardo. Kiểm tra lại hạn mức tài khoản." });
    }

    // Polling results with safety timeout
    let imageUrl = "";
    for (let i = 0; i < 10; i++) {
      await new Promise(resolve => setTimeout(resolve, 2000));
      const r = await fetch(`https://cloud.leonardo.ai/api/rest/v1/generations/${generationId}`, {
        method: "GET",
        headers: {
          "accept": "application/json",
          "authorization": `Bearer ${key}`
        }
      });

      if (r.ok) {
        const data: any = await r.json();
        const images = data.generations_by_pk?.generated_images;
        if (images && images.length > 0) {
          imageUrl = images[0].url;
          break;
        }
      }
    }

    if (!imageUrl) {
      return res.status(504).json({ error: "Quá thời gian phản hồi từ máy chủ Leonardo AI. Vui lòng thử lại sau." });
    }

    res.json({ url: imageUrl });
  } catch (err: any) {
    console.error("Lỗi khi kết nối với Leonardo AI:", err);
    res.status(500).json({ error: err.message || "Lỗi ngoại lệ khi tạo ảnh Leonardo!" });
  }
});

// Flux (Replicate) Image Generation proxy
app.post("/api/generate-image-flux", async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: "Yêu cầu prompt sinh ảnh!" });
    }

    const key = process.env.FLUX_API_KEY || process.env.REPLICATE_API_TOKEN;
    if (!key) {
      return res.status(400).json({
        error: "Chưa cấu hình FLUX_API_KEY trong hệ thống. Hãy điền token Replicate của bạn trong mục Cấu hình Bảo mật để kích hoạt.",
        fallback: true
      });
    }

    console.log("[Flux API] Gọi sinh ảnh Flux thông qua Replicate...");
    const initRes = await fetch("https://api.replicate.com/v1/predictions", {
      method: "POST",
      headers: {
        "Authorization": `Token ${key}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        version: "black-forest-labs/flux-schnell",
        input: {
          prompt: prompt,
          aspect_ratio: "16:9",
          output_format: "jpg"
        }
      })
    });

    if (!initRes.ok) {
      const errText = await initRes.text();
      return res.status(initRes.status).json({ error: `Replicate API trả lỗi: ${initRes.status} - ${errText}` });
    }

    const prediction: any = await initRes.json();
    const predictionId = prediction.id;

    // Polling prediction status
    let imageUrl = "";
    for (let i = 0; i < 10; i++) {
      await new Promise(resolve => setTimeout(resolve, 2000));
      const resPoll = await fetch(`https://api.replicate.com/v1/predictions/${predictionId}`, {
        method: "GET",
        headers: {
          "Authorization": `Token ${key}`
        }
      });

      if (resPoll.ok) {
        const pollData: any = await resPoll.json();
        if (pollData.status === "succeeded") {
          imageUrl = Array.isArray(pollData.output) ? pollData.output[0] : pollData.output;
          break;
        } else if (pollData.status === "failed") {
          return res.status(500).json({ error: "Mẫu dự báo sinh ảnh Flux trên Replicate bị thất bại." });
        }
      }
    }

    if (!imageUrl) {
      return res.status(504).json({ error: "Thời gian kết chuyển ảnh của Flux API vượt quá hạn định." });
    }

    res.json({ url: imageUrl });
  } catch (err: any) {
    console.error("Lỗi khi kết nối với Flux API:", err);
    res.status(500).json({ error: err.message || "Lỗi ngoại lệ khi tạo ảnh Flux!" });
  }
});

// Check if Gemini API key configuration is active
app.get("/api/config-status", (req, res) => {
  res.json({
    hasApiKey: !!process.env.GEMINI_API_KEY,
    hasLeonardoApiKey: !!process.env.LEONARDO_API_KEY,
    hasFluxApiKey: !!(process.env.FLUX_API_KEY || process.env.REPLICATE_API_TOKEN)
  });
});

// Vite middleware mounting in dev or serving resources in production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Full-Stack Server] Đang chạy trên cổng ${PORT}`);
  });
}

startServer();
