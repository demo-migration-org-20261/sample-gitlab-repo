// backend/server.js
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { upsertDevice, getDevices, getDeviceLogs, appendDeviceLog } = require('./org-db');
const { getDeviceId } = require('./device-id');

const app = express();
const PORT = 4000;

app.use(cors());
app.use(bodyParser.json());

// health
app.get('/health', (_req, res) => {
  res.json({ ok: true, ts: new Date().toISOString() });
});

app.post('/api/agent/register', (req, res) => {
  const deviceId = req.body.deviceId || getDeviceId();

  const device = {
    deviceId,
    owner: req.body.owner || 'Unknown user',
    hostname: req.body.hostname || deviceId,
    os: req.body.os || process.platform,
    networkStatus: req.body.networkStatus || 'unknown',
  };

  const devices = upsertDevice(device);
  res.json({ ok: true, deviceId, devicesCount: devices.length });
});

app.post('/api/agent/event', (req, res) => {
  const deviceId = req.body.deviceId || getDeviceId();

  const logEntry = {
    action: req.body.action,
    filePath: req.body.filePath,
    time: req.body.time || new Date().toISOString(),
  };

  appendDeviceLog(deviceId, logEntry);
  res.json({ ok: true });
});

// ----- Admin side APIs -----

app.get('/api/admin/devices', (_req, res) => {
  const devices = getDevices();
  res.json({ devices });
});

// নির্দিষ্ট ডিভাইসের logs
app.get('/api/admin/devices/:deviceId/logs', (req, res) => {
  const deviceId = req.params.deviceId;
  const logs = getDeviceLogs(deviceId);
  res.json({ deviceId, logs });
});

app.listen(PORT, () => {
  console.log(`[ORG-BACKEND] listening on http://localhost:${PORT}`);
});
