"""KeTumi daily reels: script (Gemini, free) -> voices (Fish Audio s3 free) -> props -> render (Remotion) -> FB page reel (scheduled).

Runs on GitHub Actions (Dreamint99/aiu-render, .github/workflows/ketumi.yml) and locally (video-studio, for tests).
  python ketumi_daily.py gen N            write N reel specs to ketumi_work/<id>/spec.json
  python ketumi_daily.py voice <id>...    TTS + mouth amplitude -> public/ketumi/d/<id>/props.json
  python ketumi_daily.py render <id>...   npx remotion render -> ketumi_work/<id>/reel.mp4
  python ketumi_daily.py upload <id> <unix_time>   schedule the reel on the KeTumi.chat page
  python ketumi_daily.py run N            all of the above, scheduled across today's BD slots
Env: GEMINI_KEY, FISH_API_KEY, PAGE_TOKEN (KeTumi page token), [KT_ROOT] repo root with src/ketumi + public/ketumi.
"""
import json, math, os, random, re, subprocess, sys, time, datetime as dt
from pathlib import Path
import requests

ROOT = Path(os.environ.get("KT_ROOT") or Path.cwd())
WORK = ROOT / "ketumi_work"
PUB = ROOT / "public"
PAGE_ID = "1484518931419693"
# owner 2026-12-20: human-sounding AI University voices (ElevenLabs refs, cloned free on Fish): f = academy, m = hbody
VOICE_DIR = Path(os.environ.get("KT_VOICES") or ROOT / "ketumi" / "voices")
VOICE = {"m": "fish-hbody-ref", "f": "fish-academy-ref"}
SHOTS = ["home", "games", "box", "wall", "how", "me", "lost"]
STATE = Path(os.environ.get("KT_STATE") or ROOT / "ketumi" / "recent.json")
for s in (sys.stdout, sys.stderr):
    try: s.reconfigure(encoding="utf-8")
    except Exception: pass

TOPICS = [
    "একা থেকে লাভ নাই — রাত জেগে একা? কে তুমি-তে অচেনা কারো সাথে আড্ডা (র‍্যান্ডম চ্যাট)",
    "অচেনা মানুষের সাথে চ্যাট — প্রথম মেসেজ 'কে তুমি?' থেকে মজার ফ্লার্টি কথোপকথন (chat scenes)",
    "গ্রুপ আড্ডা — কোড দিয়ে বন্ধুরা মিলে গ্রুপ আড্ডা, নাম ছাড়া",
    "ঝাল আড্ডা (১৮+) — একটু ঝাল, একটু দুষ্টু কথা, কিন্তু ভদ্র; শুধু বড়দের জন্য",
    "কে পাঠাল — নিজের সিক্রেট লিংক বানাও, বন্ধুদের দাও, তারা নাম ছাড়া মনের কথা পাঠাবে; ক্রাশ কি পাঠাল?",
    "কে বলল — মনের কথা নাম ছাড়া ওয়ালে সেঁটে দাও, কে লিখেছে কেউ জানবে না",
    "গেম — অচেনা কারো সাথে গেম খেলো, কে জিতল",
    "কে আমি? — KeTumi ইউনিয়ন পরিষদের চেয়ারম্যানের 'ক্যারেক্টার সার্টিফিকেট', মজার রায়",
    "নিখোঁজ বিজ্ঞপ্তি মিম — 'এইমাত্র একজন নিখোঁজ পাওয়া গেল', মজার বর্ণনা (রাত জাগা, রিপ্লাই দেয় না), শেষে কে তুমি-তে পাওয়া যাবে",
    "ক্রাশকে মনের কথা বলতে পারো না? কে পাঠাল লিংকে নাম ছাড়া বলো",
    "শীতের রাত, লেপের নিচে ফোন, কারো সাথে কথা বলতে ইচ্ছা করে — কে তুমি",
    "বন্ধুরা সব রিলেশনে, তুমি সিঙ্গেল? মন খারাপ না করে কে তুমি-তে আড্ডা দাও",
]
FEATURE_SHOT = {"গ্রুপ": "home", "ঝাল": "home", "পাঠাল": "box", "বলল": "wall", "গেম": "games", "কে আমি": "me", "নিখোঁজ": "lost"}

