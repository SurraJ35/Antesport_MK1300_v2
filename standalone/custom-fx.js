(function () {
  "use strict";

  if (window.__MK1300_FX_STUDIO_LOADED__) return;
  window.__MK1300_FX_STUDIO_LOADED__ = true;

  const VENDOR_ID = 0x36ae; // 13998
  const SUPPORTED_PIDS = [0xfe9c, 0xfe12];
  const USAGE_PAGE = 0xff00; // 65280
  const USAGE_ID = 0x0002;
  const KEY_INDEX_MAX = 126;

  function parseKeys(raw) {
    return raw.map(([index, row, col, x, y, w, h, name, code]) => ({
      index, row, col, x, y, w, h, cx: x + w / 2, cy: y + h / 2, name, code
    }));
  }

  // Exact 61-key mini layout mapped to live 0x36AE:0xFE9C firmware indices (21..118)
  const FE9C_KEYS = parseKeys([
    [21, 0, 0, 0, 0, 1, 1, "Esc", 41], [22, 0, 1, 1, 0, 1, 1, "1", 30], [23, 0, 2, 2, 0, 1, 1, "2", 31],
    [24, 0, 3, 3, 0, 1, 1, "3", 32], [25, 0, 4, 4, 0, 1, 1, "4", 33], [26, 0, 5, 5, 0, 1, 1, "5", 34],
    [27, 0, 6, 6, 0, 1, 1, "6", 35], [28, 0, 7, 7, 0, 1, 1, "7", 36], [29, 0, 8, 8, 0, 1, 1, "8", 37],
    [30, 0, 9, 9, 0, 1, 1, "9", 38], [31, 0, 10, 10, 0, 1, 1, "0", 39], [32, 0, 11, 11, 0, 1, 1, "-", 45],
    [33, 0, 12, 12, 0, 1, 1, "+", 46], [34, 0, 13, 13, 0, 2, 1, "Back", 42],
    [42, 1, 0, 0, 1, 1.5, 1, "Tab", 43], [43, 1, 1, 1.5, 1, 1, 1, "Q", 20], [44, 1, 2, 2.5, 1, 1, 1, "W", 26],
    [45, 1, 3, 3.5, 1, 1, 1, "E", 8], [46, 1, 4, 4.5, 1, 1, 1, "R", 21], [47, 1, 5, 5.5, 1, 1, 1, "T", 23],
    [48, 1, 6, 6.5, 1, 1, 1, "Y", 28], [49, 1, 7, 7.5, 1, 1, 1, "U", 24], [50, 1, 8, 8.5, 1, 1, 1, "I", 12],
    [51, 1, 9, 9.5, 1, 1, 1, "O", 18], [52, 1, 10, 10.5, 1, 1, 1, "P", 19], [53, 1, 11, 11.5, 1, 1, 1, "[", 47],
    [54, 1, 12, 12.5, 1, 1, 1, "]", 48], [55, 1, 13, 13.5, 1, 1.5, 1, "\\", 49],
    [63, 2, 0, 0, 2, 1.75, 1, "Caps", 57], [64, 2, 1, 1.75, 2, 1, 1, "A", 4], [65, 2, 2, 2.75, 2, 1, 1, "S", 22],
    [66, 2, 3, 3.75, 2, 1, 1, "D", 7], [67, 2, 4, 4.75, 2, 1, 1, "F", 9], [68, 2, 5, 5.75, 2, 1, 1, "G", 10],
    [69, 2, 6, 6.75, 2, 1, 1, "H", 11], [70, 2, 7, 7.75, 2, 1, 1, "J", 13], [71, 2, 8, 8.75, 2, 1, 1, "K", 14],
    [72, 2, 9, 9.75, 2, 1, 1, "L", 15], [73, 2, 10, 10.75, 2, 1, 1, ";", 51], [74, 2, 11, 11.75, 2, 1, 1, "'", 52],
    [76, 2, 13, 12.75, 2, 2.25, 1, "Enter", 40],
    [84, 3, 0, 0, 3, 2.25, 1, "Shift", 225], [86, 3, 2, 2.25, 3, 1, 1, "Z", 29], [87, 3, 3, 3.25, 3, 1, 1, "X", 27],
    [88, 3, 4, 4.25, 3, 1, 1, "C", 6], [89, 3, 5, 5.25, 3, 1, 1, "V", 25], [90, 3, 6, 6.25, 3, 1, 1, "B", 5],
    [91, 3, 7, 7.25, 3, 1, 1, "N", 17], [92, 3, 8, 8.25, 3, 1, 1, "M", 16], [93, 3, 9, 9.25, 3, 1, 1, "<", 54],
    [94, 3, 10, 10.25, 3, 1, 1, ">", 55], [95, 3, 11, 11.25, 3, 1, 1, "?", 56], [97, 3, 13, 12.25, 3, 2.75, 1, "Shift", 229],
    [105, 4, 0, 0, 4, 1.25, 1, "Ctrl", 256], [106, 4, 1, 1.25, 4, 1.25, 1, "Win", 2048], [107, 4, 2, 2.5, 4, 1.25, 1, "Alt", 1024],
    [111, 4, 6, 3.75, 4, 6.25, 1, "Space", 44], [115, 4, 10, 10, 4, 1.25, 1, "Alt", 230], [116, 4, 11, 11.25, 4, 1.25, 1, "App", 101],
    [117, 4, 12, 12.5, 4, 1.25, 1, "Ctrl", 228], [118, 4, 13, 13.75, 4, 1.25, 1, "Fn", 255]
  ]);

  // Exact 61-key layout extracted from 36ae_fe12.json (RS0-61K-ARGB / MK1300 V2)
  const FE12_KEYS = parseKeys([
    [0, 0, 0, 0, 0, 1, 1, "Esc", 41], [1, 0, 1, 1, 0, 1, 1, "1", 30], [2, 0, 2, 2, 0, 1, 1, "2", 31],
    [3, 0, 3, 3, 0, 1, 1, "3", 32], [4, 0, 4, 4, 0, 1, 1, "4", 33], [5, 0, 5, 5, 0, 1, 1, "5", 34],
    [6, 0, 6, 6, 0, 1, 1, "6", 35], [7, 0, 7, 7, 0, 1, 1, "7", 36], [8, 0, 8, 8, 0, 1, 1, "8", 37],
    [9, 0, 9, 9, 0, 1, 1, "9", 38], [10, 0, 10, 10, 0, 1, 1, "0", 39], [11, 0, 11, 11, 0, 1, 1, "-", 45],
    [12, 0, 12, 12, 0, 1, 1, "+", 46], [13, 0, 13, 13, 0, 2, 1, "Back", 42],
    [15, 1, 0, 0, 1, 1.5, 1, "Tab", 43], [16, 1, 1, 1.5, 1, 1, 1, "Q", 20], [17, 1, 2, 2.5, 1, 1, 1, "W", 26],
    [18, 1, 3, 3.5, 1, 1, 1, "E", 8], [19, 1, 4, 4.5, 1, 1, 1, "R", 21], [20, 1, 5, 5.5, 1, 1, 1, "T", 23],
    [21, 1, 6, 6.5, 1, 1, 1, "Y", 28], [22, 1, 7, 7.5, 1, 1, 1, "U", 24], [23, 1, 8, 8.5, 1, 1, 1, "I", 12],
    [24, 1, 9, 9.5, 1, 1, 1, "O", 18], [25, 1, 10, 10.5, 1, 1, 1, "P", 19], [26, 1, 11, 11.5, 1, 1, 1, "[", 47],
    [27, 1, 12, 12.5, 1, 1, 1, "]", 48], [28, 1, 13, 13.5, 1, 1.5, 1, "\\", 49],
    [30, 2, 0, 0, 2, 1.75, 1, "Caps", 57], [31, 2, 1, 1.75, 2, 1, 1, "A", 4], [32, 2, 2, 2.75, 2, 1, 1, "S", 22],
    [33, 2, 3, 3.75, 2, 1, 1, "D", 7], [34, 2, 4, 4.75, 2, 1, 1, "F", 9], [35, 2, 5, 5.75, 2, 1, 1, "G", 10],
    [36, 2, 6, 6.75, 2, 1, 1, "H", 11], [37, 2, 7, 7.75, 2, 1, 1, "J", 13], [38, 2, 8, 8.75, 2, 1, 1, "K", 14],
    [39, 2, 9, 9.75, 2, 1, 1, "L", 15], [40, 2, 10, 10.75, 2, 1, 1, ";", 51], [41, 2, 11, 11.75, 2, 1, 1, "'", 52],
    [43, 2, 13, 12.75, 2, 2.25, 1, "Enter", 40],
    [45, 3, 0, 0, 3, 2.25, 1, "Shift", 225], [47, 3, 2, 2.25, 3, 1, 1, "Z", 29], [48, 3, 3, 3.25, 3, 1, 1, "X", 27],
    [49, 3, 4, 4.25, 3, 1, 1, "C", 6], [50, 3, 5, 5.25, 3, 1, 1, "V", 25], [51, 3, 6, 6.25, 3, 1, 1, "B", 5],
    [52, 3, 7, 7.25, 3, 1, 1, "N", 17], [53, 3, 8, 8.25, 3, 1, 1, "M", 16], [54, 3, 9, 9.25, 3, 1, 1, "<", 54],
    [55, 3, 10, 10.25, 3, 1, 1, ">", 55], [56, 3, 11, 11.25, 3, 1, 1, "?", 56], [58, 3, 13, 12.25, 3, 2.75, 1, "Shift", 229],
    [60, 4, 0, 0, 4, 1.25, 1, "Ctrl", 256], [61, 4, 1, 1.25, 4, 1.25, 1, "Win", 2048], [62, 4, 2, 2.5, 4, 1.25, 1, "Alt", 1024],
    [66, 4, 6, 3.75, 4, 6.25, 1, "Space", 44], [70, 4, 10, 10, 4, 1.5, 1, "Alt", 230], [71, 4, 11, 11.5, 4, 1, 1, "Fn", 255],
    [72, 4, 12, 12.5, 4, 1.5, 1, "App", 101], [73, 4, 13, 14, 4, 1, 1, "RCtrl", 117]
  ]);

  const PROFILES = {
    0xfe9c: {
      pid: 0xfe9c, label: "36AE:FE9C (61-Key Mini)", customMode: 16, boardW: 15.02, boardH: 5.03, keys: FE9C_KEYS,
      codeToIndex: {
        Escape: 21, Backquote: 21, Digit1: 22, Digit2: 23, Digit3: 24, Digit4: 25,
        Digit5: 26, Digit6: 27, Digit7: 28, Digit8: 29, Digit9: 30, Digit0: 31, Minus: 32, Equal: 33, Backspace: 34,
        Tab: 42, KeyQ: 43, KeyW: 44, KeyE: 45, KeyR: 46, KeyT: 47, KeyY: 48, KeyU: 49, KeyI: 50, KeyO: 51, KeyP: 52,
        BracketLeft: 53, BracketRight: 54, Backslash: 55,
        CapsLock: 63, KeyA: 64, KeyS: 65, KeyD: 66, KeyF: 67, KeyG: 68, KeyH: 69, KeyJ: 70, KeyK: 71, KeyL: 72,
        Semicolon: 73, Quote: 74, Enter: 76,
        ShiftLeft: 84, KeyZ: 86, KeyX: 87, KeyC: 88, KeyV: 89, KeyB: 90, KeyN: 91, KeyM: 92,
        Comma: 93, Period: 94, Slash: 95, ShiftRight: 97,
        ControlLeft: 105, MetaLeft: 106, OSLeft: 106, AltLeft: 107, Space: 111,
        AltRight: 115, ContextMenu: 116, ControlRight: 117
      },
      vkToIndex: {
        0x1b: 21, 0xc0: 21, 0x31: 22, 0x32: 23, 0x33: 24, 0x34: 25, 0x35: 26, 0x36: 27, 0x37: 28,
        0x38: 29, 0x39: 30, 0x30: 31, 0xbd: 32, 0xbb: 33, 0x08: 34,
        0x09: 42, 0x51: 43, 0x57: 44, 0x45: 45, 0x52: 46, 0x54: 47, 0x59: 48, 0x55: 49, 0x49: 50, 0x4f: 51, 0x50: 52,
        0xdb: 53, 0xdd: 54, 0xdc: 55,
        0x14: 63, 0x41: 64, 0x53: 65, 0x44: 66, 0x46: 67, 0x47: 68, 0x48: 69, 0x4a: 70, 0x4b: 71, 0x4c: 72,
        0xba: 73, 0xde: 74, 0x0d: 76,
        0xa0: 84, 0x10: 84, 0x5a: 86, 0x58: 87, 0x43: 88, 0x56: 89, 0x42: 90, 0x4e: 91, 0x4d: 92,
        0xbc: 93, 0xbe: 94, 0xbf: 95, 0xa1: 97,
        0xa2: 105, 0x11: 105, 0x5b: 106, 0xa4: 107, 0x12: 107, 0x20: 111,
        0xa5: 115, 0x5d: 116, 0xa3: 117
      }
    },
    0xfe12: {
      pid: 0xfe12, label: "36AE:FE12 (61-Key)", customMode: 22, boardW: 15.02, boardH: 5.03, keys: FE12_KEYS,
      codeToIndex: {
        Escape: 0, Digit1: 1, Digit2: 2, Digit3: 3, Digit4: 4, Digit5: 5, Digit6: 6,
        Digit7: 7, Digit8: 8, Digit9: 9, Digit0: 10, Minus: 11, Equal: 12, Backspace: 13,
        Tab: 15, KeyQ: 16, KeyW: 17, KeyE: 18, KeyR: 19, KeyT: 20, KeyY: 21, KeyU: 22,
        KeyI: 23, KeyO: 24, KeyP: 25, BracketLeft: 26, BracketRight: 27, Backslash: 28,
        CapsLock: 30, KeyA: 31, KeyS: 32, KeyD: 33, KeyF: 34, KeyG: 35, KeyH: 36, KeyJ: 37,
        KeyK: 38, KeyL: 39, Semicolon: 40, Quote: 41, Enter: 43,
        ShiftLeft: 45, KeyZ: 47, KeyX: 48, KeyC: 49, KeyV: 50, KeyB: 51, KeyN: 52,
        KeyM: 53, Comma: 54, Period: 55, Slash: 56, ShiftRight: 58,
        ControlLeft: 60, MetaLeft: 61, OSLeft: 61, AltLeft: 62, Space: 66,
        AltRight: 70, ContextMenu: 72, ControlRight: 73
      },
      vkToIndex: {
        0x1b: 0, 0x31: 1, 0x32: 2, 0x33: 3, 0x34: 4, 0x35: 5, 0x36: 6, 0x37: 7,
        0x38: 8, 0x39: 9, 0x30: 10, 0xbd: 11, 0xbb: 12, 0x08: 13,
        0x09: 15, 0x51: 16, 0x57: 17, 0x45: 18, 0x52: 19, 0x54: 20, 0x59: 21, 0x55: 22,
        0x49: 23, 0x4f: 24, 0x50: 25, 0xdb: 26, 0xdd: 27, 0xdc: 28,
        0x14: 30, 0x41: 31, 0x53: 32, 0x44: 33, 0x46: 34, 0x47: 35, 0x48: 36, 0x4a: 37,
        0x4b: 38, 0x4c: 39, 0xba: 40, 0xde: 41, 0x0d: 43,
        0xa0: 45, 0x10: 45, 0x5a: 47, 0x58: 48, 0x43: 49, 0x56: 50, 0x42: 51, 0x4e: 52,
        0x4d: 53, 0xbc: 54, 0xbe: 55, 0xbf: 56, 0xa1: 58,
        0xa2: 60, 0x11: 60, 0x5b: 61, 0xa4: 62, 0x12: 62, 0x20: 66,
        0xa5: 70, 0x5d: 72, 0xa3: 73
      }
    }
  };

  let activeProfile = PROFILES[0xfe9c];
  let KEYS = activeProfile.keys;
  let BOARD_W = activeProfile.boardW;
  let BOARD_H = activeProfile.boardH;
  let KEY_BY_INDEX = new Map(KEYS.map((k) => [k.index, k]));
  let CODE_TO_INDEX = activeProfile.codeToIndex;
  let VK_TO_INDEX = activeProfile.vkToIndex;

  function selectProfile(pid) {
    const prof = PROFILES[pid];
    if (!prof || prof === activeProfile) return;
    activeProfile = prof;
    KEYS = prof.keys;
    BOARD_W = prof.boardW;
    BOARD_H = prof.boardH;
    KEY_BY_INDEX = new Map(KEYS.map((k) => [k.index, k]));
    CODE_TO_INDEX = prof.codeToIndex;
    VK_TO_INDEX = prof.vkToIndex;
    if (typeof window.rebuildKeyPreview === "function") window.rebuildKeyPreview();
  }

  const PALETTE_PRESETS = {
    "Neon Soundwave": ["#ffbe0b", "#fb5607", "#ff006e", "#8338ec", "#3a86ff", "#00f5d4", "#ffd166"],
    "Neon Cyber": ["#00f5d4", "#00bbf9", "#9b5de5", "#f15bb5"],
    "Sunset Heat": ["#ff0054", "#ff5400", "#ffbd00", "#9e0059"],
    "Oceanic": ["#03045e", "#0077b6", "#00b4d8", "#90e0ef"],
    "Toxic Lime": ["#081c15", "#2d6a4f", "#52b788", "#d8f3dc"],
    "Vaporwave": ["#ff71ce", "#01cdfe", "#05ffa1", "#b967ff"],
    "Fire & Ice": ["#ff2a00", "#ff9900", "#00ccff", "#0033ff"],
    "Classic Rainbow": ["#ff0000", "#ffaa00", "#00ff00", "#00ffff", "#0044ff", "#ff00ff"]
  };

  // Detect optional Electron Node integration
  let ipcRenderer = null;
  try {
    if (typeof window.require === "function") {
      ipcRenderer = window.require("electron").ipcRenderer;
    }
  } catch (_) {
    ipcRenderer = null;
  }

  // ---------------- Color Math ----------------
  function hexToRgb(hex) {
    const clean = (hex || "#000000").replace(/^#/, "");
    const n = parseInt(clean.length === 3
      ? clean.split("").map((c) => c + c).join("")
      : clean.padEnd(6, "0").slice(0, 6), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function rgbToHex(r, g, b) {
    return "#" + [r, g, b].map((v) => clampByte(v).toString(16).padStart(2, "0")).join("");
  }

  function clampByte(v) {
    return v < 0 ? 0 : v > 255 ? 255 : Math.round(v);
  }

  function lerpRgb(a, b, t) {
    return [
      a[0] + (b[0] - a[0]) * t,
      a[1] + (b[1] - a[1]) * t,
      a[2] + (b[2] - a[2]) * t
    ];
  }

  function samplePalette(paletteRgb, t, wrap = true) {
    if (!paletteRgb.length) return [0, 0, 0];
    if (paletteRgb.length === 1) return paletteRgb[0];
    let u = wrap ? ((t % 1) + 1) % 1 : Math.max(0, Math.min(0.999999, t));
    const segments = wrap ? paletteRgb.length : paletteRgb.length - 1;
    const scaled = u * segments;
    const idx = Math.floor(scaled);
    const frac = scaled - idx;
    const c0 = paletteRgb[idx % paletteRgb.length];
    const c1 = paletteRgb[(idx + 1) % paletteRgb.length];
    return lerpRgb(c0, c1, frac);
  }

  function hslToRgb(h, s, l) {
    h = ((h % 1) + 1) % 1;
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    const hue2rgb = (t) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    return [hue2rgb(h + 1 / 3) * 255, hue2rgb(h) * 255, hue2rgb(h - 1 / 3) * 255];
  }

  // ---------------- WebHID Hook & Protocol Driver ----------------
  const hidState = {
    device: null,
    ackQueue: [],
    ackSupported: null, // auto-detected on first bulk write
    sending: false,
    lastFrameMs: 0,
    fpsActual: 0,
    framesSent: 0,
    listenerAttached: new WeakSet(),
    statusCallbacks: new Set()
  };

  function isTargetDevice(dev) {
    return dev && dev.vendorId === VENDOR_ID && SUPPORTED_PIDS.includes(dev.productId);
  }

  function attachHidInputListener(dev) {
    if (!dev || hidState.listenerAttached.has(dev)) return;
    hidState.listenerAttached.add(dev);
    dev.addEventListener("inputreport", (ev) => {
      if (hidState.ackQueue.length > 0) {
        const resolve = hidState.ackQueue.shift();
        resolve(new Uint8Array(ev.data.buffer));
      }
    });
  }

  function setActiveDevice(dev) {
    if (!isTargetDevice(dev)) return;
    hidState.device = dev;
    selectProfile(dev.productId);
    attachHidInputListener(dev);
    notifyStatus();
  }

  function notifyStatus() {
    for (const cb of hidState.statusCallbacks) cb();
  }

  // Hook HIDDevice.prototype.open & sendReport BEFORE Next.js runs so we share the handle cleanly
  const origOpen = window.HIDDevice && HIDDevice.prototype.open;
  const origSendReport = window.HIDDevice && HIDDevice.prototype.sendReport;
  let internalSendDepth = 0;

  if (origOpen) {
    HIDDevice.prototype.open = async function (...args) {
      const res = await origOpen.apply(this, args);
      if (isTargetDevice(this)) setActiveDevice(this);
      return res;
    };
  }

  if (origSendReport) {
    HIDDevice.prototype.sendReport = async function (reportId, data) {
      if (internalSendDepth === 0 && isTargetDevice(this)) {
        setActiveDevice(this);
        // If official app sends setLightConfig (0x06 0x0B) with mode != 22, pause FX studio automatically
        try {
          const bytes = data instanceof Uint8Array ? data : new Uint8Array(data.buffer || data);
          if (bytes[0] === 6 && bytes[1] === 11 && bytes[7] !== activeProfile.customMode && engine.running) {
            engine.stop(true);
          }
        } catch (_) {}
      }
      return origSendReport.apply(this, [reportId, data]);
    };
  }

  if (navigator.hid) {
    navigator.hid.addEventListener("connect", (ev) => {
      if (isTargetDevice(ev.device)) setActiveDevice(ev.device);
    });
    navigator.hid.addEventListener("disconnect", (ev) => {
      if (hidState.device === ev.device) {
        hidState.device = null;
        notifyStatus();
      }
    });
    navigator.hid.getDevices().then((devs) => {
      const found = devs.find(isTargetDevice);
      if (found) setActiveDevice(found);
    }).catch(() => {});
  }

  async function connectHidManual() {
    if (!navigator.hid) throw new Error("WebHID is not supported in this browser/context.");
    let devs = await navigator.hid.getDevices();
    let dev = devs.find(isTargetDevice);
    if (!dev) {
      const picked = await navigator.hid.requestDevice({
        filters: SUPPORTED_PIDS.map((pid) => ({
          vendorId: VENDOR_ID, productId: pid, usagePage: USAGE_PAGE, usage: USAGE_ID
        }))
      });
      dev = picked && picked[0];
    }
    if (!dev) throw new Error("No MK1300 V2 device selected.");
    if (!dev.opened) await dev.open();
    setActiveDevice(dev);
    return dev;
  }

  function waitAck(timeoutMs) {
    return new Promise((resolve) => {
      let done = false;
      const timer = setTimeout(() => {
        if (!done) {
          done = true;
          const idx = hidState.ackQueue.indexOf(cb);
          if (idx !== -1) hidState.ackQueue.splice(idx, 1);
          resolve(null);
        }
      }, timeoutMs);
      const cb = (data) => {
        if (!done) {
          done = true;
          clearTimeout(timer);
          resolve(data);
        }
      };
      hidState.ackQueue.push(cb);
    });
  }

  async function sendPacketRaw(pkt, waitForAckMs = 30) {
    const dev = hidState.device;
    if (!dev || !dev.opened) return null;
    internalSendDepth++;
    try {
      hidState.ackQueue.length = 0;
      const pAck = waitForAckMs > 0 ? waitAck(waitForAckMs) : null;
      await origSendReport.call(dev, 0, pkt);
      if (pAck) return await pAck;
      return null;
    } finally {
      internalSendDepth--;
    }
  }

  // Enter Custom Per-Key Lighting Mode (16 for 0xFE9C, 22 for 0xFE12)
  async function enterCustomMode() {
    const dev = hidState.device;
    if (!dev || !dev.opened) return false;
    const customMode = activeProfile.customMode;
    const query = new Uint8Array(64);
    query[0] = 6;
    query[1] = 22;
    query[5] = 1;
    query[7] = customMode;
    const resp = await sendPacketRaw(query, 120);
    let cfg = [1, 0, customMode, 4, 2, 0, 0, 0, 0, 255, 255];
    if (resp && resp.length >= 16 && resp[5] !== 0) {
      cfg = Array.from(resp.slice(5, 16));
      cfg[2] = customMode;
    }
    const setPkt = new Uint8Array(64);
    setPkt[0] = 6;
    setPkt[1] = 11;
    setPkt[2] = cfg.length;
    for (let i = 0; i < cfg.length; i++) setPkt[5 + i] = cfg[i];
    await sendPacketRaw(setPkt, 80);
    return true;
  }

  // Hardware native lighting modes for 0xFE9C / 0xFE12
  const HW_MODES = {
    0xfe9c: [
      { id: 0, name: "Off" }, { id: 1, name: "Static" }, { id: 2, name: "Breath" },
      { id: 3, name: "Spin" }, { id: 4, name: "Spectrum Loop" }, { id: 5, name: "Left/Right Wave" },
      { id: 6, name: "Bloom" }, { id: 7, name: "Up/Down Wave" }, { id: 8, name: "Cross / Shuttle" },
      { id: 9, name: "Rain" }, { id: 10, name: "Meteor" }, { id: 11, name: "Ripple Off (Reactive)" },
      { id: 12, name: "Ripple On (Reactive)" }, { id: 13, name: "Single Key Glow (Reactive)" },
      { id: 14, name: "Soduko" }, { id: 15, name: "Tide" }, { id: 16, name: "Custom Static" }
    ],
    0xfe12: [
      { id: 0, name: "Off" }, { id: 1, name: "Static" }, { id: 2, name: "Breath" },
      { id: 3, name: "Spin" }, { id: 4, name: "Spectrum Loop" }, { id: 5, name: "Left/Right Wave" },
      { id: 6, name: "Bloom" }, { id: 7, name: "Up/Down Wave" }, { id: 8, name: "Single Key Glow (Reactive)" },
      { id: 9, name: "Sine Wave" }, { id: 14, name: "Meteor" }, { id: 17, name: "Tide" },
      { id: 22, name: "Custom Static" }
    ]
  };

  function rgbToHsvByte(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
    let h = 0;
    if (d !== 0) {
      if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
      else if (max === g) h = ((b - r) / d + 2) / 6;
      else h = ((r - g) / d + 4) / 6;
    }
    const s = max === 0 ? 0 : d / max;
    return [Math.round(h * 255), Math.round(s * 255), Math.round(max * 255)];
  }

  async function applyHardwareEffect(modeId, brightness, speed, direction, useSingleColor, hexColor) {
    if (!hidState.device || !hidState.device.opened) await connectHidManual();
    if (engine.running && !engine.previewOnly) engine.stop();
    const [r, g, b] = hexToRgb(hexColor || "#00f5d4");
    const [h, s, v] = rgbToHsvByte(r, g, b);
    const pkt = new Uint8Array(64);
    pkt[0] = 6;
    pkt[1] = 11;
    pkt[2] = 11;
    pkt[5] = 1; // type
    pkt[6] = 0;
    pkt[7] = modeId;
    pkt[8] = brightness;
    pkt[9] = speed;
    pkt[10] = direction;
    pkt[11] = useSingleColor ? 1 : 0;
    pkt[12] = 0;
    pkt[13] = h;
    pkt[14] = s;
    pkt[15] = v;
    await sendPacketRaw(pkt, 100);
  }

  async function applyStaticSnapshot() {
    if (!hidState.device || !hidState.device.opened) await connectHidManual();
    const wasStreaming = engine.running && !engine.previewOnly;
    if (wasStreaming) engine.stop();
    renderFrame(performance.now() / 1000, 0.016);
    updatePreviewDOM();
    await enterCustomMode();
    await pushRgbFrame(frameBuffer);
    updateStatsDOM();
  }

  // Push full 126-slot RGB buffer (378 bytes -> 7 packets of cmd 0x06 0x12)
  async function pushRgbFrame(rgbFlat) {
    const dev = hidState.device;
    if (!dev || !dev.opened || hidState.sending) return;
    hidState.sending = true;
    const t0 = performance.now();
    try {
      const totalBytes = KEY_INDEX_MAX * 3; // 378
      const chunks = Math.ceil(totalBytes / 56); // 7
      for (let c = 0; c < chunks; c++) {
        const offset = 56 * c;
        const count = Math.min(56, totalBytes - offset);
        const pkt = new Uint8Array(64);
        pkt[0] = 6;
        pkt[1] = 18; // 0x12 setKeyColorsInfos
        pkt[2] = (c === chunks - 1 && totalBytes % 56 > 0) ? (totalBytes % 56 + 3) : 59;
        pkt[3] = offset & 0xff;
        pkt[4] = (offset >> 8) & 0xff;
        pkt.set(rgbFlat.subarray(offset, offset + count), 8);

        if (hidState.ackSupported === false) {
          await sendPacketRaw(pkt, 0);
          await new Promise((r) => setTimeout(r, 1));
        } else {
          const ack = await sendPacketRaw(pkt, 25);
          if (c === 0 && hidState.ackSupported === null) {
            hidState.ackSupported = !!ack;
          }
        }
      }
      hidState.lastFrameMs = performance.now() - t0;
      hidState.framesSent++;
    } catch (err) {
      console.warn("[FX Studio] HID write error:", err);
    } finally {
      hidState.sending = false;
    }
  }

  // ---------------- Audio Engine (Web Audio API) ----------------
  const audioState = {
    ctx: null,
    analyser: null,
    source: null,
    stream: null,
    freqData: null,
    mode: "none", // "none" | "loopback" | "mic" | "synth"
    bass: 0,
    mid: 0,
    treble: 0,
    overall: 0,
    prevBass: 0,
    beatPulse: 0,
    bands15: new Float32Array(15),
    peaks15: new Float32Array(15),
    wave24: new Float32Array(24),
    echo24: new Float32Array(24),
    bands23: new Int32Array(23),
    synthPhase: 0
  };

  // ---------------- Kreo Hive 65 Music Sync Engine (Exact 10 Modes from OemDrv.exe) ----------------
  const KREO_FREQS = [30, 60, 100, 160, 240, 300, 350, 400, 440, 500, 600, 800, 1000, 1500, 2000, 2600, 3000, 4000, 6000, 8000, 10000, 14000, 16000];
  const KREO_KEY_ALIAS = {
    ctrl: 105, lctrl: 105, win: 106, lwin: 106, alt: 107, lalt: 107,
    shift: 84, lshift: 84, caps: 63, tab: 42, esc: 21,
    "1": 22, "2": 23, "3": 24, "4": 25, "5": 26, "6": 27, "7": 28, "8": 29, "9": 30, "0": 31, "-": 32, "=": 33, back: 34,
    q: 43, w: 44, e: 45, r: 46, t: 47, y: 48, u: 49, i: 50, o: 51, p: 52, "[": 53, "]": 54, "|": 55,
    a: 64, s: 65, d: 66, f: 67, g: 68, h: 69, j: 70, k: 71, l: 72, ";": 73, "'": 74, enter: 76,
    z: 86, x: 87, c: 88, v: 89, b: 90, n: 91, m: 92, "<": 93, ">": 94, "?": 95, rshift: 97,
    space: 111, ralt: 115, app: 116, rctrl: 117, fn: 118
  };
  function resolveKreoKey(tok) {
    const t = tok.trim().toLowerCase();
    if (Object.prototype.hasOwnProperty.call(KREO_KEY_ALIAS, t)) {
      const idx = KREO_KEY_ALIAS[t];
      if (activeProfile.pid === 0xfe12) {
        const fe9cKey = FE9C_KEYS.find((k) => k.index === idx);
        if (fe9cKey) {
          const match = KEYS.find((k) => k.row === fe9cKey.row && k.col === fe9cKey.col);
          if (match) return match.index;
        }
      }
      return idx;
    }
    return -1;
  }
  function parseKreoZones(lines) {
    return lines.map((line) =>
      line.split(":").map((grp) => grp.split(",").map(resolveKreoKey).filter((idx) => idx !== -1))
    );
  }
  const KREO_AUDIOBAR_SRC = [
    "ctrl,win:shift,k45:caps:tab,q:~,1:esc",
    "alt:z,x:a,s:q,w:2,3",
    "c,v:d,f:e,r:4,5",
    "space:b:g,h:t,y:6,7",
    "n,m:j,k:u,i:8,9",
    "ralt:<,>:l:o,p:0",
    "fn:?:;,':p,[:-,=",
    "left,down,app,rctrl:rshift,up:enter:],|:back",
    "right:pgdn:pgup:del:~"
  ];
  const KREO_FLOWER_SRC = [
    "U",
    "7,8,Y,I,H,J",
    "6,T,G,B,N,M,K,O,9",
    "5,R,F,V,space,<,L,P,0",
    "4,E,D,C,>,;,[,-",
    "3,W,S,X,RAlt,?,',],=",
    "2,Q,A,Z,Alt,Fn,app,rshift,k56,enter,|,back",
    "1,tab,caps,shift,k45,win,rctrl,left,up,pgup,del",
    "esc,ctrl,down,right,pgdn,~"
  ];
  const KREO_HAPPY_SRC = [
    "ctrl,win:shift,k45,alt:caps,z:tab,a,x:esc,1,q,s,c:2,w,d,v",
    "space,ralt,fn:c,v,b,n,m,<,>:f,g,h,j,k,l:t,y,u,i,o:6,7,8,9:f8",
    "right:pgdn,down,pgup,up,left:del,enter,rshift,rctrl:~,|:back,],',?,fn"
  ];
  const KREO_BLOOM_8 = [
    [255, 0, 0], [255, 0, 255], [255, 255, 0], [0, 255, 255],
    [0, 0, 255], [0, 255, 0], [255, 128, 0], [0, 128, 0]
  ];
  const KREO_STREAM_COLORS = [[0, 0, 255], [0, 255, 0], [255, 0, 0]];
  const KREO_FLOWER_COLORS = [[255, 0, 0], [255, 0, 255], [255, 255, 0], [0, 255, 255], [0, 0, 255], [0, 255, 0]];

  const kreoState = {
    tickAccum: 0,
    colorTick: 0,
    colorPos: 0,
    subTick: 0,
    silenceFrames: 0,
    prevLevel: 0,
    prevRising: 0,
    prevColor: [0, 0, 255],
    streamHist: new Int32Array(23),
    bloomActive: 0,
    bloomStep: 1,
    bloomRadius: 0,
    bloomCx: 7.5,
    bloomCy: 2.5,
    bloomColor: [255, 0, 0],
    rainHold: 0,
    streaks: Array.from({ length: 6 }, () => ({ start: 0, len: 0, pos: 0, state: 0 })),
    radarAngle: 360,
    keyColors: new Map(),
    rainbowMap: new Map()
  };

  function kreoStepUnits(level, numUnits) {
    if (numUnits <= 0) return { units: 0, rem: 0, den: 1 };
    const lv = Math.max(0, Math.min(100, level | 0));
    const step = 100.0 / numUnits;
    const exact = lv / step;
    let units = Math.trunc(exact);
    const rem = Math.trunc((exact - units) * step);
    if (rem > 0 && units < numUnits) units++;
    return { units, rem, den: Math.max(1, Math.trunc(100 / numUnits)) };
  }

  function kreoScaleRgb(rgb, num, den) {
    if (den <= 0) return rgb;
    return [
      Math.max(0, Math.min(255, Math.trunc((rgb[0] * num) / den))),
      Math.max(0, Math.min(255, Math.trunc((rgb[1] * num) / den))),
      Math.max(0, Math.min(255, Math.trunc((rgb[2] * num) / den)))
    ];
  }

  function kreoLerpRgb(c1, c2, t, total) {
    return [
      Math.trunc(c1[0] + ((c2[0] - c1[0]) * t) / total),
      Math.trunc(c1[1] + ((c2[1] - c1[1]) * t) / total),
      Math.trunc(c1[2] + ((c2[2] - c1[2]) * t) / total)
    ];
  }

  function updateKreoRainbow(isFlower) {
    const palette = isFlower ? KREO_FLOWER_COLORS : KREO_STREAM_COLORS;
    const hold = isFlower ? 4 : 4;
    const trans = isFlower ? 8 : 15;
    const segLen = hold + trans;
    const cycleLen = palette.length * segLen;
    kreoState.colorPos = (kreoState.colorPos + 1) % cycleLen;

    const groups = isFlower
      ? KREO_FLOWER_SRC.map((l) => l.split(",").map(resolveKreoKey).filter((i) => i !== -1))
      : (() => {
          const rows = [];
          for (let c = 0; c < 15; c++) rows.push([]);
          for (const k of KEYS) {
            const c = Math.max(0, Math.min(14, Math.floor((k.cx / BOARD_W) * 15)));
            rows[c].push(k.index);
          }
          return rows;
        })();

    let pos = kreoState.colorPos;
    for (const grp of groups) {
      const seg = Math.floor(pos / segLen) % palette.length;
      const inSeg = pos - Math.floor(pos / segLen) * segLen;
      let col;
      if (inSeg < hold) {
        col = palette[seg];
      } else {
        const nextSeg = (seg + 1) % palette.length;
        col = kreoLerpRgb(palette[seg], palette[nextSeg], inSeg - hold, trans);
      }
      for (const idx of grp) kreoState.rainbowMap.set(idx, col);
      pos = (pos + hold) % cycleLen;
    }
  }

  function getKreoKeyColor(idx, cfg) {
    if (!cfg.kreoColorFull) return hexToRgb(cfg.kreoColor);
    return kreoState.rainbowMap.get(idx) || [0, 255, 0];
  }

  function getKreoRows() {
    const rows = [[], [], [], [], []];
    for (const k of KEYS) {
      if (k.row >= 0 && k.row < 5) rows[k.row].push(k);
    }
    for (const r of rows) r.sort((a, b) => a.cx - b.cx);
    return rows;
  }

  function stepKreoEngine(cfg) {
    const modeMatch = /^kreo-(\d+)$/.exec(cfg.audioSubMode);
    if (!modeMatch) return;
    const modeIdx = parseInt(modeMatch[1], 10) - 1; // 0..9
    const bands = audioState.bands23;
    const singleRgb = hexToRgb(cfg.kreoColor);
    const out = kreoState.keyColors;
    out.clear();

    // Silence detection
    let allZero = true;
    for (let i = 0; i < 23; i++) {
      if (bands[i] > 0) { allZero = false; break; }
    }
    if (allZero) {
      kreoState.silenceFrames++;
      if (kreoState.silenceFrames > 100) return;
    } else {
      kreoState.silenceFrames = 0;
    }

    const advanceRainbow = (period, isFlower) => {
      if (!cfg.kreoColorFull) return;
      kreoState.colorTick++;
      if (kreoState.colorTick >= period) {
        kreoState.colorTick = 0;
        updateKreoRainbow(isFlower);
      } else if (kreoState.rainbowMap.size === 0) {
        updateKreoRainbow(isFlower);
      }
    };

    if (modeIdx === 0) {
      // 1. Audio dance - soft (audiobar 9 cols x bands[0..8])
      advanceRainbow(5, false);
      const cols = parseKreoZones(KREO_AUDIOBAR_SRC);
      for (let c = 0; c < cols.length; c++) {
        const units = cols[c].filter((u) => u.length > 0);
        if (!units.length) continue;
        const { units: lit, rem, den } = kreoStepUnits(bands[c], units.length);
        for (let u = 0; u < lit; u++) {
          for (const idx of units[u]) {
            let col = getKreoKeyColor(idx, cfg);
            if (rem > 0 && u === lit - 1) col = kreoScaleRgb(col, rem, den);
            out.set(idx, col);
          }
        }
      }
      return;
    }

    if (modeIdx === 1) {
      // 2. Dazzling - rock (flower concentric rings from U outward, bands[1] with -5 decay)
      advanceRainbow(2, true);
      const rawLv = Math.min(100, bands[1]);
      if (rawLv < kreoState.prevLevel) {
        const diff = Math.min(5, kreoState.prevLevel - rawLv);
        kreoState.prevLevel = Math.max(0, kreoState.prevLevel - diff);
      } else {
        kreoState.prevLevel = rawLv;
      }
      const rings = KREO_FLOWER_SRC.map((l) => l.split(",").map(resolveKreoKey).filter((i) => i !== -1));
      const { units: lit, rem, den } = kreoStepUnits(kreoState.prevLevel, rings.length);
      for (let r = 0; r < lit; r++) {
        for (const idx of rings[r]) {
          let col = getKreoKeyColor(idx, cfg);
          if (rem > 0 && r === lit - 1) col = kreoScaleRgb(col, rem, den);
          out.set(idx, col);
        }
      }
      return;
    }

    if (modeIdx === 2) {
      // 3. Clouds rise and snow fly - routine (horizontal rows x bands[1..5])
      advanceRainbow(5, false);
      const rows = getKreoRows();
      for (let r = 0; r < rows.length; r++) {
        const rowKeys = rows[r];
        const { units: lit, rem, den } = kreoStepUnits(bands[r + 1], rowKeys.length);
        for (let i = 0; i < lit && i < rowKeys.length; i++) {
          const idx = rowKeys[i].index;
          let col = getKreoKeyColor(idx, cfg);
          if (rem > 0 && i === lit - 1) col = kreoScaleRgb(col, rem, den);
          out.set(idx, col);
        }
      }
      return;
    }

    if (modeIdx === 3) {
      // 4. Light Field Change - voice (full keyboard threshold colors + -10 decay)
      const lv = Math.min(100, bands[2] > 0 ? bands[2] : bands[12]);
      if (cfg.kreoColorFull) {
        if (lv > 0 && lv >= kreoState.prevLevel) {
          let c = [255, 0, 0];
          if (lv <= 40) c = [0, 0, 255];
          else if (lv <= 50) c = [0, 255, 255];
          else if (lv <= 60) c = [0, 255, 0];
          else if (lv <= 70) c = [255, 255, 0];
          else if (lv <= 80) c = [255, 128, 0];
          else if (lv <= 90) c = [255, 0, 255];
          kreoState.prevColor = c;
          kreoState.prevLevel = lv;
        } else {
          const diff = Math.min(10, kreoState.prevLevel - lv);
          kreoState.prevLevel = Math.max(0, kreoState.prevLevel - diff);
        }
      } else {
        kreoState.prevColor = singleRgb;
        kreoState.prevLevel = lv;
      }
      const scaled = kreoScaleRgb(cfg.kreoColorFull ? kreoState.prevColor : singleRgb, kreoState.prevLevel, 100);
      for (const k of KEYS) out.set(k.index, scaled);
      return;
    }

    if (modeIdx === 4) {
      // 5. The gurgling stream - regular (23-frame rolling shift register fed into audiobar)
      advanceRainbow(2, false);
      for (let i = 22; i > 0; i--) kreoState.streamHist[i] = kreoState.streamHist[i - 1];
      kreoState.streamHist[0] = bands[1];
      const cols = parseKreoZones(KREO_AUDIOBAR_SRC);
      for (let c = 0; c < cols.length; c++) {
        const units = cols[c].filter((u) => u.length > 0);
        if (!units.length) continue;
        const { units: lit, rem, den } = kreoStepUnits(kreoState.streamHist[c], units.length);
        for (let u = 0; u < lit; u++) {
          for (const idx of units[u]) {
            let col = getKreoKeyColor(idx, cfg);
            if (rem > 0 && u === lit - 1) col = kreoScaleRgb(col, rem, den);
            out.set(idx, col);
          }
        }
      }
      return;
    }

    if (modeIdx === 5) {
      // 6. Blooming - passion (beat-triggered expanding rect + 8-color palette)
      const lv = bands[1];
      const rising = lv > kreoState.prevLevel ? 1 : 0;
      const beat = (kreoState.prevRising === 1 && rising === 0 && lv >= 50);
      kreoState.prevRising = rising;
      kreoState.prevLevel = lv;

      if (beat && kreoState.bloomActive === 0) {
        kreoState.bloomActive = Math.max(5, Math.trunc(lv * (BOARD_H / 12)));
        kreoState.bloomStep = Math.max(1, Math.trunc(kreoState.bloomActive / 5));
        kreoState.bloomRadius = 0;
        kreoState.bloomCx = BOARD_W * (0.35 + Math.random() * 0.3);
        kreoState.bloomCy = BOARD_H * (0.35 + Math.random() * 0.3);
        kreoState.bloomColor = cfg.kreoColorFull
          ? KREO_BLOOM_8[Math.floor(Math.random() * KREO_BLOOM_8.length)]
          : singleRgb;
      }

      if (kreoState.bloomActive > 0) {
        kreoState.bloomRadius += kreoState.bloomStep;
        const rx = kreoState.bloomRadius * 0.16;
        const ry = kreoState.bloomRadius * 0.10;
        for (const k of KEYS) {
          if (Math.abs(k.cx - kreoState.bloomCx) <= rx && Math.abs(k.cy - kreoState.bloomCy) <= ry) {
            out.set(k.index, kreoState.bloomColor);
          }
        }
        if (kreoState.bloomRadius >= kreoState.bloomActive) kreoState.bloomActive = 0;
      } else {
        kreoState.subTick++;
        if (kreoState.subTick >= 3) {
          kreoState.subTick = 0;
          for (let s = 0; s < 2; s++) {
            const col = cfg.kreoColorFull
              ? KREO_BLOOM_8[Math.floor(Math.random() * KREO_BLOOM_8.length)]
              : singleRgb;
            const cx = Math.random() * BOARD_W;
            const cy = Math.random() * BOARD_H;
            const rad = 0.8 + (Math.min(100, bands[s]) / 100) * 1.8;
            for (const k of KEYS) {
              if (Math.abs(k.cx - cx) <= rad && Math.abs(k.cy - cy) <= rad * 0.75) {
                out.set(k.index, col);
              }
            }
          }
        }
      }
      return;
    }

    if (modeIdx === 6) {
      // 7. Pearl falling jade plate - rock (happy.txt 3 zones driven by [band1, band1, band2])
      advanceRainbow(5, false);
      const zones = parseKreoZones(KREO_HAPPY_SRC);
      const zBands = [bands[1], bands[1], bands[2]];
      for (let z = 0; z < zones.length; z++) {
        const units = zones[z].filter((u) => u.length > 0);
        if (!units.length) continue;
        const { units: lit, rem, den } = kreoStepUnits(zBands[z], units.length);
        for (let u = 0; u < lit; u++) {
          for (const idx of units[u]) {
            let col = getKreoKeyColor(idx, cfg);
            if (rem > 0 && u === lit - 1) col = kreoScaleRgb(col, rem, den);
            out.set(idx, col);
          }
        }
      }
      return;
    }

    if (modeIdx === 7) {
      // 8. Clouds follow the moon - passion (horizontal moving streaks + beat flash hold)
      const lv = bands[2];
      const rising = lv > kreoState.prevLevel ? 1 : 0;
      if (kreoState.prevRising === 1 && rising === 0 && lv >= 60 && kreoState.rainHold === 0) {
        kreoState.rainHold = 2;
      }
      kreoState.prevRising = rising;
      kreoState.prevLevel = lv;

      advanceRainbow(2, false);
      kreoState.subTick++;
      if (kreoState.subTick < 2) {
        for (const k of KEYS) {
          const prev = kreoState.keyColorsPrev && kreoState.keyColorsPrev.get(k.index);
          if (prev) out.set(k.index, prev);
        }
        return;
      }
      kreoState.subTick = 0;

      if (kreoState.rainHold > 0) {
        for (const k of KEYS) out.set(k.index, getKreoKeyColor(k.index, cfg));
        kreoState.rainHold--;
      } else {
        const rows = getKreoRows();
        for (let r = 0; r < rows.length; r++) {
          const rowKeys = rows[r];
          const st = kreoState.streaks[r];
          const blv = bands[r + 1];
          if (st.state === 0 && blv > 0) {
            st.start = Math.floor(Math.random() * Math.max(1, Math.floor(rowKeys.length / 3) + 1));
            let len = Math.floor((blv * rowKeys.length) / 100) + 1;
            if (st.start + len > rowKeys.length) len = rowKeys.length - st.start;
            st.len = Math.max(1, len);
            st.pos = 0;
            st.state = Math.floor(Math.random() * 3) + 1;
          }
          if (st.state === 1 || st.state === 2) {
            for (let i = st.pos; i < st.len; i++) {
              const idx = rowKeys[st.start + i]?.index;
              if (idx !== undefined) out.set(idx, getKreoKeyColor(idx, cfg));
            }
            st.pos += st.len > 6 ? 2 : 1;
            if (st.pos > st.len) st.state = 0;
          } else if (st.state !== 0) {
            for (let i = 0; i < rowKeys.length; i++) {
              const idx = rowKeys[i].index;
              out.set(idx, getKreoKeyColor(idx, cfg));
            }
            st.state = 0;
          }
        }
      }
      kreoState.keyColorsPrev = new Map(out);
      return;
    }

    if (modeIdx === 8) {
      // 9. Mountains and Flowing Waters - regular (center-outward mirror wave + sparkle)
      const lv = bands[2];
      const rising = lv > kreoState.prevLevel ? 1 : 0;
      if (kreoState.prevRising === 1 && rising === 0 && lv >= 60 && kreoState.rainHold === 0) {
        kreoState.rainHold = 2;
      }
      kreoState.prevRising = rising;
      kreoState.prevLevel = lv;

      if (kreoState.rainHold > 0) {
        kreoState.rainHold--;
        for (const k of KEYS) out.set(k.index, getKreoKeyColor(k.index, cfg));
        return;
      }

      advanceRainbow(2, false);
      kreoState.subTick++;
      if (kreoState.subTick < 2) {
        if (kreoState.keyColorsPrev) {
          for (const [k, v] of kreoState.keyColorsPrev) out.set(k, v);
        }
        return;
      }
      kreoState.subTick = 0;

      const rows = getKreoRows();
      for (let r = 0; r < rows.length; r++) {
        const rowKeys = rows[r];
        const half = Math.floor(rowKeys.length / 2);
        const rawLv = bands[r + 1];
        const scaledLv = Math.min(100, Math.trunc(rawLv * 1.3));
        const { units: lit } = kreoStepUnits(scaledLv, Math.max(1, half));
        const st = kreoState.streaks[r];
        if (rawLv >= 50 && st.state === 0) {
          st.state = 1;
          st.pos = 0;
        }
        if (st.state !== 0) {
          let cL = 0, cR = 0;
          for (let j = half; j >= 0; j--) {
            if (cL <= st.pos) out.set(rowKeys[j].index, getKreoKeyColor(rowKeys[j].index, cfg));
            cL++;
          }
          for (let j = half + 1; j < rowKeys.length; j++) {
            if (cR <= st.pos) out.set(rowKeys[j].index, getKreoKeyColor(rowKeys[j].index, cfg));
            cR++;
          }
          st.pos += rowKeys.length > 15 ? 2 : 1;
          if (st.pos > half) st.state = 0;
        } else if (lit > 0) {
          const spark = Math.floor(Math.random() * 3) === 2;
          if (spark) {
            let cL = 0, cR = 0;
            for (let j = half; j >= 0 && cL <= lit; j--, cL++) {
              out.set(rowKeys[j].index, getKreoKeyColor(rowKeys[j].index, cfg));
            }
            for (let j = half + 1; j < rowKeys.length && cR <= lit; j++, cR++) {
              out.set(rowKeys[j].index, getKreoKeyColor(rowKeys[j].index, cfg));
            }
          }
        }
      }
      kreoState.keyColorsPrev = new Map(out);
      return;
    }

    if (modeIdx === 9) {
      // 10. Raining like silk - regular (360-deg rotating radar spiral beam)
      advanceRainbow(5, false);
      const b1 = bands[1];
      let reach = Math.floor((b1 * 6) / 100);
      if (reach < 3 && b1 > 0) reach = 3;
      if (reach > 0) {
        const cx = BOARD_W / 2;
        const cy = BOARD_H / 2;
        for (let r = 0; r <= 7.5; r += 0.35) {
          const deg = kreoState.radarAngle + r * 32;
          const rad = deg * 0.0174532925;
          const px = cx + r * Math.cos(rad) * (reach / 5);
          const py = cy + r * Math.sin(rad) * (reach / 5);
          for (const k of KEYS) {
            if (px >= k.x && px <= k.x + k.w && py >= k.y && py <= k.y + k.h) {
              out.set(k.index, getKreoKeyColor(k.index, cfg));
            }
          }
        }
      }
      kreoState.radarAngle -= 20;
      if (kreoState.radarAngle < 0) kreoState.radarAngle = 720;
    }
  }

  function computeKreoPixel(k, cfg) {
    const col = kreoState.keyColors.get(k.index);
    if (col) return col;
    const g = cfg.audioBaseGlow * 0.35;
    if (g <= 0.005) return [0, 0, 0];
    const base = cfg.kreoColorFull ? [20, 30, 50] : hexToRgb(cfg.kreoColor);
    return [base[0] * g, base[1] * g, base[2] * g];
  }

  function stopAudio() {
    if (audioState.stream) {
      audioState.stream.getTracks().forEach((t) => t.stop());
      audioState.stream = null;
    }
    if (audioState.source) {
      try { audioState.source.disconnect(); } catch (_) {}
      audioState.source = null;
    }
    audioState.mode = "none";
  }

  async function startAudioLoopback() {
    stopAudio();
    const stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
    // Stop unnecessary video tracks right away so only audio stays active
    stream.getVideoTracks().forEach((t) => t.stop());
    if (stream.getAudioTracks().length === 0) {
      throw new Error("No audio track captured. Ensure system/tab audio sharing is enabled.");
    }
    attachAudioStream(stream, "loopback");
  }

  async function startAudioMic(deviceId) {
    stopAudio();
    const constraints = deviceId ? { audio: { deviceId: { exact: deviceId } } } : { audio: true };
    const stream = await navigator.mediaDevices.getUserMedia(constraints);
    attachAudioStream(stream, "mic");
  }

  function startAudioSynth() {
    stopAudio();
    audioState.mode = "synth";
  }

  function attachAudioStream(stream, modeLabel) {
    if (!audioState.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      audioState.ctx = new AC();
    }
    if (audioState.ctx.state === "suspended") audioState.ctx.resume();
    const analyser = audioState.ctx.createAnalyser();
    analyser.fftSize = 512;
    analyser.smoothingTimeConstant = engine.config.audioSmoothing;
    const source = audioState.ctx.createMediaStreamSource(stream);
    source.connect(analyser);
    audioState.stream = stream;
    audioState.source = source;
    audioState.analyser = analyser;
    audioState.freqData = new Uint8Array(analyser.frequencyBinCount);
    audioState.mode = modeLabel;
  }

  function updateAudioFeatures(dt) {
    const gain = engine.config.audioGain;
    const gate = engine.config.audioGate;

    if (audioState.mode === "synth") {
      audioState.synthPhase += dt * 2.2;
      const beat = Math.pow(Math.max(0, Math.sin(audioState.synthPhase * Math.PI)), 6);
      audioState.bass = Math.min(1, beat * 0.95 * gain);
      audioState.mid = Math.min(1, (0.35 + 0.45 * Math.abs(Math.sin(audioState.synthPhase * 1.7))) * gain);
      audioState.treble = Math.min(1, (0.2 + 0.55 * Math.abs(Math.cos(audioState.synthPhase * 3.1))) * gain);
      audioState.overall = (audioState.bass + audioState.mid + audioState.treble) / 3;
      audioState.beatPulse = Math.max(audioState.beatPulse * Math.exp(-dt * 6), audioState.bass);
      for (let i = 0; i < 15; i++) {
        const target = Math.min(1, Math.max(0.05, (0.5 + 0.5 * Math.sin(audioState.synthPhase * 2.5 - i * 0.45)) * (1 - i * 0.03) * gain));
        audioState.bands15[i] = target;
        audioState.peaks15[i] = Math.max(audioState.peaks15[i] - dt * 0.6, target);
      }
      for (let i = 0; i < 24; i++) {
        const u = i / 23;
        const env = 0.38 + 0.48 * Math.sin(u * Math.PI) + 0.22 * Math.sin(u * Math.PI * 3.0 + audioState.synthPhase * 2.1);
        const mod = 0.55 + 0.45 * Math.sin(audioState.synthPhase * 2.8 - i * 0.35);
        const target = Math.min(1, Math.max(0.06, env * mod * Math.min(1.2, gain * 0.6)));
        audioState.wave24[i] += (target - audioState.wave24[i]) * Math.min(1, dt * 12);
        audioState.echo24[i] = Math.max(audioState.echo24[i] - dt * 0.35, audioState.wave24[i]);
      }
      for (let i = 0; i < 23; i++) {
        const v = (i === 1 || i === 2) ? audioState.bass * 100 : audioState.wave24[i] * 95;
        audioState.bands23[i] = Math.max(0, Math.min(100, Math.round(v)));
      }
      kreoState.tickAccum += dt;
      while (kreoState.tickAccum >= 0.02) {
        kreoState.tickAccum -= 0.02;
        stepKreoEngine(engine.config);
      }
      return;
    }

    if (!audioState.analyser || !audioState.freqData) {
      audioState.bass *= 0.85;
      audioState.mid *= 0.85;
      audioState.treble *= 0.85;
      audioState.overall *= 0.85;
      audioState.beatPulse *= 0.85;
      for (let i = 0; i < 23; i++) audioState.bands23[i] = Math.floor(audioState.bands23[i] * 0.85);
      kreoState.tickAccum += dt;
      while (kreoState.tickAccum >= 0.02) {
        kreoState.tickAccum -= 0.02;
        stepKreoEngine(engine.config);
      }
      return;
    }

    audioState.analyser.smoothingTimeConstant = engine.config.audioSmoothing;
    audioState.analyser.getByteFrequencyData(audioState.freqData);
    const bins = audioState.freqData;

    const avgRange = (start, end) => {
      let sum = 0;
      const hi = Math.min(end, bins.length);
      for (let i = start; i < hi; i++) sum += bins[i];
      const raw = sum / Math.max(1, hi - start) / 255;
      return Math.max(0, Math.min(1, (raw - gate) * gain / Math.max(0.05, 1 - gate)));
    };

    const bass = avgRange(1, 7);
    const mid = avgRange(7, 45);
    const treble = avgRange(45, 140);

    audioState.bass = bass;
    audioState.mid = mid;
    audioState.treble = treble;
    audioState.overall = bass * 0.45 + mid * 0.35 + treble * 0.2;

    if (bass - audioState.prevBass > 0.14 && bass > 0.35) {
      audioState.beatPulse = 1.0;
    } else {
      audioState.beatPulse = Math.max(audioState.beatPulse * Math.exp(-dt * 5.5), bass * 0.8);
    }
    audioState.prevBass = bass;

    // Logarithmic 15-column EQ mapping
    const edges = [1, 2, 3, 4, 6, 8, 11, 15, 20, 27, 36, 48, 64, 88, 120, 165];
    for (let c = 0; c < 15; c++) {
      const val = avgRange(edges[c], edges[c + 1]);
      audioState.bands15[c] = val;
      audioState.peaks15[c] = Math.max(audioState.peaks15[c] - dt * 0.55, val);
    }

    // 24-band spatially & temporally smoothed contour for Neon Soundwave
    const raw24 = new Float32Array(24);
    for (let i = 0; i < 24; i++) {
      const b0 = Math.floor(1 + Math.pow(i / 24, 1.55) * 145);
      const b1 = Math.max(b0 + 1, Math.floor(1 + Math.pow((i + 1) / 24, 1.55) * 145));
      raw24[i] = avgRange(b0, b1);
    }
    const atk = 1 - Math.exp(-dt * 24);
    const dec = 1 - Math.exp(-dt * 7.5);
    for (let i = 0; i < 24; i++) {
      const prev = raw24[Math.max(0, i - 1)];
      const next = raw24[Math.min(23, i + 1)];
      const spatial = 0.25 * prev + 0.5 * raw24[i] + 0.25 * next;
      const kRate = spatial > audioState.wave24[i] ? atk : dec;
      audioState.wave24[i] += (spatial - audioState.wave24[i]) * kRate;
      audioState.echo24[i] = Math.max(audioState.echo24[i] - dt * 0.38, audioState.wave24[i]);
    }

    // Populate Kreo's exact 23 frequency bins (30 Hz .. 16000 Hz, 0..100 scale)
    const sampleRate = audioState.ctx ? audioState.ctx.sampleRate : 48000;
    const binHz = sampleRate / 512;
    for (let i = 0; i < 23; i++) {
      const f = KREO_FREQS[i];
      const idx = Math.max(1, Math.min(bins.length - 1, Math.round(f / binHz)));
      const raw = bins[idx] / 255;
      const val = Math.max(0, Math.min(100, Math.round(((raw - gate) * gain / Math.max(0.05, 1 - gate)) * 100)));
      audioState.bands23[i] = val;
    }
    kreoState.tickAccum += dt;
    while (kreoState.tickAccum >= 0.02) {
      kreoState.tickAccum -= 0.02;
      stepKreoEngine(engine.config);
    }
  }

  // ---------------- Reactive Events Engine ----------------
  const reactiveState = {
    pulses: [], // { keyIndex, cx, cy, row, col, t0, color }
    globalHookActive: false,
    hueCounter: 0
  };

  function triggerKeyIndex(keyIndex) {
    const key = KEY_BY_INDEX.get(keyIndex);
    if (!key) return;
    let color;
    if (engine.config.reactiveRandomColor) {
      reactiveState.hueCounter = (reactiveState.hueCounter + 0.17) % 1;
      color = hslToRgb(reactiveState.hueCounter, 1.0, 0.5);
    } else {
      color = hexToRgb(engine.config.reactiveColor);
    }
    reactiveState.pulses.push({
      keyIndex: key.index,
      cx: key.cx,
      cy: key.cy,
      row: key.row,
      col: key.col,
      t0: performance.now() / 1000,
      color
    });
    if (reactiveState.pulses.length > 36) reactiveState.pulses.shift();
  }

  window.addEventListener("keydown", (ev) => {
    if (!engine.running) return;
    if (engine.config.effectType !== "reactive") return;
    const idx = CODE_TO_INDEX[ev.code];
    if (idx !== undefined && !ev.repeat) triggerKeyIndex(idx);
  });

  if (ipcRenderer) {
    ipcRenderer.on("fx-key-down", (_ev, vk) => {
      if (!engine.running || engine.config.effectType !== "reactive") return;
      const idx = VK_TO_INDEX[vk];
      if (idx !== undefined) triggerKeyIndex(idx);
    });
  }

  async function toggleGlobalReactive(enable) {
    if (!ipcRenderer) return false;
    if (enable) {
      await ipcRenderer.invoke("fx-global-keys-start");
      reactiveState.globalHookActive = true;
    } else {
      await ipcRenderer.invoke("fx-global-keys-stop");
      reactiveState.globalHookActive = false;
    }
    return reactiveState.globalHookActive;
  }

  // ---------------- Effect Renderers ----------------
  const frameBuffer = new Uint8Array(KEY_INDEX_MAX * 3);
  const previewColors = new Map();

  function renderFrame(nowSec, dt) {
    const cfg = engine.config;
    const paletteRgb = cfg.palette.map(hexToRgb);
    const bright = cfg.brightness / 100;

    if (cfg.effectType === "audio") {
      updateAudioFeatures(dt);
    }

    // Prune expired reactive pulses
    const maxLife = cfg.reactiveDecay + 1.5;
    reactiveState.pulses = reactiveState.pulses.filter((p) => nowSec - p.t0 < maxLife);

    for (const k of KEYS) {
      let r = 0, g = 0, b = 0;

      if (cfg.effectType === "wave") {
        [r, g, b] = computeWavePixel(k, nowSec, paletteRgb, cfg);
      } else if (cfg.effectType === "audio") {
        [r, g, b] = computeAudioPixel(k, nowSec, paletteRgb, cfg);
      } else if (cfg.effectType === "reactive") {
        [r, g, b] = computeReactivePixel(k, nowSec, paletteRgb, cfg);
      }

      const fr = clampByte(r * bright);
      const fg = clampByte(g * bright);
      const fb = clampByte(b * bright);
      frameBuffer[k.index * 3 + 0] = fr;
      frameBuffer[k.index * 3 + 1] = fg;
      frameBuffer[k.index * 3 + 2] = fb;
      previewColors.set(k.index, rgbToHex(fr, fg, fb));
    }
  }

  function computeWavePixel(k, nowSec, paletteRgb, cfg) {
    const rad = (cfg.waveAngle * Math.PI) / 180;
    const dx = Math.cos(rad);
    const dy = Math.sin(rad);
    const cxNorm = k.cx / BOARD_W;
    const cyNorm = k.cy / BOARD_H;
    const phaseShift = nowSec * cfg.waveSpeed * 0.45;

    let coord = 0;
    if (cfg.waveShape === "radial") {
      const dist = Math.hypot((k.cx - BOARD_W / 2) / BOARD_W, (k.cy - BOARD_H / 2) / BOARD_H);
      coord = dist * 2.0 * cfg.waveScale - phaseShift;
    } else if (cfg.waveShape === "mirror") {
      const dist = Math.abs(cxNorm - 0.5) * 2.0;
      coord = dist * cfg.waveScale - phaseShift;
    } else {
      coord = (cxNorm * dx + cyNorm * dy) * cfg.waveScale - phaseShift;
    }

    const rgb = samplePalette(paletteRgb, coord, true);
    if (cfg.waveShape === "pulse") {
      const w = 0.5 + 0.5 * Math.sin(coord * Math.PI * 2);
      const amp = Math.pow(w, 2.5);
      return [rgb[0] * amp, rgb[1] * amp, rgb[2] * amp];
    }
    return rgb;
  }

  function computeAudioPixel(k, nowSec, paletteRgb, cfg) {
    if (cfg.audioSubMode.startsWith("kreo-")) {
      return computeKreoPixel(k, cfg);
    }
    const baseGlow = cfg.audioBaseGlow;
    const xNorm = Math.max(0, Math.min(1, k.cx / BOARD_W));
    const colIdx = Math.max(0, Math.min(14, Math.floor(xNorm * 15)));

    if (cfg.audioSubMode === "neon-wave") {
      // Smooth continuous interpolation across 24 spatial bands
      const fPos = xNorm * 23;
      const i0 = Math.floor(fPos);
      const i1 = Math.min(23, i0 + 1);
      const frac = fPos - i0;
      const level = audioState.wave24[i0] * (1 - frac) + audioState.wave24[i1] * frac;
      const echo = audioState.echo24[i0] * (1 - frac) + audioState.echo24[i1] * frac;
      const rowHeight = Math.max(0, Math.min(1, (BOARD_H - 0.5 - k.cy) / Math.max(1, BOARD_H - 1.0)));

      // Slowly breathing color shift across the keyboard
      const baseRgb = samplePalette(paletteRgb, xNorm + Math.sin(nowSec * 0.35) * 0.05, false);

      const distToCrest = rowHeight - level;
      let intensity = baseGlow * 0.5;
      let crestBloom = 0;

      if (distToCrest <= 0) {
        // Below wave crest: vibrant fill, slightly deeper near floor
        const fillDepth = 0.72 + 0.28 * (rowHeight / Math.max(0.15, level));
        intensity = Math.max(baseGlow, fillDepth);
        if (Math.abs(distToCrest) < 0.14 && level > 0.08) {
          crestBloom = (1 - Math.abs(distToCrest) / 0.14) * 0.45;
        }
      } else if (distToCrest < 0.22) {
        // Soft anti-aliased falloff just above wave crest
        intensity = Math.max(baseGlow, (1 - distToCrest / 0.22) * 0.85);
      } else if (rowHeight <= echo) {
        // Translucent vertical echo trail behind the crest
        const echoFade = Math.max(0, 1 - (rowHeight - level) / Math.max(0.15, echo - level + 0.15));
        intensity = Math.max(baseGlow * 0.6, 0.22 * echoFade);
      }

      // Bottom-row reflective shimmer + beat sparkles
      if (rowHeight < 0.12) {
        const shimmer = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(nowSec * 5.0 + xNorm * 14.0)) * audioState.beatPulse;
        intensity = Math.max(intensity, shimmer);
      }

      const r = baseRgb[0] * intensity + 255 * crestBloom;
      const g = baseRgb[1] * intensity + 255 * crestBloom;
      const b = baseRgb[2] * intensity + 255 * crestBloom;
      return [r, g, b];
    }

    if (cfg.audioSubMode === "eq") {
      const level = audioState.bands15[colIdx]; // 0..1
      const peak = audioState.peaks15[colIdx];
      const rowHeight = Math.max(0, Math.min(1, (BOARD_H - 0.5 - k.cy) / Math.max(1, BOARD_H - 1.0)));
      const baseRgb = samplePalette(paletteRgb, colIdx / 14, false);

      let intensity = baseGlow;
      if (level >= rowHeight) {
        intensity = 1.0;
      } else if (level > rowHeight - 0.25) {
        intensity = Math.max(baseGlow, (level - (rowHeight - 0.25)) / 0.25);
      }

      // Peak hold cap highlight
      if (Math.abs(peak - rowHeight) < 0.13 && peak > 0.08) {
        return [255, 255, 255];
      }
      return [baseRgb[0] * intensity, baseRgb[1] * intensity, baseRgb[2] * intensity];
    }

    if (cfg.audioSubMode === "bass-pulse") {
      const dist = Math.hypot((k.cx - BOARD_W / 2) / (BOARD_W / 2), (k.cy - BOARD_H / 2) / (BOARD_H / 2));
      const energy = audioState.beatPulse;
      const reach = Math.max(0, 1 - Math.max(0, dist - energy * 1.15) * 1.8);
      const amp = Math.max(baseGlow, reach * (0.35 + 0.65 * energy));
      const rgb = samplePalette(paletteRgb, dist * 0.6 - nowSec * 0.25, true);
      return [rgb[0] * amp, rgb[1] * amp, rgb[2] * amp];
    }

    if (cfg.audioSubMode === "split") {
      const xNorm = k.cx / BOARD_W;
      let band = audioState.mid;
      if (xNorm < 0.33) band = audioState.bass;
      else if (xNorm > 0.66) band = audioState.treble;
      const amp = Math.max(baseGlow, band);
      const rgb = samplePalette(paletteRgb, xNorm, false);
      return [rgb[0] * amp, rgb[1] * amp, rgb[2] * amp];
    }

    // "wave" audio-driven wave
    const cxNorm = k.cx / BOARD_W;
    const rgb = samplePalette(paletteRgb, cxNorm - nowSec * (0.2 + audioState.overall * 1.2), true);
    const amp = Math.max(baseGlow, Math.min(1, audioState.overall * 1.2));
    return [rgb[0] * amp, rgb[1] * amp, rgb[2] * amp];
  }

  function computeReactivePixel(k, nowSec, paletteRgb, cfg) {
    let baseRgb = hexToRgb(cfg.reactiveBaseColor);
    if (cfg.reactiveHybridWave) {
      const wRgb = computeWavePixel(k, nowSec, paletteRgb, cfg);
      baseRgb = [wRgb[0] * 0.35, wRgb[1] * 0.35, wRgb[2] * 0.35];
    }
    let accR = baseRgb[0], accG = baseRgb[1], accB = baseRgb[2];
    const decayColor = hexToRgb(cfg.reactiveDecayColor);

    for (const p of reactiveState.pulses) {
      const age = nowSec - p.t0;
      if (age < 0) continue;
      let hit = 0;

      if (cfg.reactiveSubMode === "ripple") {
        const dist = Math.hypot(k.cx - p.cx, k.cy - p.cy);
        const radius = age * cfg.reactiveSpeed * 6.0;
        const ring = Math.max(0, 1 - Math.abs(dist - radius) / cfg.reactiveWidth);
        const fade = Math.max(0, 1 - age / cfg.reactiveDecay);
        hit = ring * fade;
      } else if (cfg.reactiveSubMode === "diamond") {
        const dist = Math.abs(k.cx - p.cx) + Math.abs(k.cy - p.cy) * 1.4;
        const radius = age * cfg.reactiveSpeed * 6.5;
        const ring = Math.max(0, 1 - Math.abs(dist - radius) / cfg.reactiveWidth);
        const fade = Math.max(0, 1 - age / cfg.reactiveDecay);
        hit = ring * fade;
      } else if (cfg.reactiveSubMode === "crosshair") {
        const fade = Math.max(0, 1 - age / cfg.reactiveDecay);
        const onRow = Math.abs(k.cy - p.cy) < 0.55;
        const onCol = Math.abs(k.cx - p.cx) < 0.75;
        if (onRow || onCol) {
          const dist = Math.hypot(k.cx - p.cx, k.cy - p.cy);
          const travel = Math.max(0, 1 - Math.max(0, dist - age * cfg.reactiveSpeed * 12.0) * 0.5);
          hit = fade * travel;
        }
      } else {
        // "glow" heat fade on pressed key + slight neighbor halo
        const dist = Math.hypot(k.cx - p.cx, k.cy - p.cy);
        if (dist < 1.25) {
          const halo = dist < 0.2 ? 1.0 : 0.35;
          hit = Math.max(0, 1 - age / cfg.reactiveDecay) * halo;
        }
      }

      if (hit > 0.005) {
        const lifeRatio = Math.min(1, age / cfg.reactiveDecay);
        const c = lerpRgb(p.color, decayColor, lifeRatio * 0.65);
        accR = Math.min(255, accR + c[0] * hit);
        accG = Math.min(255, accG + c[1] * hit);
        accB = Math.min(255, accB + c[2] * hit);
      }
    }
    return [accR, accG, accB];
  }

  // ---------------- Animation Loop ----------------
  const engine = {
    running: false,
    rafOrTimer: null,
    lastTick: performance.now() / 1000,
    fpsTimer: performance.now(),
    fpsFrames: 0,
    previewOnly: false,
    config: {
      effectType: "wave", // "wave" | "audio" | "reactive"
      brightness: 100,
      fps: 25,
      palette: [...PALETTE_PRESETS["Neon Soundwave"]],
      waveAngle: 0,
      waveSpeed: 1.5,
      waveScale: 1.2,
      waveShape: "linear", // "linear" | "radial" | "mirror" | "pulse"
      audioSubMode: "neon-wave", // "neon-wave" | "eq" | "bass-pulse" | "wave" | "split"
      audioGain: 1.8,
      audioSmoothing: 0.72,
      audioGate: 0.04,
      audioBaseGlow: 0.08,
      kreoColorFull: true,
      kreoColor: "#00ff00",
      reactiveSubMode: "ripple", // "ripple" | "crosshair" | "glow" | "diamond"
      reactiveColor: "#00f5d4",
      reactiveDecayColor: "#9b5de5",
      reactiveBaseColor: "#070b14",
      reactiveRandomColor: true,
      reactiveHybridWave: false,
      reactiveSpeed: 2.0,
      reactiveWidth: 1.8,
      reactiveDecay: 0.9
    },

    async start(previewOnly = false) {
      this.previewOnly = previewOnly;
      if (!previewOnly && (!hidState.device || !hidState.device.opened)) {
        await connectHidManual();
      }
      if (!previewOnly && hidState.device && hidState.device.opened) {
        await enterCustomMode();
      }
      this.running = true;
      this.lastTick = performance.now() / 1000;
      this.loop();
      notifyStatus();
    },

    stop(silent = false) {
      this.running = false;
      if (this.rafOrTimer) {
        clearTimeout(this.rafOrTimer);
        if (typeof cancelAnimationFrame === "function") cancelAnimationFrame(this.rafOrTimer);
        this.rafOrTimer = null;
      }
      if (!silent) notifyStatus();
    },

    async loop() {
      if (!this.running) return;
      const now = performance.now() / 1000;
      const dt = Math.min(0.1, Math.max(0.001, now - this.lastTick));
      this.lastTick = now;

      renderFrame(now, dt);
      updatePreviewDOM();

      if (!this.previewOnly && hidState.device && hidState.device.opened) {
        await pushRgbFrame(frameBuffer);
      }

      this.fpsFrames++;
      const msNow = performance.now();
      if (msNow - this.fpsTimer >= 1000) {
        hidState.fpsActual = this.fpsFrames;
        this.fpsFrames = 0;
        this.fpsTimer = msNow;
        updateStatsDOM();
      }

      if (this.running) {
        if (this.previewOnly && typeof requestAnimationFrame === "function") {
          this.rafOrTimer = requestAnimationFrame(() => this.loop());
        } else {
          const targetMs = Math.max(12, Math.floor(1000 / this.config.fps));
          this.rafOrTimer = setTimeout(() => this.loop(), targetMs);
        }
      }
    }
  };

  // ---------------- UI Construction ----------------
  let keyEls = new Map();
  let uiRefs = {};

  function updatePreviewDOM() {
    for (const k of KEYS) {
      const el = keyEls.get(k.index);
      if (!el) continue;
      const hex = previewColors.get(k.index) || "#111827";
      el.style.background = hex;
      el.style.boxShadow = `0 0 10px ${hex}aa, inset 0 0 4px rgba(255,255,255,0.22)`;
    }
  }

  function updateStatsDOM() {
    if (!uiRefs.statusBadge) return;
    const connected = hidState.device && hidState.device.opened;
    uiRefs.statusBadge.textContent = connected
      ? `HID Connected (0x36AE:0x${hidState.device.productId.toString(16).toUpperCase().padStart(4, "0")})`
      : `HID Not Connected (${activeProfile.label})`;
    uiRefs.statusBadge.dataset.ok = connected ? "1" : "0";
    if (uiRefs.fpsLabel) {
      uiRefs.fpsLabel.textContent = engine.running
        ? (engine.previewOnly
            ? `Screen Preview (${hidState.fpsActual} FPS)`
            : `Live Stream (${hidState.fpsActual} FPS · ${hidState.lastFrameMs.toFixed(1)} ms/frame)`)
        : "Idle";
    }
    if (uiRefs.startBtn) {
      uiRefs.startBtn.textContent = (engine.running && !engine.previewOnly) ? "Stop Stream" : "Stream Live (Exp.)";
      uiRefs.startBtn.dataset.active = (engine.running && !engine.previewOnly) ? "1" : "0";
    }
  }

  function injectStyles() {
    if (document.getElementById("mk1300-fx-styles")) return;
    const style = document.createElement("style");
    style.id = "mk1300-fx-styles";
    style.textContent = `
      #mk1300-fx-launcher {
        position: fixed; right: 20px; bottom: 20px; z-index: 99998;
        background: linear-gradient(135deg, #00f5d4, #00bbf9 50%, #9b5de5);
        color: #060913; font-weight: 700; font-family: system-ui, -apple-system, sans-serif;
        border: none; border-radius: 999px; padding: 12px 20px; cursor: pointer;
        box-shadow: 0 8px 28px rgba(0, 187, 249, 0.45); display: flex; align-items: center; gap: 8px;
        font-size: 14px; transition: transform 0.15s ease, box-shadow 0.15s ease;
      }
      #mk1300-fx-launcher:hover { transform: translateY(-2px); box-shadow: 0 12px 32px rgba(155, 93, 229, 0.55); }
      #mk1300-fx-overlay {
        position: fixed; inset: 0; z-index: 99999; background: rgba(6, 9, 19, 0.78);
        backdrop-filter: blur(10px); display: none; align-items: center; justify-content: center;
        font-family: system-ui, -apple-system, sans-serif; color: #e2e8f0;
      }
      #mk1300-fx-overlay.open { display: flex; }
      #mk1300-fx-modal {
        width: min(1040px, 95vw); max-height: 92vh; overflow-y: auto;
        background: #0d1324; border: 1px solid rgba(148, 163, 184, 0.2);
        border-radius: 16px; box-shadow: 0 24px 64px rgba(0, 0, 0, 0.65); padding: 22px 26px;
      }
      .fx-header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; border-bottom: 1px solid rgba(148,163,184,0.16); padding-bottom: 14px; margin-bottom: 16px; }
      .fx-title { font-size: 20px; font-weight: 800; background: linear-gradient(90deg, #00f5d4, #00bbf9, #f15bb5); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
      .fx-badge { font-size: 12px; padding: 4px 10px; border-radius: 999px; background: rgba(239,68,68,0.18); color: #fca5a5; border: 1px solid rgba(239,68,68,0.35); }
      .fx-badge[data-ok="1"] { background: rgba(16,185,129,0.18); color: #6ee7b7; border-color: rgba(16,185,129,0.4); }
      .fx-btn { background: #1e293b; color: #f8fafc; border: 1px solid rgba(148,163,184,0.25); border-radius: 8px; padding: 8px 14px; font-size: 13px; font-weight: 600; cursor: pointer; }
      .fx-btn:hover { background: #334155; }
      .fx-btn-primary { background: linear-gradient(135deg, #00bbf9, #9b5de5); color: #fff; border: none; }
      .fx-btn-primary[data-active="1"] { background: linear-gradient(135deg, #ef4444, #f97316); }
      .fx-tabs { display: flex; gap: 8px; margin-bottom: 16px; }
      .fx-tab { flex: 1; padding: 10px 14px; border-radius: 10px; background: #131b31; border: 1px solid rgba(148,163,184,0.16); color: #94a3b8; font-weight: 700; cursor: pointer; text-align: center; }
      .fx-tab.active { background: rgba(0, 187, 249, 0.16); border-color: #00bbf9; color: #fff; }
      .fx-kb-wrap { position: relative; width: 100%; aspect-ratio: 15.02 / 5.03; background: #070a14; border-radius: 12px; padding: 10px; border: 1px solid rgba(148,163,184,0.18); margin-bottom: 16px; box-sizing: border-box; }
      .fx-kb-inner { position: relative; width: 100%; height: 100%; }
      .fx-key { position: absolute; box-sizing: border-box; padding: 2px; cursor: pointer; }
      .fx-key-cap { width: 100%; height: 100%; border-radius: 5px; background: #111827; border: 1px solid rgba(255,255,255,0.18); display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.92); text-shadow: 0 1px 3px rgba(0,0,0,0.9); user-select: none; transition: transform 0.05s, background-color 45ms linear, box-shadow 45ms linear; }
      .fx-key:active .fx-key-cap { transform: scale(0.92); }
      .fx-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 14px; }
      .fx-card { background: #131b31; border: 1px solid rgba(148,163,184,0.15); border-radius: 12px; padding: 14px; }
      .fx-card h3 { margin: 0 0 10px 0; font-size: 13px; text-transform: uppercase; letter-spacing: 0.06em; color: #38bdf8; }
      .fx-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 10px; font-size: 13px; }
      .fx-row label { color: #cbd5e1; }
      .fx-row input[type="range"] { width: 130px; accent-color: #00bbf9; }
      .fx-row select { background: #0d1324; color: #f8fafc; border: 1px solid rgba(148,163,184,0.28); border-radius: 6px; padding: 4px 8px; }
      .fx-swatches { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
      .fx-swatch { width: 32px; height: 28px; border: none; background: transparent; padding: 0; cursor: pointer; }
    `;
    document.head.appendChild(style);
  }

  function buildUI(standalone = false) {
    injectStyles();

    if (!standalone && !document.getElementById("mk1300-fx-launcher")) {
      const btn = document.createElement("button");
      btn.id = "mk1300-fx-launcher";
      btn.innerHTML = `<span>FX Studio</span><span style="font-size:11px;opacity:0.85;">Wave · Audio · Reactive</span>`;
      btn.onclick = () => overlay.classList.add("open");
      document.body.appendChild(btn);
    }

    let overlay = document.getElementById("mk1300-fx-overlay");
    if (!overlay) {
      overlay = document.createElement("div");
      overlay.id = "mk1300-fx-overlay";
      if (standalone) overlay.classList.add("open");
      document.body.appendChild(overlay);
    }

    overlay.innerHTML = `
      <div id="mk1300-fx-modal">
        <div class="fx-header">
          <div>
            <div class="fx-title">MK1300 V2 FX Studio</div>
            <div style="font-size:12px;color:#94a3b8;" id="fx-fps-label">Idle</div>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <span class="fx-badge" id="fx-hid-badge" data-ok="0">HID Not Connected</span>
            <button class="fx-btn" id="fx-connect-btn">Connect Keyboard</button>
            <button class="fx-btn" id="fx-preview-btn">Screen Preview</button>
            <button class="fx-btn fx-btn-primary" id="fx-snapshot-btn">Apply Static (No Flicker)</button>
            <button class="fx-btn" id="fx-start-btn" data-active="0" title="Continuous 0x12 streaming may flicker on flash-backed MCUs">Stream Live (Exp.)</button>
            ${standalone ? "" : '<button class="fx-btn" id="fx-close-btn">Close</button>'}
          </div>
        </div>

        <div class="fx-tabs">
          <div class="fx-tab active" data-mode="wave">Custom Color Wave</div>
          <div class="fx-tab" data-mode="audio">Audio Reactive</div>
          <div class="fx-tab" data-mode="reactive">Custom Reactive Patterns</div>
          <div class="fx-tab" data-mode="hardware">Hardware FX (0 Flicker)</div>
        </div>

        <div class="fx-kb-wrap"><div class="fx-kb-inner" id="fx-kb-preview"></div></div>

        <div class="fx-grid">
          <div class="fx-card">
            <h3>Global & Palette</h3>
            <div class="fx-row"><label>Brightness (<span id="fx-val-bright">100</span>%)</label><input type="range" id="fx-bright" min="5" max="100" value="100"></div>
            <div class="fx-row"><label>Frame Rate (<span id="fx-val-fps">25</span> FPS)</label><input type="range" id="fx-fps" min="10" max="45" value="25"></div>
            <div class="fx-row"><label>Preset Palette</label><select id="fx-preset"></select></div>
            <div class="fx-swatches" id="fx-swatches"></div>
            <div style="margin-top:8px;display:flex;gap:6px;">
              <button class="fx-btn" id="fx-add-stop" style="padding:4px 10px;font-size:12px;">+ Stop</button>
              <button class="fx-btn" id="fx-rem-stop" style="padding:4px 10px;font-size:12px;">- Stop</button>
            </div>
          </div>

          <div class="fx-card" id="fx-panel-wave">
            <h3>Color Wave Settings</h3>
            <div class="fx-row"><label>Wave Geometry</label>
              <select id="fx-wave-shape">
                <option value="linear">Linear (Angle)</option>
                <option value="radial">Radial Burst</option>
                <option value="mirror">Center Mirror</option>
                <option value="pulse">Sine Pulse</option>
              </select>
            </div>
            <div class="fx-row"><label>Angle (<span id="fx-val-angle">0</span>°)</label><input type="range" id="fx-wave-angle" min="0" max="360" value="0"></div>
            <div class="fx-row"><label>Speed (<span id="fx-val-wspeed">1.5</span>x)</label><input type="range" id="fx-wave-speed" min="0.2" max="5" step="0.1" value="1.5"></div>
            <div class="fx-row"><label>Wavelength (<span id="fx-val-wscale">1.2</span>)</label><input type="range" id="fx-wave-scale" min="0.3" max="4" step="0.1" value="1.2"></div>
          </div>

          <div class="fx-card" id="fx-panel-audio" style="display:none;">
            <h3>Audio Reactive Settings</h3>
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
              <button class="fx-btn" id="fx-audio-loop">System Audio</button>
              <button class="fx-btn" id="fx-audio-mic">Mic / Line-In</button>
              <button class="fx-btn" id="fx-audio-synth">Test Beat</button>
            </div>
            <div class="fx-row"><label>Visual Mode</label>
              <select id="fx-audio-mode">
                <option value="neon-wave">Neon Soundwave (Smooth)</option>
                <option value="eq">15-Band Spectrum EQ</option>
                <option value="bass-pulse">Bass Radial Pulse</option>
                <option value="split">Bass / Mid / Treble Zones</option>
                <option value="wave">Audio-Driven Wave</option>
                <optgroup label="Kreo Hive 65 Music Sync (1–10)">
                  <option value="kreo-1">1. Audio dance - soft</option>
                  <option value="kreo-2">2. Dazzling - rock</option>
                  <option value="kreo-3">3. Clouds rise and snow fly - routine</option>
                  <option value="kreo-4">4. Light Field Change - voice</option>
                  <option value="kreo-5">5. The gurgling stream - regular</option>
                  <option value="kreo-6">6. Blooming - passion</option>
                  <option value="kreo-7">7. Pearl falling jade plate - rock</option>
                  <option value="kreo-8">8. Clouds follow the moon - passion</option>
                  <option value="kreo-9">9. Mountains and Flowing Waters - regular</option>
                  <option value="kreo-10">10. Raining like silk - regular</option>
                </optgroup>
              </select>
            </div>
            <div class="fx-row"><label>Kreo ColorFull</label><input type="checkbox" id="fx-kreo-colorful" checked></div>
            <div class="fx-row"><label>Kreo Single Color</label><input type="color" id="fx-kreo-color" value="#00ff00"></div>
            <div class="fx-row"><label>Sensitivity (<span id="fx-val-again">1.8</span>x)</label><input type="range" id="fx-audio-gain" min="0.5" max="5" step="0.1" value="1.8"></div>
            <div class="fx-row"><label>Smoothing (<span id="fx-val-asmooth">0.72</span>)</label><input type="range" id="fx-audio-smooth" min="0.1" max="0.95" step="0.05" value="0.72"></div>
            <div class="fx-row"><label>Idle Glow (<span id="fx-val-aglow">8</span>%)</label><input type="range" id="fx-audio-glow" min="0" max="40" value="8"></div>
          </div>

          <div class="fx-card" id="fx-panel-reactive" style="display:none;">
            <h3>Reactive Pattern Settings</h3>
            <div class="fx-row"><label>Pattern</label>
              <select id="fx-react-mode">
                <option value="ripple">Shockwave Ripple</option>
                <option value="crosshair">Crosshair Laser</option>
                <option value="diamond">Diamond Starburst</option>
                <option value="glow">Heat Glow Trail</option>
              </select>
            </div>
            <div class="fx-row"><label>Trigger Color</label><input type="color" id="fx-react-color" value="#00f5d4"></div>
            <div class="fx-row"><label>Decay Color</label><input type="color" id="fx-react-decaycolor" value="#9b5de5"></div>
            <div class="fx-row"><label>Base Color</label><input type="color" id="fx-react-basecolor" value="#070b14"></div>
            <div class="fx-row"><label>Rainbow Trigger</label><input type="checkbox" id="fx-react-rand" checked></div>
            <div class="fx-row"><label>Wave Background</label><input type="checkbox" id="fx-react-hybrid"></div>
            <div class="fx-row"><label>Speed (<span id="fx-val-rspeed">2.0</span>x)</label><input type="range" id="fx-react-speed" min="0.5" max="5" step="0.1" value="2.0"></div>
            <div class="fx-row"><label>Decay (<span id="fx-val-rdecay">0.9</span>s)</label><input type="range" id="fx-react-decay" min="0.2" max="2.5" step="0.1" value="0.9"></div>
            <div class="fx-row">
              <label>Global Typing (OS)</label>
              <input type="checkbox" id="fx-react-global" ${ipcRenderer ? "" : "disabled"}>
            </div>
            <div style="font-size:11px;color:#94a3b8;">Tip: Click any key above or type to test patterns! ${ipcRenderer ? "" : "(Global OS typing requires the Electron desktop app.)"}</div>
          </div>

          <div class="fx-card" id="fx-panel-hardware" style="display:none;">
            <h3>Hardware MCU Effects (Zero Flicker)</h3>
            <div class="fx-row"><label>Built-in Effect</label><select id="fx-hw-mode"></select></div>
            <div class="fx-row"><label>Brightness (0-4)</label><input type="range" id="fx-hw-bright" min="0" max="4" value="4"></div>
            <div class="fx-row"><label>Speed (0-4)</label><input type="range" id="fx-hw-speed" min="0" max="4" value="3"></div>
            <div class="fx-row"><label>Direction</label>
              <select id="fx-hw-dir"><option value="0">Left / Up</option><option value="1">Right / Down</option></select>
            </div>
            <div class="fx-row"><label>Single Color</label><input type="checkbox" id="fx-hw-single"></div>
            <div class="fx-row"><label>Color</label><input type="color" id="fx-hw-color" value="#00f5d4"></div>
            <button class="fx-btn fx-btn-primary" id="fx-hw-apply" style="width:100%;margin-top:4px;">Apply Hardware Effect</button>
            <div style="font-size:11px;color:#94a3b8;margin-top:8px;">Runs directly on the keyboard MCU at full speed with zero flicker or flash wear.</div>
          </div>
        </div>
      </div>
    `;

    const kbOuter = document.querySelector(".fx-kb-wrap");
    const kbWrap = document.getElementById("fx-kb-preview");
    function rebuildKeyPreview() {
      if (!kbWrap || !kbOuter) return;
      kbOuter.style.aspectRatio = `${BOARD_W} / ${BOARD_H}`;
      kbWrap.innerHTML = "";
      keyEls = new Map();
      for (const k of KEYS) {
        const wrap = document.createElement("div");
        wrap.className = "fx-key";
        wrap.style.left = `${(k.x / BOARD_W) * 100}%`;
        wrap.style.top = `${(k.y / BOARD_H) * 100}%`;
        wrap.style.width = `${(k.w / BOARD_W) * 100}%`;
        wrap.style.height = `${(k.h / BOARD_H) * 100}%`;
        const cap = document.createElement("div");
        cap.className = "fx-key-cap";
        cap.textContent = k.name;
        wrap.appendChild(cap);
        wrap.addEventListener("mousedown", () => {
          if (engine.config.effectType === "reactive") triggerKeyIndex(k.index);
        });
        kbWrap.appendChild(wrap);
        keyEls.set(k.index, cap);
      }
      updateStatsDOM();
    }
    window.rebuildKeyPreview = rebuildKeyPreview;
    rebuildKeyPreview();

    uiRefs = {
      statusBadge: document.getElementById("fx-hid-badge"),
      fpsLabel: document.getElementById("fx-fps-label"),
      startBtn: document.getElementById("fx-start-btn")
    };

    const closeBtn = document.getElementById("fx-close-btn");
    if (closeBtn) closeBtn.onclick = () => overlay.classList.remove("open");

    document.getElementById("fx-connect-btn").onclick = async () => {
      try {
        await connectHidManual();
      } catch (e) {
        alert(e.message || String(e));
      }
    };

    document.getElementById("fx-preview-btn").onclick = () => {
      if (engine.running && engine.previewOnly) engine.stop();
      else engine.start(true);
    };

    document.getElementById("fx-snapshot-btn").onclick = async () => {
      try {
        await applyStaticSnapshot();
      } catch (e) {
        alert("Could not apply static pattern: " + (e.message || e));
      }
    };

    uiRefs.startBtn.onclick = async () => {
      if (engine.running && !engine.previewOnly) {
        engine.stop();
      } else {
        try {
          await engine.start(false);
        } catch (e) {
          alert("Could not connect to keyboard: " + (e.message || e) + "\nRunning in Screen Preview mode instead.");
          engine.start(true);
        }
      }
    };

    // Mode tabs
    const tabs = overlay.querySelectorAll(".fx-tab");
    const panels = {
      wave: document.getElementById("fx-panel-wave"),
      audio: document.getElementById("fx-panel-audio"),
      reactive: document.getElementById("fx-panel-reactive"),
      hardware: document.getElementById("fx-panel-hardware")
    };
    tabs.forEach((tab) => {
      tab.onclick = () => {
        const mode = tab.dataset.mode;
        if (mode !== "hardware") engine.config.effectType = mode;
        tabs.forEach((t) => t.classList.toggle("active", t === tab));
        Object.keys(panels).forEach((m) => (panels[m].style.display = m === mode ? "" : "none"));
        if (mode !== "hardware" && !engine.running) engine.start(true);
      };
    });

    // Populate Hardware MCU modes
    const hwModeSel = document.getElementById("fx-hw-mode");
    function populateHwModes() {
      const list = HW_MODES[activeProfile.pid] || HW_MODES[0xfe9c];
      hwModeSel.innerHTML = "";
      list.forEach((m) => {
        const opt = document.createElement("option");
        opt.value = String(m.id);
        opt.textContent = `${m.id}: ${m.name}`;
        hwModeSel.appendChild(opt);
      });
      hwModeSel.value = "5";
    }
    populateHwModes();
    hidState.statusCallbacks.add(populateHwModes);
    document.getElementById("fx-hw-apply").onclick = async () => {
      try {
        await applyHardwareEffect(
          Number(hwModeSel.value),
          Number(document.getElementById("fx-hw-bright").value),
          Number(document.getElementById("fx-hw-speed").value),
          Number(document.getElementById("fx-hw-dir").value),
          document.getElementById("fx-hw-single").checked,
          document.getElementById("fx-hw-color").value
        );
      } catch (e) {
        alert("Failed to set hardware effect: " + (e.message || e));
      }
    };

    // Palette presets & color stops
    const presetSel = document.getElementById("fx-preset");
    Object.keys(PALETTE_PRESETS).forEach((name) => {
      const opt = document.createElement("option");
      opt.value = name;
      opt.textContent = name;
      presetSel.appendChild(opt);
    });
    function renderSwatches() {
      const box = document.getElementById("fx-swatches");
      box.innerHTML = "";
      engine.config.palette.forEach((hex, idx) => {
        const inp = document.createElement("input");
        inp.type = "color";
        inp.className = "fx-swatch";
        inp.value = hex;
        inp.oninput = (e) => (engine.config.palette[idx] = e.target.value);
        box.appendChild(inp);
      });
    }
    renderSwatches();
    presetSel.onchange = () => {
      engine.config.palette = [...PALETTE_PRESETS[presetSel.value]];
      renderSwatches();
    };
    document.getElementById("fx-add-stop").onclick = () => {
      if (engine.config.palette.length < 7) {
        engine.config.palette.push("#ffffff");
        renderSwatches();
      }
    };
    document.getElementById("fx-rem-stop").onclick = () => {
      if (engine.config.palette.length > 2) {
        engine.config.palette.pop();
        renderSwatches();
      }
    };

    // Bind sliders & controls
    const bindRange = (id, lblId, key, parse = Number) => {
      const el = document.getElementById(id);
      const lbl = document.getElementById(lblId);
      el.oninput = () => {
        const v = parse(el.value);
        engine.config[key] = v;
        if (lbl) lbl.textContent = el.value;
      };
    };
    bindRange("fx-bright", "fx-val-bright", "brightness");
    bindRange("fx-fps", "fx-val-fps", "fps");
    bindRange("fx-wave-angle", "fx-val-angle", "waveAngle");
    bindRange("fx-wave-speed", "fx-val-wspeed", "waveSpeed", parseFloat);
    bindRange("fx-wave-scale", "fx-val-wscale", "waveScale", parseFloat);
    document.getElementById("fx-wave-shape").onchange = (e) => (engine.config.waveShape = e.target.value);

    // Audio controls
    document.getElementById("fx-audio-loop").onclick = async () => {
      try { await startAudioLoopback(); } catch (e) { alert(e.message || String(e)); }
    };
    document.getElementById("fx-audio-mic").onclick = async () => {
      try { await startAudioMic(); } catch (e) { alert(e.message || String(e)); }
    };
    document.getElementById("fx-audio-synth").onclick = () => startAudioSynth();
    document.getElementById("fx-audio-mode").onchange = (e) => (engine.config.audioSubMode = e.target.value);
    document.getElementById("fx-kreo-colorful").onchange = (e) => (engine.config.kreoColorFull = e.target.checked);
    document.getElementById("fx-kreo-color").oninput = (e) => (engine.config.kreoColor = e.target.value);
    bindRange("fx-audio-gain", "fx-val-again", "audioGain", parseFloat);
    bindRange("fx-audio-smooth", "fx-val-asmooth", "audioSmoothing", parseFloat);
    document.getElementById("fx-audio-glow").oninput = (e) => {
      engine.config.audioBaseGlow = Number(e.target.value) / 100;
      document.getElementById("fx-val-aglow").textContent = e.target.value;
    };

    // Reactive controls
    document.getElementById("fx-react-mode").onchange = (e) => (engine.config.reactiveSubMode = e.target.value);
    document.getElementById("fx-react-color").oninput = (e) => (engine.config.reactiveColor = e.target.value);
    document.getElementById("fx-react-decaycolor").oninput = (e) => (engine.config.reactiveDecayColor = e.target.value);
    document.getElementById("fx-react-basecolor").oninput = (e) => (engine.config.reactiveBaseColor = e.target.value);
    document.getElementById("fx-react-rand").onchange = (e) => (engine.config.reactiveRandomColor = e.target.checked);
    document.getElementById("fx-react-hybrid").onchange = (e) => (engine.config.reactiveHybridWave = e.target.checked);
    bindRange("fx-react-speed", "fx-val-rspeed", "reactiveSpeed", parseFloat);
    bindRange("fx-react-decay", "fx-val-rdecay", "reactiveDecay", parseFloat);
    document.getElementById("fx-react-global").onchange = async (e) => {
      await toggleGlobalReactive(e.target.checked);
    };

    hidState.statusCallbacks.add(updateStatsDOM);
    updateStatsDOM();
  }

  window.addEventListener("DOMContentLoaded", () => {
    const isStandalone = !!window.__MK1300_STANDALONE__;
    buildUI(isStandalone);
    if (isStandalone) engine.start(true);
  });
})();
