'use strict';

require('dotenv').config();
const app = require('./app');

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`Kirinyaga Coffee Chain Backend running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`Channel: ${process.env.CHANNEL_NAME}`);
  console.log(`Chaincode: ${process.env.CHAINCODE_NAME}`);
});
