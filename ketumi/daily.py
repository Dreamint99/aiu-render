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
    "গেম: মিল-অমিল — অচেনা কারো সাথে চ্যাটে প্রশ্ন খেলো, শেষে দেখায় তোমাদের মনের মিল কত পার্সেন্ট (কাপল টেস্ট)",
    "গেম: লুডো — ২ থেকে ৪ জন, গেম লিংক শেয়ার করে বন্ধু বা অচেনা কারো সাথে লুডো, ঘুটি কাটার ঝগড়া",
    "গেম: ক্যারম — আসল কাঠের বোর্ডের মতো ক্যারম, স্ট্রাইকার টেনে শট, গ্রুপের সাথে",
    "গেম: চোর-পুলিশ — গ্রুপ আড্ডায় চিরকুট, কে চোর কে পুলিশ, পুলিশ চোর ধরতে পারবে?",
    "গেম: বাজি ধরে খেলা — কাটাকুটি বা চার গুটি, হারলে বাজি মানতে হবে (যেমন হারলে নিজের নাম বলবে!)",
    "গেম: আঁকো আর আন্দাজ করো — একজন আঁকে, বাকিরা আন্দাজ করে, হাসতে হাসতে শেষ",
    "গেম: কল ব্রিজ — রাত জেগে গ্রুপে কার্ড খেলা, কে কল মেলাতে পারে",
    "কুইজ: আমাকে কতটা চেনো? — নিজের ৭টা প্রশ্ন বানাও, লিংক দাও, দেখো ক্রাশ/বন্ধু কে তোমাকে সবচেয়ে ভালো চেনে",
    "চ্যালেঞ্জ — 'কে জিতল' বোর্ডে কাউকে গেমে চ্যালেঞ্জ দাও, চ্যাটে না থেকেও",
    "two strangers ট্রেন্ড — দুজন অচেনা মানুষ, একটা 'হাই', তারপর অবাক করা কেমিস্ট্রি; ইনস্টার two strangers মিমের মতো",
    "কে আমি? — KeTumi ইউনিয়ন পরিষদের চেয়ারম্যানের 'ক্যারেক্টার সার্টিফিকেট', মজার রায়",
    "নিখোঁজ বিজ্ঞপ্তি মিম — 'এইমাত্র একজন নিখোঁজ পাওয়া গেল', মজার বর্ণনা (রাত জাগা, রিপ্লাই দেয় না), শেষে কে তুমি-তে পাওয়া যাবে",
    "ক্রাশকে মনের কথা বলতে পারো না? কে পাঠাল লিংকে নাম ছাড়া বলো",
    "শীতের রাত, লেপের নিচে ফোন, কারো সাথে কথা বলতে ইচ্ছা করে — কে তুমি",
    "বন্ধুরা সব রিলেশনে, তুমি সিঙ্গেল? মন খারাপ না করে কে তুমি-তে আড্ডা দাও",
]
FEATURE_SHOT = {"গ্রুপ": "home", "ঝাল": "home", "পাঠাল": "box", "বলল": "wall", "গেম": "games", "লুডো": "games", "ক্যারম": "games", "কুইজ": "me", "কে আমি": "me", "নিখোঁজ": "lost"}

