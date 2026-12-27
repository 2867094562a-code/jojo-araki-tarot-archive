"""Rebuild the Part 4 web stills and dry voice clips for Tonio and Akira.

Usage: python scripts/tonio_akira_media.py --season <S04 directory> --vocals <isolated WAV directory>
The WAVs are the isolated dialogue stems from the third production's separation step.
There is intentionally no fallback to mixed episode audio.
"""
import argparse
from pathlib import Path
import subprocess

PUBLIC = Path(__file__).resolve().parents[1] / "public"
# Actor, episode, frame offsets in seconds, dialogue stem start, source in and out.
TAKES = [
    ("tonio", 10, (1293.16, 1223.35), 1208, 1210.500, 1214.500),
    ("akira", 12, (331.42, 421.78), 403, 407.560, 412.250),
]


def transcode(*args):
    subprocess.run(
        ["ffmpeg", "-v", "error", "-nostdin", "-y", "-threads", "2",
         "-filter_threads", "1", *map(str, args)],
        check=True,
    )


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--season", type=Path, required=True)
    parser.add_argument("--vocals", type=Path, required=True)
    opts = parser.parse_args()
    voices, stills = PUBLIC / "voices", PUBLIC / "stills"
    for folder in (voices, stills):
        folder.mkdir(parents=True, exist_ok=True)
    for actor, episode, frames, offset, begin, end in TAKES:
        stem = opts.vocals / f"{episode}_{offset}.wav"
        if not stem.is_file():
            raise FileNotFoundError(stem)
        # The chosen windows avoid adjacent characters and the guitar flourish.
        length = end - begin
        processing = (
            "highpass=f=110,afade=t=in:st=0:d=0.060,"
            f"afade=t=out:st={length - .18:.3f}:d=0.180,"
            "loudnorm=I=-16:TP=-2:LRA=11"
        )
        dest = voices / f"p4_{actor}.mp3"
        transcode("-ss", f"{begin - offset:.3f}", "-t", f"{length:.3f}", "-i", stem,
                  "-vn", "-map_metadata", "-1", "-af", processing, "-ac", 1, "-ar", 44100,
                  "-c:a", "libmp3lame", "-b:a", "128k", dest)
        print(dest.name, flush=True)
        videos = [p for p in opts.season.iterdir()
                  if p.name.lower().endswith(f"s04e{episode:02d}.mp4")]
        if len(videos) != 1:
            raise ValueError(f"Expected one S04E{episode:02d} MP4 file.")
        for index, second in enumerate(frames, start=1):
            dest = stills / f"{actor}_hd{index}.webp"
            transcode("-ss", second, "-i", videos[0], "-an", "-map_metadata", "-1",
                      "-frames:v", 1, "-c:v", "libwebp", "-quality", 94,
                      "-compression_level", 5, dest)
            if not dest.is_file() or dest.stat().st_size < 9000:
                raise ValueError(dest.name)
            print(dest.name, flush=True)


if __name__ == "__main__":
    main()
