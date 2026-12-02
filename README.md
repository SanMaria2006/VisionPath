# VisionPath — Voice-first accessible navigation prototype

A runnable React + Express prototype for an engineering project. It includes:
- Six UI language choices: English, Hindi, Malayalam, Tamil, Kannada and Gujarati.
- Browser speech recognition using locale codes `en-IN`, `hi-IN`, `ml-IN`, `ta-IN`, `kn-IN`, `gu-IN`.
- Wake-phrase flow: keep the assistant enabled, say **“VisionPath”**, then say a supported command.
- Text-to-speech responses using the device/browser's installed voices.
- Typed and button alternatives to every key voice action.
- Screen-reader landmarks, headings, labelled controls, status announcements, skip link and keyboard focus styles.
- Custom Dijkstra routing API with a step-free filter and uncertainty penalty.
- Clearly marked illustrative campus graph. It is NOT a surveyed VIT Bhopal map.

## Run on Windows

1. Extract the ZIP.
2. Open the extracted `visionpath-voice-first` folder in VS Code.
3. Open Terminal → New Terminal. Confirm the terminal is inside the folder containing `package.json`.
4. Run:

```powershell
npm install
npm run dev
```

5. Open `http://localhost:5173`.
6. Allow microphone access when prompted. Keep the page open and press **Start voice assistant**. Then say:
   - “VisionPath, take me to the library”
   - “VisionPath, repeat”
   - “VisionPath, next instruction”
   - “VisionPath, where am I”
   - “VisionPath, report obstacle”
   - “VisionPath, stop navigation”

## Language support and limitations

Choose the language from the selector. Recognition uses the matching Indian locale. Actual recognition and speech synthesis depend on browser/device support and installed voices. Chrome/Edge generally offer the most practical Web Speech API testing environment, but support can vary. Wake phrase detection is implemented by continuous browser recognition while the user has explicitly started the assistant; this is not a native always-on hotword engine. Browser recognition may stop unexpectedly or be unavailable. The microphone is not activated until the user starts the assistant.

## Important engineering limitations

This is a functional prototype, not a deployment-ready navigation system:
- The graph contains invented sample edges and distances for demonstrating Dijkstra only. Do not use it for actual travel.
- No live GPS, indoor positioning, obstacle detection, collision avoidance, autonomous road crossing or safety guarantee.
- No PostGIS integration or admin mapping interface yet. The route API is the integration point for a surveyed PostGIS graph in the next milestone.
- Obstacle reports are not sent to a live team.
- Translation strings and voice command phrases need review by native speakers, especially for natural phrasing, speech-recognition variants and dialects.
- Screen-reader support needs hands-on testing with NVDA, JAWS, VoiceOver and TalkBack, and usability testing with blind and low-vision participants. WCAG conformance is not claimed.

## Suggested next engineering milestones

1. Conduct supervised campus walkthroughs with blind/low-vision participants and collect consented accessibility requirements.
2. Survey paths, entrances, ramps, stairs, crossings, tactile paving, width, temporary obstructions and confidence/verification timestamps.
3. Replace the demo graph with PostGIS and an authenticated admin workflow for reviewing path edits.
4. Add A* and compare it against Dijkstra on measured campus graphs.
5. Add safe origin selection and location-confidence handling; do not claim GPS is accurate indoors.
6. Validate each language's command set and available TTS voices with native speakers.
7. Run accessibility audits and participant testing before any pilot.

## Project structure

- `src/App.jsx`: accessible voice-first UI and command orchestration
- `src/speech.js`: speech recognition, speech synthesis and multilingual command parser
- `src/i18n.js`: translations and locale/destination labels
- `src/routing.js`: frontend fallback graph and Dijkstra
- `server/index.js`: Express API and custom route endpoint
- `server/routing.js`: routing module placeholder for future graph service

## Voice assistant reliability update

The voice interaction now uses a fresh `SpeechRecognition` / `webkitSpeechRecognition` instance for each listening cycle rather than restarting an ended instance. It supports both forms of command flow:

1. Say `VisionPath, take me to the library` in one utterance.
2. Say `VisionPath`, wait for the prompt, then say `take me to the library` in a second utterance.
3. While the assistant is explicitly active, supported direct commands are also accepted without repeating the wake phrase.

The interface displays the most recently recognised transcript and provides visible error guidance for microphone permission, missing microphone and speech-service network errors. Speech output is allowed to finish before recognition resumes to reduce the chance of the microphone transcribing the assistant's own voice.

### Important browser limitations

- This remains browser-based speech recognition, not a native always-on wake-word engine.
- Chrome speech recognition may depend on an internet-connected browser speech service and can fail independently of this application.
- The user must explicitly start the assistant and grant microphone permission.
- If voice recognition fails, use the typed command field or destination controls.
- Voice support and available speech voices vary by browser, operating system and selected language.

### Run locally

From the project folder:

```bash
npm install
npm run dev
```

Open `http://localhost:5173`. The Vite frontend runs on port 5173 and the Express API runs on port 4000.

To check the production frontend build:

```bash
npm run build
```

A successful local build and real-device speech test must be performed on the submission machine before claiming the prototype has passed those checks.
