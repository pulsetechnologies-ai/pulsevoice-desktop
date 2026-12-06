// The mini call window must be on top every time it shows, even if another program took it out of the always-on-top
// band since the last call. Electron is replaced by a small fake; only the window calls matter here.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const Module = require('node:module');

const made = [];
class FakeWindow {
  constructor(opts) {
    this.top = opts.alwaysOnTop === true;
    this.visible = false;
    this.focused = false;
    this.webContents = {
      session: { setPermissionRequestHandler() {} },
      on() {}, once() {}, setWindowOpenHandler() {}, send() {}, isLoading: () => false,
    };
    made.push(this);
  }
  setAlwaysOnTop(on) { this.top = on; }
  setVisibleOnAllWorkspaces() {}
  setPosition() {}
  on() {}
  loadFile() {}
  isVisible() { return this.visible; }
  showInactive() { this.visible = true; }
  show() { this.visible = true; this.focused = true; }
  hide() { this.visible = false; }
}
const electron = {
  BrowserWindow: FakeWindow,
  screen: { getPrimaryDisplay: () => ({ workArea: { x: 0, y: 0, width: 1920, height: 1040 } }) },
  ipcMain: { on() {} },
};
const load = Module._load;
Module._load = function (request, ...rest) { return request === 'electron' ? electron : load.call(this, request, ...rest); };
const { createMiniWindow } = require('../mini-window');
Module._load = load;

test('the mini window is put back on top each time it shows, without taking focus', () => {
  const mini = createMiniWindow({ strings: () => ({}), onAction() {} });
  const call = { status: 'ringing', direction: 'in', remote: '+15555550123', name: '', muted: false };
  mini.show(call);
  const w = made[0];
  assert.equal(w.top, true);

  mini.hide();
  w.top = false; // another program dropped it out of the always-on-top band between calls
  mini.show(call);
  assert.equal(w.visible, true);
  assert.equal(w.top, true);

  w.top = false; // or while it was showing: the next call update puts it back
  mini.show({ ...call, status: 'active' });
  assert.equal(w.top, true);
  assert.equal(made.length, 1);
  assert.equal(w.focused, false);
});
