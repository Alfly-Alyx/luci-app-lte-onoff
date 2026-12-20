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
function put(id, text) {
  var n = document.getElementById('lte-' + id);
  if (n) n.textContent = text || '-';
}
function show(s) {
  var on = (s.enabled == 1);
  put('etat', on ? 'ON : la 4G revient a chaque redemarrage'
                 : 'OFF : la 4G reste eteinte au redemarrage');
  put('cnx', s.up == 1 ? 'Connectee, adresse ' + s.ip : 'Non connectee');
  put('modem', s.modem == 1 ? 'Present' : 'Absent');
  put('radio', s.radio == 'ONLINE' ? 'Allumee' :
               (s.radio ? 'Eteinte' : '-'));
  put('op', s.operateur);
  put('sig', s.rsrp ? s.rsrp + ' dBm (RSRP)' : '-');
  put('msg', s.message);
  var b = document.getElementById('lte-btn');
  if (b) {
    b.textContent = on ? 'Eteindre la 4G (OFF)' : 'Allumer la 4G (ON)';
    b.className = 'btn cbi-button ' +
      (on ? 'cbi-button-negative' : 'cbi-button-positive');
    b.setAttribute('data-next', on ? 'off' : 'on');
  }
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
      E('h2', {}, '4G marche / arret'),
      E('div', { 'class': 'cbi-section' }, [
        E('table', { 'class': 'table' }, [
          row('etat', 'Reglage'), row('cnx', 'Connexion'),
          row('modem', 'Modem'), row('radio', 'Radio'),
          row('op', 'Operateur'), row('sig', 'Signal'),
          row('msg', 'Dernier message')
        ]),
        E('p', {}, E('button', {
          'id': 'lte-btn', 'class': 'btn cbi-button', 'data-next': 'on',
          'click': ui.createHandlerFn(this, function(ev) {
            var next = document.getElementById('lte-btn')
              .getAttribute('data-next');
            return call(next).then(read).then(show);
          })
        }, '...'))
      ]),
      E('div', { 'class': 'cbi-section' }, [
        E('h3', {}, 'APN de l\'operateur'),
        E('p', {}, [ apn, ' ', E('button', {
          'class': 'btn cbi-button cbi-button-save',
          'click': ui.createHandlerFn(this, function(ev) {
            uci.set('network', 'lte', 'apn', apn.value.trim());
            return uci.save().then(function() {
              return ui.changes.apply(false);
            });
          })
        }, 'Enregistrer') ])
      ])
    ]);
    window.setTimeout(function() { show(data[0]); }, 0);
    poll.add(function() { return read().then(show); }, 10);
    return node;
  },
  handleSave: null, handleSaveApply: null, handleReset: null
});
