import axios from 'axios';
import { config } from '../utils/config';

export const ACCOUNT_ID = config.accountId;

export async function nerdGraph<T = any>(
  query: string,
  variables: Record<string, any> = {},
  extraHeaders: Record<string, string> = {}
): Promise<T> {
  const res = await axios.post(
    config.nerdGraphUrl,
    { query, variables },
    {
      headers: {
        'Content-Type': 'application/json',
        'API-Key': config.apiKey,
        ...extraHeaders,
      },
    }
  );

  if (res.data.errors) {
    throw new Error(`NerdGraph error: ${JSON.stringify(res.data.errors)}`);
  }

  return res.data.data as T;
}

export async function restGet<T = any>(
  path: string,
  params: Record<string, any> = {}
): Promise<T> {
  const res = await axios.get(`${config.restBase}${path}`, {
    headers: {
      'X-Api-Key': config.apiKey,
      'Content-Type': 'application/json',
    },
    params,
  });

  return res.data as T;
}