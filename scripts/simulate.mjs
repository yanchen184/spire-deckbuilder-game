/**
 * 機器人整局模擬。用法：node scripts/simulate.mjs [每角色局數] [bot,bot] [--cards]
 * --cards 列出每張獎勵牌的選用率、出牌次數，以及拿了之後的通關率。
 */
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { playRun } from '../src/game/bots.js';
import { cardUsage, summarize } from '../src/game/metrics.js';

const CHARACTERS = ['hearthguard', 'ashwalker', 'steamwright'];

const slim = ({ finalState, ...rest }) => ({ ...rest, deck: finalState.deck.map((card) => card.id) });

if (!isMainThread) {
  parentPort.postMessage(workerData.jobs.map((job) => ({ ...job, ...slim(playRun(job)) })));
} else {
  const args = process.argv.slice(2);
  const [runs = '300', bots = 'strong,weak'] = args.filter((arg) => !arg.startsWith('--'));
  const jobs = bots.split(',').flatMap((bot) => CHARACTERS.flatMap((characterId) =>
    Array.from({ length: Number(runs) }, (_, i) => ({ bot, characterId, seed: i + 1 }))));
  const size = Math.max(1, Math.min(6, availableParallelism() - 2));
  const parts = await Promise.all(Array.from({ length: size }, (_, w) => new Promise((resolve, reject) => {
    const worker = new Worker(fileURLToPath(import.meta.url), { workerData: { jobs: jobs.filter((_, i) => i % size === w) } });
    worker.once('message', resolve);
    worker.once('error', reject);
  })));
  const results = parts.flat();
  console.log(JSON.stringify(summarize(results), null, 1));
  if (args.includes('--cards')) console.table(cardUsage(results));
}
