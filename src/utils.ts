/**
 * Converts a base64 encoded audio string to a stable browser Object URL of a Blob.
 * This ensures broad HTML5 audio element compatibility and prevents size/CORS limits.
 */
export const base64ToBlobUrl = (base64String: string, mimeType = 'audio/mpeg'): string => {
  if (!base64String) return '';
  try {
    // If the base64 contains standard data URI prefix, extract it
    let pureBase64 = base64String;
    if (base64String.includes(';base64,')) {
      pureBase64 = base64String.split(';base64,')[1];
    }
    
    const binaryString = atob(pureBase64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    
    const blob = new Blob([bytes], { type: mimeType });
    return URL.createObjectURL(blob);
  } catch (error) {
    console.error("Failed to convert base64 to Blob URL:", error);
    // Fallback path in case of decoding issues
    return `data:${mimeType};base64,${base64String}`;
  }
};

/**
 * Clean & robust fall-back Text-To-Speech with HTML5 SpeechSynthesis
 * if the cloud model (Gemini-3.1-flash-tts) has rate limits/quota 429
 */
export const speakWithBrowserTTS = (
  text: string, 
  voiceId: string, 
  speed = 1.0, 
  onEnd: () => void, 
  onError: () => void
): void => {
  if (!('speechSynthesis' in window)) {
    alert("Trình duyệt không hỗ trợ Web Speech Synthesis API.");
    onError();
    return;
  }
  
  // Safe stop
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = speed || 1.0;

  // Track if Vietnamese or English
  const isVietnamese = voiceId === 'an' || voiceId === 'sang' || voiceId === 'vy' || /^[a-zA-Z0-9\s]*$/.test(text) === false || text.match(/[áàảãạăắằẳẵặâấầẩẫậéèẻẽẹêếềểễệíìỉĩịóòỏõọôốồổỗộơớờởỡợúùủũụưứừửữựýỳỷỹỵđ]/i);
  
  // Let's filter available system voice preferences
  const browserVoices = window.speechSynthesis.getVoices();
  let matchedBrowserVoice = null;

  if (isVietnamese) {
    // Look for vi-VN or generic vi locale
    matchedBrowserVoice = browserVoices.find(v => v.lang.toLowerCase().includes('vi'));
  } else {
    // Look for en-US or en-GB general locale
    matchedBrowserVoice = browserVoices.find(v => v.lang.toLowerCase().includes('en'));
  }

  // Fallback to Vietnamese or English if main check missed it
  if (!matchedBrowserVoice) {
    matchedBrowserVoice = browserVoices.find(v => v.lang.startsWith(isVietnamese ? 'vi' : 'en'));
  }

  // Adjust pitch based on target gender configuration
  const femaleVoiceIds = ['vy', 'sarah'];
  const isFemale = femaleVoiceIds.includes(voiceId?.toLowerCase());
  utterance.pitch = isFemale ? 1.25 : 0.95;

  if (matchedBrowserVoice) {
    utterance.voice = matchedBrowserVoice;
  }

  utterance.onend = () => {
    onEnd();
  };

  utterance.onerror = (e) => {
    console.error("Browser speech synthesis playing error:", e);
    onEnd();
  };

  window.speechSynthesis.speak(utterance);
};
