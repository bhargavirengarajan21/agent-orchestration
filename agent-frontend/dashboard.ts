import * as readline from 'readline';
import { getIncidents } from '../../agent-backend/tools/incidents';
import { getAlertPolicies } from '../../agent-backend/tools/alerts';
import { getErrors } from '../../agent-backend/tools/errors';
import {
  clearScreen,
  drawHeader,
  drawFooter,
  drawTable,
  drawTop,
  drawBottom,
  drawRow,
  drawEmpty,
  drawLine,
  startSpinner,
  stopSpinner,
  colors,
} from './renderer';

type DashboardTab = 'incidents' | 'alerts' | 'errors';

let activeSection: DashboardTab = 'incidents';

function drawSectionTabs(): void {
  const incidents = activeSection === 'incidents'
    ? `${colors.cyan}${colors.bold}[I] Incidents${colors.reset}`
    : `${colors.dim}[I] Incidents${colors.reset}`;
  const alerts = activeSection === 'alerts'
    ? `${colors.cyan}${colors.bold}[A] Alerts${colors.reset}`
    : `${colors.dim}[A] Alerts${colors.reset}`;
  const errors = activeSection === 'errors'
    ? `${colors.cyan}${colors.bold}[E] Errors${colors.reset}`
    : `${colors.dim}[E] Errors${colors.reset}`;

  console.log(drawRow(`  ${incidents}   ${alerts}   ${errors}`));
  console.log(drawLine());
}

async function loadIncidents(): Promise<void> {
  startSpinner('Loading incidents');
  try {
    const data = await getIncidents({ limit: 10 });
    stopSpinner();
    clearScreen();
    drawHeader(2);
    console.log(drawTop());
    drawSectionTabs();

    const rows = data.map((i) => [
      i.id.slice(0, 8),
      i.title.slice(0, 20),
      i.priority,
      i.state,
    ]);

    drawTable(['ID', 'Title', 'Priority', 'State'], rows);
    console.log(drawEmpty());
    console.log(drawBottom());
  } catch (err: any) {
    stopSpinner();
    clearScreen();
    drawHeader(2);
    console.log(drawTop());
    drawSectionTabs();
    console.log(drawRow(`  ${colors.red}Error: ${err.message}${colors.reset}`));
    console.log(drawBottom());
  }
}

async function loadAlerts(): Promise<void> {
  startSpinner('Loading alert policies');
  try {
    const data = await getAlertPolicies({ limit: 10 });
    stopSpinner();
    clearScreen();
    drawHeader(2);
    console.log(drawTop());
    drawSectionTabs();

    const rows = data.map((a) => [
      String(a.id),
      a.name.slice(0, 25),
      a.incidentPreference,
    ]);

    drawTable(['ID', 'Name', 'Preference'], rows);
    console.log(drawEmpty());
    console.log(drawBottom());
  } catch (err: any) {
    stopSpinner();
    clearScreen();
    drawHeader(2);
    console.log(drawTop());
    drawSectionTabs();
    console.log(drawRow(`  ${colors.red}Error: ${err.message}${colors.reset}`));
    console.log(drawBottom());
  }
}

async function loadErrors(): Promise<void> {
  startSpinner('Loading errors');
  try {
    const data = await getErrors({ limit: 10 });
    stopSpinner();
    clearScreen();
    drawHeader(2);
    console.log(drawTop());
    drawSectionTabs();

    const rows = data.map((e) => [
      e.errorClass.slice(0, 15),
      e.message.slice(0, 20),
      e.entityName.slice(0, 15),
      String(e.count),
    ]);

    drawTable(['Class', 'Message', 'Service', 'Count'], rows);
    console.log(drawEmpty());
    console.log(drawBottom());
  } catch (err: any) {
    stopSpinner();
    clearScreen();
    drawHeader(2);
    console.log(drawTop());
    drawSectionTabs();
    console.log(drawRow(`  ${colors.red}Error: ${err.message}${colors.reset}`));
    console.log(drawBottom());
  }
}

export async function renderDashboard(): Promise<void> {
  clearScreen();
  drawHeader(2);
  console.log(drawTop());
  drawSectionTabs();
  console.log(drawEmpty());
  console.log(drawRow(`  ${colors.dim}Press I, A, or E to load data${colors.reset}`));
  console.log(drawEmpty());
  console.log(drawBottom());
  drawFooter();
}

export async function startDashboard(
  rl: readline.Interface,
  switchTab: (tab: 1 | 2) => void
): Promise<void> {
  await renderDashboard();

  rl.on('line', async (input: string) => {
    const trimmed = input.trim().toLowerCase();

    if (trimmed === 'exit') {
      clearScreen();
      console.log('Bye!');
      process.exit(0);
    }

    if (trimmed === '1') {
      switchTab(1);
      return;
    }

    if (trimmed === 'i') {
      activeSection = 'incidents';
      await loadIncidents();
      drawFooter();
    } else if (trimmed === 'a') {
      activeSection = 'alerts';
      await loadAlerts();
      drawFooter();
    } else if (trimmed === 'e') {
      activeSection = 'errors';
      await loadErrors();
      drawFooter();
    }

    drawPrompt();
  });
}