import React, { useEffect, useRef, useState } from "react";
import { Mic, MicOff, Volume2, Route, Accessibility, Languages, MapPin, CircleHelp, Square, ChevronRight, AlertTriangle } from "lucide-react";
import { COPY, LANGUAGES, DESTINATIONS } from "./i18n.js";
import { DEMO_GRAPH, dijkstra } from "./routing.js";
import { getRecognitionConstructor, speak, parseCommand, destinationName, formatStep } from "./speech.js";

export default function App() {
  const [lang, setLang] = useState("en-IN");
  const [assistantOn, setAssistantOn] = useState(false);
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");
  const [typed, setTyped] = useState("");
  const [origin, setOrigin] = useState("gate");
  const [destination, setDestination] = useState("library");
  const [route, setRoute] = useState(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [largeText, setLargeText] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [rate, setRate] = useState(0.95);
  const [wakeDetected, setWakeDetected] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [voiceError, setVoiceError] = useState("");
  const recognitionRef = useRef(null);
  const shouldRunRef = useRef(false);
  const awaitingCommandRef = useRef(false);
  const restartTimerRef = useRef(null);
  const t = COPY[lang];

  const announce = (text, shouldSpeak = true) => {
    setMessage(text);
    if (shouldSpeak) speak(text, lang, rate);
  };

  const calculateRoute = async (from = origin, to = destination) => {
    let result = null;
    try {
      const response = await fetch("http://localhost:4000/api/route", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ origin: from, destination: to, stepFree: true })
      });
      if (response.ok) result = await response.json();
    } catch (_) {}
    if (!result) result = dijkstra(DEMO_GRAPH, from, to, { stepFree: true });
    if (!result) { setRoute(null); announce(t.noRoute); return; }
    setRoute(result);
    setStepIndex(0);
    const name = destinationName(to, lang);
    announce(`${t.routeFound} ${name}. ${t.uncertain} ${t.instruction}`);
  };

  const handleCommand = async (raw) => {
    const command = parseCommand(raw, lang);
    if (command.type === "repeat") {
      const step = route?.path?.[stepIndex];
      announce(step ? formatStep(lang, stepIndex + 1, step.edge.distance, step.edge.landmark) : t.welcome);
    } else if (command.type === "next") {
      if (!route?.path?.length) { announce(t.noRoute); return; }
      const nextIndex = Math.min(stepIndex + 1, route.path.length - 1);
      setStepIndex(nextIndex);
      const step = route.path[nextIndex];
      announce(formatStep(lang, nextIndex + 1, step.edge.distance, step.edge.landmark));
    } else if (command.type === "where") {
      announce(`${t.current} ${destinationName(origin, lang)}. ${t.routeNote}`);
    } else if (command.type === "stop") {
      setRoute(null); announce(t.ended);
    } else if (command.type === "obstacle") {
      announce(t.obstacle);
    } else if (command.type === "help") {
      announce(t.help);
    } else if (command.type === "go") {
      if (!command.destination) { announce(t.confirm); return; }
      setDestination(command.destination);
      await calculateRoute(origin, command.destination);
    } else {
      announce(t.noSpeech);
    }
  };

  const stopAssistant = () => {
    shouldRunRef.current = false;
    awaitingCommandRef.current = false;
    window.clearTimeout(restartTimerRef.current);
    setAssistantOn(false);
    setStatus("idle");
    setVoiceError("");
    try { recognitionRef.current?.abort(); } catch (_) {}
    recognitionRef.current = null;
    announce(t.listeningOff, false);
  };

  const startAssistant = () => {
    const Recognition = getRecognitionConstructor();
    if (!Recognition) {
      setStatus("unsupported");
      setVoiceError("Speech recognition is not supported in this browser. Use the typed command box.");
      announce(t.unavailable);
      return;
    }
    if (!window.isSecureContext && location.hostname !== "localhost") {
      setStatus("error");
      setVoiceError("Microphone access requires HTTPS or localhost.");
      announce("Microphone access requires HTTPS or localhost.");
      return;
    }
    if (shouldRunRef.current) return;

    shouldRunRef.current = true;
    awaitingCommandRef.current = false;
    setAssistantOn(true);
    setStatus("listening");
    setVoiceError("");
    setTranscript("");
    announce("Voice assistant is starting. Please wait for the listening prompt.", false);

    // Chrome may end a continuous recognition session after silence. Create a NEW
    // recognition object for each cycle instead of restarting a used instance.
    const startRecognitionCycle = () => {
      if (!shouldRunRef.current) return;
      const recognition = new Recognition();
      recognition.lang = lang;
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;
      recognitionRef.current = recognition;

      recognition.onstart = () => {
        if (shouldRunRef.current) setStatus("listening");
      };
      recognition.onresult = (event) => {
        let finalText = "";
        let interimText = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const text = event.results[i][0].transcript.trim();
          if (event.results[i].isFinal) finalText += `${text} `;
          else interimText += `${text} `;
        }
        if (interimText.trim()) setTranscript(interimText.trim());
        if (!finalText.trim()) return;

        const heard = finalText.trim();
        setTranscript(heard);
        const lower = heard.toLocaleLowerCase();
        const wakePattern = /(vision\s*path|विज़नपाथ|വിഷൻപാത്ത്)/i;
        const wakeMatch = lower.match(wakePattern);

        if (awaitingCommandRef.current) {
          awaitingCommandRef.current = false;
          handleCommand(heard);
          return;
        }

        if (wakeMatch) {
          setWakeDetected(true);
          window.setTimeout(() => setWakeDetected(false), 3000);
          const commandText = heard.replace(wakePattern, "").replace(/^[,\s]+/, "").trim();
          if (commandText) {
            handleCommand(commandText);
          } else {
            awaitingCommandRef.current = true;
            const prompt = "I'm listening. Please say your command now.";
            setMessage(prompt);
            speak(prompt, lang, rate);
          }
          return;
        }
        // Also accept a direct command while the assistant is explicitly active.
        const direct = parseCommand(heard, lang);
        if (direct.type !== "unknown") handleCommand(heard);
      };
      recognition.onerror = (event) => {
        if (!shouldRunRef.current) return;
        if (event.error === "not-allowed" || event.error === "service-not-allowed") {
          shouldRunRef.current = false;
          setAssistantOn(false);
          setStatus("error");
          setVoiceError("Microphone permission was denied. Allow microphone access for localhost in Chrome site settings, then try again.");
          announce(t.micDenied, false);
        } else if (event.error === "audio-capture") {
          setStatus("error");
          setVoiceError("No microphone was found. Check your Windows input device and Chrome microphone settings.");
        } else if (event.error === "network") {
          shouldRunRef.current = false;
          setAssistantOn(false);
          setStatus("error");
          setVoiceError("Chrome could not reach its speech recognition service. Check your internet connection, or use typed commands.");
        } else if (event.error !== "no-speech" && event.error !== "aborted") {
          setStatus("error");
          setVoiceError(`Voice recognition issue: ${event.error}. You can retry or use typed commands.`);
        }
      };
      recognition.onend = () => {
        if (!shouldRunRef.current) return;
        // A fresh instance avoids InvalidStateError from restarting an ended one.
        window.clearTimeout(restartTimerRef.current);
        const resumeWhenReady = () => {
          if (!shouldRunRef.current) return;
          if (window.speechSynthesis?.speaking) {
            restartTimerRef.current = window.setTimeout(resumeWhenReady, 400);
            return;
          }
          startRecognitionCycle();
        };
        restartTimerRef.current = window.setTimeout(resumeWhenReady, 500);
      };
      try {
        recognition.start();
      } catch (error) {
        setStatus("error");
        setVoiceError(`Could not start microphone: ${error?.message || "unknown error"}. Press Stop, then Start again.`);
      }
    };
    // Speak before opening the microphone so the assistant does not transcribe its own greeting.
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const greeting = new SpeechSynthesisUtterance("VisionPath is active. Say VisionPath, then your destination or command.");
      greeting.lang = lang;
      greeting.rate = rate;
      greeting.onend = () => startRecognitionCycle();
      greeting.onerror = () => startRecognitionCycle();
      window.speechSynthesis.speak(greeting);
    } else {
      startRecognitionCycle();
    }
  };

  useEffect(() => {
    document.documentElement.lang = lang;
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  }, [lang]);

  useEffect(() => () => {
    shouldRunRef.current = false;
    window.clearTimeout(restartTimerRef.current);
    try { recognitionRef.current?.abort(); } catch (_) {}
    window.speechSynthesis?.cancel();
  }, []);

  const submitTyped = (e) => { e.preventDefault(); if (typed.trim()) { handleCommand(typed); setTyped(""); } };
  const label = (id) => destinationName(id, lang);

  return (
    <div className={`app ${largeText ? "large-text" : ""} ${highContrast ? "high-contrast" : ""}`}>
      <a className="skip-link" href="#main">Skip to main content</a>
      <header className="topbar">
        <div className="brand" aria-label="VisionPath home">
          <span className="brand-mark" aria-hidden="true">V</span>
          <span>VisionPath</span>
        </div>
        <label className="language-control">
          <Languages size={20} aria-hidden="true" />
          <span>{t.language}</span>
          <select value={lang} onChange={e => { const next=e.target.value; setLang(next); announce(`${COPY[next].languageChanged} ${LANGUAGES.find(x=>x.code===next).native}`, false); }}>
            {LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.native} · {l.name}</option>)}
          </select>
        </label>
      </header>

      <main id="main">
        <section className="hero" aria-labelledby="page-title">
          <div className="hero-copy">
            <p className="eyebrow">ACCESSIBLE CAMPUS NAVIGATION</p>
            <h1 id="page-title">{t.title}</h1>
            <p className="subtitle">{t.subtitle}</p>
            <p className="welcome">{t.welcome}</p>
          </div>
          <section className="voice-panel" aria-labelledby="voice-panel-title" aria-describedby="voice-instructions">
            <h2 id="voice-panel-title" className="voice-panel-title">Voice assistant</h2>
            <p id="voice-instructions" className="voice-instructions">
              To start, activate the button below using your screen reader or keyboard. VisionPath will then speak instructions and listen for your destination. You do not need to see the screen.
            </p>
            <div className={`voice-orb ${assistantOn ? "active" : ""}`} aria-hidden="true">
              <span className="orb-ring"></span><Mic size={42} />
            </div>
            <p className="voice-status" role="status">{assistantOn ? t.listening : status === "unsupported" ? t.unavailable : t.ready}</p>
            {assistantOn
              ? <button type="button" className="primary-button stop-button" onClick={stopAssistant} aria-label="Stop VisionPath voice assistant"><MicOff size={21} aria-hidden="true" />{t.stop}</button>
              : <button type="button" className="primary-button" onClick={startAssistant} aria-label="Start VisionPath voice assistant. Activate this button to begin listening."><Mic size={21} aria-hidden="true" />{t.start}</button>}
            <p className="micro-hint">{t.micHint}</p>
            {wakeDetected && <p className="wake-indicator" role="status">Wake phrase detected</p>}
            {transcript && <p className="transcript" role="status"><strong>Heard:</strong> {transcript}</p>}
            {voiceError && <p className="voice-error" role="alert">{voiceError}</p>}
          </section>
        </section>

        <div className="notice" role="note"><AlertTriangle size={20} /><span>{t.demo}. {t.routeNote}</span></div>

        <section className="workspace" aria-label="Navigation tools">
          <div className="panel route-panel">
            <div className="panel-heading"><div className="heading-icon"><Route size={22}/></div><div><h2>{t.routeTitle}</h2><p>{t.destination}</p></div></div>
            <div className="field-grid">
              <label>{t.origin}
                <select value={origin} onChange={e=>setOrigin(e.target.value)}>
                  {DESTINATIONS.map(d=><option key={d.id} value={d.id}>{label(d.id)}</option>)}
                </select>
              </label>
              <label>{t.destinationLabel}
                <select value={destination} onChange={e=>setDestination(e.target.value)}>
                  {DESTINATIONS.map(d=><option key={d.id} value={d.id}>{label(d.id)}</option>)}
                </select>
              </label>
            </div>
            <button className="primary-button full" onClick={()=>calculateRoute()}><MapPin size={20}/>{t.findRoute}</button>
            {route && <div className="route-result" aria-live="polite">
              <h3>{t.steps}</h3>
              <ol>
                {route.path.map((step,i)=><li key={`${step.from}-${step.to}`}><strong>{label(step.to)}</strong><span>{step.edge.distance} m · {step.edge.stepFree ? "Step-free sample edge" : "Stairs / barrier"}</span></li>)}
              </ol>
              <p className="uncertainty">{t.uncertain}</p>
            </div>}
          </div>

          <div className="panel command-panel">
            <div className="panel-heading"><div className="heading-icon"><Volume2 size={22}/></div><div><h2>{t.status}</h2><p>Voice, touch and keyboard controls</p></div></div>
            <div className="message-box" aria-live="polite" aria-atomic="true">{message || t.help}</div>
            <form onSubmit={submitTyped} className="command-form">
              <label htmlFor="typed-command">{t.commandLabel}</label>
              <div className="command-input-row">
                <input id="typed-command" value={typed} onChange={e=>setTyped(e.target.value)} placeholder="VisionPath, take me to the library" />
                <button className="send-button" type="submit">{t.send}</button>
              </div>
            </form>
            <div className="quick-actions" aria-label="Quick voice commands">
              <button onClick={()=>handleCommand("repeat")}>{t.repeat}</button>
              <button onClick={()=>handleCommand("next instruction")}>{t.next}</button>
              <button onClick={()=>handleCommand("where am i")}>Where am I?</button>
              <button onClick={()=>handleCommand("report obstacle")}>Report obstacle</button>
              <button onClick={()=>handleCommand("stop navigation")}>{t.stopNav}</button>
            </div>
          </div>
        </section>

        <section className="panel accessibility-panel" aria-labelledby="accessibility-title">
          <div className="panel-heading"><div className="heading-icon"><Accessibility size={22}/></div><div><h2 id="accessibility-title">{t.settings}</h2><p>Personalise how VisionPath presents information</p></div></div>
          <div className="settings-grid">
            <label className="toggle-row"><input type="checkbox" checked={largeText} onChange={e=>setLargeText(e.target.checked)}/><span>{t.larger}</span></label>
            <label className="toggle-row"><input type="checkbox" checked={highContrast} onChange={e=>setHighContrast(e.target.checked)}/><span>{t.contrast}</span></label>
            <label className="rate-control">{t.voiceRate}
              <input type="range" min="0.7" max="1.2" step="0.05" value={rate} onChange={e=>setRate(Number(e.target.value))}/>
            </label>
            <button className="secondary-button" onClick={()=>speak(t.welcome,lang,rate)}><Volume2 size={18}/>Test spoken welcome</button>
          </div>
        </section>

        <section className="how-section">
          <div><p className="eyebrow">DESIGNED FOR MORE THAN ONE WAY OF INTERACTING</p><h2>Voice-first. Never voice-only.</h2></div>
          <p>Every key action is also available through labelled controls, keyboard navigation and screen readers. The interface does not require users to interpret a visual map to use the core demo flow.</p>
        </section>
      </main>
      <footer><span>VisionPath · Engineering project prototype</span><span>Accessibility and route data must be validated with users and on-site surveys.</span></footer>
    </div>
  );
}
