// backend/db.js
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'server-data.json');

function loadDb() {
  if (!fs.existsSync(DB_PATH)) {
    const initial = { devices: [] };
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2));
    return initial;
  }
  const raw = fs.readFileSync(DB_PATH, 'utf8') || '{}';
  try {
    return JSON.parse(raw);
  } catch {
    return { devices: [] };
  }
}

function saveDb(db) {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
}

function upsertDevice({ deviceId, orgId, os, hostname, username }) {
  const db = loadDb();
  let dev = db.devices.find((d) => d.deviceId === deviceId);

  if (!dev) {
    dev = {
      deviceId,
      orgId,
      os,
      hostname,
      username,
      lastSeen: new Date().toISOString(),
      risk: { score: 0, level: 'Low' },
      logs: [],
    };
    db.devices.push(dev);
  } else {
    dev.orgId = orgId ?? dev.orgId;
    dev.os = os ?? dev.os;
    dev.hostname = hostname ?? dev.hostname;
    dev.username = username ?? dev.username;
    dev.lastSeen = new Date().toISOString();
  }

  saveDb(db);
  return dev;
}

function addDeviceLog(deviceId, log) {
  const db = loadDb();
  const dev = db.devices.find((d) => d.deviceId === deviceId);
  if (!dev) return null;

  dev.logs.push(log);
  dev.lastSeen = new Date().toISOString();

  // simple risk scoring
  const action = log.action;
  let delta = 1;
  if (action === 'zip_created') delta = 5;
  if (action === 'usb_connected') delta = 10;

  dev.risk.score = (dev.risk.score || 0) + delta;
  if (dev.risk.score <= 20) dev.risk.level = 'Low';
  else if (dev.risk.score <= 40) dev.risk.level = 'Medium';
  else dev.risk.level = 'High';

  saveDb(db);
  return dev;
}

function getDevices() {
  const db = loadDb();
  return db.devices;
}

function getDevice(deviceId) {
  const db = loadDb();
  return db.devices.find((d) => d.deviceId === deviceId) || null;
}

module.exports = {
  upsertDevice,
  addDeviceLog,
  getDevices,
  getDevice,
};