PROMPT = """তুমি বাংলাদেশের সেরা ভাইরাল রিল স্ক্রিপ্ট রাইটার। ব্র্যান্ড: "কে তুমি?" (ketumi.chat) — নাম ছাড়া অচেনা মানুষের সাথে আড্ডার ফ্রি ওয়েবসাইট, অ্যাপ লাগে না।
ফিচার: র‍্যান্ডম আড্ডা (অচেনা কারো সাথে চ্যাট), গ্রুপ আড্ডা (কোড দিয়ে), ঝাল আড্ডা (১৮+), কে পাঠাল (নিজের সিক্রেট লিংক, বন্ধুরা নাম ছাড়া মেসেজ দেয়), কে বলল (নাম ছাড়া ওয়াল), গেম, কে আমি? (মজার ক্যারেক্টার সার্টিফিকেট), নিখোঁজ বিজ্ঞপ্তি।
দর্শক: ১৮–২৫ বছরের স্মার্ট ছেলে-মেয়ে। স্টাইল: ঢাকার তরুণদের কথ্য ভাষা, রোমান্টিক, একটু ফ্লার্টি, মজার, ক্রিঞ্জ না, অশ্লীল না, রাজনীতি/ধর্ম না।
দুটো কার্টুন চরিত্র কথা বলে: "m" = ছেলে, "f" = মেয়ে।

{n}টা আলাদা রিলের স্ক্রিপ্ট লেখো, এই বিষয়গুলো দিয়ে (প্রতিটা রিলে একটা):
{topics}

ট্রেন্ড (মালিকের নির্দেশ: মানুষ যেন শেয়ার করে): আজ বাংলাদেশে গুগলে ট্রেন্ডিং: {trends}
অর্ধেক রিল কোনো নিরাপদ ট্রেন্ড বা চলতি পপ-কালচারের সাথে মজা করে জুড়ে দাও — যেমন পাকিস্তানি/ইন্ডিয়ান ড্রামার নায়ক-নায়িকার
ডায়লগ স্টাইল, ক্রিকেট ম্যাচ, নতুন ফোন, ভাইরাল গান, শীত, পরীক্ষা, বিয়ের সিজন, নতুন মুভি — তারপর গল্পটা স্বাভাবিকভাবে কে তুমি-তে
নিয়ে এসো (যেমন "ড্রামার নায়কের মতো রোমান্টিক কাউকে খুঁজছো? কে তুমিতে আসো")। ইনস্টা/টিকটকে চলা ফরম্যাট ব্যবহার করো:
POV, "Nobody: / Me:", রেড ফ্ল্যাগ-গ্রিন ফ্ল্যাগ, এক্সপেক্টেশন ভার্সেস রিয়েলিটি, "ওই বন্ধুটা যে…"। মেয়েরা যেন রিলেট করে
শেয়ার/ট্যাগ করে — মেয়ের চরিত্রকে স্মার্ট ও প্রধান রাখো। রাজনীতি, মৃত্যু, দুর্ঘটনা, অপরাধ, ধর্ম, আসল মানুষের ব্যক্তিগত বিষয় নয়।

নিয়ম প্রতিটা রিলের জন্য:
- ৫ থেকে ৭টা scene, মোট ২০–২৮ সেকেন্ড। প্রতিটা "say" ছোট: ৪–১২ শব্দ, মুখে বলার মতো স্বাভাবিক বাংলা (ইংরেজি শব্দ বাংলা অক্ষরে লেখো, সংখ্যা কথায় লেখো)।
- প্রথম scene type "hook": প্রথম ২ সেকেন্ডে থামিয়ে দেওয়ার মতো কথা; "show" = ২–৫ শব্দের বড় লেখা।
- মাঝের scene type: "chat" (show = চ্যাটের বাবলে যাবে, ছোট), "feature" (show = ফিচারের নাম ২–৪ শব্দ, shot = {shots} থেকে একটা), "notice" (শুধু নিখোঁজ টপিকে; notice = {{"name": "মজার নাম", "lines": ["৩–৪টা মজার বর্ণনা, প্রতিটা ২–৫ শব্দ"]}}), বা "hook"।
- শেষ scene type "cta": say যেমন "এখনই ঢুকে পড়ো, কে তুমি ডট চ্যাট" ধরনের, প্রতিবার আলাদা করে।
- "say"-তে ব্র্যান্ডের নাম সবসময় বাংলা অক্ষরে: "কে তুমি" বা "কে তুমি ডট চ্যাট" — কখনো "ketumi" বা ইংরেজি অক্ষর না।
- m আর f পালা করে কথা বলবে, মাঝে মাঝে মজার টুইস্ট। ওরা অচেনা ছেলে-মেয়ে বা ক্রাশ: একে অপরকে কখনো "ভাই", "বোন", "দোস্ত" বলবে না; রোমান্টিক-ফ্লার্টি টোন।
- hook ছাড়াও অন্তত একটা chat বা feature বা notice scene রাখো, সব scene একই type না।
- "caption": ২ লাইনের ক্যাপশন, আকর্ষণীয়, ইমোজি ১–২টা, শুধু অচেনা-মানুষ/স্ট্রেঞ্জার টপিকের রিলে ইংরেজিতে "two strangers" কথাটা দাও (সব রিলে না), শেষে একটা কমেন্ট-প্রশ্ন আর "👉 ketumi.chat"।
- প্রথম দেড় সেকেন্ডেই স্ক্রল থামানো লাইন; শেষ লাইন এমন যাতে মানুষ কমেন্ট বা বন্ধুকে ট্যাগ করে।
- "tags": ৮টা হ্যাশট্যাগ (# সহ): ২টা বড় (#reels #viral ধরনের), ৪টা নিশ (প্রেম/ক্রাশ/আড্ডা/বাংলা মিম), ২টা আজকের ট্রেন্ড থেকে যদি রিলের সাথে মেলে।
- "title": ছোট ইংরেজি স্লাগ (a-z, -)।
- "yt_title": ইউটিউব Shorts টাইটেল, ৪০–৭০ অক্ষর, কৌতূহল জাগানো, বাংলা + ১টা জনপ্রিয় ইংরেজি সার্চ শব্দ (যেমন anonymous chat / stranger chat / crush / love), শেষে #shorts। ক্লিকবেইট মিথ্যা না।
- "yt_tags": ১০টা সার্চ কিওয়ার্ড (বাংলা আর ইংরেজি মিশিয়ে, # ছাড়া)।
এর আগের রিলগুলোর সাথে মিল রাখবে না: {recent}

শুধু JSON দাও: {{"reels":[{{"title":"","caption":"","tags":[],"yt_title":"","yt_tags":[],"scenes":[{{"type":"hook","spk":"f","say":"","show":""}}]}}]}}"""


