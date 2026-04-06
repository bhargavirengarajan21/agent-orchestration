import * as readline from 'readline';

// ── ANSI colors ──────────────────────────────────────────────────
export const colors = {
  reset:  '\x1b[0m',
  bold:   '\x1b[1m',
  dim:    '\x1b[2m',
  cyan:   '\x1b[36m',
  green:  '\x1b[32m',
  yellow: '\x1b[33m',
  red:    '\x1b[31m',
  white:  '\x1b[37m',
};

export const WIDTH = 60;

// ── Box drawing ──────────────────────────────────────────────────
export function drawTop(): string {
  return `╔${'═'.repeat(WIDTH - 2)}╗`;
}

export function drawBottom(): string {
  return `╚${'═'.repeat(WIDTH - 2)}╝`;
}

export function drawLine(): string {
  return `╠${'═'.repeat(WIDTH - 2)}╣`;
}

export function drawRow(content: string, color: string = colors.reset): string {
  const visible = content.replace(/\x1b\[[0-9;]*m/g, '');
  const padding = WIDTH - 4 - visible.length;
  const padded  = padding > 0 ? content + ' '.repeat(padding) : content;
  return `║ ${color}${padded}${colors.reset} ║`;
}

export function drawEmpty(): string {
  return drawRow('');
}

// ── Clear screen ─────────────────────────────────────────────────
export function clearScreen(): void {
  process.stdout.write('\x1Bc');
}

// ── Header ───────────────────────────────────────────────────────
export function drawHeader(activeTab: 1 | 2): void {
  const chatLabel      = activeTab === 1
    ? `${colors.cyan}${colors.bold}[1] Chat${colors.reset}`
    : `${colors.dim}[1] Chat${colors.reset}`;
  const dashboardLabel = activeTab === 2
    ? `${colors.cyan}${colors.bold}[2] Dashboard${colors.reset}`
    : `${colors.dim}[2] Dashboard${colors.reset}`;

  console.log(drawTop());
  console.log(drawRow(`${colors.bold}${colors.cyan}  NewRelic Agent CLI${colors.reset}`));
  console.log(drawLine());
  console.log(drawRow(`  ${chatLabel}    ${dashboardLabel}`));
  console.log(drawBottom());
}

// ── Footer ───────────────────────────────────────────────────────
export function drawFooter(): void {
  console.log(drawTop());
  console.log(drawRow(`${colors.dim}  Press 1 for Chat, 2 for Dashboard${colors.reset}`));
  console.log(drawRow(`${colors.dim}  Type your query and press Enter${colors.reset}`));
  console.log(drawRow(`${colors.dim}  Type exit to quit${colors.reset}`));
  console.log(drawBottom());
}

// ── Message renderer ─────────────────────────────────────────────
export function drawMessage(role: 'you' | 'agent', text: string): void {
  const label = role === 'you'
    ? `${colors.green}You:${colors.reset}`
    : `${colors.cyan}Agent:${colors.reset}`;

  const lines = text.split('\n');

  console.log(drawEmpty());
  console.log(drawRow(`  ${label}`));

  lines.forEach((line) => {
    const chunks = chunkString(line, WIDTH - 8);
    chunks.forEach((chunk) => {
      console.log(drawRow(`    ${chunk}`));
    });
  });

  console.log(drawEmpty());
}

// ── Table renderer ───────────────────────────────────────────────
export function drawTable(headers: string[], rows: string[][]): void {
  const colWidth = Math.floor((WIDTH - 6) / headers.length);

  const headerRow = headers
    .map((h) => h.padEnd(colWidth).slice(0, colWidth))
    .join(' ');

  console.log(drawLine());
  console.log(drawRow(`${colors.bold}  ${headerRow}${colors.reset}`));
  console.log(drawLine());

  if (rows.length === 0) {
    console.log(drawRow(`  ${colors.dim}No data found${colors.reset}`));
  } else {
    rows.forEach((row) => {
      const rowStr = row
        .map((cell) => cell.padEnd(colWidth).slice(0, colWidth))
        .join(' ');
      console.log(drawRow(`  ${rowStr}`));
    });
  }

  console.log(drawLine());
}

// ── Prompt ───────────────────────────────────────────────────────
export function drawPrompt(): void {
  process.stdout.write(`╔${'═'.repeat(WIDTH - 2)}╗\n║ ${colors.cyan}>${colors.reset} `);
}

// ── Spinner ──────────────────────────────────────────────────────
const spinnerFrames = ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'];
let spinnerIndex   = 0;
let spinnerTimer: NodeJS.Timeout | null = null;

export function startSpinner(message: string = 'Thinking'): void {
  spinnerTimer = setInterval(() => {
    process.stdout.write(
      `\r${colors.cyan}${spinnerFrames[spinnerIndex]}${colors.reset} ${message}...`
    );
    spinnerIndex = (spinnerIndex + 1) % spinnerFrames.length;
  }, 80);
}

export function stopSpinner(): void {
  if (spinnerTimer) {
    clearInterval(spinnerTimer);
    spinnerTimer = null;
    process.stdout.write('\r' + ' '.repeat(30) + '\r');
  }
}

// ── Utility ──────────────────────────────────────────────────────
function chunkString(str: string, size: number): string[] {
  if (!str) return [''];
  const chunks: string[] = [];
  for (let i = 0; i < str.length; i += size) {
    chunks.push(str.slice(i, i + size));
  }
  return chunks;
}