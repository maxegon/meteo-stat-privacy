import React, { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Linking, Modal, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { PROVIDERS } from '../services/providers';
import { EXTERNAL_APPS } from '../services/externalApps';
import AnimatedGradientBg from '../components/AnimatedGradientBg';
import AlertSettingsModal from '../components/AlertSettingsModal';
import PrivacyPolicyScreen from './PrivacyPolicyScreen';
import AffidabilitaScreen from './AffidabilitaScreen';
import DeviceDiagnostics from '../components/DeviceDiagnostics';
import { useTheme } from '../context/ThemeContext';
import { readErrorLogs, clearErrorLogs } from '../utils/errorLogger';

import appJson from '../../app.json';

const APP_VERSION = appJson.expo.version;
const DEV_TAPS_REQUIRED = 5;
const IS_ANDROID = Platform.OS === 'android';
const STORE_NAME = IS_ANDROID ? 'Google Play' : 'App Store';

export default function InfoScreen() {
  const [showPolicy, setShowPolicy]     = useState(false);
  const [showAffid, setShowAffid]       = useState(false);
  const [showAlertSettings, setShowAlertSettings] = useState(false);
  const [showDiag, setShowDiag]         = useState(false);
  const [logs, setLogs]                 = useState([]);
  const [tapCount, setTapCount]         = useState(0);
  const tapTimer                        = useRef(null);
  const { colors: c } = useTheme();
  const styles = useMemo(() => makeStyles(c), [c]);

  // Carica i log quando la sezione diagnostica viene aperta
  useEffect(() => {
    if (showDiag) {
      readErrorLogs().then(setLogs);
    }
  }, [showDiag]);

  // 5 tap rapidi sulla versione → rivela la sezione diagnostica
  const handleVersionTap = useCallback(() => {
    clearTimeout(tapTimer.current);
    setTapCount(prev => {
      const next = prev + 1;
      if (next >= DEV_TAPS_REQUIRED) {
        setShowDiag(d => !d);
        return 0;
      }
      // Reset se non si completa entro 2s
      tapTimer.current = setTimeout(() => setTapCount(0), 2000);
      return next;
    });
  }, []);

  const handleClearLogs = useCallback(async () => {
    await clearErrorLogs();
    setLogs([]);
  }, []);

  return (
    <AnimatedGradientBg>
    <SafeAreaView style={styles.safe}>
      <Modal visible={showPolicy} animationType="slide" onRequestClose={() => setShowPolicy(false)}>
        <PrivacyPolicyScreen showAcceptButton={false} />
        <TouchableOpacity style={styles.closePolicy} onPress={() => setShowPolicy(false)}>
          <MaterialCommunityIcons name="close" size={20} color="#38bdf8" />
          <Text style={styles.closePolicyText}>Chiudi</Text>
        </TouchableOpacity>
      </Modal>
      <Modal visible={showAffid} animationType="slide" onRequestClose={() => setShowAffid(false)}>
        <AffidabilitaScreen />
        <TouchableOpacity style={styles.closePolicy} onPress={() => setShowAffid(false)}>
          <MaterialCommunityIcons name="close" size={20} color="#38bdf8" />
          <Text style={styles.closePolicyText}>Chiudi</Text>
        </TouchableOpacity>
      </Modal>
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>ℹ️ Informazioni</Text>

        {/* Disclaimer non-affiliazione — primo elemento visibile, richiesto da policy Google Play */}
        <View style={styles.disclaimerBanner}>
          <MaterialCommunityIcons name="alert-outline" size={20} color="#fbbf24" style={{ marginTop: 1 }} />
          <View style={styles.disclaimerContent}>
            <Text style={styles.disclaimerTitle}>App indipendente — nessuna affiliazione ufficiale</Text>
            <Text style={styles.disclaimerBody}>
              Solo1Meteo non rappresenta alcun ente governativo: non è affiliata, sponsorizzata né gestita da MET Norway, DWD, NOAA o altri enti meteorologici governativi. I dati sono scaricati dalle API pubbliche di ciascun provider e mostrati così come ricevuti.
            </Text>
            {/* Link alle fonti ufficiali degli enti governativi — richiesti dalla policy Google Play "Misleading Claims" */}
            <Text style={styles.disclaimerSourcesTitle}>Fonti ufficiali degli enti governativi:</Text>
            {[
              { label: 'MET Norway (Norvegia) — www.met.no', url: 'https://www.met.no' },
              { label: 'DWD Deutscher Wetterdienst (Germania) — www.dwd.de', url: 'https://www.dwd.de' },
              { label: 'NOAA (Stati Uniti) — www.noaa.gov', url: 'https://www.noaa.gov' },
            ].map(s => (
              <Text key={s.url} style={styles.disclaimerLink} onPress={() => Linking.openURL(s.url)}>
                🔗 {s.label}
              </Text>
            ))}
          </View>
        </View>

        {/* About */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Solo1Meteo</Text>
          <Text style={styles.body}>
            Solo1Meteo scarica le previsioni da 8 servizi meteo di terze parti e ti mostra la media matematica dei valori delle fonti disponibili, con il contatore delle fonti sempre visibile. Puoi anche confrontare le singole fonti per vedere dove concordano e dove divergono.{'\n\n'}
            I dati arrivano direttamente dalle API pubbliche di ogni provider e sono mostrati così come ricevuti, senza modifiche.
          </Text>
        </View>

        {/* Come funzionano i dati */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Come vengono calcolate le previsioni</Text>
          {[
            { icon: 'scale-balance', color: '#38bdf8', title: 'Giorni 0–2: fino a 8 provider', body: 'Temperatura, icona e descrizione sono la media dei provider attivi (fino a 8). L\'icona del giorno riflette il tempo prevalente nelle ore diurne (6–20).' },
            { icon: 'clock-outline', color: '#fbbf24', title: 'Giorni 3–9: copertura graduale', body: 'I provider si esauriscono progressivamente: WeatherAPI a 3gg, OWM e Tomorrow.io a 5gg, 7Timer a 8gg, MetNorway e Brightsky a 9–10gg. L\'app usa automaticamente tutti quelli con dati disponibili.' },
            { icon: 'calendar-range', color: '#818cf8', title: 'Giorni 10–16: 1–2 provider', body: 'Oltre i 10 giorni restano solo Open-Meteo (16gg) e Visual Crossing (15gg). Dal giorno 15 solo Open-Meteo. Con meno fonti la media è meno rappresentativa: il contatore indica sempre quante ne vengono usate.' },
            { icon: 'thermometer', color: '#fb923c', title: 'Schede delle singole fonti: dati originali', body: 'Nella sezione «Dati meteo per fonte» ogni scheda mostra i dati originali di un solo provider, senza alcuna media. Tocca una scheda per vedere le previsioni complete di quella fonte.' },
          ].map((item, i) => (
            <View key={i} style={styles.methodRow}>
              <MaterialCommunityIcons name={item.icon} size={20} color={item.color} />
              <View style={styles.methodText}>
                <Text style={[styles.methodTitle, { color: item.color }]}>{item.title}</Text>
                <Text style={styles.methodBody}>{item.body}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Servizi integrati */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Servizi integrati</Text>
          {Object.values(PROVIDERS).map(p => (
            <TouchableOpacity key={p.id} style={styles.providerCard} onPress={() => Linking.openURL(p.licenseUrl)}>
              <Text style={styles.provLogo}>{p.logo}</Text>
              <View style={styles.provInfo}>
                <Text style={[styles.provName, { color: p.color }]}>{p.name}</Text>
                <Text style={styles.provAttrib}>{p.attribution}</Text>
                <Text style={styles.provFree}>
                  {p.apiKeyRequired
                    ? (p.free ? '🔑 Registrazione gratuita richiesta' : '💳 Servizio a pagamento')
                    : '✅ Accesso libero, nessuna registrazione'}
                </Text>
                {p.officialSource && (
                  <Text style={styles.provOfficial} onPress={() => Linking.openURL(p.officialSource.url)}>
                    🏛️ Ente pubblico che produce i dati di base: {p.officialSource.ente} ↗
                  </Text>
                )}
              </View>
              <Text style={styles.extLink}>↗</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Radar integrato nell'app — da dove arrivano i dati della mappa */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Radar pioggia (scheda «Radar»)</Text>
          <Text style={styles.body}>
            La scheda Radar mostra la pioggia in movimento sulla mappa. Non fa parte delle previsioni e non entra nella media delle fonti.{'\n\n'}
            • Immagini radar: RainViewer, aggiornate circa ogni 10 minuti.{'\n'}
            • Mappa di base (strade e località): © OpenStreetMap.
          </Text>
          <Text style={styles.extLinkRow}>
            <Text style={styles.disclaimerLink} onPress={() => Linking.openURL('https://www.rainviewer.com/')}>RainViewer ↗</Text>
            {'   '}
            <Text style={styles.disclaimerLink} onPress={() => Linking.openURL('https://www.openstreetmap.org/copyright')}>OpenStreetMap ↗</Text>
          </Text>
        </View>

        {/* App esterne — altre app, non collegate a Solo1Meteo */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Un'app esterna utile</Text>
          <Text style={styles.note}>
            È un'app di terzi, indipendente da Solo1Meteo: toccando la scheda si apre la sua pagina su {STORE_NAME}. Offre ciò che qui manca, cioè mappe del vento animate.
          </Text>
          {EXTERNAL_APPS.map(app => (
            <TouchableOpacity key={app.name} style={styles.extCard} onPress={() => Linking.openURL(IS_ANDROID ? app.playStore : app.appStore)}>
              <Text style={styles.extLogo}>{app.fallback}</Text>
              <View style={styles.extInfo}>
                <Text style={styles.extName}>{app.name}</Text>
                <Text style={styles.extNote}>{app.note}</Text>
                <Text style={styles.extNote}>App esterna · si apre {STORE_NAME}</Text>
              </View>
              <Text style={styles.extArrow}>↗</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Avvisi e notifiche: spiegazione + accesso alle impostazioni */}
        <AlertSettingsModal
          visible={showAlertSettings}
          onClose={() => setShowAlertSettings(false)}
        />
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Avvisi e notifiche</Text>
          {[
            { icon: 'bell-outline', color: '#4ade80', title: 'Notifiche (opzionali)', body: 'Riepilogo del mattino alle 7:00 (minima, massima e pioggia) e avviso pioggia circa un\'ora prima, quando la probabilità media arriva al 60%. Si attivano e disattivano dal pulsante qui sotto.' },
            { icon: 'bell-alert-outline', color: '#f59e0b', title: 'Banner di condizioni estreme (soglie fisse)', body: 'Nella schermata principale compare un banner quando le previsioni superano una soglia critica. Valori predefiniti: caldo ≥35°C, freddo ≤0°C, pioggia ≥20mm, vento ≥60km/h, UV ≥8. Ogni soglia si può modificare dal pulsante qui sotto.' },
            { icon: 'chart-timeline-variant-shimmer', color: '#a855f7', title: 'Anomalia climatica (automatico)', body: 'Oltre alle soglie fisse, l\'app confronta le previsioni con le medie storiche della tua zona (ultimi 3 anni, stesso periodo). Se un valore si discosta molto dalla norma, appare un alert "anomalia" — anche se la soglia fissa non è superata.' },
            { icon: 'information-outline', color: '#38bdf8', title: 'Priorità e visualizzazione', body: 'Tutti gli alert attivi sono visibili contemporaneamente. Se una condizione supera sia la soglia fissa sia l\'anomalia, viene mostrato solo l\'alert fisso (più urgente). Ogni banner è chiudibile singolarmente.' },
          ].map((item, i) => (
            <View key={i} style={{ flexDirection: 'row', marginBottom: 10, gap: 10 }}>
              <MaterialCommunityIcons name={item.icon} size={18} color={item.color} style={{ marginTop: 2 }} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.body, { fontWeight: '600', marginBottom: 2 }]}>{item.title}</Text>
                <Text style={styles.body}>{item.body}</Text>
              </View>
            </View>
          ))}
          <TouchableOpacity style={[styles.policyBtn, { marginBottom: 0 }]} onPress={() => setShowAlertSettings(true)}>
            <MaterialCommunityIcons name="bell-cog-outline" size={18} color="#f59e0b" />
            <Text style={styles.policyBtnText}>Gestisci avvisi, notifiche e soglie</Text>
            <MaterialCommunityIcons name="chevron-right" size={18} color="#f59e0b" />
          </TouchableOpacity>
        </View>

        {/* Affidabilità */}
        <TouchableOpacity style={[styles.policyBtn, { marginTop: 6 }]} onPress={() => setShowAffid(true)}>
          <MaterialCommunityIcons name="shield-check-outline" size={18} color={c.accent} />
          <Text style={styles.policyBtnText}>Affidabilità delle previsioni</Text>
          <MaterialCommunityIcons name="chevron-right" size={18} color={c.accent} />
        </TouchableOpacity>

        {/* Segnala Meteo */}
        <TouchableOpacity style={[styles.policyBtn, { marginTop: 6 }]} onPress={() => Linking.openURL('https://www.meteonetwork.it')}>
          <MaterialCommunityIcons name="flag-outline" size={18} color={c.accent} />
          <Text style={styles.policyBtnText}>Segnala il meteo reale (sito MeteoNetwork)</Text>
          <MaterialCommunityIcons name="chevron-right" size={18} color={c.accent} />
        </TouchableOpacity>

        {/* Privacy Policy */}
        <TouchableOpacity style={[styles.policyBtn, { marginTop: 6 }]} onPress={() => setShowPolicy(true)}>
          <MaterialCommunityIcons name="file-document-outline" size={18} color={c.accent} />
          <Text style={styles.policyBtnText}>Privacy Policy</Text>
          <MaterialCommunityIcons name="chevron-right" size={18} color={c.accent} />
        </TouchableOpacity>
        <TouchableOpacity style={[styles.policyBtn, { marginTop: 6 }]} onPress={() => Linking.openURL('https://maxegon.github.io/meteo-stat-privacy/')}>
          <MaterialCommunityIcons name="web" size={18} color="#64748b" />
          <Text style={[styles.policyBtnText, { color: c.accent }]}>Privacy Policy (versione sul web)</Text>
          <MaterialCommunityIcons name="open-in-new" size={16} color={c.accent} />
        </TouchableOpacity>

        {/* Legal */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Note legali</Text>
          <Text style={styles.body}>
            Tutti i dati meteo provengono direttamente dalle API pubbliche dei rispettivi fornitori. L'app non copia o estrae dati da altri siti o applicazioni.{'\n\n'}
            Le informazioni meteo mostrate sono fornite solo a scopo informativo generale. Previsioni e condizioni sono probabilistiche e possono non essere accurate per il tuo luogo o momento. Non usare questi dati come unica base per decisioni che riguardano la sicurezza personale, l'aviazione, la navigazione marittima, la pianificazione delle emergenze o altre attività critiche per la sicurezza. Per decisioni in cui l'accuratezza è essenziale consulta sempre i servizi meteorologici ufficiali e le autorità competenti.{'\n\n'}
            L'app non si assume responsabilità per decisioni prese sulla base delle informazioni mostrate.{'\n\n'}
            Solo1Meteo è un'app indipendente, sviluppata da un singolo sviluppatore. Non è affiliata, sponsorizzata o gestita da alcun ente governativo o servizio meteorologico nazionale (inclusi, a titolo esemplificativo, MET Norway/Yr.no, DWD o NOAA). Tutti i marchi e i dati appartengono ai rispettivi proprietari e sono utilizzati tramite le loro API/licenze pubbliche, con attribuzione visibile nell'app.
          </Text>
        </View>

        {/* Versione — 5 tap rapidi rivelano la diagnostica */}
        <TouchableOpacity onPress={handleVersionTap} activeOpacity={1} style={styles.versionRow}>
          <Text style={styles.versionText}>
            Solo1Meteo v{APP_VERSION}
            {tapCount > 0 && tapCount < DEV_TAPS_REQUIRED
              ? `  ·  ancora ${DEV_TAPS_REQUIRED - tapCount} tap`
              : ''}
          </Text>
        </TouchableOpacity>

        {/* Sezione diagnostica — visibile solo dopo 5 tap */}
        {showDiag && (
          <View style={styles.diagSection}>
            <DeviceDiagnostics />
            <View style={styles.diagHeader}>
              <MaterialCommunityIcons name="bug-outline" size={16} color="#f59e0b" />
              <Text style={styles.diagTitle}>
                Diagnostica  ·  {logs.length} event{logs.length === 1 ? 'o' : 'i'}
              </Text>
              {logs.length > 0 && (
                <TouchableOpacity onPress={handleClearLogs} style={styles.diagClear}>
                  <Text style={styles.diagClearText}>Svuota</Text>
                </TouchableOpacity>
              )}
            </View>

            {logs.length === 0 ? (
              <Text style={styles.diagEmpty}>✅ Nessun errore registrato</Text>
            ) : (
              logs.map((log, i) => (
                <View key={i} style={styles.diagEntry}>
                  <View style={styles.diagEntryHeader}>
                    <Text style={styles.diagContext}>{log.context}</Text>
                    <Text style={styles.diagTs}>
                      {log.ts ? new Date(log.ts).toLocaleString('it-IT', {
                        day: '2-digit', month: '2-digit',
                        hour: '2-digit', minute: '2-digit',
                      }) : '—'}
                    </Text>
                  </View>
                  <Text style={styles.diagMsg} numberOfLines={3}>{log.message}</Text>
                </View>
              ))
            )}
          </View>
        )}

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
    </AnimatedGradientBg>
  );
}

function makeStyles(c) {
  return {
  safe: { flex: 1, backgroundColor: 'transparent' },
  scroll: { flex: 1, padding: 16 },
  title: { color: c.text, fontSize: 22, fontWeight: '700', marginBottom: 16 },
  disclaimerBanner: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 10,
    backgroundColor: 'rgba(251,191,36,0.10)',
    borderWidth: 1, borderColor: '#fbbf24',
    borderRadius: 12, padding: 14, marginBottom: 20,
  },
  disclaimerContent: { flex: 1 },
  disclaimerTitle: { color: '#fbbf24', fontSize: 13, fontWeight: '700', marginBottom: 4 },
  disclaimerBody: { color: c.textSub, fontSize: 12, lineHeight: 18 },
  disclaimerSourcesTitle: { color: c.textSub, fontSize: 12, fontWeight: '600', marginTop: 8, marginBottom: 2 },
  disclaimerLink: { color: c.accent, fontSize: 12, lineHeight: 20, textDecorationLine: 'underline' },
  section: { marginBottom: 24 },
  sectionTitle: { color: c.textSub, fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 10 },
  body: { color: c.textSub, fontSize: 14, fontWeight: '300', lineHeight: 22 },
  note: { color: c.textMuted, fontSize: 12, fontWeight: '300', lineHeight: 18, marginBottom: 10 },
  providerCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: c.bgCard, borderRadius: 12, borderWidth: 1, borderColor: c.border,
    padding: 14, marginBottom: 8,
  },
  provLogo: { fontSize: 22 },
  provInfo: { flex: 1 },
  provName: { fontSize: 15, fontWeight: '700' },
  provAttrib: { color: c.textMuted, fontSize: 11, marginTop: 2 },
  provFree: { color: c.textMuted, fontSize: 11, fontWeight: '300', marginTop: 2 },
  provOfficial: { color: c.accent, fontSize: 11, marginTop: 4, textDecorationLine: 'underline' },
  extLink: { color: c.accent, fontSize: 16 },
  extLinkRow: { marginTop: 8 },
  methodRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 14 },
  methodText: { flex: 1 },
  methodTitle: { fontSize: 13, fontWeight: '700', marginBottom: 3 },
  methodBody: { color: c.textMuted, fontSize: 12, lineHeight: 18 },
  extCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: c.bgCard, borderRadius: 10, padding: 12, marginBottom: 6,
    borderWidth: 1, borderColor: c.border,
  },
  extLogo: { fontSize: 20 },
  extInfo: { flex: 1 },
  extName: { color: c.text, fontSize: 14, fontWeight: '600' },
  extNote: { color: c.textMuted, fontSize: 12, fontWeight: '300', marginTop: 2 },
  extArrow: { color: c.accent, fontSize: 14 },
  policyBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: c.bgCard, borderRadius: 12, padding: 14,
    borderWidth: 1, borderColor: c.border, marginBottom: 20,
  },
  policyBtnText: { flex: 1, color: c.accent, fontSize: 14, fontWeight: '500' },
  closePolicy: {
    position: 'absolute', top: 52, right: 16,
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: c.bgCard, borderRadius: 20,
    paddingHorizontal: 12, paddingVertical: 6,
    borderWidth: 1, borderColor: c.border,
  },
  closePolicyText: { color: c.textMuted, fontSize: 13 },
  // ── Versione & diagnostica ──────────────────────────────────────────────
  versionRow: { alignItems: 'center', paddingVertical: 10, marginBottom: 4 },
  versionText: { color: c.textMuted, fontSize: 11, opacity: 0.6 },
  diagSection: {
    backgroundColor: c.bgCard, borderRadius: 12,
    borderWidth: 1, borderColor: '#f59e0b44',
    padding: 14, marginBottom: 12,
  },
  diagHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  diagTitle: { flex: 1, color: '#f59e0b', fontSize: 13, fontWeight: '700' },
  diagClear: {
    backgroundColor: '#f59e0b22', borderRadius: 8,
    paddingHorizontal: 10, paddingVertical: 4,
  },
  diagClearText: { color: '#f59e0b', fontSize: 12, fontWeight: '600' },
  diagEmpty: { color: '#4ade80', fontSize: 13, textAlign: 'center', paddingVertical: 8 },
  diagEntry: {
    borderTopWidth: 1, borderTopColor: c.border,
    paddingTop: 10, marginTop: 6,
  },
  diagEntryHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 3 },
  diagContext: { color: '#f59e0b', fontSize: 11, fontWeight: '700', fontFamily: 'monospace' },
  diagTs: { color: c.textMuted, fontSize: 10 },
  diagMsg: { color: c.textSub, fontSize: 11, lineHeight: 16, fontFamily: 'monospace' },
  };
}
