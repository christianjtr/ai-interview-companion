import { describe, expect, it } from 'vitest';
import { copyToClipboard } from '../cli/src/clipboard';
import { setupOutro } from '../cli/src/wizard';

describe('clipboard', () => {
    it('returns false when no copy command exists', () => {
        expect(copyToClipboard('prompt', [['ai-interview-companion-no-such-clipboard']])).toBe(false);
    });

    it('tells the candidate to paste when copy failed', () => {
        expect(setupOutro(false)).toContain('Clipboard unavailable.');
        expect(setupOutro(false)).toContain('Paste the prompt above.');
        expect(setupOutro(true)).toContain('SUCCESS:');
        expect(setupOutro(true)).not.toContain('Clipboard unavailable.');
    });
});
