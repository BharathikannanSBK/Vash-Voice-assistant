var shadow = document.getElementsByClassName("reactor-container");
function gettext() 
{
  recognition.start();
}
function speak(text)
 {
  const text_speak = new SpeechSynthesisUtterance(text);
  text_speak.rate = 1;
  text_speak.volume = 2;
  text_speak.pitch = 1;
  window.speechSynthesis.speak(text_speak);
}
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const recognition = new SpeechRecognition();
recognition.onresult = (event) =>
{
  const currentIndex = event.resultIndex;
  const transcript = event.results[currentIndex][0].transcript;
  const message = transcript.toLowerCase();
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
