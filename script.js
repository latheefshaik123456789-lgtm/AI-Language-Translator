// ===========================================
// AI Language Translator
// Developed by: Latheef Shaik
// ===========================================

// Elements

const inputText = document.getElementById("inputText");
const outputText = document.getElementById("outputText");

const fromLanguage = document.getElementById("fromLanguage");
const toLanguage = document.getElementById("toLanguage");

const translateBtn = document.getElementById("translateBtn");
const swapBtn = document.getElementById("swapBtn");

const copyBtn = document.getElementById("copyBtn");
const speakBtn = document.getElementById("speakBtn");
const clearBtn = document.getElementById("clearBtn");
const downloadBtn = document.getElementById("downloadBtn");


const count = document.getElementById("count");
const themeBtn = document.getElementById("themeBtn");

// ===============================
// Character Counter
// ===============================

inputText.addEventListener("input", () => {

    count.textContent = inputText.value.length;

});

// ===============================
// Translate
// ===============================

translateBtn.addEventListener("click", translateText);

async function translateText(){

    const text = inputText.value.trim();

    if(text===""){

        showToast("Please enter some text.");

        return;

    }

    outputText.value="⏳ Translating...";

    try{

        const url =
        `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${fromLanguage.value}|${toLanguage.value}`;

        const response = await fetch(url);

        const data = await response.json();

        if(data.responseData){

            outputText.value = data.responseData.translatedText;

            saveHistory(text, outputText.value);

            showToast("Translation completed!");

        }else{

            outputText.value="Translation failed.";

        }

    }

    catch(error){

        outputText.value="Unable to connect to Translation API.";

        showToast("Network Error");

    }

}

// ===============================
// Swap Languages
// ===============================

swapBtn.addEventListener("click",()=>{

    let temp = fromLanguage.value;

    fromLanguage.value = toLanguage.value;

    toLanguage.value = temp;

    let tempText = inputText.value;

    inputText.value = outputText.value;

    outputText.value = tempText;

});

// ===============================
// Copy
// ===============================

copyBtn.addEventListener("click",()=>{

    if(outputText.value===""){

        showToast("Nothing to copy.");

        return;

    }

    navigator.clipboard.writeText(outputText.value);

    showToast("Copied Successfully!");

});
// ===============================
// Download Translation
// ===============================

downloadBtn.addEventListener("click", () => {

    if (outputText.value.trim() === "") {

        showToast("Nothing to download.");

        return;

    }

    const blob = new Blob([outputText.value], { type: "text/plain" });

    const link = document.createElement("a");

    link.href = URL.createObjectURL(blob);

    link.download = "Translated_Text.txt";

    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);

    URL.revokeObjectURL(link.href);

    showToast("Downloaded Successfully!");

});

// ===============================
// Speak Translation
// ===============================

speakBtn.addEventListener("click", () => {

    if (!outputText.value.trim()) {
        showToast("Nothing to speak.");
        return;
    }

    // Stop any current speech
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(outputText.value);

    // Language mapping
    const languageMap = {
        en: "en-US",
        hi: "hi-IN",
        te: "te-IN",
        ta: "ta-IN",
        kn: "kn-IN",
        ml: "ml-IN"
    };

    utterance.lang = languageMap[toLanguage.value] || "en-US";

    utterance.rate = 1;
    utterance.pitch = 1;
    utterance.volume = 1;

    // Wait for voices to load
    let voices = speechSynthesis.getVoices();

    if (voices.length === 0) {
        speechSynthesis.onvoiceschanged = () => {
            voices = speechSynthesis.getVoices();

            const voice = voices.find(v => v.lang === utterance.lang);

            if (voice) {
                utterance.voice = voice;
            }

            speechSynthesis.speak(utterance);
        };
    } else {

        const voice = voices.find(v => v.lang === utterance.lang);

        if (voice) {
            utterance.voice = voice;
        }

        speechSynthesis.speak(utterance);
    }

});

// ===============================
// Clear
// ===============================

clearBtn.addEventListener("click",()=>{

    inputText.value="";

    outputText.value="";

    count.textContent="0";

    showToast("Cleared");

});

// ===============================
// Theme
// ===============================

themeBtn.addEventListener("click",()=>{

    document.body.classList.toggle("dark");

    if(document.body.classList.contains("dark")){

        themeBtn.innerHTML="☀️ Light Mode";

    }

    else{

        themeBtn.innerHTML="🌙 Dark Mode";

    }

});

// ===============================
// Ctrl + Enter
// ===============================

inputText.addEventListener("keydown",(e)=>{

    if(e.ctrlKey && e.key==="Enter"){

        translateText();

    }

});

// ===============================
// Auto Resize
// ===============================

inputText.addEventListener("input",()=>{

    inputText.style.height="auto";

    inputText.style.height=inputText.scrollHeight+"px";

});

// ===============================
// Toast Notification
// ===============================

function showToast(message){

    const old=document.querySelector(".toast");

    if(old){

        old.remove();

    }

    const toast=document.createElement("div");

    toast.className="toast";

    toast.innerHTML=message;

    document.body.appendChild(toast);

    setTimeout(()=>{

        toast.remove();

    },2500);

}

// ===============================
// Translation History
// ===============================

function saveHistory(input,output){

    let history = JSON.parse(localStorage.getItem("translatorHistory")) || [];

    history.push({

        input:input,

        output:output,

        time:new Date().toLocaleString()

    });

    if(history.length>20){

        history.shift();

    }

    localStorage.setItem("translatorHistory",JSON.stringify(history));

}