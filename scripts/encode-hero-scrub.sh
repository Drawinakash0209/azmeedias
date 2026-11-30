#!/usr/bin/env bash
# Builds the hero film files in public/video from one source clip:
#   hero-scrub.mp4  every frame is a keyframe, so the browser can seek to any frame,
#                   forwards or backwards, without decoding its neighbours. That is what
#                   keeps scroll scrubbing smooth; a normal web encode stutters.
#   hero.mp4        an ordinary web encode, played once on touch devices.
#   hero-poster.jpg the first frame.
#
# Usage: scripts/encode-hero-scrub.sh [source.mp4]
# Needs ffmpeg with libx264.
set -euo pipefail
cd "$(dirname "$0")/.."

src="${1:-video/hero-source-gemini.mp4}"
out=public/video

ffmpeg -v error -y -i "$src" -an -c:v libx264 -profile:v high -pix_fmt yuv420p -r 24 \
  -g 1 -keyint_min 1 -sc_threshold 0 -crf 26 -preset veryslow -tune film \
  -movflags +faststart "$out/hero-scrub.mp4"
ffmpeg -v error -y -i "$src" -an -c:v libx264 -profile:v high -pix_fmt yuv420p -r 24 \
  -crf 24 -preset slow -movflags +faststart "$out/hero.mp4"
ffmpeg -v error -y -i "$src" -frames:v 1 -q:v 4 "$out/hero-poster.jpg"

du -h "$out"/hero*