# owner 20 Dec: some reels fully in ENGLISH (international / posh audience), and the trending keywords
# "two strangers" / "two strangers pd" — owner: only on SOME reels (stranger topics + ~30% random), not all — English, they trend on TikTok/IG
ALWAYS_TAGS = ["#twostrangers", "#twostrangerspd"]
PROMPT_EN = """You are a top viral TikTok/Reels script writer. Brand: "KeTumi" (ketumi.chat) — free website to chat with strangers anonymously, no app, no name.
Features: random stranger chat, group chat (code), spicy chat (18+), anonymous inbox link (friends send secret messages), anonymous wall, games (ludo, tic-tac-toe bets, match/mismatch quiz), "how well do you know me" quiz.
Audience: 18–25 smart, slightly posh young people (South Asia + international). Tone: witty, romantic, flirty, relatable, never cringe or vulgar, no politics/religion.
Two cartoon characters talk: "m" = boy, "f" = girl (strangers/crush — never "bro"/"sis").

Write {n} different reels, one per topic:
{topics}

Use formats that explode on TikTok For You: "two strangers" trend (two strangers, one "hi", unexpected chemistry), POV, "Nobody: / Me:",
red flag vs green flag, expectation vs reality, "tell me you're X without telling me", plot-twist ending. Today's trending searches: {trends}
The first 1.5 seconds must stop the scroll (a question, a bold claim, or a shocking line). End with a loop-able or comment-bait line.

Rules per reel:
- 5–7 scenes, total 18–26 seconds. Each "say" 4–12 words, natural spoken English.
- first scene type "hook"; "show" = 2–5 word big text.
- middle types: "chat" (show = short chat bubble), "feature" (show = 2–4 word feature name, shot = one of {shots}), or "hook".
- last scene type "cta": like "Go find your stranger, ketumi dot chat" — vary it.
- "caption": 1–2 catchy lines in English with 1–2 emoji, use the words "two strangers" only if the reel is about strangers meeting (not in every reel), end with "👉 ketumi.chat".
- "tags": 8 hashtags: #fyp + niche (#strangerchat #anonymouschat #crush #pov #relatable) + 1 trend if it fits.
- "title": short english slug (a-z, -). "yt_title": 40–70 chars, curiosity, ends with #shorts. "yt_tags": 10 search keywords.
Don't repeat these earlier reels: {recent}

JSON only: {{"reels":[{{"title":"","caption":"","tags":[],"yt_title":"","yt_tags":[],"scenes":[{{"type":"hook","spk":"f","say":"","show":""}}]}}]}}"""
TOPICS_EN = [
    "two strangers trend — one 'hi' at 2am turns into the best conversation of their life",
    "POV: you matched with a stranger who knows your favourite song",
    "red flag vs green flag — what a stranger says in the first message",
    "expectation vs reality: chatting with a stranger online",
    "anonymous inbox link — your crush sends a secret message, plot twist ending",
    "tic-tac-toe bet with a stranger: loser tells their real name",
    "match/mismatch quiz: two strangers find out they're 90% the same",
    "'how well do you know me' quiz — send it to your crush and see",
    "nobody: / me at 3am: looking for someone who gets my humour",
]