PROMPT = """তুমি বাংলাদেশের সেরা ভাইরাল রিল স্ক্রিপ্ট রাইটার। ব্র্যান্ড: "কে তুমি?" (ketumi.chat) — নাম ছাড়া অচেনা মানুষের সাথে আড্ডার ফ্রি ওয়েবসাইট, অ্যাপ লাগে না।
ফিচার: র‍্যান্ডম আড্ডা (অচেনা কারো সাথে চ্যাট), গ্রুপ আড্ডা (কোড দিয়ে), ঝাল আড্ডা (১৮+), কে পাঠাল (নিজের সিক্রেট লিংক, বন্ধুরা নাম ছাড়া মেসেজ দেয়), কে বলল (নাম ছাড়া ওয়াল), গেম, কে আমি? (মজার ক্যারেক্টার সার্টিফিকেট), নিখোঁজ বিজ্ঞপ্তি।
দর্শক: ১৮–২৫ বছরের স্মার্ট ছেলে-মেয়ে। স্টাইল: ঢাকার তরুণদের কথ্য ভাষা, রোমান্টিক, একটু ফ্লার্টি, মজার, ক্রিঞ্জ না, অশ্লীল না, রাজনীতি/ধর্ম না।
দুটো কার্টুন চরিত্র কথা বলে: "m" = ছেলে, "f" = মেয়ে।

{n}টা আলাদা রিলের স্ক্রিপ্ট লেখো, এই বিষয়গুলো দিয়ে (প্রতিটা রিলে একটা):
{topics}

নিয়ম প্রতিটা রিলের জন্য:
- ৫ থেকে ৭টা scene, মোট ২০–২৮ সেকেন্ড। প্রতিটা "say" ছোট: ৪–১২ শব্দ, মুখে বলার মতো স্বাভাবিক বাংলা (ইংরেজি শব্দ বাংলা অক্ষরে লেখো, সংখ্যা কথায় লেখো)।
- প্রথম scene type "hook": প্রথম ২ সেকেন্ডে থামিয়ে দেওয়ার মতো কথা; "show" = ২–৫ শব্দের বড় লেখা।
- মাঝের scene type: "chat" (show = চ্যাটের বাবলে যাবে, ছোট), "feature" (show = ফিচারের নাম ২–৪ শব্দ, shot = {shots} থেকে একটা), "notice" (শুধু নিখোঁজ টপিকে; notice = {{"name": "মজার নাম", "lines": ["৩–৪টা মজার বর্ণনা, প্রতিটা ২–৫ শব্দ"]}}), বা "hook"।
- শেষ scene type "cta": say যেমন "এখনই ঢুকে পড়ো, ketumi ডট চ্যাট" ধরনের, প্রতিবার আলাদা করে।
- m আর f পালা করে কথা বলবে, মাঝে মাঝে মজার টুইস্ট। ওরা অচেনা ছেলে-মেয়ে বা ক্রাশ: একে অপরকে কখনো "ভাই", "বোন", "দোস্ত" বলবে না; রোমান্টিক-ফ্লার্টি টোন।
- hook ছাড়াও অন্তত একটা chat বা feature বা notice scene রাখো, সব scene একই type না।
- "caption": ফেসবুক পোস্টের ২ লাইনের ক্যাপশন, আকর্ষণীয়, ইমোজি ১–২টা, শেষে "👉 ketumi.chat"।
- "tags": ৫টা ট্রেন্ডিং বাংলা/ইংরেজি হ্যাশট্যাগ (# সহ)।
- "title": ছোট ইংরেজি স্লাগ (a-z, -)।
এর আগের রিলগুলোর সাথে মিল রাখবে না: {recent}

শুধু JSON দাও: {{"reels":[{{"title":"","caption":"","tags":[],"scenes":[{{"type":"hook","spk":"f","say":"","show":""}}]}}]}}"""


def gemini(prompt):
    key = os.environ["GEMINI_KEY"]
    for model in ("gemini-3.5-flash", "gemini-3.5-flash-lite", "gemini-3.5-flash"):
        for t in range(3):
            try:
                r = requests.post(f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={key}",
                                  json={"contents": [{"parts": [{"text": prompt}]}], "generationConfig": {"temperature": 1.0, "responseMimeType": "application/json"}}, timeout=180)
                if r.status_code == 200:
                    txt = r.json()["candidates"][0]["content"]["parts"][0]["text"]
                    return json.loads(txt)
                print("gemini", model, r.status_code, r.text[:200])
            except Exception as e:
                print("gemini err", model, e)
            time.sleep(6 * (t + 1))
    raise RuntimeError("gemini failed")


def recent():
    try: return json.loads(STATE.read_text(encoding="utf-8"))
    except Exception: return {"titles": [], "topic_i": 0}


