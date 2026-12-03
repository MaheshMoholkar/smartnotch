"""Render the SmartNotch launch film: generated soundtrack + muted Remotion visuals, muxed to dist/SmartNotch.mp4."""
from pathlib import Path
import shutil
import subprocess
from tempfile import TemporaryDirectory

PROJECT = Path(__file__).resolve().parents[1]
ROOT = PROJECT.parent
FRAMES = 1170  # 39 s @ 30 fps — keep in sync with src/launch/Launch.tsx


def main():
    output = ROOT / 'dist/SmartNotch.mp4'
    with TemporaryDirectory(prefix='smartnotch-launch-', dir=output.parent) as tmp:
        tmp = Path(tmp)
        subprocess.run(['node', str(PROJECT / 'scripts/music.mjs'), str(tmp / 'music.wav')], check=True)
        subprocess.run([str(PROJECT / 'node_modules/.bin/remotion'), 'render', 'src/index.ts', 'SmartNotch-Launch',
                        str(tmp / 'visuals.mp4'), '--codec=h264', '--crf=18', '--pixel-format=yuv420p', '--muted'], cwd=PROJECT, check=True)
        film = tmp / 'SmartNotch.mp4'
        subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', str(tmp / 'visuals.mp4'), '-i', str(tmp / 'music.wav'),
                        '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=9', '-ar', '48000',
                        '-c:a', 'aac', '-b:a', '256k', '-shortest', '-movflags', '+faststart', str(film)], check=True)
        frames = subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=nb_frames', '-of', 'csv=p=0', str(film)], text=True).strip()
        if int(frames) != FRAMES:
            raise SystemExit(f'Expected {FRAMES} frames, got {frames}')
        subprocess.run(['ffmpeg', '-v', 'error', '-i', str(film), '-f', 'null', '-'], check=True)
        if output.exists():
            backup = ROOT / 'dist/ad-backups/before-launch-film'
            backup.mkdir(parents=True, exist_ok=True)
            if not (backup / 'SmartNotch.mp4').exists():
                shutil.copy2(output, backup / 'SmartNotch.mp4')
        film.replace(output)
    print(f'Exported {output} (39 s, 1080p30, with soundtrack).')


if __name__ == '__main__':
    main()
