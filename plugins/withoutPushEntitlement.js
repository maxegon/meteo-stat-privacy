// Le notifiche sono solo locali: l'entitlement push aggiunto da
// expo-notifications richiederebbe la capability Push nel profilo di firma.
const { withEntitlementsPlist } = require('expo/config-plugins');

module.exports = config => withEntitlementsPlist(config, c => {
  delete c.modResults['aps-environment'];
  return c;
});