def clean_scene(s):
    s["type"] = s.get("type") if s.get("type") in ("hook", "chat", "feature", "notice", "cta") else "hook"
    s["spk"] = "m" if s.get("spk") == "m" else "f"
    s["say"] = re.sub(r"\s+", " ", str(s.get("say", ""))).strip()
    if s["type"] == "feature":
        if s.get("shot") not in SHOTS:
            s["shot"] = next((v for k, v in FEATURE_SHOT.items() if k in (s.get("show", "") + s["say"])), "home")
    if s["type"] == "notice":
        n = s.get("notice") or {}
        s["notice"] = {"name": str(n.get("name") or "মনের মানুষ")[:22], "lines": [str(x)[:30] for x in (n.get("lines") or [])][:4]}
    return s


def gen(n):
    st = recent()
    i0 = st.get("topic_i", 0)
    topics = [TOPICS[(i0 + k) % len(TOPICS)] for k in range(n)]
    data = gemini(PROMPT.format(n=n, topics="\n".join(f"{k+1}. {t}" for k, t in enumerate(topics)), shots=", ".join(SHOTS), recent=", ".join(st["titles"][-30:]) or "নেই"))
    ids = []
    stamp = dt.datetime.now(dt.timezone.utc).strftime("%m%d")
    for k, r in enumerate(data.get("reels", [])[:n]):
        sc = [clean_scene(s) for s in r.get("scenes", []) if str(s.get("say", "")).strip()]
        if len(sc) < 3: continue
        for x in sc[:-1]:
            if x["type"] == "cta": x["type"] = "hook"
        if sc[-1]["type"] != "cta": sc.append({"type": "cta", "spk": "f", "say": "এখনই চলে আসো, কে তুমি ডট চ্যাট"})
        rid = f"{stamp}-{k}-" + re.sub(r"[^a-z0-9-]", "", str(r.get("title", "reel")).lower())[:24]
        d = WORK / rid; d.mkdir(parents=True, exist_ok=True)
        spec = {"id": rid, "caption": r.get("caption", ""), "tags": r.get("tags", [])[:6], "scenes": sc, "theme": random.randrange(4)}
        (d / "spec.json").write_text(json.dumps(spec, ensure_ascii=False, indent=1), encoding="utf-8")
        ids.append(rid); st["titles"].append(r.get("title", ""))
    st["topic_i"] = (i0 + n) % len(TOPICS); st["titles"] = st["titles"][-60:]
    STATE.parent.mkdir(parents=True, exist_ok=True); STATE.write_text(json.dumps(st, ensure_ascii=False), encoding="utf-8")
    print("gen", ids)
    return ids


def tts(text, spk, out):
    import msgpack
    ref = VOICE_DIR / VOICE[spk]
    body = msgpack.packb({"text": text, "format": "mp3", "normalize": True, "latency": "normal",
                          "references": [{"audio": ref.with_suffix(".mp3").read_bytes(), "text": ref.with_suffix(".txt").read_text(encoding="utf-8")}]})
    for t in range(8):
        try:
            r = requests.post("https://api.fish.audio/v1/tts", data=body, timeout=300,
                              headers={"Authorization": "Bearer " + os.environ["FISH_API_KEY"], "Content-Type": "application/msgpack", "model": "s3-pro-free"})
        except requests.RequestException:
            time.sleep(5 * (t + 1)); continue
        if r.status_code == 200 and len(r.content) > 2000:
            raw = out.with_suffix(".raw.mp3"); raw.write_bytes(r.content)
            af = "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-15:TP=-1.5:LRA=9"
            subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(raw), "-af", af, "-ar", "44100", "-c:a", "libmp3lame", "-b:a", "160k", str(out)], check=True)
            raw.unlink(); return
        if r.status_code in (429, 500, 502, 503, 504):
            time.sleep(10 * (t + 1)); continue
        raise RuntimeError(f"fish {r.status_code} {r.text[:200]}")
    raise RuntimeError("fish retries")


def amp(path, fps=30):
    import numpy as np
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(pcm, np.float32); hop = 16000 // fps
    v = np.array([np.sqrt(np.mean(x[i:i + hop] ** 2)) for i in range(0, len(x), hop)] or [0.0])
    v = v / (np.percentile(v, 92) + 1e-6)
    v = np.convolve(v, [0.25, 0.5, 0.25], "same")
    return [round(float(min(1, max(0, a - 0.12) * 1.15)), 2) for a in v], len(x) / 16000


