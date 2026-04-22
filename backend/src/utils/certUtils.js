'use strict';

/**
 * Detects which org a user belongs to based on username prefix
 * coop_ -> Org1MSP (Cooperative)
 * mill_ -> Org2MSP (Coffee Mill)
 * buyer_ -> Org3MSP (Buyer)
 * F- -> Org1MSP (Farmer - read only)
 */
function detectOrg(username) {
  if (!username) throw new Error('Username is required');

  if (username.startsWith('coop_')) {
    return { mspID: 'Org1MSP', role: 'clerk', caPort: 7054 };
  }
  if (username.startsWith('mill_')) {
    return { mspID: 'Org2MSP', role: 'operator', caPort: 8054 };
  }
  if (username.startsWith('buyer_')) {
    return { mspID: 'Org3MSP', role: 'agent', caPort: 11054 };
  }
  if (username.startsWith('F-')) {
    return { mspID: 'Org1MSP', role: 'farmer', caPort: 7054 };
  }

  throw new Error(`Unknown username prefix for: ${username}. Must start with coop_, mill_, buyer_, or F-`);
}

/**
 * Returns peer connection details for an org
 */
function getPeerDetails(mspID) {
  const peers = {
    'Org1MSP': {
      host: 'localhost',
      port: 7051,
      tlsCertPath: `${process.env.FABRIC_NETWORK_PATH}/organizations/peerOrganizations/org1.example.com/peers/peer0.org1.example.com/tls/ca.crt`,
      mspPath: `${process.env.FABRIC_NETWORK_PATH}/organizations/peerOrganizations/org1.example.com/users/Admin@org1.example.com/msp`,
    },
    'Org2MSP': {
      host: 'localhost',
      port: 9051,
      tlsCertPath: `${process.env.FABRIC_NETWORK_PATH}/organizations/peerOrganizations/org2.example.com/peers/peer0.org2.example.com/tls/ca.crt`,
      mspPath: `${process.env.FABRIC_NETWORK_PATH}/organizations/peerOrganizations/org2.example.com/users/Admin@org2.example.com/msp`,
    },
    'Org3MSP': {
      host: 'localhost',
      port: 11051,
      tlsCertPath: `${process.env.FABRIC_NETWORK_PATH}/organizations/peerOrganizations/org3.example.com/peers/peer0.org3.example.com/tls/ca.crt`,
      mspPath: `${process.env.FABRIC_NETWORK_PATH}/organizations/peerOrganizations/org3.example.com/users/Admin@org3.example.com/msp`,
    },
  };

  if (!peers[mspID]) throw new Error(`Unknown MSP ID: ${mspID}`);
  return peers[mspID];
}

/**
 * Returns CA details for an org
 */
function getCADetails(mspID) {
  const cas = {
    'Org1MSP': {
      url: 'https://localhost:7054',
      caName: 'ca-org1',
      tlsCertPath: `${process.env.FABRIC_NETWORK_PATH}/organizations/fabric-ca/org1/ca-cert.pem`,
    },
    'Org2MSP': {
      url: 'https://localhost:8054',
      caName: 'ca-org2',
      tlsCertPath: `${process.env.FABRIC_NETWORK_PATH}/organizations/fabric-ca/org2/ca-cert.pem`,
    },
    'Org3MSP': {
      url: 'https://localhost:11054',
      caName: 'ca-org3',
      tlsCertPath: `${process.env.FABRIC_NETWORK_PATH}/organizations/fabric-ca/org3/ca-cert.pem`,
    },
  };

  if (!cas[mspID]) throw new Error(`Unknown MSP ID: ${mspID}`);
  return cas[mspID];
}

module.exports = { detectOrg, getPeerDetails, getCADetails };
