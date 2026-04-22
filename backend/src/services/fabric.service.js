'use strict';

const grpc = require('@grpc/grpc-js');
const { connect, hash, signers } = require('@hyperledger/fabric-gateway');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { getPeerDetails } = require('../utils/certUtils');

const NETWORK_PATH = process.env.FABRIC_NETWORK_PATH;
const CHANNEL_NAME = process.env.CHANNEL_NAME;
const CHAINCODE_NAME = process.env.CHAINCODE_NAME;

async function newGrpcConnection(mspID) {
  const peer = getPeerDetails(mspID);
  const tlsCert = fs.readFileSync(peer.tlsCertPath);
  const credentials = grpc.credentials.createSsl(tlsCert);
  return new grpc.Client(`${peer.host}:${peer.port}`, credentials, {
    'grpc.ssl_target_name_override': `peer0.${mspID.toLowerCase().replace('msp', '')}.example.com`,
  });
}

function getAdminIdentity(mspID) {
  const orgMap = {
    'Org1MSP': 'org1.example.com',
    'Org2MSP': 'org2.example.com',
    'Org3MSP': 'org3.example.com',
  };
  const orgDomain = orgMap[mspID];
  const certPath = path.join(NETWORK_PATH, 'organizations/peerOrganizations', orgDomain, 'users', `Admin@${orgDomain}`, 'msp/signcerts/cert.pem');
  const keyPath = path.join(NETWORK_PATH, 'organizations/peerOrganizations', orgDomain, 'users', `Admin@${orgDomain}`, 'msp/keystore');
  const cert = fs.readFileSync(certPath);
  const keyFiles = fs.readdirSync(keyPath);
  const key = fs.readFileSync(path.join(keyPath, keyFiles[0]));
  return { cert, key, mspID };
}

async function getGateway(mspID) {
  const client = await newGrpcConnection(mspID);
  const { cert, key } = getAdminIdentity(mspID);
  const identity = { mspId: mspID, credentials: cert };
  const privateKey = crypto.createPrivateKey(key);
  const signer = signers.newPrivateKeySigner(privateKey);
  const gateway = connect({ client, identity, signer, hash: hash.sha256 });
  return { gateway, client };
}

function parseResult(result) {
  if (!result || result.length === 0) return { success: true };

  // Convert Uint8Array to Buffer then to string
  const buffer = Buffer.from(result);
  const str = buffer.toString('utf8').trim();

  if (!str) return { success: true };

  try {
    return JSON.parse(str);
  } catch (e) {
    return str;
  }
}

async function submitTransaction(mspID, functionName, ...args) {
  const { gateway, client } = await getGateway(mspID);
  try {
    const network = gateway.getNetwork(CHANNEL_NAME);
    const contract = network.getContract(CHAINCODE_NAME);
    const result = await contract.submitTransaction(functionName, ...args);
    return parseResult(result);
  } finally {
    gateway.close();
    client.close();
  }
}

async function evaluateTransaction(mspID, functionName, ...args) {
  const { gateway, client } = await getGateway(mspID);
  try {
    const network = gateway.getNetwork(CHANNEL_NAME);
    const contract = network.getContract(CHAINCODE_NAME);
    const result = await contract.evaluateTransaction(functionName, ...args);
    return parseResult(result);
  } finally {
    gateway.close();
    client.close();
  }
}

module.exports = { submitTransaction, evaluateTransaction };