def voice(rid):
    d = WORK / rid; spec = json.loads((d / "spec.json").read_text(encoding="utf-8"))
    out = PUB / "ketumi/d" / rid; out.mkdir(parents=True, exist_ok=True)
    for i, s in enumerate(spec["scenes"]):
        f = out / f"{i}.mp3"
        if not f.exists(): tts(s["say"], s["spk"], f)
        a, sec = amp(f)
        s["audio"], s["amp"] = f"ketumi/d/{rid}/{i}.mp3", a
        s["dur"] = math.ceil(sec * 30) + (40 if s["type"] == "cta" else 9)
        if s["type"] == "cta": s["dur"] = max(s["dur"], 90)
    mus = sorted(p.name for p in (PUB / "ketumi/music").glob("*.mp3")) if (PUB / "ketumi/music").exists() else []
    props = {"id": rid, "theme": spec.get("theme", 0), "music": f"ketumi/music/{random.choice(mus)}" if mus else "ketumi/music.mp3", "musicStart": 0 if mus else random.choice([0, 600, 1200, 1800]),
             "scenes": [{k: v for k, v in s.items()} for s in spec["scenes"]]}
    (out / "props.json").write_text(json.dumps(props, ensure_ascii=False), encoding="utf-8")
    print("voice", rid, sum(s["dur"] for s in props["scenes"]) / 30, "s")


def render(rid):
    props = PUB / "ketumi/d" / rid / "props.json"
    out = WORK / rid / "reel.mp4"
    entry = os.environ.get("KT_ENTRY", "src/ketumi/cloud.ts")
    subprocess.run(f'npx remotion render {entry} KTDaily "{out}" --props="{props}" --concurrency=100% --crf=20 --log=error', shell=True, check=True, cwd=ROOT)
    print("render", rid, out.stat().st_size // 1024, "KB")


def upload(rid, when):
    spec = json.loads((WORK / rid / "spec.json").read_text(encoding="utf-8"))
    tok, G = os.environ["PAGE_TOKEN"], "https://graph.facebook.com/v23.0"
    tags = " ".join(t if t.startswith("#") else "#" + t for t in ["#কে_তুমি", "#ketumi"] + spec.get("tags", []))
    desc = f"{spec.get('caption', '').strip()}\n\n{tags}"
    f = WORK / rid / "reel.mp4"
    r = requests.post(f"{G}/{PAGE_ID}/video_reels", data={"upload_phase": "start", "access_token": tok}, timeout=60).json()
    vid = r["video_id"]
    up = requests.post(f"https://rupload.facebook.com/video-upload/v23.0/{vid}", data=f.read_bytes(), timeout=600,
                       headers={"Authorization": "OAuth " + tok, "offset": "0", "file_size": str(f.stat().st_size)}).json()
    if not up.get("success"): raise RuntimeError(f"upload {up}")
    fin = {"upload_phase": "finish", "video_id": vid, "description": desc, "access_token": tok}
    if when and when > time.time() + 700: fin.update(video_state="SCHEDULED", scheduled_publish_time=str(int(when)))
    else: fin.update(video_state="PUBLISHED")
    r = requests.post(f"{G}/{PAGE_ID}/video_reels", data=fin, timeout=120).json()
    print("upload", rid, vid, r)
    return r


def slots(n):
    """today's BD slots still >40 min ahead (fills tomorrow if needed) — matches the ad windows"""
    bd = dt.timezone(dt.timedelta(hours=6)); now = dt.datetime.now(bd)
    hours = [11.0, 13.5, 17.0, 19.0, 20.5, 21.75, 22.75, 16.0, 12.25, 23.5]
    out, day = [], now.date()
    while len(out) < n:
        for h in sorted(hours[:max(n, 5)]):
            t = dt.datetime(day.year, day.month, day.day, int(h), int((h % 1) * 60) + random.randint(0, 12), tzinfo=bd)
            if t > now + dt.timedelta(minutes=40) and len(out) < n: out.append(t.timestamp())
        day += dt.timedelta(days=1)
    return sorted(out)


def run(n):
    ids = gen(n)
    ok = []
    for rid in ids:
        try: voice(rid); render(rid); ok.append(rid)
        except Exception as e: print("FAIL", rid, e)
    if os.environ.get("KT_NO_UPLOAD"): return
    for rid, t in zip(ok, slots(len(ok))):
        try: upload(rid, t)
        except Exception as e: print("UPLOAD FAIL", rid, e)


if __name__ == "__main__":
    cmd, args = sys.argv[1], sys.argv[2:]
    if cmd == "gen": gen(int(args[0]))
    elif cmd == "voice": [voice(a) for a in args]
    elif cmd == "render": [render(a) for a in args]
    elif cmd == "upload": upload(args[0], float(args[1]) if len(args) > 1 else 0)
    elif cmd == "run": run(int(args[0]))
