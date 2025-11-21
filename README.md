# 🥋 Karate Scoreboard

A professional desktop application for managing karate match scoring with a beautiful, modern interface.

## Features

- ✨ **Dual Window System**: Separate control panel and display window
- 🎯 **Real-time Scoring**: Instant score updates with sound effects
- 🥋 **WKF Official Rules**: Yuko (1pt), Waza-ari (2pts), Ippon (3pts)
- ⚖️ **WKF Penalty System**: C1, C2, C3 (Chui), HC (Hansoku-Chui), H (Hansoku/Disqualification)
- ⏱️ **Timer Management**: Countdown timer with start/pause/reset
- ⌨️ **Keyboard Shortcuts**: Fast scoring with hotkeys
- 🎨 **Beautiful UI**: Modern gradient design with smooth animations
- 📺 **Fullscreen Display**: Perfect for projecting to large screens
- 🎵 **Sound Effects**: Audio feedback for scoring events

## Installation

1. Install dependencies:
```bash
npm install
```

2. Run in development mode:
```bash
npm run electron-dev
```

3. Build for production:
```bash
npm run dist
```

## Usage

### Control Panel

The control panel allows you to:
- Manage scores for both competitors (Blue/AO and Red/AKA)
- Award points according to WKF rules: Yuko (1pt), Waza-ari (2pts), Ippon (3pts)
- Track WKF penalties: C1, C2, C3 (Chui), HC (Hansoku-Chui), H (Hansoku)
- Control the match timer
- Open the display window
- Reset the match

### WKF Scoring System

**Points:**
- **Yuko (1 point)**: Chudan (mid-level) or Jodan (face-level) punch
- **Waza-ari (2 points)**: Chudan (mid-level) kick
- **Ippon (3 points)**: Jodan (face-level) kick, scoring technique on fallen opponent, throw with score

**Penalties (Category 1):**
- **C1** (Chui 1): First warning
- **C2** (Chui 2): Second warning  
- **C3** (Chui 3): Third warning
- **HC** (Hansoku-Chui): Serious infraction, opponent receives Waza-ari (2 points)
- **H** (Hansoku): Disqualification

### Keyboard Shortcuts

**Blue Corner (AO):**
- `Q` - Subtract 1 point
- `W` - Yuko +1 point
- `E` - Waza-ari +2 points
- `R` - Ippon +3 points

**Red Corner (AKA):**
- `A` - Subtract 1 point
- `S` - Yuko +1 point
- `D` - Waza-ari +2 points
- `F` - Ippon +3 points

**Timer Controls:**
- `Space` - Start/Pause timer
- `Enter` - Reset match

### Display Window

Click "Open Display Window" in the control panel to launch the scoreboard display. This window is designed to be fullscreen and projected onto a large screen for spectators.

## Tech Stack

- **Electron** - Desktop application framework
- **React** - UI framework
- **Node.js** - Backend runtime
- **CSS3** - Modern styling with gradients and animations

## Project Structure

```
karate-scoreboard/
├── electron/
│   └── main.js           # Electron main process
├── src/
│   ├── components/
│   │   ├── ControlPanel.js   # Control panel component
│   │   ├── ControlPanel.css
│   │   ├── DisplayBoard.js   # Display window component
│   │   └── DisplayBoard.css
│   ├── App.js
│   ├── App.css
│   ├── index.js
│   └── index.css
├── public/
│   └── index.html
└── package.json
```

## Customization

You can customize:
- Default timer duration (in `ControlPanel.js`)
- Colors and styling (in CSS files)
- Competitor names
- Sound effects
- Keyboard shortcuts

## License

MIT License - Feel free to use and modify for your tournaments!

## Support

For issues or feature requests, please create an issue in the repository.

---

Made with ❤️ for the Karate community
