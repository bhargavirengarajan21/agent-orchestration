"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.config = exports.ACCOUNT_ID = void 0;
const dotenv = __importStar(require("dotenv"));
dotenv.config();
const NERDGRAPH_US = 'https://api.newrelic.com/graphql';
const NERDGRAPH_EU = 'https://api.eu.newrelic.com/graphql';
const REST_BASE = 'https://api.newrelic.com/v2';
const API_KEY = process.env.NEW_RELIC_API_KEY;
const REGION = process.env.NEW_RELIC_REGION || 'US';
exports.ACCOUNT_ID = process.env.NEW_RELIC_ACCOUNT_ID;
const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;
const NERDGRAPH_URL = REGION === 'EU' ? NERDGRAPH_EU : NERDGRAPH_US;
exports.config = {
    apiKey: API_KEY,
    nerdGraphUrl: NERDGRAPH_URL,
    restBase: REST_BASE,
    accountId: exports.ACCOUNT_ID,
    anthropicApiKey: ANTHROPIC_API_KEY
};
