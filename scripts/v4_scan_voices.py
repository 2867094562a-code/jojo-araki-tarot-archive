"""
V4 Stage 1: Whisper-scan existing clean WAV clips + targeted Part 1-3 anime windows
so EVERY single quote gets an exact, verified word-level timestamp!
"""
import subprocess
from pathlib import Path
from faster_whisper import WhisperModel

SCRATCH = Path(r"C:\Users\Administrator\.gemini\antigravity\scratch")
S01 = Path(r"E:\S01")
S03 = Path(r"E:\jojos03\Joi 奇妙冒险 S03")
TMP = SCRATCH / "jojo_araki_archive/scripts/_v4_scan"
TMP.mkdir(parents=True, exist_ok=True)
OUT_LOG = TMP / "v4_scan_log.txt"

# 1. Existing already-separated WAV clips we want to check
EXISTING_CHECKS = [
    ("jotaro_ora_05a",   SCRATCH / "jotaro_requiem/05a_ora_jotaro.wav"),
    ("dio_muda_05b",     SCRATCH / "jotaro_requiem/05b_ora_dio.wav"),
    ("pol_v05_revenge",  SCRATCH / "polnareff_requiem/build/voices/v05.wav"),
    ("kak_v07",          SCRATCH / "kakyoin_requiem/build/voices/v07.wav"),
    ("kak_v09",          SCRATCH / "kakyoin_requiem/build/voices/v09.wav"),
    ("kak_v10",          SCRATCH / "kakyoin_requiem/build/voices/v10.wav"),
    ("jot_p3_v05",       SCRATCH / "jotaro_p3_requiem/build/voices/v05.wav"),
    ("jot_p3_v06",       SCRATCH / "jotaro_p3_requiem/build/voices/v06.wav"),
    ("jot_p3_v08",       SCRATCH / "jotaro_p3_requiem/build/voices/v08.wav"),
    ("jot_p3_v10",       SCRATCH / "jotaro_p3_requiem/build/voices/v10.wav"),
    ("jot_p3_v14",       SCRATCH / "jotaro_p3_requiem/build/voices/v14.wav"),
    ("jot_p3_v15",       SCRATCH / "jotaro_p3_requiem/build/voices/v15.wav"),
    ("jot_p3_v16",       SCRATCH / "jotaro_p3_requiem/build/voices/v16.wav"),
    ("jot_p3_v17",       SCRATCH / "jotaro_p3_requiem/build/voices/v17.wav"),
]

# 2. Targeted anime episode windows (focused 45-90s windows around iconic quotes!)
EPISODE_WINDOWS = [
    ("S03E17_steely",   S03 / "Joi 奇妙冒险 S03E17.mp4", 1040, 1210),  # Jotaro "tsuke wa kane dewa haraenee" + 3-page ORA!
    ("S03E22_avdol",    S03 / "Joi 奇妙冒险 S03E22.mp4", 1015, 1110),  # Avdol "YES! I AM!!"
    ("S03E09_cherry",   S03 / "Joi 奇妙冒险 S03E09.mp4",  820,  960),  # Kakyoin "Rero rero rero"
    ("S03E46_emerald",  S03 / "Joi 奇妙冒险 S03E46.mp4",  555,  645),  # Kakyoin "Hankei 20m Emerald Splash!"
    ("S03E48_roller",   S03 / "Joi 奇妙冒险 S03E48.mp4",  480,  575),  # DIO "Road Roller da!!" + "Muda muda!"
    ("S03E34_darby",    S03 / "Joi 奇妙冒险 S03E34.mp4",  500,  590),  # Daniel J. D'Arby "GOOD!" / soul chips
    ("S01E02_spw",      S01 / "S01E02.mp4",            1220, 1300),  # Speedwagon "Gentleman!"
    ("S01E03_dio",      S01 / "S01E03.mp4",             320,  365),  # Dio "Ore wa ningen wo yameruzo JOJO!"
    ("S01E04_zep",      S01 / "S01E04.mp4",             450,  575),  # Zeppeli "Sendo Hamon Overdrive (Memetaa)" + courage
    ("S01E07_zep_c",    S01 / "S01E07.mp4",             910, 1020),  # Zeppeli "Ningen sanka wa yuuki no sanka!"
    ("S01E08_jon",      S01 / "S01E08.mp4",             680,  775),  # Jonathan "Furueruzo heart! Sunlight Yellow Overdrive!"
    ("S01E10_jos2",     S01 / "S01E10.mp4",             690,  770),  # Young Joseph "Omae wa tsugi ni... to iu!"
    ("S01E11_run",      S01 / "S01E11.mp4",             640,  740),  # Young Joseph "Nigerundayo!"
    ("S01E14_caesar",   S01 / "S01E14.mp4",             560,  670),  # Caesar "Shabon Launcher!"
    ("S01E20_caesar",   S01 / "S01E20.mp4",            1015, 1110),  # Caesar "JOJO! Ore no saigo no hamon da ze!"
    ("S01E17_esidisi",  S01 / "S01E17.mp4",             640,  760),  # Esidisi "Anmari daaaa!"
    ("S01E19_stroheim", S01 / "S01E19.mp4",             360,  465),  # Stroheim "Doitsu no kagaku wa sekai ichi!"
    ("S01E22_wamuu",    S01 / "S01E22.mp4",             400,  495),  # Wamuu "Kamisuna Arashi!"
    ("S01E25_kars",     S01 / "S01E25.mp4",             610,  715),  # Kars "Kyuukyoku seimeitai Kars!"
]

def find_wav(p: Path):
    if p.exists():
        return p
    root = p
    while root.parent != SCRATCH and root != SCRATCH:
        root = root.parent
    m = list(root.rglob(p.name))
    return m[0] if m else None

def main():
    model = WhisperModel("small", device="cpu", compute_type="int8")
    with open(OUT_LOG, "w", encoding="utf-8") as log:
        log.write("=== PART A: EXISTING CLEAN WAVS ===\n")
        for tag, wp in EXISTING_CHECKS:
            real = find_wav(wp)
            if not real:
                continue
            segs, _ = model.transcribe(str(real), language="ja", beam_size=3, vad_filter=False)
            txt = " / ".join(s.text.strip() for s in segs).strip()
            line = f"  [{tag:16s}] ({real.name}) => {txt}"
            log.write(line + "\n")
            print(line, flush=True)

        log.write("\n=== PART B: EPISODE WINDOWS ===\n")
        for tag, vid, t0, t1 in EPISODE_WINDOWS:
            if not vid.exists():
                continue
            wav = TMP / f"{tag}.wav"
            subprocess.run([
                "ffmpeg", "-y", "-v", "error",
                "-ss", str(t0), "-to", str(t1), "-i", str(vid),
                "-vn", "-ac", "1", "-ar", "16000", str(wav)
            ], check=True)
            segs, _ = model.transcribe(str(wav), language="ja", beam_size=3, vad_filter=True)
            hdr = f"\n--- {tag} ({vid.name} base={t0}s) ---\n"
            log.write(hdr)
            print(hdr.strip(), flush=True)
            for s in segs:
                abs0, abs1 = t0 + s.start, t0 + s.end
                line = f"  [{abs0:7.2f} -> {abs1:7.2f}] {s.text.strip()}"
                log.write(line + "\n")
                print(line, flush=True)
            wav.unlink(missing_ok=True)
    print(f"\n[SCAN COMPLETE] saved to {OUT_LOG}", flush=True)

if __name__ == "__main__":
    main()
