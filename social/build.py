"""AI University social autopilot — video builder (GitHub Actions, workflow social.yml).

social/builds.json (written on the owner's PC by ai-university/deploy/social/plan.py) lists videos the YouTube/Facebook uploader
(Dreamint99/yt-autopilot on the VPS) will need: course promos and 10–20 min compilations of FREE-PREVIEW lessons. Parts are public
HLS playlists on aiuniversitybd.com and intro/end card images (release "social-cards"). Each video is built a day or two before its
slot, put on release "social" of this repo (public: only free content), and deleted when its "until" date has passed.
social/built.json = keys already built (never rebuilt).
"""
import datetime as dt, json, os, re, subprocess, sys, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent
REPO = os.environ.get("GITHUB_REPOSITORY", "Dreamint99/aiu-render")
TODAY = (dt.datetime.now(dt.timezone.utc) + dt.timedelta(hours=6)).date()
MAX = int(os.environ.get("MAX_BUILDS", "8"))
W = Path("work")


def sh(*a, **k):
    print("+", " ".join(str(x) for x in a)[:300], flush=True)
    return subprocess.run([str(x) for x in a], check=True, text=True, **k)


def gh_json(*a):
    return json.loads(subprocess.run(["gh", *a], check=True, text=True, capture_output=True).stdout or "null")


def assets(tag):
    try:
        return {x["name"]: x for x in gh_json("release", "view", tag, "-R", REPO, "--json", "assets", "-q", ".assets")}
    except subprocess.CalledProcessError:
        return {}


def best_variant(master):
    if not master.endswith(".m3u8"):
        return master
    m = urllib.request.urlopen(urllib.request.Request(master, headers={"User-Agent": "Lavf/60"}), timeout=60).read().decode("utf-8", "replace")
    v = max(((int(w) * int(h), u) for w, h, u in re.findall(r"RESOLUTION=(\d+)x(\d+).*\n(\S+)", m)), default=None)
    return master.rsplit("/", 1)[0] + "/" + v[1] if v else master


ENC = ["-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p", "-r", "30", "-g", "60",
       "-c:a", "aac", "-b:a", "160k", "-ar", "48000", "-ac", "2"]
FIT = "scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2,setsar=1"


def vshort(b, d, out):
    """9:16 Short: a cut of a free lesson (16:9) in the middle of a 1080×1920 frame + the brand overlay PNG (transparent window)"""
    v = b["vshort"]
    sh("gh", "release", "download", "social-cards", "-R", REPO, "-p", v["card"], "-D", d, "--clobber")
    fade = max(0.0, float(v["dur"]) - 0.6)
    sh("ffmpeg", "-y", "-v", "error", "-user_agent", "Lavf/60", "-ss", str(v.get("start", 0)), "-t", str(v["dur"]), "-i", best_variant(v["hls"]),
       "-i", d / v["card"], "-filter_complex",
       "[0:v]scale=1080:608:force_original_aspect_ratio=decrease,pad=1080:608:(ow-iw)/2:(oh-ih)/2,setsar=1[m];"
       "color=c=0x14151B:s=1080x1920:r=30[bg];[bg][m]overlay=0:656:shortest=1[x];[x][1:v]overlay=0:0,"
       f"fade=t=in:st=0:d=0.3,fade=t=out:st={fade}:d=0.6[v];[0:a]afade=t=out:st={fade}:d=0.6[a]",
       "-map", "[v]", "-map", "[a]", *ENC, "-movflags", "+faststart", out)
    return out


def build(b):
    d = W / b["key"]
    d.mkdir(parents=True, exist_ok=True)
    out = W / b["file"]
    if b.get("vshort"):
        return vshort(b, d, out)
    parts = b["parts"]
    if len(parts) == 1 and parts[0].get("hls"):  # a promo: copy as it is
        sh("ffmpeg", "-y", "-v", "error", "-user_agent", "Lavf/60", "-i", best_variant(parts[0]["hls"]), "-c", "copy", "-bsf:a", "aac_adtstoasc",
           "-movflags", "+faststart", out)
        return out
    files = []
    for n, p in enumerate(parts):
        f = d / f"{n:02d}.mp4"
        if p.get("card"):
            sh("gh", "release", "download", "social-cards", "-R", REPO, "-p", p["card"], "-D", d, "--clobber")
            sh("ffmpeg", "-y", "-v", "error", "-loop", "1", "-framerate", "30", "-t", p["secs"], "-i", d / p["card"],
               "-f", "lavfi", "-t", p["secs"], "-i", "anullsrc=r=48000:cl=stereo",
               "-vf", FIT + ",fade=t=in:st=0:d=0.4,fade=t=out:st=" + str(p["secs"] - 0.4) + ":d=0.4", *ENC, "-shortest", f)
        else:
            sh("ffmpeg", "-y", "-v", "error", "-user_agent", "Lavf/60", "-i", best_variant(p["hls"]), "-vf", FIT, *ENC, f)
        files.append(f)
    lst = d / "list.txt"
    lst.write_text("".join(f"file '{f.resolve().as_posix()}'\n" for f in files))
    sh("ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", "-movflags", "+faststart", out)
    return out


def main():
    builds = json.loads((ROOT / "builds.json").read_text(encoding="utf-8")) if (ROOT / "builds.json").exists() else []
    built_p = ROOT / "built.json"
    built = json.loads(built_p.read_text(encoding="utf-8")) if built_p.exists() else {}
    have = assets("social")
    todo = [b for b in builds if b["key"] not in built and dt.date.fromisoformat(b["need"]) <= TODAY + dt.timedelta(days=1)]
    todo = [b for b in sorted(todo, key=lambda b: b["need"]) if dt.date.fromisoformat(b["until"]) >= TODAY][:MAX]
    print(f"{len(todo)} to build ({len(builds)} planned, {len(built)} built)")
    errors = []
    for b in todo:
        try:
            if b["file"] not in have:
                f = build(b)
                dur = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(f)], capture_output=True, text=True).stdout.strip()
                sh("gh", "release", "upload", "social", f, "-R", REPO, "--clobber")
                print(f"built {b['key']} {float(dur or 0) / 60:.1f} min", flush=True)
            built[b["key"]] = TODAY.isoformat()
            built_p.write_text(json.dumps(built, indent=1), encoding="utf-8")
            for p in b.get("parts", []) + ([b["vshort"]] if b.get("vshort") else []):  # cards are not needed any more
                if p.get("card"):
                    subprocess.run(["gh", "release", "delete-asset", "social-cards", p["card"], "-R", REPO, "-y"], capture_output=True)
        except Exception as e:
            errors.append(f"{b['key']}: {e}")
            print("FAILED", b["key"], e, flush=True)
        finally:
            subprocess.run(["rm", "-rf", str(W)])
    # free the release: a video is deleted 3 days after its last slot
    until = {b["file"]: b["until"] for b in builds}
    for name in assets("social"):
        if name in until and dt.date.fromisoformat(until[name]) < TODAY:
            subprocess.run(["gh", "release", "delete-asset", "social", name, "-R", REPO, "-y"])
            print("deleted old", name)
    if errors:
        sys.exit("\n".join(errors))


if __name__ == "__main__":
    main()
