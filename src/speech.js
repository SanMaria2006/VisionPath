import { LANGUAGES, DESTINATIONS } from "./i18n.js";

export function getRecognitionConstructor() {
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

export function speak(text, lang, rate = 0.95) {
  if (!("speechSynthesis" in window)) return false;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;
  utterance.rate = rate;
  const voices = window.speechSynthesis.getVoices();
  const voice = voices.find(v => v.lang.toLowerCase() === lang.toLowerCase())
    || voices.find(v => v.lang.toLowerCase().startsWith(lang.slice(0,2).toLowerCase()));
  if (voice) utterance.voice = voice;
  window.speechSynthesis.speak(utterance);
  return true;
}

const normal = s => (s || "").toLocaleLowerCase().replace(/[.,!?।]/g, " ").replace(/\s+/g, " ").trim();

const COMMANDS = {
  "en-IN": {
    repeat: ["repeat", "say again"], next: ["next instruction", "next"], where: ["where am i", "my location"],
    stop: ["stop navigation", "end navigation"], obstacle: ["report obstacle", "there is an obstacle"],
    help: ["help", "what can i say"], go: ["take me to", "go to", "navigate to", "find route to"],
    destinations: { library: ["library"], gate: ["main gate", "gate"], admin: ["administrative block", "admin"], canteen: ["canteen"], auditorium: ["auditorium"] }
  },
  "hi-IN": {
    repeat: ["दोहराएँ", "फिर से बोलो", "दोबारा बोलो"], next: ["अगला निर्देश", "आगे बताओ"],
    where: ["मैं कहाँ हूँ", "मेरी जगह"], stop: ["नेविगेशन रोकें", "रास्ता बंद करो"],
    obstacle: ["रुकावट की रिपोर्ट", "यहाँ रुकावट है"], help: ["मदद", "क्या बोलूँ"],
    go: ["मुझे ले चलो", "जाओ", "रास्ता बताओ"], destinations: {
      library: ["लाइब्रेरी", "पुस्तकालय"], gate: ["मुख्य द्वार", "गेट"], admin: ["प्रशासनिक भवन"],
      canteen: ["कैंटीन"], auditorium: ["ऑडिटोरियम", "सभागार"]
    }
  },
  "ml-IN": {
    repeat: ["വീണ്ടും പറയുക", "ഒരിക്കൽ കൂടി"], next: ["അടുത്ത നിർദ്ദേശം", "അടുത്തത്"],
    where: ["ഞാൻ എവിടെയാണ്", "എന്റെ സ്ഥലം"], stop: ["നാവിഗേഷൻ നിർത്തുക", "നിർത്തുക"],
    obstacle: ["തടസ്സം റിപ്പോർട്ട് ചെയ്യുക", "തടസ്സമുണ്ട്"], help: ["സഹായം", "എന്ത് പറയാം"],
    go: ["എന്നെ കൊണ്ടുപോകൂ", "പോകൂ", "വഴി കാണിക്കൂ"], destinations: {
      library: ["ലൈബ്രറി"], gate: ["പ്രധാന കവാടം"], admin: ["അഡ്മിനിസ്ട്രേറ്റീവ് ബ്ലോക്ക്"],
      canteen: ["കാന്റീൻ"], auditorium: ["ഓഡിറ്റോറിയം"]
    }
  },
  "ta-IN": {
    repeat: ["மீண்டும் சொல்", "மீண்டும் சொல்லுங்கள்"], next: ["அடுத்த வழிமுறை", "அடுத்தது"],
    where: ["நான் எங்கே இருக்கிறேன்", "என் இடம்"], stop: ["வழிகாட்டலை நிறுத்து", "நிறுத்து"],
    obstacle: ["தடையைப் புகாரளி", "தடை உள்ளது"], help: ["உதவி", "என்ன சொல்லலாம்"],
    go: ["என்னை அழைத்துச் செல்", "செல்", "வழி காட்டு"], destinations: {
      library: ["நூலகம்"], gate: ["முதன்மை நுழைவாயில்"], admin: ["நிர்வாகக் கட்டிடம்"],
      canteen: ["உணவகம்"], auditorium: ["கலையரங்கம்"]
    }
  },
  "kn-IN": {
    repeat: ["ಮತ್ತೆ ಹೇಳಿ", "ಪುನರಾವರ್ತಿಸಿ"], next: ["ಮುಂದಿನ ಸೂಚನೆ", "ಮುಂದೆ"],
    where: ["ನಾನು ಎಲ್ಲಿದ್ದೇನೆ", "ನನ್ನ ಸ್ಥಳ"], stop: ["ನ್ಯಾವಿಗೇಶನ್ ನಿಲ್ಲಿಸಿ", "ನಿಲ್ಲಿಸಿ"],
    obstacle: ["ಅಡಚಣೆ ವರದಿ ಮಾಡಿ", "ಅಡಚಣೆ ಇದೆ"], help: ["ಸಹಾಯ", "ಏನು ಹೇಳಬಹುದು"],
    go: ["ನನ್ನನ್ನು ಕರೆದುಕೊಂಡು ಹೋಗಿ", "ಹೋಗಿ", "ದಾರಿ ತೋರಿಸಿ"], destinations: {
      library: ["ಗ್ರಂಥಾಲಯ"], gate: ["ಮುಖ್ಯ ಪ್ರವೇಶದ್ವಾರ"], admin: ["ಆಡಳಿತ ಕಟ್ಟಡ"],
      canteen: ["ಕ್ಯಾಂಟೀನ್"], auditorium: ["ಸಭಾಂಗಣ"]
    }
  },
  "gu-IN": {
    repeat: ["ફરીથી કહો", "ફરી કહો"], next: ["આગળની સૂચના", "આગળ"],
    where: ["હું ક્યાં છું", "મારું સ્થાન"], stop: ["નેવિગેશન બંધ કરો", "બંધ કરો"],
    obstacle: ["અવરોધની જાણ કરો", "અહીં અવરોધ છે"], help: ["મદદ", "શું કહી શકું"],
    go: ["મને લઈ જાઓ", "જાઓ", "રસ્તો બતાવો"], destinations: {
      library: ["લાઇબ્રેરી"], gate: ["મુખ્ય પ્રવેશદ્વાર"], admin: ["વહીવટી ઇમારત"],
      canteen: ["કેન્ટીન"], auditorium: ["ઓડિટોરિયમ"]
    }
  }
};

export function parseCommand(raw, lang) {
  const text = normal(raw);
  const c = COMMANDS[lang] || COMMANDS["en-IN"];
  for (const [type, phrases] of Object.entries({ repeat:c.repeat, next:c.next, where:c.where, stop:c.stop, obstacle:c.obstacle, help:c.help })) {
    if (phrases.some(p => text.includes(normal(p)))) return { type };
  }
  for (const [id, aliases] of Object.entries(c.destinations)) {
    if (aliases.some(a => text.includes(normal(a)))) return { type: "go", destination: id };
  }
  const enControls = COMMANDS["en-IN"];
  for (const [type, phrases] of Object.entries({ repeat:enControls.repeat, next:enControls.next, where:enControls.where, stop:enControls.stop, obstacle:enControls.obstacle, help:enControls.help })) {
    if (phrases.some(p => text.includes(normal(p)))) return { type };
  }
  const genericGo = c.go.some(p => text.includes(normal(p))) || enControls.go.some(p => text.includes(normal(p)));
  if (genericGo) return { type: "go", destination: null };
  // Also accept English destination names regardless of selected language.
  const en = COMMANDS["en-IN"];
  for (const [id, aliases] of Object.entries(en.destinations)) {
    if (aliases.some(a => text.includes(normal(a)))) return { type: "go", destination: id };
  }
  return { type: "unknown" };
}

export function formatStep(lang, index, metres, landmark) {
  const templates = {
    "en-IN": `Instruction ${index}. Continue approximately ${metres} metres towards ${landmark}. Path information is not verified.`,
    "hi-IN": `निर्देश ${index}। लगभग ${metres} मीटर ${landmark} की ओर आगे बढ़ें। रास्ते की जानकारी सत्यापित नहीं है।`,
    "ml-IN": `നിർദ്ദേശം ${index}. ഏകദേശം ${metres} മീറ്റർ ${landmark} ഭാഗത്തേക്ക് മുന്നോട്ട് പോകുക. വഴിവിവരം പരിശോധിച്ചിട്ടില്ല.`,
    "ta-IN": `வழிமுறை ${index}. சுமார் ${metres} மீட்டர் ${landmark} நோக்கிச் செல்லுங்கள். பாதைத் தகவல் சரிபார்க்கப்படவில்லை.`,
    "kn-IN": `ಸೂಚನೆ ${index}. ಸುಮಾರು ${metres} ಮೀಟರ್ ${landmark} ಕಡೆಗೆ ಮುಂದುವರಿಯಿರಿ. ಮಾರ್ಗದ ಮಾಹಿತಿ ಪರಿಶೀಲಿಸಲಾಗಿಲ್ಲ.`,
    "gu-IN": `સૂચના ${index}. લગભગ ${metres} મીટર ${landmark} તરફ આગળ વધો. રસ્તાની માહિતી ચકાસેલી નથી.`
  };
  const landmarks = {
    "en-IN": landmark,
    "hi-IN": landmark === "the central walkway" ? "मुख्य पैदल मार्ग" : "निर्धारित स्थान",
    "ml-IN": landmark === "the central walkway" ? "കേന്ദ്ര നടപ്പാത" : "നിർദ്ദിഷ്ട സ്ഥലം",
    "ta-IN": landmark === "the central walkway" ? "மைய நடைபாதை" : "குறிப்பிட்ட இடம்",
    "kn-IN": landmark === "the central walkway" ? "ಕೇಂದ್ರ ಪಾದಚಾರಿ ಮಾರ್ಗ" : "ನಿಗದಿತ ಸ್ಥಳ",
    "gu-IN": landmark === "the central walkway" ? "મધ્ય ચાલવાનો માર્ગ" : "નિર્ધારિત સ્થળ"
  };
  return (templates[lang] || templates["en-IN"]).replace(landmark, landmarks[lang] || landmark);
}

export function destinationName(id, lang) {
  const item = DESTINATIONS.find(d => d.id === id);
  return item?.label[lang] || item?.label["en-IN"] || id;
}
