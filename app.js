var shadow = document.getElementsByClassName("reactor-container");
function gettext() 
{
  if (!recognition) {
    document.getElementById("conversation-status").textContent = "Speech recognition is not supported in this browser.";
    setInterfaceState("VOICE INPUT UNAVAILABLE", "error");
    return;
  }
  document.getElementById("conversation-status").textContent = "Listening...";
  setInterfaceState("CONNECTING...", "busy");
  try {
    recognition.start();
  } catch {
    document.getElementById("conversation-status").textContent = "Already listening. Please wait for VASH to finish.";
  }
}
function setInterfaceState(label, mode) {
  const state = document.getElementById("interface-state");
  const statusPanel = state && state.parentElement;
  const page = document.querySelector(".fullpage");
  const prompt = document.getElementById("reactor-prompt");
  if (state) state.textContent = label;
  if (statusPanel) {
    ["is-listening", "is-speaking", "is-busy", "is-error", "is-ready"].forEach(className => statusPanel.classList.remove(className));
    if (mode) statusPanel.classList.add("is-" + mode);
  }
  if (page) page.classList.toggle("listening", mode === "listening");
  if (prompt) prompt.textContent = mode === "listening" ? "LISTENING..." : mode === "busy" ? "PROCESSING..." : "TAP TO SPEAK";
}
function speak(text)
 {
  document.getElementById("assistant-reply").textContent = text;
  const text_speak = new SpeechSynthesisUtterance(text);
  text_speak.rate = 1;
  text_speak.volume = 2;
  text_speak.pitch = 1;
  text_speak.onstart = () => {
    document.getElementById("conversation-status").textContent = "VASH is speaking...";
    setInterfaceState("VASH SPEAKING", "speaking");
  };
  text_speak.onend = () => {
    document.getElementById("conversation-status").textContent = "Click the reactor to speak again.";
    setInterfaceState("INTERFACE READY", "ready");
  };
  window.speechSynthesis.speak(text_speak);
}
function handleNewCommand(message) {
  if (message.trim() === "naresh") {
    speak("Naresh has entered the chat!");
    return true;
  }
  if (message.includes("what can you do") || message.includes("help")) {
    speak("You can ask me for the time, date, and weather; set a reminder; search the web; open a website; calculate; or ask me to stop speaking.");
    return true;
  }
  if (message.includes("stop speaking") || message.includes("be quiet") || message === "stop") {
    window.speechSynthesis.cancel();
    document.getElementById("assistant-reply").textContent = "Speech stopped.";
    document.getElementById("conversation-status").textContent = "Click the reactor to speak again.";
    setInterfaceState("INTERFACE READY", "ready");
    return true;
  }
  if (message.includes("what time") || message === "time") {
    speak("It is " + new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }));
    return true;
  }
  if (message.includes("what date") || message.includes("what is the date") || message === "date" || message.includes("today's date")) {
    speak("Today is " + new Date().toLocaleDateString([], { weekday: "long", year: "numeric", month: "long", day: "numeric" }));
    return true;
  }
  if (message.includes("weather")) {
    getWeather();
    return true;
  }
  const reminder = message.match(/remind me in (\d+) (seconds?|minutes?|hours?) to (.+)/);
  if (reminder) {
    const amount = Number(reminder[1]);
    const unit = reminder[2].startsWith("second") ? 1000 : reminder[2].startsWith("minute") ? 60000 : 3600000;
    const reminderText = reminder[3];
    if (!amount || amount * unit > 604800000) {
      speak("Please choose a reminder time between one second and about a week.");
    } else {
      speak("Okay, I will remind you to " + reminderText + " in " + amount + " " + reminder[2] + ". Keep this page open.");
      window.setTimeout(() => speak("Reminder: " + reminderText), amount * unit);
    }
    return true;
  }
  const search = message.match(/\bsearch(?: for)?\s+(.+?)(?:\s+in\s+(youtube|wikipedia|reddit|google))?$/);
  if (search) {
    const query = search[2] ? search[1] + " site:" + search[2] + ".com" : search[1];
    window.open("https://www.google.com/search?q=" + encodeURIComponent(query), "_blank", "noopener");
    speak("Searching for " + search[1]);
    return true;
  }
  const openSite = message.match(/^open\s+(.+?)(?:\s+(?:website|page))?$/);
  if (openSite) {
    const site = openSite[1].trim().replace(/\s+/g, "");
    const url = /^https?:\/\//.test(site) ? site : "https://" + (site.includes(".") ? site : site + ".com");
    window.open(url, "_blank", "noopener");
    speak("Opening " + openSite[1]);
    return true;
  }
  return false;
}
function getWeather() {
  const status = document.getElementById("conversation-status");
  if (!navigator.geolocation) {
    speak("Location is not available in this browser, so I cannot get your local weather.");
    return;
  }
  status.textContent = "Getting your location for the weather...";
  setInterfaceState("CHECKING WEATHER", "busy");
  navigator.geolocation.getCurrentPosition(async ({ coords }) => {
    try {
      const url = "https://api.open-meteo.com/v1/forecast?latitude=" + coords.latitude + "&longitude=" + coords.longitude + "&current=temperature_2m,weather_code&temperature_unit=celsius";
      const response = await fetch(url);
      if (!response.ok) throw new Error("Weather request failed");
      const data = await response.json();
      const conditions = { 0: "clear", 1: "mostly clear", 2: "partly cloudy", 3: "overcast", 45: "foggy", 48: "foggy", 51: "light drizzle", 53: "drizzle", 55: "heavy drizzle", 61: "light rain", 63: "rain", 65: "heavy rain", 71: "light snow", 73: "snow", 75: "heavy snow", 80: "rain showers", 81: "rain showers", 82: "heavy rain showers", 95: "thunderstorms", 96: "thunderstorms", 99: "thunderstorms" };
      const current = data.current;
      speak("It is " + Math.round(current.temperature_2m) + " degrees Celsius and " + (conditions[current.weather_code] || "conditions are changing") + " at your location.");
    } catch {
      speak("I could not retrieve the weather right now. Please try again later.");
    }
  }, () => speak("I need location access to get your local weather. Please allow location access and try again."), { timeout: 10000 });
}
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const recognition = SpeechRecognition ? new SpeechRecognition() : null;
let recognitionError = false;
if (recognition) {
recognition.onstart = () => {
  recognitionError = false;
  document.querySelector(".reactor-container").classList.add("listening");
  document.getElementById("conversation-status").textContent = "Listening...";
  setInterfaceState("LISTENING", "listening");
};
recognition.onend = () => {
  document.querySelector(".reactor-container").classList.remove("listening");
  if (!recognitionError && !window.speechSynthesis.speaking && !window.speechSynthesis.pending) {
    document.getElementById("conversation-status").textContent = "Click the reactor to speak again.";
    setInterfaceState("INTERFACE READY", "ready");
  }
};
recognition.onerror = (event) => {
  recognitionError = true;
  document.getElementById("conversation-status").textContent =
    event.error === "not-allowed" ? "Microphone access was blocked. Allow it in your browser settings." : "I couldn't hear that. Please try again.";
  setInterfaceState(event.error === "not-allowed" ? "MICROPHONE BLOCKED" : "VOICE INPUT ERROR", "error");
};
recognition.onresult = (event) =>
{
  const currentIndex = event.resultIndex;
  const transcript = event.results[currentIndex][0].transcript;
  document.getElementById("recognized-text").textContent = transcript;
  document.getElementById("conversation-status").textContent = "I heard you. Responding...";
  setInterfaceState("PROCESSING REQUEST", "busy");
  const message = transcript.toLowerCase();
  if (handleNewCommand(message)) return;
  if (
    message === "tell my name" ||
    message === "who am i" ||
    message === "who i am"
  )
    speak("Bharathikannan Sir");
  else if (
    message.includes("tell my date of birth")
  )
    speak("17 February 2003 Sir");
  else if (message.includes("hey are you there")) speak("I am here for u Sir");
  else if(message.includes("open tcs page"))
    {
      speak("Opening tcs page sir");
      window.open("https://www.tcs.com/");
    }
  else if (message.includes("open")) 
    {
    let words = message.split(" ");
    let w1 = words[words.length - 1];
    speak("Opening " + w1 + " SIR");
    window.open("https://" + w1 + ".com", "_blank");
  } else if (message.includes("search") && message.includes("in")) {
    let words = message.split(" ");
    let w1 = words[words.length - 3];
    let w2 = words[words.length - 1];
    speak("searching " + w1 + " in " + w2 + " SIR");
    window.open("https://www." + w2 + ".com/search?q=" + w1, "_blank");
  } else if (message.includes("calculate")) {
    let words = message.split("");
    words.splice(0, 9);
    console.log(words);
    words = words.join("");
    console.log(words);
    let value = eval(words);
    speak(value + " SIR");
  } 
  else if (
    message.includes("about your boss") ||
    message.includes("about bharathi")
  ) {
    speak("bharathikannan is my boss. The person who developed me. He completed his bachlor's degree in mechanical engineering. He is good at java and react. He also completed N5 level in Japanease")
  } else if (
    message.includes("who are you") ||
    message.includes("tell about you")||
    message.includes("about you")
  ) {
    speak(
      "I am VASH. A voice assistant developed by bharathikannan. I am fully developed by a Web speech API interface in Javascript"
    );
  } else if (message.includes("about tcs")) {
    speak(
      "Tata Consultancy Services Limited (TCS) is an Indian multinational information technology (IT) services and consulting company headquartered in Mumbai. It is a part of the Tata Group and operates in 150 locations across 46 countries."
    );
  } else if (message.includes("founder of tcs")) {
    speak("Faquir Chand Kohli and JRD Tata");
  } 
  else if(message.includes("services of tcs"))
    {
      speak("TCS provides so many services.Particularly Artificial Intelligence,cybersecurity,Network solutions and services,cloud data analytics,consulting,IOT and Digital engineering");
    }
  else if (message.includes("tagline of tcs")) {
    speak("Experience Certainty");
  } else speak("make me more intelligent");
};
}
else {
  setInterfaceState("VOICE INPUT UNAVAILABLE", "error");
}
