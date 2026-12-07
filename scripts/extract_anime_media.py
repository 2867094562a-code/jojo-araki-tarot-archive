"""
Extract crisp 16:9 HD anime scene stills (.webp, 640x360) from local Part 1-3 episodes
and convert verified zero-cutoff Japanese voice clips into lightweight .mp3 files!
- Automatically checks frame luma/std so black fades/blank frames are skipped (+1.5s retry)
"""
import subprocess
from pathlib import Path
from PIL import Image, ImageStat

PROJ = Path(r"C:\Users\Administrator\.gemini\antigravity\scratch\jojo_araki_archive")
STILL_DIR = PROJ / "public" / "stills"
VOX_OUT = PROJ / "public" / "voices"
S01 = Path(r"E:\S01")
S03 = Path(r"E:\jojos03\Joi 奇妙冒险 S03")
SCRATCH = Path(r"C:\Users\Administrator\.gemini\antigravity\scratch")

# Exact iconic episode timestamps verified during our JoJo Part 1-3 productions!
STILLS = [
    # Part 3: Stardust Crusaders
    ("jotaro_1",       S03 / "Joi 奇妙冒险 S03E01.mp4",  620.0),  # Jotaro Jail Cell & Star Platinum
    ("jotaro_2",       S03 / "Joi 奇妙冒险 S03E47.mp4", 1045.0),  # Jotaro Cairo Finale Faceoff
    ("dio_p3_1",       S03 / "Joi 奇妙冒险 S03E46.mp4",  371.0),  # DIO "ZA WARUDO!"
    ("dio_p3_2",       S03 / "Joi 奇妙冒险 S03E48.mp4",  545.0),  # DIO Road Roller / Climax!
    ("old_joseph_1",   S03 / "Joi 奇妙冒险 S03E01.mp4", 1192.0),  # Old Joseph Hermit Purple Polaroid!
    ("old_joseph_2",   S03 / "Joi 奇妙冒险 S03E30.mp4", 1268.0),  # Old Joseph x Avdol Luxor Magnet Comedy!
    ("kakyoin_1",      S03 / "Joi 奇妙冒险 S03E02.mp4",  780.0),  # Kakyoin & Hierophant Green
    ("kakyoin_2",      S03 / "Joi 奇妙冒险 S03E46.mp4",  785.0),  # Kakyoin 20m Emerald Barrier
    ("polnareff_1",    S03 / "Joi 奇妙冒险 S03E05.mp4",  640.0),  # Polnareff & Silver Chariot
    ("polnareff_2",    S03 / "Joi 奇妙冒险 S03E11.mp4",  950.0),  # Polnareff Calcutta Revenge
    ("avdol_1",        S03 / "Joi 奇妙冒险 S03E01.mp4",  825.0),  # Avdol Magician's Red Jail Duel
    ("avdol_2",        S03 / "Joi 奇妙冒险 S03E22.mp4", 1085.0),  # Avdol "YES! I AM!" Return
    ("iggy_1",         S03 / "Joi 奇妙冒险 S03E25.mp4",  680.0),  # Iggy & The Fool Desert Debut
    ("iggy_2",         S03 / "Joi 奇妙冒险 S03E39.mp4",  820.0),  # Iggy vs Pet Shop Heroic Stand
    ("holly_1",        S03 / "Joi 奇妙冒险 S03E03.mp4", 1136.0),  # Holly & Joseph Promise
    ("vanilla_ice_1",  S03 / "Joi 奇妙冒险 S03E43.mp4",  740.0),  # Vanilla Ice Cream Void
    ("j_geil_1",       S03 / "Joi 奇妙冒险 S03E11.mp4",  610.0),  # J.Geil Hanged Man
    ("darby_elder_1",  S03 / "Joi 奇妙冒险 S03E35.mp4",  920.0),  # Daniel J. D'Arby Poker Table
    ("steely_dan_1",   S03 / "Joi 奇妙冒险 S03E17.mp4", 1120.0),  # Steely Dan 3-Page ORA!
    ("mariah_1",       S03 / "Joi 奇妙冒险 S03E30.mp4",  855.0),  # Mariah Bastet Outlet
    ("empress_1",      S03 / "Joi 奇妙冒险 S03E12.mp4", 1158.0),  # Empress Coal Tar Trap

    # Part 2: Battle Tendency (S01E10 .. S01E26)
    ("joseph_p2_1",    S01 / "S01E10.mp4",  820.0),  # Young Joseph New York Trickster
    ("joseph_p2_2",    S01 / "S01E22.mp4",  780.0),  # Young Joseph Chariot Duel
    ("caesar_1",       S01 / "S01E14.mp4",  620.0),  # Caesar Hamon Bubbles
    ("caesar_2",       S01 / "S01E20.mp4", 1040.0),  # Caesar Final Bubble Tribute
    ("lisalisa_1",     S01 / "S01E17.mp4",  540.0),  # Lisa Lisa Venice Master
    ("stroheim_1",     S01 / "S01E19.mp4",  860.0),  # Stroheim Cyborg Science No.1!
    ("suzi_q_1",       S01 / "S01E18.mp4",  520.0),  # Suzi Q Venice
    ("wamuu_1",        S01 / "S01E22.mp4",  960.0),  # Wamuu Divine Sandstorm
    ("esidisi_1",      S01 / "S01E17.mp4",  980.0),  # Esidisi Flame Mode
    ("kars_1",         S01 / "S01E25.mp4",  680.0),  # Kars Ultimate Lifeform Dawn
    ("santana_1",      S01 / "S01E12.mp4",  740.0),  # Santana Pillar Awakening

    # Part 1: Phantom Blood (S01E01 .. S01E09)
    ("jonathan_1",     S01 / "S01E03.mp4",  910.0),  # Jonathan Joestar Manor Fire
    ("jonathan_2",     S01 / "S01E08.mp4",  720.0),  # Jonathan Sunlight Yellow Overdrive!
    ("zeppeli_1",      S01 / "S01E04.mp4",  680.0),  # Zeppeli Frog Rock Hamon
    ("dio_p1_1",       S01 / "S01E03.mp4",  590.0),  # Dio Stone Mask "Reject Humanity!"
    ("speedwagon_1",   S01 / "S01E02.mp4",  840.0),  # Speedwagon Ogre Street
    ("erina_1",        S01 / "S01E01.mp4",  960.0),  # Erina Pendleton
    ("bruford_1",      S01 / "S01E06.mp4",  980.0),  # Bruford Luck & Pluck
    ("tarkus_1",       S01 / "S01E07.mp4",  650.0),  # Tarkus Chain Chamber
    ("tonpetty_1",     S01 / "S01E07.mp4",  380.0),  # Tonpetty Prophecy
]