# owner 20 Dec: "real strangers" — most reels use real people (free Mixkit stock, commercial use OK, no key),
# split-screen girl/boy like the IG two-strangers trend. Clips are fetched at render time, never stored in the repo.
REAL = {"f": [39782, 39788, 39789, 43385, 51121, 51391, 51395, 51396, 4822, 39814, 43270, 49939],
        "m": [13168, 31413, 41167, 41168, 41174, 41175, 8741, 4837, 269, 10448]}
REAL_SHARE = float(os.environ.get("KT_REAL") or 0.65)


def real_clip(cid):
    out = PUB / "ketumi/real" / f"{cid}.mp4"
    if not out.exists():
        out.parent.mkdir(parents=True, exist_ok=True)
        for q in (720, 1080, 360):
            r = requests.get(f"https://assets.mixkit.co/videos/{cid}/{cid}-{q}.mp4", timeout=120, headers={"User-Agent": "Mozilla/5.0"})
            if r.status_code == 200 and len(r.content) > 50000:
                out.write_bytes(r.content); break
        else: raise RuntimeError(f"mixkit {cid}")
    return f"ketumi/real/{cid}.mp4"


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


def speakable(t):
    """KeTumi brand always spoken in Bangla: 'কে তুমি ডট চ্যাট' (owner: pronounce ketumi properly)"""
    t = re.sub(r"(?i)ke\s*tumi\s*(\.|ডট|dot)\s*(chat|চ্যাট)", "কে তুমি ডট চ্যাট", t)
    t = re.sub(r"(?i)ke\s*tumi", "কে তুমি", t)
    t = re.sub(r"(?i)\.chat\b", " ডট চ্যাট", t)
    t = re.sub(r"(?i)\bchat\b", "চ্যাট", t)
    return re.sub(r"\s+", " ", t).strip()


def clean_scene(s, lang="bn"):
    s["type"] = s.get("type") if s.get("type") in ("hook", "chat", "feature", "notice", "cta") else "hook"
    s["spk"] = "m" if s.get("spk") == "m" else "f"
    s["say"] = speakable(str(s.get("say", ""))) if lang == "bn" else str(s.get("say", "")).strip()
    if s["type"] == "feature":
        if s.get("shot") not in SHOTS:
            s["shot"] = next((v for k, v in FEATURE_SHOT.items() if k in (s.get("show", "") + s["say"])), "home")
    if s["type"] == "notice":
        n = s.get("notice") or {}
        s["notice"] = {"name": str(n.get("name") or "মনের মানুষ")[:22], "lines": [str(x)[:30] for x in (n.get("lines") or [])][:4]}
    return s


