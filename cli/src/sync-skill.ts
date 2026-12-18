import { cp, rm } from 'node:fs/promises';
import path from 'node:path';
import { companionRoot } from './companion-root';

const root = companionRoot();
const from = path.join(root, 'playbooks');
const to = path.join(root, 'skills', 'ai-interview-companion', 'playbooks');

await rm(to, { recursive: true, force: true });
await cp(from, to, { recursive: true });
