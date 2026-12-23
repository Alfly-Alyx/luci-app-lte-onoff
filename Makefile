include $(TOPDIR)/rules.mk

LUCI_TITLE:=LuCI persistent LTE modem on/off switch
LUCI_DESCRIPTION:=Persistent on/off switch for a Sierra Wireless EM7455 (MBIM) modem, with FCC authentication
LUCI_DEPENDS:=+luci-base +kmod-usb-net-cdc-mbim +kmod-usb-serial-qualcomm +luci-proto-mbim +mbim-utils +qmi-utils +sms-tool +iputils-arping
LUCI_PKGARCH:=all

PKG_NAME:=luci-app-lte-onoff
PKG_VERSION:=1.1.0
PKG_RELEASE:=1
PKG_LICENSE:=MIT
PKG_LICENSE_FILES:=LICENSE

define Build/Prepare/luci-app-lte-onoff
	chmod 0755 $(PKG_BUILD_DIR)/root/usr/sbin/lte-ctl
	chmod 0755 $(PKG_BUILD_DIR)/root/usr/sbin/lte-backup
	chmod 0755 $(PKG_BUILD_DIR)/root/etc/init.d/lte-backup
	chmod 0755 $(PKG_BUILD_DIR)/root/etc/init.d/lte
endef

define Package/luci-app-lte-onoff/prerm
#!/bin/sh
[ -n "$${IPKG_INSTROOT}" ] && exit 0
[ "$${PKG_UPGRADE}" = 1 ] && exit 0
/etc/init.d/lte-backup stop >/dev/null 2>&1
/etc/init.d/lte-backup disable
uci -q set lte.main.enabled=0 && uci commit lte
/usr/sbin/lte-ctl apply >/dev/null 2>&1
/etc/init.d/lte disable
for s in lte lan_lte sec_lte; do uci -q delete firewall.$$s; done
z=$$(uci show firewall | sed -n "s/^firewall\.\(.*\)\.name='lan'$$/\1/p" | head -n1)
[ -n "$$z" ] && uci -q del_list firewall.$$z.network='lte_lan'
uci commit firewall
uci -q delete network.lte
uci commit network
rm -f /etc/config/lte /tmp/lte.message
/etc/init.d/firewall reload >/dev/null 2>&1
ubus call network reload
exit 0
endef

include $(TOPDIR)/feeds/luci/luci.mk

# call BuildPackage - OpenWrt buildroot signature