def gen(n, off=0, lang="bn"):
    st = recent()
    i0 = st.get("topic_en" if lang == "en" else "topic_i", 0)
    T = TOPICS_EN if lang == "en" else TOPICS
    topics = [T[(i0 + k) % len(T)] for k in range(n)]
    if os.environ.get("KT_TOPIC"):   # owner's one-off request, e.g. "two strangers" — fills every reel of this run
        want = [t.strip() for t in os.environ["KT_TOPIC"].split("|") if t.strip()]
        topics = [want[k % len(want)] for k in range(n)]
    try:
        tx = requests.get("https://trends.google.com/trending/rss?geo=BD", timeout=20).content.decode("utf-8", "ignore")
        tr = ", ".join(re.findall(r"<title>(.*?)</title>", tx)[1:21])
    except Exception: tr = "নেই"
    data = gemini((PROMPT_EN if lang == "en" else PROMPT).format(trends=tr, n=n, topics="\n".join(f"{k+1}. {t}" for k, t in enumerate(topics)), shots=", ".join(SHOTS), recent=", ".join(st["titles"][-30:]) or "নেই"))
    ids = []
    stamp = dt.datetime.now(dt.timezone.utc).strftime("%m%d%H")   # hour too: several runs a day must not reuse ids
    for k, r in enumerate(data.get("reels", [])[:n]):
        sc = [clean_scene(s, lang) for s in r.get("scenes", []) if str(s.get("say", "")).strip()]
        if len(sc) < 3: continue
        for x in sc[:-1]:
            if x["type"] == "cta": x["type"] = "hook"
        if sc[-1]["type"] != "cta": sc.append({"type": "cta", "spk": "f", "say": "Find your stranger, ketumi dot chat" if lang == "en" else "এখনই চলে আসো, কে তুমি ডট চ্যাট"})
        rid = f"{stamp}-{off + k:02d}{'e' if lang == 'en' else ''}-" + re.sub(r"[^a-z0-9-]", "", str(r.get("title", "reel")).lower())[:24]
        d = WORK / rid; d.mkdir(parents=True, exist_ok=True)
        spec = {"id": rid, "caption": r.get("caption", ""), "tags": list(dict.fromkeys((ALWAYS_TAGS if ("stranger" in (topics[k] + str(r.get("caption", ""))).lower() or random.random() < 0.3) else []) + ["#" + str(t).lstrip("#") for t in r.get("tags", [])]))[:9], "lang": lang, "yt_title": str(r.get("yt_title") or "")[:95], "yt_tags": [str(t)[:40] for t in (r.get("yt_tags") or [])][:12], "scenes": sc, "theme": random.randrange(4), "style": "real" if random.random() < REAL_SHARE else "cartoon"}
        (d / "spec.json").write_text(json.dumps(spec, ensure_ascii=False, indent=1), encoding="utf-8")
        ids.append(rid); st["titles"].append(r.get("title", ""))
    st["topic_en" if lang == "en" else "topic_i"] = (i0 + n) % len(T); st["titles"] = st["titles"][-60:]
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
        if not f.exists(): tts(speakable(s["say"]) if spec.get("lang", "bn") == "bn" else s["say"], s["spk"], f)
        a, sec = amp(f)
        s["audio"], s["amp"] = f"ketumi/d/{rid}/{i}.mp3", a
        s["dur"] = math.ceil(sec * 30) + (40 if s["type"] == "cta" else 9)
        if s["type"] == "cta": s["dur"] = max(s["dur"], 90)
    mus = sorted(p.name for p in (PUB / "ketumi/music").glob("*.mp3")) if (PUB / "ketumi/music").exists() else []
    props = {"id": rid, "lang": spec.get("lang", "bn"), "theme": spec.get("theme", 0), "music": f"ketumi/music/{random.choice(mus)}" if mus else "ketumi/music.mp3", "musicStart": 0 if mus else random.choice([0, 600, 1200, 1800]),
             "scenes": [{k: v for k, v in s.items()} for s in spec["scenes"]]}
    if spec.get("style") == "real":
        try: props["real"] = {w: [real_clip(c) for c in random.sample(REAL[w], 2)] for w in ("f", "m")}
        except Exception as e: print("REAL CLIP FAIL -> cartoon", rid, e)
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
    if "video_id" not in r: raise RuntimeError(f"fb start {str(r)[:300]}")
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


