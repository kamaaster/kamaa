'use strict';

const fs = require('fs');
const path = require('path');

const WALLET_PATH = path.join(process.cwd(), 'wallet');

/**
 * Ensures wallet directory exists
 */
function ensureWallet() {
  if (!fs.existsSync(WALLET_PATH)) {
    fs.mkdirSync(WALLET_PATH, { recursive: true });
  }
}

/**
 * Stores an identity in the wallet
 */
function put(label, identity) {
  ensureWallet();
  const filePath = path.join(WALLET_PATH, `${label}.json`);
  fs.writeFileSync(filePath, JSON.stringify(identity, null, 2));
}

/**
 * Retrieves an identity from the wallet
 */
function get(label) {
  ensureWallet();
  const filePath = path.join(WALLET_PATH, `${label}.json`);
  if (!fs.existsSync(filePath)) return null;
  return JSON.parse(fs.readFileSync(filePath).toString());
}

/**
 * Checks if an identity exists in the wallet
 */
function exists(label) {
  ensureWallet();
  return fs.existsSync(path.join(WALLET_PATH, `${label}.json`));
}

/**
 * Lists all identities in the wallet
 */
function list() {
  ensureWallet();
  return fs.readdirSync(WALLET_PATH)
    .filter(f => f.endsWith('.json'))
    .map(f => f.replace('.json', ''));
}

module.exports = { put, get, exists, list };
