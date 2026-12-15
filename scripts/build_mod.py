import json
import os
import shutil
import struct

ASAR_SRC = r"C:\Users\suraj\.gemini\antigravity\brain\c68e817c-3ed6-4542-bb62-274e8bb7b8ef\scratch\extracted\asar_src"
PROJECT_DIR = r"C:\Users\suraj\.gemini\antigravity\scratch\mk1300-v2-fx-studio"
STAGE_DIR = r"C:\Users\suraj\.gemini\antigravity\brain\c68e817c-3ed6-4542-bb62-274e8bb7b8ef\scratch\mod_stage"
CUSTOM_FX_SRC = os.path.join(PROJECT_DIR, "src", "custom-fx.js")
OUT_ASAR = os.path.join(PROJECT_DIR, "dist", "app.asar")

MAIN_ADDON = """
// --- MK1300 V2 FX Studio Extensions ---
const { ipcMain, desktopCapturer, session } = require('electron');
const { spawn } = require('child_process');
let fxKeyPoller = null;

function stopFxKeyPoller() {
  if (fxKeyPoller) {
    try { fxKeyPoller.kill(); } catch (_) {}
    fxKeyPoller = null;
  }
}

app.whenReady().then(() => {
  try {
    session.defaultSession.setDisplayMediaRequestHandler((_req, callback) => {
      desktopCapturer.getSources({ types: ['screen'] }).then((sources) => {
        if (sources && sources.length > 0) {
          callback({ video: sources[0], audio: 'loopback' });
        } else {
          callback({});
        }
      }).catch(() => callback({}));
    });
  } catch (_) {}

  ipcMain.handle('fx-global-keys-start', (event) => {
    stopFxKeyPoller();
    const psCode = [
      'Add-Type -MemberDefinition "[DllImport(\\"user32.dll\\")] public static extern short GetAsyncKeyState(int vKey);" -Name U32 -Namespace W;',
      '$vks = 0x08,0x09,0x0D,0x10,0x11,0x12,0x14,0x1B,0x20,(0x30..0x39),(0x41..0x5A),0x5B,0x5D,0xA0,0xA1,0xA2,0xA3,0xA4,0xA5,0xBA,0xBB,0xBC,0xBD,0xBE,0xBF,0xDB,0xDC,0xDD,0xDE | ForEach-Object { $_ };',
      '$prev = @{};',
      'while ($true) {',
      '  foreach ($vk in $vks) {',
      '    $down = ([W.U32]::GetAsyncKeyState($vk) -band 0x8000) -ne 0;',
      '    if ($down -and -not $prev[$vk]) { [Console]::Out.WriteLine($vk) }',
      '    $prev[$vk] = $down;',
      '  }',
      '  Start-Sleep -Milliseconds 16;',
      '}'
    ].join(' ');
    fxKeyPoller = spawn('powershell.exe', ['-NoProfile', '-WindowStyle', 'Hidden', '-Command', psCode], {
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'ignore']
    });
    let buf = '';
    fxKeyPoller.stdout.on('data', (chunk) => {
      buf += chunk.toString();
      const lines = buf.split(/\\r?\\n/);
      buf = lines.pop() || '';
      for (const line of lines) {
        const vk = parseInt(line.trim(), 10);
        if (!Number.isNaN(vk) && !event.sender.isDestroyed()) {
          event.sender.send('fx-key-down', vk);
        }
      }
    });
    return true;
  });

  ipcMain.handle('fx-global-keys-stop', () => {
    stopFxKeyPoller();
    return true;
  });
});

app.on('before-quit', stopFxKeyPoller);
// --- End FX Studio Extensions ---
"""


def pack_asar(src_dir, out_path):
    files_data = []
    offset = 0

    def walk_dir(cur_dir):
        nonlocal offset
        node = {"files": {}}
        for entry in sorted(os.listdir(cur_dir)):
            full = os.path.join(cur_dir, entry)
            if os.path.isdir(full):
                node["files"][entry] = walk_dir(full)
            else:
                data = open(full, "rb").read()
                node["files"][entry] = {
                    "size": len(data),
                    "offset": str(offset),
                }
                files_data.append(data)
                offset += len(data)
        return node

    index = walk_dir(src_dir)
    json_bytes = json.dumps(index, separators=(",", ":"), ensure_ascii=False).encode("utf-8")
    # Pad JSON to 4-byte boundary per Chromium Pickle alignment
    pad = (4 - (len(json_bytes) % 4)) % 4
    padded_json = json_bytes + (b"\x00" * pad)

    p2_payload = 4 + len(padded_json)  # uint32 str_len + padded json
    p1_payload = 4 + p2_payload        # uint32 p2_size + p2_payload
    header = struct.pack("<IIII", 4, p1_payload, p2_payload, len(json_bytes)) + padded_json

    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    with open(out_path, "wb") as out:
        out.write(header)
        for chunk in files_data:
            out.write(chunk)
    return len(files_data), offset + len(header)


