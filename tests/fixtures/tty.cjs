// Let the piped prompt integration test exercise the same TTY guard as an interactive terminal.
Object.defineProperty(process.stdin, 'isTTY', { value: true });
process.stdin.setRawMode = () => process.stdin;
