"""KeTumi Instagram autopilot (@ketumichat, IG id 17841451388574304) — runs in Dreamint99/aiu-render.

  python ketumi/ig.py posters N   make N poster/meme stills (Gemini text → Remotion KTPoster) and queue them
  python ketumi/ig.py publish     publish every queued item whose time has come (hourly Action)

Queue: ketumi/ig_queue.json  [{id, kind: image|reel, url, caption, t, done?}] — media as assets of release
"ketumi-ig" (public URLs, IG fetches them). Reels are queued by ketumi/daily.py (same Bangla reels as FB).
IG API has no scheduling → the hourly publisher posts due items. Owner 2026-12-20: 6-7 reels + 4-5 posters/day,
posters mostly English, some Bangla.
"""
import datetime as dt, json, os, random, subprocess, sys, time
from pathlib import Path
import requests

ROOT = Path(os.environ.get("KT_ROOT") or Path.cwd())
WORK = ROOT / "ketumi_work" / "ig"
Q = ROOT / "ketumi" / "ig_queue.json"
RECENT = ROOT / "ketumi" / "ig_recent.json"
DONE = ROOT / "ketumi" / "ig_done.json"
REL = "ketumi-ig"
REPO = os.environ.get("GITHUB_REPOSITORY", "Dreamint99/aiu-render")
IG = "17841451388574304"
G = "https://graph.facebook.com/v23.0"
BD = dt.timezone(dt.timedelta(hours=6))
HOURS = {"reel": [10.75, 12.75, 15.25, 17.25, 19.25, 20.75, 22.25], "image": [9.5, 13.25, 16.25, 18.5, 21.25]}
SHOTS = ["home", "games", "box", "wall", "how", "me", "lost"]

TAGS_EN = "#ketumi #strangerchat #anonymouschat #talktostrangers #chatwithstrangers #bangladesh #dhaka #genz #relatable #memes #latenightthoughts #singlelife #crush #textingstories #viral #explorepage #reelsbd #bdmemes"
TAGS_BN = "#কে_তুমি #ketumi #বাংলামিম #আড্ডা #ক্রাশ #সিঙ্গেল #রাতজাগা #bangladesh #dhaka #bdmemes #banglamemes #strangerchat #anonymouschat #viral #explorepage"

PROMPT = """You are the social media lead of "KeTumi" (ketumi.chat, Bangla brand name "কে তুমি?") — a free anonymous
stranger-chat website for young Bangladeshis (18-25): no name, no sign-up, no app. Features:
1) random 1-to-1 chat with a stranger  2) group adda rooms, incl. "ঝাল আড্ডা" (spicy, 18+ vibe, flirty but not explicit)
3) mini games with strangers (ludo-style, truth or dare, quizzes)  4) secret link: share your link, friends/crush send you
anonymous messages (secret inbox)  5) anonymous wall/confessions  6) "কে আমি?" personality fun  7) নিখোঁজ (missing-person
style funny posters).
Today's trending searches in Bangladesh (Google Trends): {trends}
Tie 1-2 posts to a SAFE trend (cricket, a new phone, a song, a festival, weather, exams, a movie) in a fun way linked to
chatting/crush/adda — skip politics, deaths, crime, disasters, religion and real people's private lives.
Use formats that are trending on Instagram right now: "POV:", "Nobody: / Me:", "Tell me ___ without telling me",
"Red flag 🚩 / Green flag 💚", "Me vs ___", "Things that just hit different", "Rate this ___ 1-10", "Is it just me or…",
"That one friend who…", "Expectation vs reality". Every caption must invite comments (question, A/B, tag a friend).
Write {n} Instagram posts (single images 4:5). Instagram-native, witty, relatable Gen-Z humour, NOT cringe, NOT salesy.
Mix layouts: quote, chat, meme, missing, thisor, feature (each at most twice). {bn} of them in Bangla (Dhaka colloquial,
Bangla script), the rest in English. Brand name in English text = "KeTumi"/"ketumi.chat"; in Bangla text = "কে তুমি".
No politics, religion, real people, or explicit content. Do not repeat these recent titles: {recent}
Return JSON list; each item:
{{"kind": "...", "lang": "en"|"bn", "title": "...", "sub": "...", "rows": [{{"k":"Nobody:","v":"..."}}] (meme only, 2-4),
"msgs": [{{"me": false, "t": "..."}}] (chat only, 4-6 short bubbles), "a": "...", "b": "..." (thisor only),
"lines": ["..."] (missing: 3-4 funny details; feature: 3 short benefits), "shot": one of {shots} (feature only),
"who": "m"|"f", "caption": "IG caption: hook line, 1-3 short lines, a question or CTA to comment/share/tag a friend,
end with 'ketumi.chat 🔗 link in bio'", "tags": ["8 extra niche hashtags without #"]}}
HARD length limits (text must fit the poster): title ≤ 60 chars (missing: ≤ 20 chars, it is the missing "name");
meme: 2-3 rows, each k ≤ 16 chars and v ≤ 38 chars; chat bubbles ≤ 42 chars; missing lines ≤ 28 chars each, max 4;
thisor a/b ≤ 34 chars; feature lines ≤ 30 chars. Wrap 1-2 key words of the title in *stars* (not in missing).
Chat partners are strangers or flirting — never call each other ভাই/বোন/bro/sis/dost."""