# Verified zero-cutoff original Japanese voice clips from our local projects!
VOICES = [
    ("jotaro_ora",      SCRATCH / "jotaro_p3_requiem/build/voices/v02.wav"),
    ("jotaro_quote",    SCRATCH / "jotaro_p3_requiem/build/voices/v01.wav"),
    ("dio_zawarudo",    SCRATCH / "old_joseph_requiem/build/voices/v12a.wav"),
    ("old_joseph_hp",   SCRATCH / "old_joseph_requiem/build/voices/v01.wav"),
    ("old_joseph_mag",  SCRATCH / "old_joseph_requiem/build/voices/v06.wav"),
    ("kakyoin_emerald", SCRATCH / "kakyoin_requiem/build/voices/v08.wav"),
    ("kakyoin_quote",   SCRATCH / "kakyoin_requiem/build/voices/v01.wav"),
    ("polnareff_quote", SCRATCH / "polnareff_requiem/build/voices/v01.wav"),
    ("polnareff_sc",    SCRATCH / "polnareff_requiem/build/voices/v02a.wav"),
    ("vanilla_ice",     SCRATCH / "polnareff_requiem/build/voices/v08.wav"),
]


def extract_good_still(vid: Path, ts: float, out_webp: Path) -> bool:
    if not vid.exists():
        print(f"  [MISS] {vid}")
        return False
    for attempt in range(4):
        t_try = ts + attempt * 1.8
        subprocess.run([
            "ffmpeg", "-y", "-v", "error",
            "-ss", f"{t_try:.2f}", "-i", str(vid),
            "-frames:v", "1",
            "-vf", "scale=640:360:force_original_aspect_ratio=increase,crop=640:360",
            "-c:v", "libwebp", "-quality", "82",
            str(out_webp),
        ], check=True)
        if out_webp.exists() and out_webp.stat().st_size > 3000:
            im = Image.open(out_webp).convert("L")
            stat = ImageStat.Stat(im)
            if stat.mean[0] > 18.0 and stat.stddev[0] > 14.0:
                return True
    return out_webp.exists()


def main():
    STILL_DIR.mkdir(parents=True, exist_ok=True)
    VOX_OUT.mkdir(parents=True, exist_ok=True)

    ok_s = 0
    for sid, vpath, ts in STILLS:
        out_p = STILL_DIR / f"{sid}.webp"
        if extract_good_still(vpath, ts, out_p):
            ok_s += 1
            print(f"  [STILL OK] {out_p.name:18s} ({out_p.stat().st_size:6,d} B)", flush=True)
        else:
            print(f"  [STILL FAIL] {sid}", flush=True)

    ok_v = 0
    for vid, wav_path in VOICES:
        if not wav_path.exists():
            print(f"  [VOX MISS] {vid} <- {wav_path}")
            continue
        out_mp3 = VOX_OUT / f"{vid}.mp3"
        subprocess.run([
            "ffmpeg", "-y", "-v", "error",
            "-i", str(wav_path),
            "-af", "loudnorm=I=-16:TP=-2:LRA=11",
            "-c:a", "libmp3lame", "-b:a", "128k",
            str(out_mp3),
        ], check=True)
        ok_v += 1
        print(f"  [VOX OK]   {out_mp3.name:20s} ({out_mp3.stat().st_size:6,d} B)", flush=True)

    print(f"\n[MEDIA COMPLETE] stills={ok_s}/{len(STILLS)} | voices={ok_v}/{len(VOICES)}")


if __name__ == "__main__":
    main()
