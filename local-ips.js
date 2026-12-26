// The machine's own IPv4 addresses, for nomadic 911 (PulseVoice PR #1590). The web app reports them so PulseVoice can
// tell which campus building's network the computer is on and keep the number's 911 address there. A browser cannot
// read them, which is why the shell does.
//
// Only addresses are returned: no interface names, MAC addresses or anything else about the machine.
const os = require('node:os');

/** IPv4, not internal (loopback), not link-local (169.254/16), de-duplicated, at most 16 (the API's limit). */
function localIpv4s(interfaces = os.networkInterfaces()) {
  const out = [];
  for (const list of Object.values(interfaces || {})) {
    for (const a of list || []) {
      const v4 = a && (a.family === 'IPv4' || a.family === 4);
      if (!v4 || a.internal || typeof a.address !== 'string') continue;
      if (a.address.startsWith('169.254.') || out.includes(a.address)) continue;
      out.push(a.address);
    }
  }
  return out.slice(0, 16);
}

module.exports = { localIpv4s };