def gemini(prompt):
    key = os.environ["GEMINI_KEY"]
    for model in ("gemini-3.5-flash", "gemini-3.5-flash-lite", "gemini-3.5-flash"):
        for t in range(3):
            try:
                r = requests.post(f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={key}",
                                  json={"contents": [{"parts": [{"text": prompt}]}], "generationConfig": {"temperature": 1.0, "responseMimeType": "application/json"}}, timeout=180)
                if r.status_code == 200:
                    return json.loads(r.json()["candidates"][0]["content"]["parts"][0]["text"])
                print("gemini", model, r.status_code, r.text[:200])
            except Exception as e:
                print("gemini err", model, e)
            time.sleep(6 * (t + 1))
    raise RuntimeError("gemini failed")


def qa(jpg):
    """Gemini Vision layout check (owner 20 Dec: check layouts carefully). True = clean."""
    import base64
    q = ("You are a strict graphic-design QA. Look at this Instagram poster. Answer JSON {\"ok\": true|false, \"why\": \"...\"}. "
         "ok=false if ANY text overlaps other text, a stamp/sticker/character covers text, text is cut off or runs outside its box, "
         "text is too small to read on a phone, or there are broken/garbled letters. Small decorative overlaps that cover no text are fine.")
    body = {"contents": [{"parts": [{"text": q}, {"inline_data": {"mime_type": "image/jpeg", "data": base64.b64encode(jpg.read_bytes()).decode()}}]}],
            "generationConfig": {"temperature": 0, "responseMimeType": "application/json"}}
    for model in ("gemini-3.5-flash", "gemini-3.5-flash-lite"):
        try:
            r = requests.post(f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={os.environ['GEMINI_KEY']}", json=body, timeout=120)
            if r.status_code == 200:
                v = json.loads(r.json()["candidates"][0]["content"]["parts"][0]["text"])
                print("qa", jpg.name, v); return bool(v.get("ok"))
        except Exception as e: print("qa err", e)
    return True   # QA unavailable → do not block


def trends():
    """today's Google Trends (Bangladesh) — free RSS, used as optional hooks"""
    try:
        import re as _re
        x = requests.get("https://trends.google.com/trending/rss?geo=BD", timeout=20).content.decode("utf-8", "ignore")
        return [t for t in _re.findall(r"<title>(.*?)</title>", x)[1:21]]
    except Exception as e:
        print("trends err", e); return []


def load(p, d):
    try: return json.loads(p.read_text(encoding="utf-8"))
    except Exception: return d


def save(p, v):
    p.parent.mkdir(parents=True, exist_ok=True); p.write_text(json.dumps(v, ensure_ascii=False, indent=0), encoding="utf-8")


def gh(*a, check=True):
    return subprocess.run(["gh", *a], capture_output=True, text=True, check=check)


def asset(path, name):
    """upload to release ketumi-ig → public download URL"""
    if gh("release", "view", REL, check=False).returncode:
        gh("release", "create", REL, "--title", "KeTumi Instagram media", "--notes", "ketumi/ig.py queue", check=False)
    named = path.parent / name
    if named != path: named.write_bytes(path.read_bytes())
    gh("release", "upload", REL, str(named), "--clobber")
    return f"https://github.com/{REPO}/releases/download/{REL}/{name}"


def next_slot(q, kind):
    now = dt.datetime.now(BD)
    taken = {dt.datetime.fromtimestamp(i["t"], BD).strftime("%Y-%m-%d %H") for i in q if i["kind"] == kind}
    day = now.date()
    for _ in range(60):
        for h in HOURS[kind]:
            t = dt.datetime(day.year, day.month, day.day, int(h), int(round((h % 1) * 60)), tzinfo=BD) + dt.timedelta(minutes=random.randint(0, 12))
            if t > now + dt.timedelta(minutes=30) and t.strftime("%Y-%m-%d %H") not in taken:
                return t.timestamp()
        day += dt.timedelta(days=1)
    raise RuntimeError("no slot")


def queue_add(kind, url, caption, rid, t=None):
    q = load(Q, [])
    t = t or next_slot(q, kind)
    q.append({"id": rid, "kind": kind, "url": url, "caption": caption[:2150], "t": t})
    save(Q, q)
    print("ig queued", kind, rid, dt.datetime.fromtimestamp(t, BD).strftime("%d %b %H:%M"))
    return t


def buffer_days(kind):
    q = [i for i in load(Q, []) if i["kind"] == kind]
    return (max([i["t"] for i in q] or [0]) - time.time()) / 86400


def posters(n):
    if buffer_days("image") > 2 and not os.environ.get("KT_FORCE"):
        print("ig posters buffer full"); return
    rec = load(RECENT, {"titles": []})
    want, n = n, n + 3   # make spares: posters failing the layout QA are dropped
    items = gemini(PROMPT.format(trends=json.dumps(trends(), ensure_ascii=False), n=n, bn=max(1, round(n * 0.3)), recent=json.dumps(rec["titles"][-40:], ensure_ascii=False), shots=SHOTS))
    stamp = dt.datetime.now(BD).strftime("%m%d%H")
    WORK.mkdir(parents=True, exist_ok=True)
    ok_n = 0
    for k, p in enumerate(items[:n]):
        if ok_n >= want: break
        try:
            p.setdefault("theme", random.randint(0, 4)); p["theme"] = int(p["theme"]) % 5
            cut = lambda t, n: t if len(t) <= n else t[:n - 1].rsplit(" ", 1)[0] + "…"
            p["title"] = cut(p.get("title", ""), 20 if p.get("kind") == "missing" else 64)
            p["lines"] = [cut(x, 32) for x in p.get("lines", [])][:4]
            p["rows"] = [{"k": cut(r.get("k", ""), 18), "v": cut(r.get("v", ""), 42)} for r in p.get("rows", [])][:3]
            p["msgs"] = [dict(m, t=cut(m.get("t", ""), 48)) for m in p.get("msgs", [])][:6]
            if p.get("shot") not in SHOTS: p["shot"] = random.choice(SHOTS)
            rid = f"p{stamp}-{k}"
            props = WORK / f"{rid}.json"; props.write_text(json.dumps(p, ensure_ascii=False), encoding="utf-8")
            png, jpg = WORK / f"{rid}.png", WORK / f"{rid}.jpg"
            subprocess.run(["npx", "remotion", "still", "src/ketumi/cloud.ts", "KTPoster", str(png), f"--props={props}", "--log=error"], check=True, cwd=ROOT)
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(png), "-q:v", "2", str(jpg)], check=True)
            if not qa(jpg): print("QA REJECT", rid); continue
            ok_n += 1
            base = TAGS_BN if p.get("lang") == "bn" else TAGS_EN
            tags = " ".join(list(dict.fromkeys(base.split()[:12] + ["#" + t.lstrip("#").replace(" ", "") for t in p.get("tags", [])]))[:20])
            cap = f"{p.get('caption', '').strip()}\n.\n.\n{tags}"
            queue_add("image", asset(jpg, f"{rid}.jpg"), cap, rid)
            rec["titles"].append(p.get("title", ""))
        except Exception as e:
            print("POSTER FAIL", k, e)
    rec["titles"] = rec["titles"][-80:]; save(RECENT, rec)


