'use strict';

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { getCADetails } = require('../utils/certUtils');

const NETWORK_PATH = process.env.FABRIC_NETWORK_PATH;

/**
 * Enrolls an admin identity for an org
 * Returns the certificate and private key
 */
async function enrollAdmin(mspID) {
  const ca = getCADetails(mspID);
  const orgMap = {
    'Org1MSP': 'org1.example.com',
    'Org2MSP': 'org2.example.com',
    'Org3MSP': 'org3.example.com',
  };

  const orgDomain = orgMap[mspID];
  const adminPath = path.join(
    NETWORK_PATH,
    'organizations/peerOrganizations',
    orgDomain,
    'users',
    `Admin@${orgDomain}`,
    'msp'
  );

  // Read existing admin cert and key
  const certPath = path.join(adminPath, 'signcerts/cert.pem');
  const keyDir = path.join(adminPath, 'keystore');

  if (!fs.existsSync(certPath)) {
    throw new Error(`Admin cert not found for ${mspID} at ${certPath}`);
  }

  const cert = fs.readFileSync(certPath).toString();
  const keyFiles = fs.readdirSync(keyDir);
  const key = fs.readFileSync(path.join(keyDir, keyFiles[0])).toString();

  return { cert, key, mspID };
}

/**
 * Gets the TLS certificate for an org's CA
 */
function getCATLSCert(mspID) {
  const ca = getCADetails(mspID);
  return fs.readFileSync(ca.tlsCertPath).toString();
}

module.exports = { enrollAdmin, getCATLSCert };
