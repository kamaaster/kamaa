'use strict';

const AfricasTalking = require('africastalking');

const at = AfricasTalking({
  apiKey: process.env.AT_API_KEY,
  username: process.env.AT_USERNAME || 'sandbox',
});

const SMS = at.SMS;

/**
 * Sends SMS notification to a farmer
 */
async function sendSMS(phone, message) {
  try {
    const result = await SMS.send({
      to: [phone],
      message,
      from: 'MutiraCoop',
    });
    console.log('SMS sent:', result);
    return result;
  } catch (err) {
    console.error('SMS failed:', err.message);
    // Don't throw - SMS failure should not fail the transaction
  }
}

/**
 * SMS templates in English and Kiswahili
 */
const templates = {
  deliveryRecorded: (farmerName, kg, batchID, language) => {
    if (language === 'sw') {
      return `Habari ${farmerName}, uwasilishaji wako wa ${kg}kg umerekodiwa katika kundi ${batchID}. Asante - Mutira Coop`;
    }
    return `Dear ${farmerName}, your delivery of ${kg}kg has been recorded in batch ${batchID}. Thank you - Mutira Coop`;
  },

  batchCertified: (farmerName, batchID, grade, language) => {
    if (language === 'sw') {
      return `Habari ${farmerName}, kahawa yako katika kundi ${batchID} imepata daraja ${grade}. Asante - Mutira Coop`;
    }
    return `Dear ${farmerName}, your coffee in batch ${batchID} has been certified Grade ${grade}. Thank you - Mutira Coop`;
  },

  batchSold: (farmerName, batchID, pricePerKg, language) => {
    if (language === 'sw') {
      return `Habari ${farmerName}, kundi ${batchID} limeuzwa kwa KES ${pricePerKg}/kg. Malipo yako yamerekodiwa. - Mutira Coop`;
    }
    return `Dear ${farmerName}, batch ${batchID} sold at KES ${pricePerKg}/kg. Your share has been recorded. - Mutira Coop`;
  },

  seasonClosed: (farmerName, netPayout, language) => {
    if (language === 'sw') {
      return `Habari ${farmerName}, msimu umefungwa. Malipo yako ya mwisho: KES ${netPayout}. Angalia app kwa maelezo. - Mutira Coop`;
    }
    return `Dear ${farmerName}, season closed. Your net payout: KES ${netPayout}. Check the app for details. - Mutira Coop`;
  },

  loanApproved: (farmerName, amount, remaining, language) => {
    if (language === 'sw') {
      return `Habari ${farmerName}, mkopo wa KES ${amount} umeidhinishwa. Mkopo uliobaki: KES ${remaining}. - Mutira Coop`;
    }
    return `Dear ${farmerName}, SACCO loan of KES ${amount} approved. Credit remaining: KES ${remaining}. - Mutira Coop`;
  },

  loanRejected: (farmerName, amount, creditLimit, language) => {
    if (language === 'sw') {
      return `Habari ${farmerName}, mkopo wa KES ${amount} umekataliwa. Umezidi kikomo cha KES ${creditLimit}. - Mutira Coop`;
    }
    return `Dear ${farmerName}, SACCO loan of KES ${amount} rejected. Exceeds credit limit of KES ${creditLimit}. - Mutira Coop`;
  },

  collectionSchedule: (dates, location, time, language) => {
    if (language === 'sw') {
      return `Siku za kukusanya: ${dates} saa ${time}. Mahali: ${location}. Leteni mavuno yenu. - Mutira Coop`;
    }
    return `Collection days: ${dates} at ${time}. Location: ${location}. Bring your harvest. - Mutira Coop`;
  },
};

module.exports = { sendSMS, templates };
