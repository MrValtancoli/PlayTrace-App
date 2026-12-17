# 🚀 PlayTrace - Features & Roadmap

This document outlines the planned features and development roadmap for
PlayTrace, providing a clear direction for the project and its contributors.

PlayTrace is built with **React Native** and **Expo** (SDK 58, TypeScript) and
runs on both iOS and Android.

The core tagging loop is implemented: match setup, tag configuration, the match
timer with injury time, and JSON/CSV export. Everything marked Done below is in
the codebase and has been checked on Android release builds; iOS is not
validated yet.

**Status legend:** ✅ Done · 🔄 In Progress · 📅 Planned for a version · 💡 Idea, not scheduled

## 🎯 v1.0 scope

v1.0 ships on **Android only** and covers the core tagging loop: match setup,
16 configurable tags, the match timer with injury time, and JSON/CSV export.

In v1.0, events are not attributed to a team or a player: tags refer to the
team being analysed, which the analyst configures before kick-off.

iOS support is built into the codebase but is not validated for v1.0.
Validation on Apple hardware is in progress and will land in a later release.

## 🎯 v1.1 scope

[Released](https://github.com/MrValtancoli/PlayTrace-App/releases/tag/v1.1.0).
Events can now be attributed to the home or away side, and the export records
the real start and measured duration of each half. Both were added as new
fields under `schema_version` 2, without renaming existing ones. Player
attribution is an idea not yet scheduled ([#33](https://github.com/MrValtancoli/PlayTrace-App/issues/33)).

## ⏱️ Timing (Match Management)

*Core functionality to ensure high-precision data for football analysis.*

| Feature | Status | Description | Priority |
| --- | --- | --- | --- |
| **Advanced Match Timer** | ✅ Done | Stopwatch with pause/resume functionality and injury time entry. | High |
| **Multi-Format Timestamps** | ✅ Done | Simultaneous recording of 4 formats: absolute, period, match, and continuous time. | High |
| **Late Half Start** | ✅ Done ([#14](https://github.com/MrValtancoli/PlayTrace-App/issues/14)) | Start a half from the match time it has already reached, when the timer was started late. | Medium |
| **Measured Period Boundaries** | ✅ Done ([#45](https://github.com/MrValtancoli/PlayTrace-App/issues/45)) | Export the real start and duration of each half, and a measured match duration. | High |
| **Video Sync Tools** | 📅 Planned | Tools to align tags with external video file timestamps. | Medium |

## 🏷️ Tagging (Event Logging)

*The operational interface designed for the pitch-side analyst.*

| Feature | Status | Description | Priority |
| --- | --- | --- | --- |
| **Customizable Board** | ✅ Done | Ability to configure buttons for different events (shots, fouls, etc.). | High |
| **Player Tagging** | 💡 Idea ([#33](https://github.com/MrValtancoli/PlayTrace-App/issues/33)) | Associating events with specific jersey numbers or player names. | High |
| **Team Assignment** | ✅ Done ([#32](https://github.com/MrValtancoli/PlayTrace-App/issues/32)) | Optional home/away attribution with a lockable selector; exported as `team`. | High |
| **Undo and Delete** | ✅ Done ([#41](https://github.com/MrValtancoli/PlayTrace-App/issues/41)) | Undo the last event during play, and delete any event from the export list with a confirmation. | High |
| **Note Tags** | ✅ Done ([#49](https://github.com/MrValtancoli/PlayTrace-App/issues/49)) | A tag marked ✎ opens a field for a note of up to 280 characters after the event is recorded; the note goes into every export. | Medium |
| **Reorder Tags** | ✅ Done ([#43](https://github.com/MrValtancoli/PlayTrace-App/issues/43)) | Arrows in Tag Configuration change the order of the tag buttons on the match screen. | Medium |
| **Pitch Zoning** | 💡 Idea ([#44](https://github.com/MrValtancoli/PlayTrace-App/issues/44)) | Selection of the pitch area where the action occurred. | Medium |

## 📤 Data & Export

*Workflow management and post-match analysis.*

| Feature | Status | Description | Priority |
| --- | --- | --- | --- |
| **JSON/CSV Export** | ✅ Done | Data export for advanced analysis in Python, R, or Excel. | High |
| **XML Export** | ✅ Done ([#40](https://github.com/MrValtancoli/PlayTrace-App/issues/40)) | Sportscode-style timeline for Once, Hudl Sportscode, Nacsport, LongoMatch: each event becomes a clip around its `time_continuous`, with seconds before and after set at export time. Verified by importing into Once Sport Analyser. | High |
| **ZCL Export** | ✅ Done ([#60](https://github.com/MrValtancoli/PlayTrace-App/issues/60), [#63](https://github.com/MrValtancoli/PlayTrace-App/issues/63)) | The [zcl-clips](https://github.com/ZonaCalcioLab/zcl-clips) format for the Zona Calcio Lab tools (ClipTrimmer, MatchRazor, ZclClipViewer, FootballDataHub): period time, a stable uid per clip, and the kick-offs of a continuous recording. Validated against the format's JSON Schema. | High |
| **Match Configuration** | ✅ Done | Management of metadata: teams, date, competition, and venue. | Medium |
| **Offline Engine** | ✅ Done | Full functionality without requiring an internet connection. | High |
| **Local Persistence** | ✅ Done | Match state survives app restarts and backgrounding. | High |
| **Tag Set Export/Import** | ✅ Done ([#34](https://github.com/MrValtancoli/PlayTrace-App/issues/34)) | Share the 16-tag configuration as a file from Tag Configuration, and import it on another device. Import replaces the whole board after a confirmation; a malformed file is rejected and leaves the board untouched. Separate from the match export: it carries configuration, not events. | High |

## 🎨 UI/UX & Quality

*Enhancing user experience and software stability.*

| Feature | Status | Description | Priority |
| --- | --- | --- | --- |
| **Localization** | ✅ Done ([#39](https://github.com/MrValtancoli/PlayTrace-App/issues/39)) | The app interface is translated into English, Italian, Spanish, Portuguese (Brazil), French and German, with a language picker on the Home screen. The README is available in the same languages. The Spanish, Portuguese, French and German translations await native-speaker review ([#51](https://github.com/MrValtancoli/PlayTrace-App/issues/51)). | High |
| **Version on Home** | ✅ Done ([#53](https://github.com/MrValtancoli/PlayTrace-App/issues/53)) | The installed version is shown at the bottom of the Home screen, read from `app.json` like the export's `app_version`. | Low |
| **Contact and Links** | ✅ Done ([#54](https://github.com/MrValtancoli/PlayTrace-App/issues/54)) | "Report a problem" opens the mail app with a message to support@zonacalciolab.it, pre-filled with app version, Android version and device model; links to the GitHub project and zonacalciolab.it. No network call from the app. | Medium |
| **Input Validation** | 📅 Planned | Formal checks on input data to prevent errors in reports. | Low |
| **Mobile-First UI** | ✅ Done | Modern interface optimized for quick thumb-use on mobile devices. | Medium |
| **Device Rotation** | 📅 v1.6 ([#35](https://github.com/MrValtancoli/PlayTrace-App/issues/35)) | Support landscape and auto-rotation, for tablets and for phones held sideways. The app is currently locked to portrait. Requires reworking the 4-column tag grid and the timer layout, not just unlocking the orientation. | High |
| **iOS Support Validation** | 🔄 In Progress ([#24](https://github.com/MrValtancoli/PlayTrace-App/issues/24)) | Verify layout, share sheet, and timing behavior on iOS devices. The codebase already builds for iOS; what is missing is validation on real hardware. | High |
| **Optimised Release Build** | ✅ Done ([#52](https://github.com/MrValtancoli/PlayTrace-App/issues/52)) | R8 full mode with optimisation and resource shrinking in Android release builds, for a smaller app and faster start-up; checked against the Google Play requirements ([#57](https://github.com/MrValtancoli/PlayTrace-App/issues/57)). | Medium |
| **Automated Tests** | ✅ Done | Jest suite covering the four time references, the JSON, CSV, XML and ZCL exports, notes, the tag set file and the translations, run with `npm test`. | High |

---

## 🛠️ Notes for Developers

To start working on any of these features:
1. Review the [Contributing Guide](CONTRIBUTING.md).
2. Check for existing issues in the [Project Board](https://github.com/MrValtancoli/PlayTrace-App/projects).
3. Set up the environment: Node.js 22.13+ or 24.3+, then `npm ci` and `npx expo start`.

The export field names follow the published PlayTrace export specification and
must not be renamed — downstream analysis scripts depend on them.
