// backend/org-db.js
const fs = require('fs');
const path = require('path');

const ORG_DB_PATH = path.join(__dirname, 'org-db.json');

function loadOrgDb() {
  try {
    if (!fs.existsSync(ORG_DB_PATH)) {
      const initial = { devices: [] };
      fs.writeFileSync(ORG_DB_PATH, JSON.stringify(initial, null, 2));
      return initial;
    }
    const raw = fs.readFileSync(ORG_DB_PATH, 'utf8') || '{}';
    return JSON.parse(raw);
  } catch (e) {
    console.error('[ORG-DB] load error:', e);
    return { devices: [] };
  }
}

function saveOrgDb(db) {
  try {
    fs.writeFileSync(ORG_DB_PATH, JSON.stringify(db, null, 2));
  } catch (e) {
    console.error('[ORG-DB] save error:', e);
  }
}

function upsertDevice(device) {
  const db = loadOrgDb();
  db.devices = db.devices || [];

  const idx = db.devices.findIndex(d => d.deviceId === device.deviceId);
  if (idx >= 0) {
    db.devices[idx] = { ...db.devices[idx], ...device, lastSeen: new Date().toISOString() };
  } else {
    db.devices.push({
      ...device,
      createdAt: new Date().toISOString(),
      lastSeen: new Date().toISOString(),
    });
  }

  saveOrgDb(db);
  return db.devices;
}

function getDevices() {
  const db = loadOrgDb();
  return db.devices || [];
}

function getDeviceLogs(deviceId) {
  const db = loadOrgDb();
  const dev = (db.devices || []).find(d => d.deviceId === deviceId);
  return dev?.logs || [];
}

function appendDeviceLog(deviceId, logEntry) {
  const db = loadOrgDb();
  db.devices = db.devices || [];

  const idx = db.devices.findIndex(d => d.deviceId === deviceId);
  if (idx < 0) {
    db.devices.push({
      deviceId,
      owner: 'unknown',
      hostname: deviceId,
      lastSeen: new Date().toISOString(),
      logs: [logEntry],
    });
  } else {
    const dev = db.devices[idx];
    dev.logs = dev.logs || [];
    dev.logs.push(logEntry);
    dev.lastSeen = new Date().toISOString();
  }

  saveOrgDb(db);
}

module.exports = {
  upsertDevice,
  getDevices,
  getDeviceLogs,
  appendDeviceLog,
};
