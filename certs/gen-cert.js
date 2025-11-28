// certs/gen-cert.js
// Simple self-signed root CA generator using node-forge

const fs = require('fs');
const path = require('path');
const forge = require('node-forge');

const certDir = __dirname;
const caKeyPath = path.join(certDir, 'ca-key.pem');
const caCertPath = path.join(certDir, 'ca-cert.pem');

if (fs.existsSync(caKeyPath) || fs.existsSync(caCertPath)) {
  console.log('CA already exists. Delete files if you want to regenerate.');
  process.exit(0);
}

// Generate keypair
const keys = forge.pki.rsa.generateKeyPair(2048);
const cert = forge.pki.createCertificate();

cert.publicKey = keys.publicKey;
cert.serialNumber = (Date.now()).toString();
cert.validity.notBefore = new Date();
cert.validity.notAfter = new Date();
cert.validity.notAfter.setFullYear(cert.validity.notBefore.getFullYear() + 10);

// Subject / Issuer (self-signed)
const attrs = [
  { name: 'commonName', value: 'Local DLP Proxy Root CA' },
  { name: 'countryName', value: 'IN' },
  { shortName: 'ST', value: 'DL' },
  { name: 'localityName', value: 'Localhost' },
  { name: 'organizationName', value: 'DLP Proxy' },
  { shortName: 'OU', value: 'Security' }
];

cert.setSubject(attrs);
cert.setIssuer(attrs);

// CA extensions
cert.setExtensions([
  { name: 'basicConstraints', cA: true },
  { name: 'keyUsage', keyCertSign: true, digitalSignature: true, cRLSign: true },
  { name: 'subjectKeyIdentifier' }
]);

// Self-sign
cert.sign(keys.privateKey, forge.md.sha256.create());

const pemKey = forge.pki.privateKeyToPem(keys.privateKey);
const pemCert = forge.pki.certificateToPem(cert);

fs.writeFileSync(caKeyPath, pemKey);
fs.writeFileSync(caCertPath, pemCert);

console.log('Root CA generated:');
console.log('  Key :', caKeyPath);
console.log('  Cert:', caCertPath);
console.log('\nImport ca-cert.pem into OS trusted certificates for full HTTPS MITM.');
