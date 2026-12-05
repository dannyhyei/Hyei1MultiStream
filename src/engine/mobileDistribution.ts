export const SHARED_APP_ORIGIN = 'https://ais-pre-fld7viciyqrjjbqcgwgnaz-436923849563.asia-east1.run.app';

export function getMobileLaunchUrl(origin?: string): string {
  const raw = (origin ?? '').trim();
  const base =
    !raw || raw.includes('localhost') || raw.includes('127.0.0.1')
      ? SHARED_APP_ORIGIN
      : raw;
  const normalized = base.replace(/\/+$/, '');
  return `${normalized}/?autostart=mobile`;
}

export function buildAndroidApkScript(): string {
  return `#!/usr/bin/env bash
set -euo pipefail

# Hyei1MultiStream — Reproducible Android APK Build Script (arm64-v8a)
# Maintainer: Dannyhyei | License: GPL-3.0-or-later
# Prerequisites: Rust (cargo + cargo-ndk), Android NDK r26+, Flutter SDK

REPO_URL="https://github.com/Dannyhyei/Hyei1MultiStream.git"

if [ ! -d "Hyei1MultiStream" ]; then
  git clone "$REPO_URL"
fi

cd Hyei1MultiStream

echo "[1/3] Compiling Rust streaming & RTMPS core for Android arm64-v8a..."
cd engine-rust
rustup target add aarch64-linux-android armv7-linux-androideabi
cargo ndk -t arm64-v8a -o ../app-flutter/android/app/src/main/jniLibs build --release

echo "[2/3] Building release split-per-abi Android APK with Flutter..."
cd ../app-flutter
flutter pub get
flutter build apk --release --split-per-abi

echo "[3/3] Generating SHA-256 verification checksums..."
cd build/app/outputs/flutter-apk
sha256sum app-arm64-v8a-release.apk > SHA256SUMS.txt
cat SHA256SUMS.txt

echo "APK ready: $(pwd)/app-arm64-v8a-release.apk"
`;
}
