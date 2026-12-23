'use strict';
'require view';
'require fs';
'require ui';
'require uci';
'require poll';

function call(arg) {
  return fs.exec('/usr/sbin/lte-ctl', [ arg ]);
}
function read() {
  return call('status').then(function(r) {
    try { return JSON.parse(r.stdout); } catch (e) { return {}; }
  }).catch(function() { return {}; });
}
function row(id, label) {
  return E('tr', { 'class': 'tr' }, [
    E('td', { 'class': 'td left', 'width': '33%' }, label),
    E('td', { 'class': 'td left', 'id': 'lte-' + id }, '-')
  ]);
}
function button(mode, label) {
  return E('button', {
    'id': 'lte-btn-' + mode, 'class': 'btn cbi-button',
    'click': ui.createHandlerFn(null, function() {
      return call(mode).then(read).then(show);
    })
  }, label);
}
function put(id, text) {
  var n = document.getElementById('lte-' + id);
  if (n) n.textContent = text || '-';
}
function show(s) {
  var mode = (s.enabled == 1) ? 'on' : (s.backup == 1 ? 'auto' : 'off');
  put('etat', {
    auto: _('Auto: 4G starts only when the main router is lost'),
    on: _('On: 4G always connected, the main router keeps priority'),
    off: _('Off: 4G stays off, even after a reboot')
  }[mode]);
  put('auto', mode == 'off' ? '-' : _(s.backup_state || 'waiting'));
  [ 'auto', 'on', 'off' ].forEach(function(m) {
    var b = document.getElementById('lte-btn-' + m);
    if (b) b.className = 'btn cbi-button' +
      (m == mode ? ' cbi-button-positive important' : '');
  });
  put('cnx', s.up == 1 ? _('Connected, address %s').format(s.ip) : _('Not connected'));
  put('modem', s.modem == 1 ? _('Present') : _('Absent'));
  put('radio', s.radio == 'ONLINE' ? _('Radio on') :
               (s.radio ? _('Radio off') : '-'));
  put('op', s.operateur);
  put('sig', s.rsrp ? s.rsrp + ' dBm (RSRP)' : '-');
  put('msg', s.message ? _(s.message) : '');
}

return view.extend({
  load: function() {
    return Promise.all([ read(), uci.load('network') ]);
  },
  render: function(data) {
    var apn = E('input', {
      'class': 'cbi-input-text', 'type': 'text',
      'value': uci.get('network', 'lte', 'apn') || ''
    });
    var node = E('div', { 'class': 'cbi-map' }, [
      E('h2', {}, _('4G on/off')),
      E('div', { 'class': 'cbi-section' }, [
        E('table', { 'class': 'table' }, [
          row('etat', _('Setting')), row('auto', _('Backup')), row('cnx', _('Connection')),
          row('modem', _('Modem')), row('radio', _('Radio')),
          row('op', _('Operator')), row('sig', _('Signal')),
          row('msg', _('Last message'))
        ]),
        E('p', {}, [ button('auto', _('Auto')), ' ',
          button('on', _('On')), ' ', button('off', _('Off')) ]),
        E('p', {}, _('In Auto and On, both networks switch to 4G when the main router is gone, and go back to it when it returns.'))
      ]),
      E('div', { 'class': 'cbi-section' }, [
        E('h3', {}, _('Operator APN')),
        E('p', {}, [ apn, ' ', E('button', {
          'class': 'btn cbi-button cbi-button-save',
          'click': ui.createHandlerFn(this, function(ev) {
            uci.set('network', 'lte', 'apn', apn.value.trim());
            return uci.save().then(function() {
              return ui.changes.apply(false);
            });
          })
        }, _('Save')) ])
      ])
    ]);
    window.setTimeout(function() { show(data[0]); }, 0);
    poll.add(function() { return read().then(show); }, 10);
    return node;
  },
  handleSave: null, handleSaveApply: null, handleReset: null
});
