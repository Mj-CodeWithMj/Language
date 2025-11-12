document.addEventListener("DOMContentLoaded", () => {
  const translateButton = document.getElementById("translate-button");
  const swapButton = document.getElementById("swap-languages");
  const sourceText = document.getElementById("source-text");
  const translatedText = document.getElementById("translated-text");
  const sourceLabel = document.getElementById("source-label");
  const targetLabel = document.getElementById("target-label");
  const speakButton = document.getElementById("speak-button");

  // Default: English → Swahili
  let sourceLang = "en";
  let targetLang = "sw";
  let availableVoices = [];

  // Load available voices
  function loadVoices() {
    availableVoices = speechSynthesis.getVoices();
    if (!availableVoices.length) {
      speechSynthesis.onvoiceschanged = () => {
        availableVoices = speechSynthesis.getVoices();
      };
    }
  }
  loadVoices();

  // 🗣️ Speak translation
  speakButton.addEventListener("click", () => {
    const textToSpeak = translatedText.textContent.trim();
    if (!textToSpeak) return;
    const utter = new SpeechSynthesisUtterance(textToSpeak);

    const voice =
      availableVoices.find(v => /(sw(-TZ|-KE)?)/i.test(v.lang)) ||
      availableVoices.find(v => /google.*swahili/i.test(v.name)) ||
      availableVoices.find(v => /en/i.test(v.lang));

    if (voice) utter.voice = voice;
    utter.lang = targetLang === "sw" ? "sw-TZ" : "en-US";
    utter.rate = 1.0;
    utter.pitch = 1.0;

    speechSynthesis.cancel();
    speechSynthesis.speak(utter);
  });

  // 🔁 Swap direction
  swapButton.addEventListener("click", () => {
    // Swap UI labels
    [sourceLabel.textContent, targetLabel.textContent] = [targetLabel.textContent, sourceLabel.textContent];
    [sourceText.value, translatedText.textContent] = [translatedText.textContent, sourceText.value];

    // Swap language codes intelligently
    if (sourceLang === "en" && targetLang === "sw") {
      sourceLang = "sw";
      targetLang = "en"; // Swahili → English
    } else if (sourceLang === "sw" && targetLang === "en") {
      sourceLang = "en";
      targetLang = "sw"; // English → Swahili
    } else if (sourceLang === "gu" && targetLang === "sw") {
      sourceLang = "sw";
      targetLang = "gu"; // Swahili → Gujarati
    } else {
      sourceLang = "gu";
      targetLang = "sw"; // Gujarati → Swahili
    }

    console.log(`🔁 Swapped: source=${sourceLang}, target=${targetLang}`);
  });

  // 🌍 Translate text
// 🌍 Translate text
translateButton.addEventListener("click", async () => {
  const text = sourceText.value.trim();
  if (!text) {
    translatedText.innerHTML = "<em>Please enter some text.</em>";
    return;
  }

  translatedText.innerHTML = "<em>Translating...</em>";

  try {
    const res = await fetch("/translate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, target: targetLang }),
    });
    const data = await res.json();

    if (data.error) {
      translatedText.innerHTML = `<span style="color:red;">${data.error}</span>`;
    } else {
      // ✅ Show translated text
      translatedText.textContent = data.translatedText;
      console.log("✅ Translated:", data.translatedText);
    }
  } catch (err) {
    translatedText.innerHTML = "<span style='color:red;'>Translation failed.</span>";
    console.error("Translation error:", err);
  }
});

});
