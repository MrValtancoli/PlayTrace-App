# ⚽ PlayTrace - Analyze The Game

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Platform](https://img.shields.io/badge/Platform-Android-green.svg)](https://reactnative.dev/)
[![Built with](https://img.shields.io/badge/Built%20with-Expo-000020.svg)](https://expo.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6.svg)](https://www.typescriptlang.org/)
![GitHub issues](https://img.shields.io/github/issues/MrValtancoli/PlayTrace-App)
![GitHub stars](https://img.shields.io/github/stars/MrValtancoli/PlayTrace-App)
![License](https://img.shields.io/github/license/MrValtancoli/PlayTrace-App)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

🌐 **Translations:** [Italiano](README_it.md) | [Español](README_es.md) | [Português](README_pt.md) | [Français](README_fr.md) | [Deutsch](README_de.md)

Free, open-source mobile app for real-time football match tagging. Perfect for
coaches, video analysts, and scouts who need precise event timing data.

> **Status:** available on [Google Play](https://play.google.com/store/apps/details?id=it.zonacalciolab.playtrace) and as an
> [APK](https://github.com/MrValtancoli/PlayTrace-App/releases/latest). iOS is not validated yet.

## 📲 Download

<a href="https://play.google.com/store/apps/details?id=it.zonacalciolab.playtrace"><img alt="Get it on Google Play" src="https://play.google.com/intl/en_us/badges/static/images/badges/en_badge_web_generic.png" width="200"></a>

The easiest way, with automatic updates.

Prefer an APK? Grab the latest one from the
[releases page](https://github.com/MrValtancoli/PlayTrace-App/releases/latest) and open it on your Android device. Android will ask
you to allow installation from unknown sources, which is expected outside the
Play Store. The APK and the Play Store app are signed with different keys:
to switch from one to the other, uninstall first — this deletes the match in
progress, so export it beforehand.

## 🛠️ Running from source

Requires Node.js LTS (>= 20.19.4).

```bash
npm ci
npx expo start
```

Then open the project in Expo Go, or press `a` / `i` for an Android emulator or
iOS simulator.

## ✨ Features

- ⏱️ **Match timer** with pause/resume, 1st/2nd half flow, and injury time entry
- 🏷️ **Customizable tag buttons** (name, color, enable/disable)
- 📊 **4 time reference formats** recorded for every event
- 📤 **Export to JSON, CSV and XML** with share functionality — XML for video analysis software
- 🔁 **Share a tag set** with a colleague, as a file
- 🌍 **Six languages:** English, Italian, Spanish, Portuguese (Brazil), French, German
- ⚙️ **Configurable match info** (competition, date, venue, teams, half duration)
- 📴 **Works offline** — no internet required

## ⏱️ Time References

Each tagged event records 4 different timestamps:

| Format | Example | Description |
|--------|---------|-------------|
| `timestamp_absolute` | 30/12/25 15:23:45 | Real-world timestamp |
| `time_period` | 23:45 1T | Time within current period |
| `time_match` | 68:30 (2T) | Match time with period indicator |
| `time_continuous` | 72:30 | Position in a continuously edited video |

Export field names use snake_case on purpose, to match the published PlayTrace
export specification 1:1.

## 📤 Export

Exports include match info, tag configuration, every tagged event with full
timing data, and the real start and measured duration of each half — so a
match can be segmented and its true duration computed.

- **JSON** — structured format, ideal for data analysis with Python/R
- **CSV** — spreadsheet-ready, opens directly in Excel
- **XML** — Sportscode-style timeline for Once, Hudl Sportscode, Nacsport, LongoMatch: each event becomes a clip around its `time_continuous`

## 🗺️ Roadmap

Planned work is tracked in
[milestones](https://github.com/MrValtancoli/PlayTrace-App/milestones).

**v1.1** — [released](https://github.com/MrValtancoli/PlayTrace-App/releases/tag/v1.1.0)
- [x] Team assignment: Home / Away ([#32](https://github.com/MrValtancoli/PlayTrace-App/issues/32))
- [x] Real start and duration of each half in the export ([#45](https://github.com/MrValtancoli/PlayTrace-App/issues/45))
- [x] Late timer start, when the half began before you pressed Start ([#14](https://github.com/MrValtancoli/PlayTrace-App/issues/14))
- [x] Tag grid that grows when fewer tags are enabled ([#37](https://github.com/MrValtancoli/PlayTrace-App/issues/37))
- [x] Discard a match in progress ([#46](https://github.com/MrValtancoli/PlayTrace-App/issues/46))
- [x] CSV protected against spreadsheet formula injection ([#36](https://github.com/MrValtancoli/PlayTrace-App/issues/36))
- [x] "Workflows and Use Cases" wiki page ([#20](https://github.com/MrValtancoli/PlayTrace-App/issues/20))

**v1.2** — [released](https://github.com/MrValtancoli/PlayTrace-App/releases/tag/v1.2.0)
- [x] Delete an event, and undo the last one ([#41](https://github.com/MrValtancoli/PlayTrace-App/issues/41))
- [x] Injury time pre-filled from the time actually played ([#50](https://github.com/MrValtancoli/PlayTrace-App/issues/50))
- [x] Attributed side shown in the export list ([#47](https://github.com/MrValtancoli/PlayTrace-App/issues/47))
- [x] Text fields no longer hidden by the on-screen keyboard ([#48](https://github.com/MrValtancoli/PlayTrace-App/issues/48))

**v1.3** — [released](https://github.com/MrValtancoli/PlayTrace-App/releases/tag/v1.3.0)
- [x] XML export for video analysis software ([#40](https://github.com/MrValtancoli/PlayTrace-App/issues/40))
- [x] Smaller, optimised Android build: R8 and resource shrinking ([#52](https://github.com/MrValtancoli/PlayTrace-App/issues/52))
- [x] Sharing a tag set between devices ([#34](https://github.com/MrValtancoli/PlayTrace-App/issues/34))
- [x] Multi-language support: English, Italian, Spanish, Portuguese (Brazil), French, German ([#39](https://github.com/MrValtancoli/PlayTrace-App/issues/39))
- [x] App version shown on the Home screen ([#53](https://github.com/MrValtancoli/PlayTrace-App/issues/53))
- [x] Report a problem by email, and links to the project and ZonaCalcioLab ([#54](https://github.com/MrValtancoli/PlayTrace-App/issues/54))

**v1.4** — [released](https://github.com/MrValtancoli/PlayTrace-App/releases/tag/v1.4.0)
- [x] Export in the Zona Calcio Lab clip format ([#60](https://github.com/MrValtancoli/PlayTrace-App/issues/60))
- [x] Long words on the tag buttons no longer split mid-word ([#58](https://github.com/MrValtancoli/PlayTrace-App/issues/58))
- [x] Upgrade to Expo SDK 58 ([#62](https://github.com/MrValtancoli/PlayTrace-App/issues/62))
- [x] Note tags: attach free text to an event ([#49](https://github.com/MrValtancoli/PlayTrace-App/issues/49))
- [x] Reorder the tag buttons ([#43](https://github.com/MrValtancoli/PlayTrace-App/issues/43))
- [x] zcl-clips: continuous-recording kick-offs written on the live source ([#63](https://github.com/MrValtancoli/PlayTrace-App/issues/63))
- [x] "Rate PlayTrace" link ([#61](https://github.com/MrValtancoli/PlayTrace-App/issues/61))
- [x] Optimised build checked against the Google Play requirements ([#57](https://github.com/MrValtancoli/PlayTrace-App/issues/57))
- [ ] iOS validation and TestFlight release ([#24](https://github.com/MrValtancoli/PlayTrace-App/issues/24))

**v1.5**
- [ ] XML export for video editors: Premiere, DaVinci Resolve ([#56](https://github.com/MrValtancoli/PlayTrace-App/issues/56))

**v1.6**
- [ ] Landscape and tablet layouts ([#35](https://github.com/MrValtancoli/PlayTrace-App/issues/35))

**Ideas** — not scheduled yet: their priority depends on feedback from the
people using PlayTrace.
- [ ] Player tagging ([#33](https://github.com/MrValtancoli/PlayTrace-App/issues/33))
- [ ] Correct the tag of a recorded event ([#42](https://github.com/MrValtancoli/PlayTrace-App/issues/42))
- [ ] Timer that follows seeking when tagging from video ([#25](https://github.com/MrValtancoli/PlayTrace-App/issues/25))
- [ ] Pitch zone selection ([#44](https://github.com/MrValtancoli/PlayTrace-App/issues/44))
- [ ] Wear OS companion app ([#29](https://github.com/MrValtancoli/PlayTrace-App/issues/29))

## 🤝 Contributing

We welcome contributions from the football analysis community!

**New to the project?** Check out our [Welcome Contributors issue](https://github.com/MrValtancoli/PlayTrace-App/issues/1) for good first tasks.

**Want to contribute?** Read our [Contributing Guide](CONTRIBUTING.md) to get started.

Areas where we especially need help (look for the `help wanted` label):
- 🌍 Reviewing the app and README translations ([#51](https://github.com/MrValtancoli/PlayTrace-App/issues/51))
- 📚 Documentation & tutorials (`documentation` label)
- 🧪 Testing on different iOS and Android devices
- 💡 Feature suggestions from coaches and analysts (`enhancement` label)

**Using an AI assistant?** That's fine — see the [AI-assisted contributions](CONTRIBUTING.md#-ai-assisted-contributions) section.

## 📄 License

[MIT License](LICENSE) - Free to use, modify, and distribute.

Google Play and the Google Play logo are trademarks of Google LLC.

## 👤 Author

**Roberto Valtancoli**
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-blue)](https://linkedin.com/in/robertovaltancoli)

## 🙏 Contributors

Thanks to everyone who helps make PlayTrace better!

- [@Lucasqrz1](https://github.com/Lucasqrz1) — Portuguese translation

---

⭐ Star this repo if you find it useful!
