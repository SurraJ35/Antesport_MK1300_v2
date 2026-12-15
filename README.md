# MK1300 V2 FX Studio

Reverse-engineered WebHID RGB controller & Electron mod for the **Ant Esports MK1300 V2** 61-key 60% mini keyboard (`0x36AE:0xFE9C` / `0x36AE:0xFE12`, `RS0-61K-ARGB`).

## 1. Installer Safety Summary (`MK1300-V21-0-0.exe`)
- **Format**: Nullsoft Install System (NSIS v3.04) packing an Electron v30.5.1 + Next.js application (`MK1300 V2 Keyboard Software v1.0.2`).
- **SHA-256**: `5f423e8b0bef53f9aa94ad91a36f2f5629e4397ca3008e301ddde41aaf3347d3`
- **Windows Defender (`MpCmdRun.exe`)**: Scanned clean (0 threats found).
- **Code Inspection**: The Electron main process (`main/index.js`) and Next.js renderer only access WebHID devices `0x36AE:0xFE12` (keyboard) and `0x5566:0x0009` (bootloader) plus local firmware binaries (`build/*.bin`). No keylogging, background persistence, or telemetry upload was found.
- **Caveat**: Both the installer and inner executable are **unsigned** (no Authenticode certificate), which is common for OEM white-label keyboard software and may trigger Windows SmartScreen warnings.

## 2. Reverse-Engineered HID Protocol
- **USB / HID Target**: `VID = 0x36AE`, `PID = 0xFE12`, `usagePage = 0xFF00`, `usage = 0x0002`
- **Report Framing**: 64-byte Output Reports (`reportId = 0`), prefixed with `0x06`:
  - `0x06 0x0A`: Read current lighting config (bytes `5..15`: `type, 0, mode, brightness, speed, direction, color, singleColorIndex, h, s, v`).
  - `0x06 0x16 0x00 0x00 0x00 0x01 0x00 <mode>`: Query preset lighting parameters for mode.
  - `0x06 0x0B 0x0B 0x00 0x00 <11 cfg bytes>`: Set lighting mode/config (`mode = 22` activates **Custom Per-Key RGB**).
  - `0x06 0x12 <len> <offLo> <offHi> 0x00 0x00 0x00 <up to 56 RGB bytes>`: Bulk-write per-key RGB buffer (`126` key slots × 3 bytes = `378` bytes across 7 HID packets, mapped via [mk1300-keymap.json](src/mk1300-keymap.json)).

## 3. New Effects Added
- **Custom Color Wave**: Multi-stop editable gradient palettes, presets, linear angle (`0°–360°`), radial burst, center mirror, sine pulse, speed, wavelength, and brightness.
- **Audio Reactive**:
  - Real-time FFT via Web Audio API (`15-Band Spectrum EQ` with peak hold, `Bass Radial Pulse`, `Bass/Mid/Treble Zones`, `Audio-Driven Wave`), supporting **System Audio Loopback** (native in the modded Electron app), **Microphone / Line-In**, and a **Test Beat** generator.
  - **10 Kreo Hive 65 Music Light Sync Modes** (reverse-engineered from `OemDrv.exe` with 23-band FFT, 50 Hz tick engine, `Kreo ColorFull` rainbow mode, and `Kreo Single Color` picker):
    1. `Audio dance - soft`
    2. `Dazzling - rock`
    3. `Clouds rise and snow fly - routine`
    4. `Light Field Change - voice`
    5. `The gurgling stream - regular`
    6. `Blooming - passion`
    7. `Pearl falling jade plate - rock`
    8. `Clouds follow the moon - passion`
    9. `Mountains and Flowing Waters - regular`
    10. `Raining like silk - regular`
- **Custom Reactive Patterns**: `Shockwave Ripple`, `Crosshair Laser`, `Diamond Starburst`, and `Heat Glow Trail`, with optional rainbow trigger cycling, hybrid wave background, clickable interactive preview, and optional **Global OS Typing** mode (in the modded Electron app).

## 4. Usage
### Option A: Patch the Official MK1300 V2 Desktop App
1. Install `MK1300-V21-0-0.exe`.
2. Run `scripts\install-mod.ps1` (backs up `app.asar` to `app.asar.bak` and installs `dist\app.asar`).
3. Launch **MK1300 V2 Keyboard Software**, connect your keyboard, and click **FX Studio** in the bottom-right corner.
   *(Run `scripts\install-mod.ps1 -Restore` anytime to revert to the original `app.asar`.)*

### Option B: Run Standalone in Chrome / Edge (No Install Required)
1. Run `scripts\run-standalone.ps1` (or serve `standalone/` over `http://localhost:8765`).
2. Open `http://localhost:8765` in Chrome or Edge and click **Connect Keyboard** (or **Preview Only** to test effects without hardware).
