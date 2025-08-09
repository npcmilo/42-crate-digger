## 42 Crate Digger — Architecture & Pipeline

This worker pulls tracks from Convex, downloads audio from YouTube, analyzes it, then posts results back to Convex.

### High‑level pipeline

```mermaid
flowchart TD
  Q[Convex: library queue<br/>getQueuedForAnalysis] --> P[(markProcessing)]
  P --> W[Worker]
  W --> YT[yt-dlp<br/>download audio]
  YT --> FF[ffmpeg<br/>transcode to WAV]
  FF --> AN[Analyzer<br/>extract features]
  AN -->|optional arrays| BL[Convex Storage (Blobs)]
  AN --> PR[postAnalysisResult]
  BL -.-> PR
  PR --> R[Convex: audioAnalyses +\nsummary on library]
```

### What each box does
- **Convex: library queue**: Source of tracks to analyze; we claim an item via `markProcessing`.
- **Worker**: Orchestrates the flow with limited concurrency and retries.
- **yt-dlp**: Downloads best‑quality audio by `youtubeId`.
- **ffmpeg**: Converts to a clean WAV for analysis.
- **Analyzer**: Computes BPM, key, sections, drops, vocals, loudness, spectral/timbre/harmonics.
- **Convex Storage (Blobs)**: Optional upload of large arrays (beat times, LUFS series, waveform, vocal activity).
- **postAnalysisResult**: Creates an `audioAnalyses` row and updates the `library` summary.

### Status & conventions
- `analysisStatus`: queued → processing → complete | error
- Time: timestamps in ms; segment/drops offsets in seconds
- Versioning: include `analysisVersion` and `analyzer { name, version }`

Note: Keep this file updated if the pipeline or tools change (e.g., analyzer choice, new steps, or additional data uploads).
