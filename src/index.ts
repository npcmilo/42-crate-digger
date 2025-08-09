import 'dotenv/config';
import { execa } from 'execa';
import ffmpegPath from 'ffmpeg-static';
import { ConvexApi } from './convexClient';
import { parseBool, parseIntEnv } from './util';

const CONVEX_URL = process.env.CONVEX_URL;
const DEPLOY_KEY = process.env.CONVEX_DEPLOY_KEY;
const BATCH_SIZE = parseIntEnv(process.env.BATCH_SIZE, 5);
const CLAIM_ON_START = parseBool(process.env.CLAIM_ON_START, false);
const ANALYSIS_VERSION = process.env.ANALYSIS_VERSION || 'v1';

async function verifyEnvironment() {
  if (!CONVEX_URL) throw new Error('Missing CONVEX_URL');
  if (!DEPLOY_KEY) throw new Error('Missing CONVEX_DEPLOY_KEY');

  if (!ffmpegPath) throw new Error('ffmpeg-static path not resolved');
  const { stdout: ffmpegVersion } = await execa(ffmpegPath, ['-version']);
  return { ffmpegVersion: ffmpegVersion.split('\n')[0] };
}

async function main() {
  const { ffmpegVersion } = await verifyEnvironment();
  console.log('Environment OK:', { CONVEX_URL, ffmpegVersion });

  const api = new ConvexApi();
  const queued = await api.getQueuedForAnalysis(BATCH_SIZE);
  console.log(`Queued items: ${queued.length}`);
  for (const item of queued) {
    console.log(`- ${item.youtubeId} — ${item.artist} — ${item.title}`);
    if (CLAIM_ON_START) {
      await api.markProcessing(item._id, ANALYSIS_VERSION);
      console.log(`  claimed: ${item._id}`);
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
