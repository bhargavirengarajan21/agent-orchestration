import * as readline from 'readline';
import { runAgent } from '../agent';
import {
  clearScreen,
  drawHeader,
  drawFooter,
  drawMessage,
  drawPrompt,
  drawTop,
  drawBottom,
  drawRow,
  drawEmpty,
  startSpinner,
  stopSpinner,
  colors,
} from './renderer';

interface Message {
  role: 'you' | 'agent';
  text: string;
}

const messages: Message[] = [];

function drawMessages(): void {
  if (messages.length === 0) {
    console.log(drawEmpty());
    console.log(drawRow(`  ${colors.dim}Ask me anything about your NewRelic data.${colors.reset}`));
    console.log(drawEmpty());
  } else {
    messages.forEach((m) => drawMessage(m.role, m.text));
  }
}

export function renderChat(): void {
  clearScreen();
  drawHeader(1);
  console.log(drawTop());
  drawMessages();
  drawBottom();
  drawFooter();
  drawPrompt();
}

export async function startChat(
  rl: readline.Interface,
  switchTab: (tab: 1 | 2) => void
): Promise<void> {
  // welcome message
  messages.push({
    role: 'agent',
    text: 'Hello! Ask me anything about your NewRelic incidents, alerts, errors, or run a NRQL query.',
  });

  renderChat();

  rl.on('line', async (input: string) => {
    const trimmed = input.trim();

    if (!trimmed) {
      drawPrompt();
      return;
    }

    if (trimmed === 'exit') {
      clearScreen();
      console.log('Bye!');
      process.exit(0);
    }

    if (trimmed === '2') {
      switchTab(2);
      return;
    }

    // add user message
    messages.push({ role: 'you', text: trimmed });

    // show spinner
    console.log('');
    startSpinner('Thinking');

    try {
      const response = await runAgent(trimmed);
      stopSpinner();

      // add agent response
      messages.push({ role: 'agent', text: response });
    } catch (err: any) {
      stopSpinner();
      messages.push({ role: 'agent', text: `Error: ${err.message}` });
    }

    renderChat();
  });
}