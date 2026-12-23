# luci-app-lte-onoff

[Français](#français) · [English](#english)

## Français

Bouton marche / arrêt pour un modem 4G **Sierra Wireless EM7455** (mode MBIM),
dans LuCI : **Modem → 4G marche / arrêt**. Pour OpenWrt 25.12 (`apk`). La page suit la
langue de LuCI (français, anglais).

- **Auto** : la 4G est coupée et démarre seule en secours (voir plus bas).
- **On** : la 4G reste connectée, et revient à chaque redémarrage du routeur.
- **Off** : la radio est coupée, et le reste après un redémarrage.
- **Secours** (Auto et On) : la 4G démarre quand le routeur principal (la box)
  n'est plus là (éteint ou débranché), et s'arrête à son retour. Pendant ce
  temps, ce routeur reprend l'adresse et le DHCP de la box, pour que les
  appareils du réseau principal passent par la 4G sans rien changer. Une box
  allumée mais sans Internet ne déclenche pas la 4G.
- La page affiche l'état du modem, l'opérateur, le signal et l'APN.
- Les modems vendus pour des portables (Lenovo par exemple) gardent leur radio
  éteinte tant que le PC ne leur envoie pas l'authentification FCC. Le paquet
  l'envoie à chaque mise en marche.

À l'installation, le paquet crée :

- l'interface réseau `lte` (MBIM, IPv4, métrique 50 : elle sert de secours si
  une autre connexion a une métrique plus basse) ;
- une zone de pare-feu `lte` qui refuse tout ce qui entre depuis la 4G, et
  autorise les zones `lan` et `sec` à sortir (`sec` est ignorée si elle
  n'existe pas).

L'APN est réglé sur `orange.fr` par défaut : à changer dans la page LuCI.
La désinstallation retire l'interface, la zone et le réglage.

**Prérequis :** le modem doit être vu sur `/dev/cdc-wdm0`, avec ses ports AT
(`/dev/ttyUSB2`). S'il est en mode « MBIM seul » :

```sh
qmicli -d /dev/cdc-wdm0 -p --device-open-mbim --dms-swi-set-usb-composition=8
```

**Installation :**

```sh
apk add --allow-untrusted /tmp/luci-app-lte-onoff-1.1.0-r1.apk
```

**Installation avec mises à jour dans LuCI** (Système > Logiciels) :

```sh
R=https://github.com/Alfly-Alyx/luci-app-lte-onoff
wget -O /etc/apk/keys/alfly-alyx.pem \
  https://raw.githubusercontent.com/Alfly-Alyx/luci-app-lte-onoff/main/alfly-alyx.pem
echo "$R/releases/latest/download/packages.adb" \
  >> /etc/apk/repositories.d/customfeeds.list
apk update
apk add luci-app-lte-onoff
```

**En ligne de commande :** `lte-ctl auto`, `lte-ctl on`, `lte-ctl off`,
`lte-ctl status`.

**État des essais :** sur un Banana Pi BPI-R3 (OpenWrt 25.12.4 et 25.12.6) avec
un EM7455 (firmware 02.33.03.00), l'installation, la désinstallation, l'appel
ON / OFF, l'authentification FCC, la lecture de la SIM et le maintien de OFF
après redémarrage sont vérifiés. La connexion 4G elle-même n'est pas encore
vérifiée, et le secours automatique n'a été essayé que sur un réseau
virtuel.

## English

On/off switch for a **Sierra Wireless EM7455** LTE modem (MBIM mode) in LuCI:
**Modem → 4G on/off**. For OpenWrt 25.12 (`apk`). The page follows the LuCI
language (English, French).

- **Auto**: 4G is off and starts by itself as a backup (see below).
- **On**: 4G stays connected, and comes back after every router reboot.
- **Off**: the radio is off and stays off after a reboot.
- **Backup** (Auto and On): 4G starts when the main router is gone (off or
  unplugged), and stops when it is back. Meanwhile, this router takes over the
  main router's address and DHCP, so devices on the main network use 4G
  unchanged. A main router that is on but offline does not start 4G.
- The page shows modem state, operator, signal and APN.
- Laptop-branded modems (Lenovo for instance) keep their radio off until the
  host sends the FCC authentication. The package sends it on every start.

On installation the package creates a `lte` network interface (MBIM, IPv4,
metric 50, so it acts as a backup when another connection has a lower metric)
and a `lte` firewall zone that rejects all incoming traffic from LTE and lets
the `lan` and `sec` zones out (`sec` is ignored if it does not exist).

The default APN is `orange.fr`; change it in the LuCI page. Uninstalling
removes the interface, the zone and the setting.

**Requirements:** the modem must appear as `/dev/cdc-wdm0` with its AT ports
(`/dev/ttyUSB2`). If it is in "MBIM only" mode, run the `qmicli` command above.

**Install:** `apk add --allow-untrusted /tmp/luci-app-lte-onoff-1.1.0-r1.apk`

**Install with updates shown in LuCI** (System > Software): run the block
above under "Installation avec mises à jour dans LuCI".

**Command line:** `lte-ctl auto`, `lte-ctl on`, `lte-ctl off`,
`lte-ctl status`.

**Test status:** on a Banana Pi BPI-R3 (OpenWrt 25.12.4 and 25.12.6) with an
EM7455 (firmware 02.33.03.00), installation, removal, ON / OFF calls, FCC
authentication, SIM detection and OFF persisting across a reboot are verified.
The LTE data connection itself has not been verified yet, and the automatic
backup has only been tested on a virtual network.

## Licence

MIT
