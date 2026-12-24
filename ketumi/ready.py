"""One-off: posts ready-made reels (release "ketumi-pending", specs in ketumi/ready/*.json) at the times written in each spec.
Uses the same upload code as daily.py / ig.py. Each spec: {caption, tags, yt_title, yt_tags, when: unix time, fb, yt, ig}."""
import importlib.util, json, os, sys, time
from pathlib import Path
ROOT = Path(os.environ["KT_ROOT"]); sys.path.insert(0, str(ROOT / "ketumi"))
import daily as D, ig as IGM
bad = 0; st = D.sched()
for f in sorted((ROOT / "ketumi" / "ready").glob("*.json")):
    s = json.loads(f.read_text(encoding="utf-8")); rid = f.stem
    if s.get("fb") and s.get("yt") and s.get("ig"): continue
    d = D.WORK / rid; d.mkdir(parents=True, exist_ok=True); (d / "spec.json").write_text(json.dumps(s, ensure_ascii=False), encoding="utf-8")
    D.gh("release", "download", D.REL, "-p", f"{rid}.mp4", "-D", str(d), "--clobber"); (d / f"{rid}.mp4").rename(d / "reel.mp4")
    def go(k, fn):
        global bad
        if s.get(k): return
        try: fn(); s[k] = True
        except Exception as e: bad += 1; print("FAIL", k, rid, str(e)[:300])
        f.write_text(json.dumps(s, ensure_ascii=False, indent=1), encoding="utf-8")
    def fb():
        r = D.upload(rid, s["when"])
        if not r.get("success"): raise RuntimeError(str(r)[:200])
        st["fb"].append(max(s["when"], time.time()))
    def ig():
        tags = " ".join(dict.fromkeys(["#" + t.lstrip("#") for t in s["tags"]] + IGM.TAGS_BN.split()[:10]))
        IGM.queue_add("reel", IGM.asset(d / "reel.mp4", f"r-{rid}.mp4"), f"{s['caption'].strip()}\n.\nketumi.chat 🔗 link in bio\n.\n{tags}", rid, max(s["when"], time.time()))
    go("fb", fb); go("yt", lambda: (D.upload_yt(rid, s["when"]), st["yt"].append(max(s["when"], time.time())))); go("ig", ig)
D.SCHED.write_text(json.dumps({k: sorted(v) for k, v in st.items()}), encoding="utf-8")
sys.exit(1 if bad else 0)