def main():
    if os.path.exists(STAGE_DIR):
        shutil.rmtree(STAGE_DIR)
    shutil.copytree(ASAR_SRC, STAGE_DIR)

    # 1. Copy build/custom-fx.js
    shutil.copy2(CUSTOM_FX_SRC, os.path.join(STAGE_DIR, "build", "custom-fx.js"))

    # 2. Inject <script src="./custom-fx.js"></script> early in build/index.html <head>
    idx_path = os.path.join(STAGE_DIR, "build", "index.html")
    html = open(idx_path, "r", encoding="utf-8").read()
    tag = '<script src="./custom-fx.js"></script>'
    if tag not in html:
        html = html.replace("<head>", "<head>" + tag, 1)
        open(idx_path, "w", encoding="utf-8").write(html)

    # 3. Extend main/index.js (and fix select-hid-device to prefer MI_02 / Gaming Keyboard)
    main_js_path = os.path.join(STAGE_DIR, "main", "index.js")
    main_js = open(main_js_path, "r", encoding="utf-8").read().replace("\r\n", "\n")
    old_sel = """    if (details.deviceList && details.deviceList.length > 0) {
      details.deviceList.map((device) => {
        if (
          getPermission(device.vendorId, device.productId) // 这里需要传入vendorId和productId
        ) {
          callback(device.deviceId);
        }
      })
    }"""
    new_sel = """    if (details.deviceList && details.deviceList.length > 0) {
      const allowed = details.deviceList.filter((d) => getPermission(d.vendorId, d.productId));
      const preferred = allowed.find((d) =>
        (d.name || '').toLowerCase().includes('gaming keyboard') ||
        (d.deviceInstanceId || '').toUpperCase().includes('MI_02')
      ) || allowed[0];
      if (preferred) callback(preferred.deviceId);
    }"""
    if old_sel in main_js:
        main_js = main_js.replace(old_sel, new_sel, 1)
    if "FX Studio Extensions" not in main_js:
        main_js = main_js + "\n" + MAIN_ADDON
    open(main_js_path, "w", encoding="utf-8").write(main_js)

    # 4. Enable 0x36AE:0xFE9C in vid_pid_offline.js and Next.js requestDevice filters
    vid_pid_path = os.path.join(STAGE_DIR, "main", "assets", "vid_pid_offline.js")
    vp_txt = open(vid_pid_path, "r", encoding="utf-8").read()
    if "0xfe9c" in vp_txt and "// {\n    //   vendorId: 0x36ae" not in vp_txt:
        # Insert active 0x36ae:0xfe9c entry right before the closing ];
        vp_txt = vp_txt.replace("];", "  ,{ vendorId: 0x36ae, productId: 0xfe9c, usagePage: 0xff00, usage: 0x0002 }\n];", 1)
        open(vid_pid_path, "w", encoding="utf-8").write(vp_txt)

    page_js_path = os.path.join(STAGE_DIR, "build", "_next", "static", "chunks", "app", "page-eb8e7cd4112363c5.js")
    p_txt = open(page_js_path, "r", encoding="utf-8").read()
    old_filter = "vendorId:13998,productId:65042,usagePage:65280,usage:2}"
    new_filter = old_filter + ",{vendorId:13998,productId:65180,usagePage:65280,usage:2}"
    if "productId:65180" not in p_txt and old_filter in p_txt:
        p_txt = p_txt.replace(old_filter, new_filter)
        open(page_js_path, "w", encoding="utf-8").write(p_txt)

    # 5. Patch 36ae_fe9c.json chunk (2517.ee7ea951cd214f43.js) to 61-key mini layout with live 0xFE9C indices
    fe9c_chunk = os.path.join(STAGE_DIR, "build", "_next", "static", "chunks", "2517.ee7ea951cd214f43.js")
    c_txt = open(fe9c_chunk, "r", encoding="utf-8").read()
    s_idx = c_txt.find("JSON.parse('") + len("JSON.parse('")
    e_idx = c_txt.rfind("')")
    fe9c_cfg = json.loads(c_txt[s_idx:e_idx].encode("utf-8").decode("unicode_escape"))
    mini_rows = [
        (21,0,0,0,0,1,41,"Esc"),(22,0,1,1,0,1,30,"1"),(23,0,2,2,0,1,31,"2"),(24,0,3,3,0,1,32,"3"),
        (25,0,4,4,0,1,33,"4"),(26,0,5,5,0,1,34,"5"),(27,0,6,6,0,1,35,"6"),(28,0,7,7,0,1,36,"7"),
        (29,0,8,8,0,1,37,"8"),(30,0,9,9,0,1,38,"9"),(31,0,10,10,0,1,39,"0"),(32,0,11,11,0,1,45,"-"),
        (33,0,12,12,0,1,46,"+"),(34,0,13,13,0,2,42,"Back"),
        (42,1,0,0,1,1.5,43,"Tab"),(43,1,1,1.5,1,1,20,"Q"),(44,1,2,2.5,1,1,26,"W"),(45,1,3,3.5,1,1,8,"E"),
        (46,1,4,4.5,1,1,21,"R"),(47,1,5,5.5,1,1,23,"T"),(48,1,6,6.5,1,1,28,"Y"),(49,1,7,7.5,1,1,24,"U"),
        (50,1,8,8.5,1,1,12,"I"),(51,1,9,9.5,1,1,18,"O"),(52,1,10,10.5,1,1,19,"P"),(53,1,11,11.5,1,1,47,"["),
        (54,1,12,12.5,1,1,48,"]"),(55,1,13,13.5,1,1.5,49,"\\"),
        (63,2,0,0,2,1.75,57,"Caps"),(64,2,1,1.75,2,1,4,"A"),(65,2,2,2.75,2,1,22,"S"),(66,2,3,3.75,2,1,7,"D"),
        (67,2,4,4.75,2,1,9,"F"),(68,2,5,5.75,2,1,10,"G"),(69,2,6,6.75,2,1,11,"H"),(70,2,7,7.75,2,1,13,"J"),
        (71,2,8,8.75,2,1,14,"K"),(72,2,9,9.75,2,1,15,"L"),(73,2,10,10.75,2,1,51,";"),(74,2,11,11.75,2,1,52,"'"),
        (76,2,13,12.75,2,2.25,40,"Enter"),
        (84,3,0,0,3,2.25,225,"Shift"),(86,3,2,2.25,3,1,29,"Z"),(87,3,3,3.25,3,1,27,"X"),(88,3,4,4.25,3,1,6,"C"),
        (89,3,5,5.25,3,1,25,"V"),(90,3,6,6.25,3,1,5,"B"),(91,3,7,7.25,3,1,17,"N"),(92,3,8,8.25,3,1,16,"M"),
        (93,3,9,9.25,3,1,54,"<"),(94,3,10,10.25,3,1,55,">"),(95,3,11,11.25,3,1,56,"?"),(97,3,13,12.25,3,2.75,229,"Shift"),
        (105,4,0,0,4,1.25,256,"Ctrl"),(106,4,1,1.25,4,1.25,2048,"Win"),(107,4,2,2.5,4,1.25,1024,"Alt"),
        (111,4,6,3.75,4,6.25,44,"Space"),(115,4,10,10,4,1.25,230,"Alt"),(116,4,11,11.25,4,1.25,101,"App"),
        (117,4,12,12.5,4,1.25,228,"Ctrl"),(118,4,13,13.75,4,1.25,255,"Fn")
    ]
    fe9c_cfg["name"] = "MK1300-V2-61K"
    fe9c_cfg["matrix"] = {"rows": 5, "cols": 15}
    fe9c_cfg["layouts"]["width"] = 15.02
    fe9c_cfg["layouts"]["height"] = 5.03
    fe9c_cfg["layouts"]["keys"] = [
        {"row": r, "col": c, "x": x, "y": y, "h": 1, "w": w, "type": 32, "code": code, "index": idx, "name": name, "color": "mod", "state": 1}
        for (idx, r, c, x, y, w, code, name) in mini_rows
    ]
    dumped = json.dumps(fe9c_cfg, separators=(",", ":"), ensure_ascii=False).replace("\\", "\\\\").replace("'", "\\'")
    c_txt = c_txt[:s_idx] + dumped + c_txt[e_idx:]
    open(fe9c_chunk, "w", encoding="utf-8").write(c_txt)

    count, total_bytes = pack_asar(STAGE_DIR, OUT_ASAR)
    print(f"Packed {count} files into {OUT_ASAR} ({total_bytes} bytes)")


if __name__ == "__main__":
    main()
