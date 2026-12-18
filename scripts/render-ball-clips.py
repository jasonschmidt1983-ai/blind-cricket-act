"""Offline renderer for the approved ball animation. Requires existing Playwright,
Chromium and FFmpeg; it is not used in the website build or by visitors."""
from pathlib import Path
import base64
import os
import shutil
import subprocess
import tempfile
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "client/public/images/ball"
AUDIO = ROOT / "client/public/audio/blind-cricket-ball.mp3"
FPS, W, H = 30, 960, 540

def data(path):
    return "data:image/webp;base64," + base64.b64encode(path.read_bytes()).decode()

renderer = (ROOT/"client/src/lib/ballExplainer.js").read_text().replace(
    "export function mountBallExplainer", "function mountBallExplainer"
).replace("'/images/ball/batter.webp'", repr(data(ASSETS/"batter.webp")))
marker = " function transition(open){"
assert renderer.count(marker) == 1
renderer = renderer.replace(marker, """
 // Offline only: sample the same approved timeline at exact frame positions.
 window.renderFrame = (phase,t) => {
   if(phase==='open'){
     const f=clamp(t/1.75),split=ease((f-.22)/.78),turn=ease(f/.22);
     draw(split,mix(initialYaw,openingYaw,turn),0,0,1,mix(initialRoll,0,turn));
   }else{
     const x=Math.min(durationSeconds,t),b=rollPose(x);
     if(x>=durationSeconds)draw(0);
     else draw(1-b.close,mix(openingYaw,initialYaw,ease((x-.32)/.15))+b.rotation,b.x,b.y,b.size,mix(0,initialRoll,ease((x-.32)/.15)),b.view,b.floor,x);
   }
 };
 loadBatter();window.batterReady=batter.decode();
""" + marker)
html = f"""<style>html,body{{margin:0}}#c{{width:{W}px;height:{H}px;display:block;background:url('{data(ASSETS/'pitch.webp')}') center/100% 100% no-repeat}}</style><canvas id="c"></canvas><audio id="a"></audio><script>{renderer}\nmountBallExplainer(document.getElementById('c'),document.getElementById('a'),()=>{{}});</script>"""
with tempfile.TemporaryDirectory() as folder, sync_playwright() as pw:
    temp = Path(folder)
    executable = os.environ.get("CHROMIUM_EXECUTABLE")
    options = {"headless": True, "args": ["--disable-gpu", "--no-sandbox", "--disable-dev-shm-usage", "--no-zygote", "--single-process"]}
    if executable: options["executable_path"] = executable
    browser = pw.chromium.launch(**options)
    page = browser.new_page(viewport={"width":W,"height":H},device_scale_factor=1)
    page.set_content(html)
    page.evaluate("()=>window.batterReady")
    for phase, duration in (("open",1.75),("bowl",3.239)):
        clip = temp/phase
        clip.mkdir()
        # Sample the exact end state; includes a settled frame at the end.
        count = int(duration*FPS)+2
        for i in range(count):
            page.evaluate("([phase,t])=>window.renderFrame(phase,t)",[phase,min(i/FPS,duration)])
            page.locator("#c").screenshot(path=str(clip/f"{i:04d}.png"),animations="disabled")
        if phase=="open":
            for idx,name in ((0,"closed.webp"),(count-1,"open-bearings.webp")):
                subprocess.run(["ffmpeg","-y","-loglevel","error","-i",str(clip/f"{idx:04d}.png"),"-quality","92",str(ASSETS/name)],check=True)
        # Hold the exact final frame for half a second for a clean native-video handoff.
        hold = FPS // 2
        for i in range(count, count + hold):
            shutil.copyfile(clip/f"{count-1:04d}.png", clip/f"{i:04d}.png")
        count += hold
        cmd=["ffmpeg","-y","-loglevel","error","-framerate",str(FPS),"-i",str(clip/"%04d.png")]
        if phase=="bowl":
            cmd+=["-i",str(AUDIO),"-c:a","aac","-b:a","128k","-af","apad=pad_dur=0.1"]
        cmd+=["-c:v","libx264","-pix_fmt","yuv420p","-crf","20","-preset","medium","-profile:v","main","-movflags","+faststart","-t",str(count/FPS),str(ASSETS/f"{phase}.mp4")]
        subprocess.run(cmd,check=True)
    browser.close()
