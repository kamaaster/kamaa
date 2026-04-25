const grpc = require('@grpc/grpc-js');
const { connect, signers } = require('@hyperledger/fabric-gateway');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const NETWORK_PATH = path.resolve(process.env.FABRIC_NETWORK_PATH ||
  '/home/kamaster/blockchain/fabric-samples/test-network');

const ORG_CONFIG = {
  Org1MSP: {
    peerEndpoint: 'localhost:7051',
    peerHostAlias: 'peer0.org1.example.com',
    tlsCertPath: path.join(NETWORK_PATH, 'organizations/peerOrganizations/org1.example.com/peers/peer0.org1.example.com/tls/ca.crt'),
    certPath: path.join(NETWORK_PATH, 'organizations/peerOrganizations/org1.example.com/users/Admin@org1.example.com/msp/signcerts/cert.pem'),
    keyDirPath: path.join(NETWORK_PATH, 'organizations/peerOrganizations/org1.example.com/users/Admin@org1.example.com/msp/keystore'),
    mspId: 'Org1MSP',
  },
  Org2MSP: {
    peerEndpoint: 'localhost:9051',
    peerHostAlias: 'peer0.org2.example.com',
    tlsCertPath: path.join(NETWORK_PATH, 'organizations/peerOrganizations/org2.example.com/peers/peer0.org2.example.com/tls/ca.crt'),
    certPath: path.join(NETWORK_PATH, 'organizations/peerOrganizations/org2.example.com/users/Admin@org2.example.com/msp/signcerts/cert.pem'),
    keyDirPath: path.join(NETWORK_PATH, 'organizations/peerOrganizations/org2.example.com/users/Admin@org2.example.com/msp/keystore'),
    mspId: 'Org2MSP',
  },
  Org3MSP: {
    peerEndpoint: 'localhost:11051',
    peerHostAlias: 'peer0.org3.example.com',
    tlsCertPath: path.join(NETWORK_PATH, 'organizations/peerOrganizations/org3.example.com/peers/peer0.org3.example.com/tls/ca.crt'),
    certPath: path.join(NETWORK_PATH, 'organizations/peerOrganizations/org3.example.com/users/Admin@org3.example.com/msp/signcerts/cert.pem'),
    keyDirPath: path.join(NETWORK_PATH, 'organizations/peerOrganizations/org3.example.com/users/Admin@org3.example.com/msp/keystore'),
    mspId: 'Org3MSP',
  },
};

const CHANNEL_NAME   = process.env.CHANNEL_NAME   || 'main-supplychain';
const CHAINCODE_NAME = process.env.CHAINCODE_NAME || 'supplychain';

function getFirstFile(dirPath) {
  const files = fs.readdirSync(dirPath);
  return path.join(dirPath, files[0]);
}

function parseResult(result) {
  if (!result || result.length === 0) return null;
  const str = Buffer.from(result).toString('utf8').trim();
  if (!str || str === 'null') return null;
  try {
    return JSON.parse(str);
  } catch (e) {
    console.error('Failed to parse chaincode response:', str);
    throw new Error(`Invalid JSON from chaincode: ${str}`);
  }
}

async function getGateway(mspId) {
  const config = ORG_CONFIG[mspId];
  if (!config) throw new Error(`Unknown MSP: ${mspId}`);

  const tlsRootCert = fs.readFileSync(config.tlsCertPath);
  const credentials = grpc.credentials.createSsl(tlsRootCert);
  const client = new grpc.Client(config.peerEndpoint, credentials, {
    'grpc.ssl_target_name_override': config.peerHostAlias,
  });

  const certPem    = fs.readFileSync(config.certPath).toString();
  const keyPem     = fs.readFileSync(getFirstFile(config.keyDirPath)).toString();
  const privateKey = crypto.createPrivateKey(keyPem);

  const gateway = connect({
    client,
    identity: { mspId: config.mspId, credentials: Buffer.from(certPem) },
    signer: signers.newPrivateKeySigner(privateKey),
  });

  return { gateway, client };
}

async function submitTx(mspId, fnName, ...args) {
  const { gateway, client } = await getGateway(mspId);
  try {
    const network  = gateway.getNetwork(CHANNEL_NAME);
    const contract = network.getContract(CHAINCODE_NAME);
    const result   = await contract.submitTransaction(fnName, ...args.map(String));
    return parseResult(result) || { success: true };
  } finally {
    gateway.close();
    client.close();
  }
}

async function evaluateTx(mspId, fnName, ...args) {
  const { gateway, client } = await getGateway(mspId);
  try {
    const network  = gateway.getNetwork(CHANNEL_NAME);
    const contract = network.getContract(CHAINCODE_NAME);
    const result   = await contract.evaluateTransaction(fnName, ...args.map(String));
    return parseResult(result);
  } finally {
    gateway.close();
    client.close();
  }
}

module.exports = { submitTx, evaluateTx };
