const { test } = require('node:test');
const assert = require('node:assert/strict');
const { localIpv4s } = require('../local-ips');

test('reports external IPv4 only: no loopback, link-local or IPv6, no duplicates', () => {
  const ifaces = {
    lo: [{ family: 'IPv4', address: '127.0.0.1', internal: true }],
    'Wi-Fi': [
      { family: 'IPv6', address: 'fe80::1', internal: false },
      { family: 'IPv4', address: '10.20.30.9', internal: false },
    ],
    Ethernet: [{ family: 4, address: '192.168.1.5', internal: false }, { family: 'IPv4', address: '10.20.30.9', internal: false }],
    APIPA: [{ family: 'IPv4', address: '169.254.10.1', internal: false }],
  };
  assert.deepEqual(localIpv4s(ifaces), ['10.20.30.9', '192.168.1.5']);
});

test('caps at 16 and copes with nothing', () => {
  const many = { e: Array.from({ length: 20 }, (_, i) => ({ family: 'IPv4', address: `10.0.0.${i + 1}`, internal: false })) };
  assert.equal(localIpv4s(many).length, 16);
  assert.deepEqual(localIpv4s({}), []);
  assert.ok(Array.isArray(localIpv4s()));
});
