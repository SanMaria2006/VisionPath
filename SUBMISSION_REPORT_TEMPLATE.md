# VISIONPATH
## A Voice-First Accessible Navigation Platform for Blind and Low-Vision Users

**Course:** DSN3099 – Engineering Projects in Community Service  
**Institution:** VIT Bhopal University  
**Academic Year:** 2026–2027  
**Team Members:** [Add six team members]  
**Faculty Guide:** [Faculty name]  
**Project Duration:** [Add dates]

## 1. Abstract

Navigation across unfamiliar environments can be challenging for people who are blind or have low vision, particularly when location information and accessibility details are unavailable or difficult to interpret. VisionPath is a voice-first accessible navigation prototype designed to explore how speech interaction and custom graph-based routing can support independent navigation. The initial scope focuses on a university campus environment.

The prototype provides multilingual interface options, browser-based speech recognition, text-to-speech responses, destination selection, step-free route preferences and a custom Dijkstra-based routing implementation. It also provides keyboard-accessible and typed alternatives to voice commands.

The current implementation uses an illustrative campus graph. Its paths and distances have not been verified through a campus accessibility survey. VisionPath is an engineering prototype and is not intended for real-world navigation or as a replacement for established mobility aids.

## 2. Introduction and Problem Statement

Navigation interfaces often communicate information primarily through visual maps, markers and directions. Such interfaces may not adequately support users who depend on audio feedback, screen readers or simplified interaction. Blind and low-vision users may also encounter incomplete information about step-free paths, physical barriers and campus destinations.

VisionPath explores a voice-first interface while retaining keyboard, typed and screen-reader-compatible alternatives.

## 3. Objectives

1. Develop a voice-first navigation interface.
2. Provide spoken feedback through text-to-speech.
3. Support English, Hindi, Malayalam, Tamil, Kannada and Gujarati language configurations.
4. Implement custom graph-based route calculation.
5. Include step-free route preferences.
6. Provide typed and keyboard alternatives to voice interaction.
7. Apply accessibility principles such as semantic HTML, screen-reader announcements, high contrast and adjustable text.
8. Establish a foundation for future campus mapping and accessibility-data integration.

## 4. Proposed System and Architecture

The system has three main layers:

- **Frontend:** React interface for destination selection, language settings, voice interaction, accessibility settings and route presentation.
- **Backend:** Node.js and Express API for route requests and responses.
- **Routing engine:** Graph-based Dijkstra implementation. Nodes represent locations and edges represent connections with attributes such as distance, step-free availability, stairs and verification status.

**Flow:** User interaction → React frontend → Express REST API → Dijkstra routing engine → Route response → Spoken and visual instructions.

If the backend is unavailable, the frontend contains a local demonstration graph for route calculation.

## 5. Technology Stack

| Component | Technology |
|---|---|
| Frontend | React |
| Development server | Vite |
| Language | JavaScript |
| Backend | Node.js and Express |
| Routing algorithm | Dijkstra's algorithm |
| Speech input | Web Speech API |
| Speech output | SpeechSynthesis API |
| Styling | CSS |
| Icons | Lucide React |
| Tools | VS Code, npm, Chrome |

## 6. Methodology

The project follows an iterative software-development approach: requirement identification, system design, frontend and backend implementation, integration, and evaluation. Real-world usability testing and campus path verification are required before any deployment or pilot.

## 7. Route Calculation

Dijkstra's algorithm calculates a minimum-cost path between two nodes in the demonstration graph. For step-free routing, edges marked as non-step-free or containing stairs are excluded. The demonstration cost includes distance and an uncertainty penalty for unverified edges. The current sample implementation applies a penalty of 30 to unverified edges.

The algorithm returns the selected path, total route cost and number of explored nodes.

## 8. Key Features

- Browser-based voice input and speech output.
- English, Hindi, Malayalam, Tamil, Kannada and Gujarati language configurations.
- Typed commands and destination selectors as alternatives to speech.
- Step-free route preference in the graph-routing demonstration.
- High-contrast and larger-text settings.
- Transcript display and visible voice-error guidance.

## 9. Testing Plan and Results

Record actual outcomes after testing on the submission machine. Do not mark a test as passed unless it has been executed.

| Test | Expected result | Actual result |
|---|---|---|
| Application launch | Main interface loads | [To be tested] |
| Language selection | Selected language configuration changes | [To be tested] |
| Microphone activation | Browser requests/uses microphone permission | [To be tested] |
| Voice command | Recognised command is processed | [To be tested] |
| Typed destination | Route calculation is triggered | [To be tested] |
| Sample route | A path is returned for a connected pair | [To be tested] |
| Step-free preference | Non-step-free edges are excluded | [To be tested] |
| Spoken output | Browser reads announcement | [To be tested] |
| High contrast | High-contrast styling is applied | [To be tested] |
| Larger text | Text size increases | [To be tested] |

## 10. Limitations

1. Campus graph locations, distances and connections are illustrative, not surveyed.
2. Browser speech recognition may stop unexpectedly or be unavailable on some devices.
3. Wake phrase handling is not a native always-on wake-word engine.
4. Translation and command phrases require native-speaker validation.
5. GPS and indoor positioning are not implemented.
6. Live obstacle detection and collision avoidance are not implemented.
7. The prototype does not guarantee that a calculated route is physically safe or accessible.
8. PostGIS integration and an administrative mapping interface are not implemented.
9. Obstacle reports are not connected to a live reporting and verification workflow.
10. Screen-reader and blind-user usability testing is still required.

## 11. Future Scope

Future work includes surveyed campus paths, PostgreSQL/PostGIS integration, an administrative mapping interface, a native mobile application, improved location-confidence handling, Dijkstra/A* comparison, offline route data, native-speaker validation and supervised usability testing with blind and low-vision participants.

## 12. Conclusion

VisionPath demonstrates a software approach to accessible campus navigation by combining voice interaction, multilingual configuration, accessible interface controls and graph-based route calculation. The prototype establishes a foundation for further engineering work. Verified campus data, reliability improvements, accessibility audits and direct feedback from blind and low-vision users are required before real-world deployment.
