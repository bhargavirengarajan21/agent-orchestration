import axios from 'axios';
import * as dotenv from 'dotenv';
dotenv.config();

const NERDGRAPH_US  = 'https://api.newrelic.com/graphql';
const NERDGRAPH_EU  = 'https://api.eu.newrelic.com/graphql';
const REST_BASE     = 'https://api.newrelic.com/v2';

const API_KEY           = process.env.NEW_RELIC_API_KEY!;
const REGION            = process.env.NEW_RELIC_REGION || 'US';
export const ACCOUNT_ID = process.env.NEW_RELIC_ACCOUNT_ID!;
const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY!;
const NERDGRAPH_URL = REGION === 'EU' ? NERDGRAPH_EU : NERDGRAPH_US;

export const config = {
    apiKey: API_KEY,
    nerdGraphUrl: NERDGRAPH_URL,
    restBase: REST_BASE,
    accountId: ACCOUNT_ID,
    anthropicApiKey: ANTHROPIC_API_KEY
};