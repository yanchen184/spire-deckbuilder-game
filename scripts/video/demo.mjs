/**
 * 把 record-run.mjs 以 SPIRE_STOP_FLOOR=2 錄到的一段剪成 README 用的示範片：
 *   大廳登入 → 開出遊戲分頁 → 選角 → 第 1 層戰鬥 → 挑獎勵卡 → 繼續前進到第 2 層，原速不剪中段。
 * 用法：node scripts/video/demo.mjs <錄影目錄> <輸出檔名（不含副檔名）> [GIF 寬度]
 * 輸出 <名>.mp4（H.264、原尺寸）與 <名>.gif（GIF 寬度預設等於影片寬度、8 fps）。
 * 需要 PATH 上有 ffmpeg 與 ffprobe（含 libass、libx264）。字幕用微軟正黑體（C:/Windows/Fonts）。
 */
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const [IN, NAME, GIF_W] = process.argv.slice(2);
if (!IN || !NAME) throw new Error('用法：node scripts/video/demo.mjs <錄影目錄> <輸出檔名> [GIF 寬度]');
const TMP = join(IN, 'demo-tmp');
mkdirSync(TMP, { recursive: true });
mkdirSync(dirname(NAME), { recursive: true });
const ev = JSON.parse(readFileSync(join(IN, 'events.json'), 'utf8'));
const FPS = 30;
const GIF_FPS = 8;
const FONTS = 'C:/Windows/Fonts';

const run = (cmd, args) => {
  const r = spawnSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });
  if (r.status !== 0) throw new Error(`${cmd} 失敗：${args.join(' ')}`);
  return r.stdout;
};
const ff = (args) => run('ffmpeg', ['-v', 'error', '-y', ...args]);
const [W, H] = run('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0',
  join(IN, 'spire.webm')]).trim().split(',').map(Number);
const wide = W >= 1000;

const L = (e) => e.t / 1000;
const find = (track, pred) => {
  const e = ev[track].find(pred);
  if (!e) throw new Error(`events.json 找不到 ${track} 事件`);
  return e;
};
const lobbyScene = find('lobby', (e) => e.kind === 'scene');
const lobbyClick = find('lobby', (e) => e.text.startsWith('點「開始遊戲」'));
const spireScene = find('spire', (e) => e.kind === 'scene');
find('spire', (e) => e.text.startsWith('選擇角色'));
const stop = find('spire', (e) => e.kind === 'stop');
if (ev.spire.some((e) => e.resumed)) throw new Error('這段錄影是接續舊局，沒有選角；請重錄');

const caption = (e) => {
  if (e.kind === 'play') return `出牌：${e.text}`;
  if (e.kind === 'victory') return `${e.text}（剩 ${e.hp} 生命）`;
  if (e.kind === 'floor' && e.floor > 1) return `繼續前進：${e.text}`;
  if (e.kind === 'stop') return null;
  return e.text;
};
const segments = [
  { src: 'lobby', from: L(lobbyScene) - 0.3, to: L(lobbyClick) + 0.6,
    caps: ev.lobby.map((e) => ({ at: L(e), text: e.text, hold: 3 })) },
  { src: 'spire', from: L(spireScene) - 0.3, to: L(stop),
    caps: ev.spire.map((e) => ({
      at: L(e), text: caption(e), hold: ['play', 'endturn'].includes(e.kind) ? 1.2 : 2.8,
    })).filter((c) => c.text) },
];

const parts = [];
const subs = [];
let cursor = 0;
segments.forEach((s, i) => {
  const file = join(TMP, `${String(i).padStart(2, '0')}.mov`);
  ff(['-i', join(IN, `${s.src}.webm`), '-vf', `trim=start=${s.from}:end=${s.to},setpts=PTS-STARTPTS,fps=${FPS},scale=${W}:${H}`,
    '-an', '-c:v', 'prores_ks', '-profile:v', '1', file]);
  parts.push(file);
  for (const c of s.caps) {
    if (c.at < s.from || c.at >= s.to) continue;
    const at = cursor + c.at - s.from;
    subs.push({ start: at, end: Math.min(at + c.hold, cursor + s.to - s.from), text: c.text, style: 'Cap' });
  }
  cursor += s.to - s.from;
});
// 同一層的字幕不重疊：後一句出現時前一句收掉。
subs.forEach((c, i) => { if (subs[i + 1] && subs[i + 1].start < c.end) c.end = subs[i + 1].start; });
// 手機版頁首就是遊戲名稱，角標會蓋住它，只在桌機加。
if (wide) subs.push({ start: 0, end: cursor, text: '燼光長階 Emberstair｜正式站實錄', style: 'Chapter' });

const assTime = (t) => {
  const cs = Math.round(t * 100);
  const h = Math.floor(cs / 360000); const m = Math.floor(cs / 6000) % 60; const s = Math.floor(cs / 100) % 60;
  return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(cs % 100).padStart(2, '0')}`;
};
const style = (n, size, align, mv, back) =>
  `Style: ${n},Microsoft JhengHei,${size},&H00FFFFFF,&H00FFFFFF,&H00000000,${back},1,0,0,0,100,100,0,0,3,${wide ? 14 : 8},0,${align},20,20,${mv},1`;
const ass = join(TMP, 'demo.ass');
writeFileSync(ass, [
  '[Script Info]', 'ScriptType: v4.00+', `PlayResX: ${W}`, `PlayResY: ${H}`, 'WrapStyle: 0', '',
  '[V4+ Styles]',
  'Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding',
  style('Cap', wide ? 40 : 24, 2, wide ? 46 : 30, '&H30000000'),
  style('Chapter', wide ? 28 : 18, 9, wide ? 20 : 12, '&H40000000'),
  '', '[Events]', 'Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text',
  ...subs.filter((s) => s.end - s.start > 0.05)
    .map((s) => `Dialogue: ${s.style === 'Cap' ? 1 : 0},${assTime(s.start)},${assTime(s.end)},${s.style},,0,0,0,,${s.text}`),
  '',
].join('\n'));

const list = join(TMP, 'parts.txt');
writeFileSync(list, parts.map((p) => `file '${p.replace(/\\/g, '/')}'`).join('\n'));
const joined = join(TMP, 'joined.mov');
ff(['-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', joined]);
const assArg = ass.replace(/\\/g, '/').replace(/^([A-Za-z]):/, '$1\\:');
const subbed = `ass='${assArg}':fontsdir='${FONTS.replace(':', '\\:')}'`;
ff(['-i', joined, '-vf', subbed, '-c:v', 'libx264', '-preset', 'slow', '-crf', '28', '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
  '-an', `${NAME}.mp4`]);
const gw = Number(GIF_W ?? W);
ff(['-i', `${NAME}.mp4`, '-vf',
  `fps=${GIF_FPS},scale=${gw}:-2:flags=lanczos,split[a][b];[a]palettegen=max_colors=96:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle`,
  `${NAME}.gif`]);
writeFileSync(join(TMP, 'demo.json'), JSON.stringify({ width: W, height: H, duration: cursor, subtitles: subs }, null, 2));
console.log(`${NAME}.mp4 / .gif ${W}x${H} ${cursor.toFixed(1)}s`);
