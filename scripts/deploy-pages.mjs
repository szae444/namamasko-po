import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');

function git(args, cwd) {
  return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] }).trim();
}

if (!existsSync(path.join(dist, 'index.html'))) {
  console.error('dist/index.html not found. Run the production build first (npm run deploy does this).');
  process.exit(1);
}

let remoteUrl;
try {
  remoteUrl = git(['remote', 'get-url', 'origin'], root);
} catch {
  console.error('No git remote "origin" configured. Create the GitHub repo and push main first.');
  process.exit(1);
}

const name = (() => { try { return git(['config', 'user.name'], root); } catch { return 'Namamasko Deploy'; } })();
const email = (() => { try { return git(['config', 'user.email'], root); } catch { return 'etrazalsebastian@gmail.com'; } })();

const tmp = mkdtempSync(path.join(tmpdir(), 'namamasko-pages-'));
try {
  cpSync(dist, tmp, { recursive: true });
  writeFileSync(path.join(tmp, '.nojekyll'), '');
  git(['init', '-q'], tmp);
  git(['symbolic-ref', 'HEAD', 'refs/heads/gh-pages'], tmp);
  git(['add', '-A'], tmp);
  git(['-c', `user.name=${name}`, '-c', `user.email=${email}`, 'commit', '-q', '-m', 'Deploy namamasko-po to GitHub Pages'], tmp);
  git(['push', '-f', remoteUrl, 'gh-pages:gh-pages'], tmp);
  console.log('Pushed dist/ to the gh-pages branch.');
  console.log('Live at https://szae444.github.io/namamasko-po/ (Pages may take a minute to rebuild).');
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