def upload_yt(rid, when):
    """YouTube Shorts on KeTumi.chat (@ketumichat). Token JSON in env KT_YT_TOKEN (aiubd OAuth app, production)."""
    from google.oauth2.credentials import Credentials
    from googleapiclient.discovery import build
    from googleapiclient.http import MediaFileUpload
    spec = json.loads((WORK / rid / "spec.json").read_text(encoding="utf-8"))
    y = build("youtube", "v3", credentials=Credentials.from_authorized_user_info(json.loads(os.environ["KT_YT_TOKEN"])), cache_discovery=False)
    title = spec.get("yt_title") or spec["scenes"][0].get("show") or "কে তুমি?"
    if "#shorts" not in title.lower(): title = (title[:85] + " #shorts")
    tags = ["কে তুমি", "ketumi", "ketumi chat", "anonymous chat", "stranger chat", "bangla shorts"] + spec.get("yt_tags", [])
    desc = (f"{spec.get('caption', '').strip()}\n\n🔗 ফ্রি, নাম ছাড়া আড্ডা: https://ketumi.chat\n\n"
            "কে তুমি? — অচেনা মানুষ, চেনা আড্ডা। নাম ছাড়া চ্যাট, গ্রুপ আড্ডা, নিজের সিক্রেট লিংকে নাম ছাড়া মেসেজ, গেম।\n\n"
            + " ".join(t if t.startswith("#") else "#" + t.replace(" ", "") for t in ["#কে_তুমি", "#ketumi", "#shorts"] + spec.get("tags", [])))
    status = {"privacyStatus": "public", "selfDeclaredMadeForKids": False}
    if when and when > time.time() + 900:
        status = {"privacyStatus": "private", "publishAt": dt.datetime.fromtimestamp(when, dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"), "selfDeclaredMadeForKids": False}
    body = {"snippet": {"title": title[:100], "description": desc[:4900], "tags": tags[:15], "categoryId": "24", "defaultLanguage": spec.get("lang", "bn"), "defaultAudioLanguage": spec.get("lang", "bn")}, "status": status}
    r = y.videos().insert(part="snippet,status", body=body, media_body=MediaFileUpload(str(WORK / rid / "reel.mp4"), mimetype="video/mp4", resumable=True)).execute()
    print("youtube", rid, r.get("id"), status.get("publishAt", "now"))


SCHED = Path(os.environ.get("KT_SCHED") or ROOT / "ketumi" / "schedule.json")
BD = dt.timezone(dt.timedelta(hours=6))
# per-day caps + BD hours (owner 2026-12-20: FB 6-7/day, YouTube 5/day), evening-heavy like the ad windows
PLAN = {"fb": [10.5, 12.5, 15.0, 17.0, 19.0, 20.5, 22.0], "yt": [11.0, 14.0, 17.5, 20.0, 21.5]}


def sched():
    try: return json.loads(SCHED.read_text(encoding="utf-8"))
    except Exception: return {"fb": [], "yt": []}


def next_slot(st, plat):
    """first free planned hour on the earliest day that is not full (>45 min ahead)"""
    now = dt.datetime.now(BD); taken = {dt.datetime.fromtimestamp(t, BD).strftime("%Y-%m-%d %H") for t in st[plat]}
    per_day = {}
    for t in st[plat]:
        d = dt.datetime.fromtimestamp(t, BD).date(); per_day[d] = per_day.get(d, 0) + 1
    day = now.date()
    for _ in range(60):
        if per_day.get(day, 0) < len(PLAN[plat]):
            for h in PLAN[plat]:
                t = dt.datetime(day.year, day.month, day.day, int(h), int((h % 1) * 60), tzinfo=BD) + dt.timedelta(minutes=random.randint(0, 14))
                if t > now + dt.timedelta(minutes=45) and t.strftime("%Y-%m-%d %H") not in taken:
                    return t.timestamp()
        day += dt.timedelta(days=1)
    raise RuntimeError("no slot")


def buffer_days(st, plat):
    return (max(st[plat] or [0]) - time.time()) / 86400


POOL = ROOT / "ketumi" / "pending"   # rendered reels waiting for a free FB / YT day (spec json in git, mp4 as release asset)
REL = "ketumi-pending"
FB_DAY, YT_DAY = len(PLAN["fb"]), len(PLAN["yt"])
FB_RUN, YT_RUN = int(os.environ.get("KT_FB_RUN", "12")), int(os.environ.get("KT_YT_RUN", "5"))   # API limits seen 20 Dec: FB ~20 reels/24h, YT 10 uploads/24h


def gh(*a, check=True):
    return subprocess.run(["gh", *a], capture_output=True, text=True, check=check)


def pool_add(rid):
    spec = json.loads((WORK / rid / "spec.json").read_text(encoding="utf-8"))
    spec.update(fb=False, yt=False, made=time.time())
    named = WORK / rid / f"{rid}.mp4"; named.write_bytes((WORK / rid / "reel.mp4").read_bytes())
    gh("release", "upload", REL, str(named), "--clobber"); named.unlink()
    POOL.mkdir(parents=True, exist_ok=True); (POOL / f"{rid}.json").write_text(json.dumps(spec, ensure_ascii=False), encoding="utf-8")


def pool_drop(rid):
    (POOL / f"{rid}.json").unlink(missing_ok=True); gh("release", "delete-asset", REL, f"{rid}.mp4", "-y", check=False)


def pool_fetch(rid):
    d = WORK / rid; d.mkdir(parents=True, exist_ok=True)
    spec = json.loads((POOL / f"{rid}.json").read_text(encoding="utf-8"))
    (d / "spec.json").write_text(json.dumps(spec, ensure_ascii=False), encoding="utf-8")
    if not (d / "reel.mp4").exists():
        gh("release", "download", REL, "-p", f"{rid}.mp4", "-D", str(d), "--clobber"); (d / f"{rid}.mp4").rename(d / "reel.mp4")
    return spec


def run(n):
    st = sched()
    if gh("release", "view", REL, check=False).returncode:
        gh("release", "create", REL, "--title", "KeTumi reels waiting for a slot", "--notes", "ketumi/daily.py pool", check=False)
    pool = sorted(p.stem for p in POOL.glob("*.json")) if POOL.exists() else []
    for rid in list(pool):   # YouTube takes fewer per day than FB; give up on reels waiting > 10 days
        if time.time() - json.loads((POOL / f"{rid}.json").read_text(encoding="utf-8")).get("made", time.time()) > 86400 * 10:
            pool_drop(rid); pool.remove(rid)
    ids = []
    fb_wait = sum(not json.loads((POOL / f"{r}.json").read_text(encoding="utf-8"))["fb"] for r in pool)
    if True:   # owner 20 Dec: fresh reels EVERY day (IG + TikTok want 8–10/day; FB backlog no longer blocks new ones)
        n_en = min(n, int(os.environ.get("KT_EN") or n // 3))   # owner: some reels fully in English
        for off in range(0, n - n_en, 6):
            try: ids += gen(min(6, n - n_en - off), off)
            except Exception as e: print("GEN FAIL", e)
        if n_en:
            try: ids += gen(n_en, 50, "en")
            except Exception as e: print("GEN EN FAIL", e)
        for rid in ids:
            try: voice(rid); render(rid); pool_add(rid); pool.append(rid)
            except Exception as e: print("FAIL", rid, e)
    if os.environ.get("KT_NO_UPLOAD"): return
    fb_n = yt_n = ig_n = 0
    ig_on = bool(os.environ.get("IG_TOKEN"))
    if ig_on:
        sys.path.insert(0, str(ROOT / "ketumi")); import ig as IGM
    for rid in sorted(pool, key=lambda r: json.loads((POOL / f"{r}.json").read_text(encoding="utf-8")).get("made", 0), reverse=True):   # newest (most on-trend) first
        spec = json.loads((POOL / f"{rid}.json").read_text(encoding="utf-8"))
        want_fb = not spec["fb"] and fb_n < FB_RUN and buffer_days(st, "fb") < 4
        want_yt = not spec["yt"] and bool(os.environ.get("KT_YT_TOKEN")) and yt_n < YT_RUN and buffer_days(st, "yt") < 4
        want_ig = ig_on and not spec.get("ig") and ig_n < 8 and IGM.buffer_days("reel") < 3
        if not (want_fb or want_yt or want_ig): continue
        try: pool_fetch(rid)
        except Exception as e: print("FETCH FAIL", rid, e); continue
        if want_fb:
            try: t = next_slot(st, "fb"); upload(rid, t); st["fb"].append(t); spec["fb"] = True; fb_n += 1
            except Exception as e: print("UPLOAD FAIL", rid, e); fb_n = FB_RUN
        if want_yt:
            try: t = next_slot(st, "yt"); upload_yt(rid, t); st["yt"].append(t); spec["yt"] = True; yt_n += 1
            except Exception as e: print("YT FAIL", rid, str(e)[:200]); yt_n = YT_RUN
        if want_ig:
            try:
                tags = " ".join(dict.fromkeys(["#" + t.lstrip("#") for t in spec.get("tags", [])] + IGM.TAGS_BN.split()))
                cap = f"{spec.get('caption', '').strip()}\n.\nketumi.chat 🔗 link in bio\n.\n{tags}"
                soon = time.time() + 600 + 1500 * ig_n if (os.environ.get("KT_IG_NOW") and rid in ids) else None   # owner: post right away
                IGM.queue_add("reel", IGM.asset(WORK / rid / "reel.mp4", f"r-{rid}.mp4"), cap, rid, soon); spec["ig"] = True; ig_n += 1
            except Exception as e: print("IG Q FAIL", rid, e)
        if spec["fb"] and spec["yt"] and (spec.get("ig") or not ig_on):
            pool_drop(rid)
        else:
            (POOL / f"{rid}.json").write_text(json.dumps(spec, ensure_ascii=False), encoding="utf-8")
        cut = time.time() - 86400 * 3
        st = {k: sorted(x for x in v if x > cut) for k, v in st.items()}
        SCHED.write_text(json.dumps(st), encoding="utf-8")
    left = sorted(p.stem for p in POOL.glob("*.json")) if POOL.exists() else []
    print("pool", len(left), "| fb waiting", sum(not json.loads((POOL / f"{r}.json").read_text(encoding="utf-8"))["fb"] for r in left),
          "| yt waiting", sum(not json.loads((POOL / f"{r}.json").read_text(encoding="utf-8"))["yt"] for r in left))
    for k in st: print("queued", k, len([x for x in st[k] if x > time.time()]), "until", dt.datetime.fromtimestamp(max(st[k] or [time.time()]), BD).strftime("%d %b %H:%M"))


if __name__ == "__main__":
    cmd, args = sys.argv[1], sys.argv[2:]
    if cmd == "gen": gen(int(args[0]))
    elif cmd == "voice": [voice(a) for a in args]
    elif cmd == "render": [render(a) for a in args]
    elif cmd == "upload": upload(args[0], float(args[1]) if len(args) > 1 else 0)
    elif cmd == "run": run(int(args[0]))
    elif cmd == "yt": upload_yt(args[0], float(args[1]) if len(args) > 1 else 0)