def wait_ready(cid, tok, tries=40):
    for _ in range(tries):
        r = requests.get(f"{G}/{cid}", params={"fields": "status_code,status", "access_token": tok}, timeout=30).json()
        if r.get("status_code") == "FINISHED": return True
        if r.get("status_code") in ("ERROR", "EXPIRED"): raise RuntimeError(f"container {r}")
        time.sleep(15)
    raise RuntimeError("container timeout")


def publish():
    """hourly: posts due items. Writes ONLY ig_done.json (queue is owned by the nightly job → no git conflicts)."""
    tok = os.environ["IG_TOKEN"]
    q = load(Q, []); done = load(DONE, {}); now = time.time(); n = 0
    for i in sorted(q, key=lambda x: x["t"]):
        st = done.get(i["id"] + i["kind"], {})
        if st.get("media") or i["t"] > now or st.get("fails", 0) >= 3: continue
        if n >= 4: break   # never burst: at most 4 per hourly run
        try:
            d = {"caption": i["caption"], "access_token": tok}
            if i["kind"] == "reel": d.update(media_type="REELS", video_url=i["url"], share_to_feed="true")
            else: d.update(image_url=i["url"])
            r = requests.post(f"{G}/{IG}/media", data=d, timeout=120).json()
            if "id" not in r: raise RuntimeError(str(r)[:300])
            wait_ready(r["id"], tok)
            p = requests.post(f"{G}/{IG}/media_publish", data={"creation_id": r["id"], "access_token": tok}, timeout=120).json()
            if "id" not in p: raise RuntimeError(str(p)[:300])
            st = {"media": p["id"], "at": int(time.time())}; n += 1
            print("ig published", i["kind"], i["id"], p["id"])
            gh("release", "delete-asset", REL, i["url"].rsplit("/", 1)[1], "-y", check=False)
        except Exception as e:
            st["fails"] = st.get("fails", 0) + 1; print("IG FAIL", i["id"], e)
        done[i["id"] + i["kind"]] = st
        save(DONE, done)


def tidy():
    """nightly (Actions): drop queue items older than 3 days and delete their media asset. The publisher runs on the
    orbit VPS (/srv/ketumi-social/ig_publish.py) and keeps its own done-state, so it never writes to git."""
    cut = time.time() - 86400 * 3; keep = []
    for i in load(Q, []):
        if i["t"] < cut: gh("release", "delete-asset", REL, i["url"].rsplit("/", 1)[1], "-y", check=False)
        else: keep.append(i)
    save(Q, keep)


if __name__ == "__main__":
    {"posters": lambda: posters(int(sys.argv[2]) if len(sys.argv) > 2 else 5), "publish": publish, "tidy": tidy}[sys.argv[1]]()
