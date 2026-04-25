const AfricasTalking = require('africastalking');

const at = AfricasTalking({
  apiKey:   process.env.AT_API_KEY   || 'sandbox',
  username: process.env.AT_USERNAME  || 'sandbox',
});

const sms = at.SMS;

async function sendSMS(phone, message) {
  if (!phone || phone === '') {
    console.log(`SMS skipped — no phone number`);
    return;
  }
  try {
    const result = await sms.send({
      to:      [phone],
      message: message,
      from:    process.env.AT_SENDER_ID || 'KirinyagaCoop',
    });
    console.log(`SMS sent to ${phone}:`, result);
    return result;
  } catch (err) {
    console.error(`SMS failed to ${phone}:`, err.message);
  }
}

module.exports = { sendSMS };
