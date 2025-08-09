import 'dotenv/config';
import { ConvexHttpClient } from 'convex/browser';
import pRetry from 'p-retry';

const CONVEX_URL = process.env.CONVEX_URL!;
const DEPLOY_KEY = process.env.CONVEX_DEPLOY_KEY!;

export type AnalysisVersion = string;

export class ConvexApi {
  private client: ConvexHttpClient;

  constructor() {
    if (!CONVEX_URL) throw new Error('Missing CONVEX_URL');
    if (!DEPLOY_KEY) throw new Error('Missing CONVEX_DEPLOY_KEY');
    this.client = new ConvexHttpClient(CONVEX_URL as string);
  }

  async getQueuedForAnalysis(limit = 5) {
    const run = async () => {
      // @ts-ignore
      return await (this.client as any).query('library:getQueuedForAnalysis', { limit });
    };
    return pRetry(run, { retries: 3 });
  }

  async markProcessing(libraryId: string, analysisVersion: AnalysisVersion) {
    const run = async () => {
      // @ts-ignore
      return await (this.client as any).mutation('library:markProcessing', {
        libraryId,
        analysisVersion,
      });
    };
    return pRetry(run, { retries: 3 });
  }
}
