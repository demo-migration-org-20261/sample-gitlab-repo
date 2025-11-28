// backend/device-id.js
const os = require('os');

function getDeviceId() {
  return os.hostname();
}

module.exports = { getDeviceId };
