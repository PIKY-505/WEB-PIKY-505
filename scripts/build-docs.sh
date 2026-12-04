#!/usr/bin/env bash
# Converts the private CV/certificate PDFs into watermarked, low-res WebP
# previews for the site. Originals never enter the repo.
# Usage: scripts/build-docs.sh [source dir]   (needs pdftoppm + ImageMagick 7)
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SRC="${1:-$ROOT/private-docs}" # git-ignored; never commit the originals
OUT="$ROOT/src/assets/docs"
DPI=150      # render DPI; redaction boxes below are in pixels at this DPI
WIDTH=1100   # max published width: readable on screen, poor for printing
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
mkdir -p "$OUT"
rm -f "$OUT"/*.webp

magick -size 460x260 xc:none -fill 'rgba(0,0,0,0.2)' -pointsize 22 \
  -gravity center -annotate -25x-25+0+0 'PIKY-505 · solo visualización' "$TMP/tile.png"

# publish <input image> <output name> [redaction box "x0,y0 x1,y1" ...]
publish() {
  local in="$1" name="$2"; shift 2
  local draw=()
  for box in "$@"; do draw+=(-draw "rectangle $box"); done
  magick "$in" -fill '#1a1a1a' "${draw[@]}" -resize "${WIDTH}x>" -strip "$TMP/step.png"
  magick composite -tile "$TMP/tile.png" "$TMP/step.png" -quality 70 "$OUT/$name.webp"
  echo "  $name.webp"
}

# render <pdf> <prefix>: one PNG per page -> $TMP/<prefix>-<n>.png
render() { pdftoppm -r "$DPI" -png "$1" "$TMP/$2"; }

C="$SRC/Certificates/Certificados Oficiales"
E="$SRC/Certificates/Certificados Extras"

# CV: phone number and street locality hidden (Madrid stays visible)
render "$SRC/CVs/Adrian Piqueras CV 2027.pdf" cv
publish "$TMP/cv-1.png" cv-1 "868,478 976,510" "948,534 1172,566"
publish "$TMP/cv-2.png" cv-2

render "$C/Certified Fundamentals Cybersecurity FORT.pdf" fcf
publish "$TMP/fcf-1.png" fortinet-fcf
render "$C/FORT-1.pdf" fort1;  publish "$TMP/fort1-1.png" fortinet-threat-landscape
render "$C/FORT-2.pdf" fort2;  publish "$TMP/fort2-1.png" fortinet-getting-started
render "$C/FORT-3.pdf" fort3;  publish "$TMP/fort3-1.png" fortinet-technical-intro
render "$C/Cisco-CERT.pdf" cisco; publish "$TMP/cisco-1.png" cisco-intro-cyber-en
render "$C/Introduction_to_Cybersecurity_certificate_"*.pdf ciscoes
publish "$TMP/ciscoes-1.png" cisco-intro-cyber-es

# DNI hidden
render "$E/CERT-ACC-3.pdf" acc3; publish "$TMP/acc3-1.png" accenture-fundamentos-ciber "373,644 540,679"
# browser print: keep only the certificate box (100 DPI coords scaled to $DPI)
render "$E/CERT-ACC-4.pdf" acc4
magick "$TMP/acc4-1.png" -crop 1140x835+66+264 +repage "$TMP/acc4-crop.png"
publish "$TMP/acc4-crop.png" accenture-infosec-ages
# internal "administrative use" QR hidden
publish "$E/CERT-ACC-1.png" accenture-harrie-bari "55,230 305,485"
publish "$E/CERT-ACC-2.png" accenture-hack-hunters

# page sizes for the viewer's aspect-ratio (pages are CSS backgrounds)
(cd "$OUT" && identify -format '"%t": [%w, %h],\n' *.webp | sed '$ s/,$//' | { echo '{'; cat; echo '}'; }) > "$OUT/sizes.json"
