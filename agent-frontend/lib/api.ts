const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3000';

export async function askAgent(query: string): Promise<string> {
  console.log('Backend URL:', BACKEND_URL);
  const res = await fetch(`${BACKEND_URL}/ask`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query }),
  });

  const data = await res.json();

  if (!data.success) {
    throw new Error(data.error);
  }

  return data.data;
}

export async function getIncidents(priority?: string, state?: string) {
  const params = new URLSearchParams();
  if (priority) params.append('priority', priority);
  if (state) params.append('state', state);

  const res = await fetch(`${BACKEND_URL}/incidents?${params}`);
  const data = await res.json();
  return data.success ? data.data : [];
}

export async function getAlerts() {
  const res = await fetch(`${BACKEND_URL}/alerts`);
  const data = await res.json();
  return data.success ? data.data : [];
}

export async function getErrors(entityName?: string, since?: string) {
  const params = new URLSearchParams();
  if (entityName) params.append('entityName', entityName);
  if (since) params.append('since', since);

  const res = await fetch(`${BACKEND_URL}/errors?${params}`);
  const data = await res.json();
  return data.success ? data.data : [];
}