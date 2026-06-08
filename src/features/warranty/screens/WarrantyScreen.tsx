import React, { useEffect, useState } from 'react';
import {
  View, Text, ActivityIndicator, ScrollView, RefreshControl,
  TouchableOpacity, StyleSheet,
} from 'react-native';
import { Screen, SearchBar } from '../../../design-system';
import { useTheme } from '../../../theme/ThemeContext';
import { useTabBarClearance } from '../../../navigation/tabBar';
import { FONT } from '../../../theme/tokens';
import { isValidPhone } from '../../../lib/phone';
import { SerialScanner } from '../../scanner';
import { useWarrantyLookup } from '../api/useWarrantyLookup';
import { useWarrantiesByPhone } from '../api/useWarrantiesByPhone';
import { useExpiringWarranties } from '../api/useExpiringWarranties';
import { useWarrantySummary } from '../api/useWarrantySummary';
import { GlassCard } from '../../../design-system';
import { WarrantyResultCard } from '../components/WarrantyResultCard';
import { LogReplacementSheet, type ReplacementTarget } from '../components/LogReplacementSheet';

type Mode = 'serial' | 'phone' | 'expiring';

export default function WarrantyScreen() {
  const { t } = useTheme();
  const [mode, setMode] = useState<Mode>('serial');
  const [input, setInput] = useState('');
  const [submitted, setSubmitted] = useState('');
  const [scannerOpen, setScannerOpen] = useState(false);

  // Replacement sheet (shared across all modes' cards).
  const [target, setTarget] = useState<ReplacementTarget | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const openReplacement = (tg: ReplacementTarget) => { setTarget(tg); setSheetOpen(true); };

  useEffect(() => {
    const id = setTimeout(() => {
      setSubmitted(mode === 'serial' ? input.trim().toUpperCase() : input.trim());
    }, 400);
    return () => clearTimeout(id);
  }, [input, mode]);

  function switchMode(next: Mode) {
    if (next === mode) return;
    setMode(next);
    setInput('');
    setSubmitted('');
  }

  const subLabel = mode === 'serial' ? 'SERIAL LOOKUP'
    : mode === 'phone' ? 'PHONE LOOKUP'
    : 'EXPIRING SOON';

  return (
    <Screen edges={['top']}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: t.ink, fontFamily: FONT.display }]}>Warranty</Text>
        <Text style={[styles.sub, { color: t.ink3, fontFamily: FONT.bold }]}>{subLabel}</Text>
      </View>

      <View style={styles.toggleRow}>
        <ModeTab label="Serial" active={mode === 'serial'} onPress={() => switchMode('serial')} />
        <ModeTab label="Phone" active={mode === 'phone'} onPress={() => switchMode('phone')} />
        <ModeTab label="Expiring" active={mode === 'expiring'} onPress={() => switchMode('expiring')} />
      </View>

      {mode !== 'expiring' && (
        <View style={{ paddingHorizontal: 20 }}>
          {mode === 'serial' ? (
            <SearchBar
              value={input}
              onChangeText={setInput}
              placeholder="Scan or type serial"
              onScan={() => setScannerOpen(true)}
            />
          ) : (
            <SearchBar
              value={input}
              onChangeText={setInput}
              placeholder="Type customer phone number"
              keyboardType="phone-pad"
            />
          )}
        </View>
      )}

      {mode === 'serial' && <SerialBody submitted={submitted} onLogReplacement={openReplacement} />}
      {mode === 'phone' && <PhoneBody submitted={submitted} input={input} onLogReplacement={openReplacement} />}
      {mode === 'expiring' && <ExpiringBody onLogReplacement={openReplacement} />}

      <SerialScanner
        visible={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onResult={(serial) => { setInput(serial); setSubmitted(serial); }}
        title="Lookup warranty"
      />

      <LogReplacementSheet
        visible={sheetOpen}
        onClose={() => setSheetOpen(false)}
        target={target}
      />
    </Screen>
  );
}

function ModeTab({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  const { t } = useTheme();
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={[styles.modeTab, { backgroundColor: active ? t.btnBg : t.glass, borderColor: active ? t.btnBg : t.glassBrd }]}
    >
      <Text style={[styles.modeTabTxt, { color: active ? t.btnFg : t.ink2, fontFamily: FONT.bold }]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

function SerialBody({ submitted, onLogReplacement }: { submitted: string; onLogReplacement: (t: ReplacementTarget) => void }) {
  const { t } = useTheme();
  const clearance = useTabBarClearance();
  const lookup = useWarrantyLookup(submitted);
  const showCard = submitted.length >= 6 && lookup.data && !lookup.isLoading;

  return (
    <ScrollView
      contentContainerStyle={[styles.body, { paddingBottom: clearance }]}
      refreshControl={<RefreshControl refreshing={lookup.isRefetching} onRefresh={() => lookup.refetch()} tintColor={t.ink2} />}
    >
      {submitted.length < 6 && (
        <>
          <WarrantySummaryCard />
          <Hint title="Scan or type a battery serial" sub="Finds the warranty by the original or any replacement serial." />
        </>
      )}
      {submitted.length >= 6 && lookup.isLoading && <Loading note={`Looking up ${submitted}…`} />}
      {submitted.length >= 6 && lookup.isError && <ErrorState message={(lookup.error as Error)?.message} />}
      {showCard && <WarrantyResultCard view={lookup.data!} onLogReplacement={onLogReplacement} />}
    </ScrollView>
  );
}

function PhoneBody({ submitted, input, onLogReplacement }: { submitted: string; input: string; onLogReplacement: (t: ReplacementTarget) => void }) {
  const { t } = useTheme();
  const clearance = useTabBarClearance();
  const query = useWarrantiesByPhone(submitted);
  const valid = isValidPhone(submitted);
  const results = query.data ?? [];

  return (
    <ScrollView
      contentContainerStyle={[styles.body, { paddingBottom: clearance }]}
      refreshControl={<RefreshControl refreshing={query.isRefetching} onRefresh={() => query.refetch()} tintColor={t.ink2} />}
    >
      {!valid && (
        <Hint
          title="Type a customer phone number"
          sub={input.length > 0 ? 'Enter a valid 10-digit mobile number.' : 'Shows every battery warranty linked to that phone.'}
        />
      )}
      {valid && query.isLoading && <Loading note="Finding warranties…" />}
      {valid && query.isError && <ErrorState message={(query.error as Error)?.message} />}
      {valid && !query.isLoading && !query.isError && results.length === 0 && (
        <Hint title="No warranties found" sub="No batteries are linked to this phone number." />
      )}
      {valid && results.length > 0 && (
        <>
          <Text style={[styles.countLabel, { color: t.ink3, fontFamily: FONT.bold }]}>
            {results.length} {results.length === 1 ? 'WARRANTY' : 'WARRANTIES'} FOUND
          </Text>
          <View style={{ gap: 12 }}>
            {results.map((view, i) => (
              <WarrantyResultCard
                key={'warranty' in view ? view.warranty.id : `${view.serial}-${i}`}
                view={view}
                onLogReplacement={onLogReplacement}
              />
            ))}
          </View>
        </>
      )}
    </ScrollView>
  );
}

const WINDOWS = [30, 60, 90];

function ExpiringBody({ onLogReplacement }: { onLogReplacement: (t: ReplacementTarget) => void }) {
  const { t } = useTheme();
  const clearance = useTabBarClearance();
  const [days, setDays] = useState(30);
  const query = useExpiringWarranties(days);
  const results = query.data ?? [];

  return (
    <ScrollView
      contentContainerStyle={[styles.body, { paddingBottom: clearance }]}
      refreshControl={<RefreshControl refreshing={query.isRefetching} onRefresh={() => query.refetch()} tintColor={t.ink2} />}
    >
      <View style={styles.windowRow}>
        {WINDOWS.map((w) => {
          const sel = w === days;
          return (
            <TouchableOpacity
              key={w}
              onPress={() => setDays(w)}
              activeOpacity={0.7}
              style={[styles.windowChip, { backgroundColor: sel ? t.btnBg : t.glass, borderColor: sel ? t.btnBg : t.glassBrd }]}
            >
              <Text style={{ color: sel ? t.btnFg : t.ink2, fontFamily: FONT.bold, fontSize: 12 }}>
                {w} days
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {query.isLoading && <Loading note="Loading…" />}
      {query.isError && <ErrorState message={(query.error as Error)?.message} />}
      {!query.isLoading && !query.isError && results.length === 0 && (
        <Hint title="Nothing expiring soon" sub={`No active warranties expire in the next ${days} days.`} />
      )}
      {results.length > 0 && (
        <>
          <Text style={[styles.countLabel, { color: t.ink3, fontFamily: FONT.bold }]}>
            {results.length} EXPIRING IN {days} DAYS
          </Text>
          <View style={{ gap: 12 }}>
            {results.map((view) => (
              <WarrantyResultCard
                key={'warranty' in view ? view.warranty.id : view.serial}
                view={view}
                onLogReplacement={onLogReplacement}
              />
            ))}
          </View>
        </>
      )}
    </ScrollView>
  );
}

function WarrantySummaryCard() {
  const { t } = useTheme();
  const { data } = useWarrantySummary();
  if (!data) return null;
  return (
    <GlassCard padding={16} style={{ marginBottom: 16 }}>
      <View style={styles.summaryRow}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.summaryNum, { color: t.ink, fontFamily: FONT.mono }]}>{data.active}</Text>
          <Text style={[styles.summaryLabel, { color: t.ink3, fontFamily: FONT.bold }]}>ACTIVE WARRANTIES</Text>
        </View>
        <View style={[styles.summaryDivider, { backgroundColor: t.glassBrd }]} />
        <View style={{ flex: 1 }}>
          <Text style={[styles.summaryNum, { color: data.expiringSoon > 0 ? t.warn : t.ink, fontFamily: FONT.mono }]}>
            {data.expiringSoon}
          </Text>
          <Text style={[styles.summaryLabel, { color: t.ink3, fontFamily: FONT.bold }]}>EXPIRING IN 30 DAYS</Text>
        </View>
      </View>
    </GlassCard>
  );
}

function Hint({ title, sub }: { title: string; sub: string }) {
  const { t } = useTheme();
  return (
    <View style={styles.hintWrap}>
      <Text style={[styles.hint, { color: t.ink2, fontFamily: FONT.semi }]}>{title}</Text>
      <Text style={[styles.hintSub, { color: t.ink3, fontFamily: FONT.body }]}>{sub}</Text>
    </View>
  );
}

function Loading({ note }: { note: string }) {
  const { t } = useTheme();
  return (
    <View style={styles.loadingWrap}>
      <ActivityIndicator color={t.ink2} />
      <Text style={[styles.hintSub, { color: t.ink3, fontFamily: FONT.body, marginTop: 8 }]}>{note}</Text>
    </View>
  );
}

function ErrorState({ message }: { message?: string }) {
  const { t } = useTheme();
  return (
    <View style={styles.loadingWrap}>
      <Text style={[styles.hint, { color: t.bad, fontFamily: FONT.semi }]}>Lookup failed</Text>
      <Text style={[styles.hintSub, { color: t.ink3, fontFamily: FONT.body, marginTop: 4 }]}>
        {message ?? 'Please try again'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 14 },
  title: { fontSize: 28, letterSpacing: -0.8 },
  sub: { fontSize: 10, letterSpacing: 1.2, marginTop: 2 },
  toggleRow: { flexDirection: 'row', gap: 8, paddingHorizontal: 20, paddingBottom: 12 },
  modeTab: {
    height: 34, borderRadius: 17, borderWidth: 1, paddingHorizontal: 16,
    alignItems: 'center', justifyContent: 'center', elevation: 0, shadowOpacity: 0,
  },
  modeTabTxt: {
    fontSize: 12, lineHeight: 14, letterSpacing: 0.4,
    includeFontPadding: false, textAlignVertical: 'center',
  },
  windowRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  windowChip: {
    height: 32, borderRadius: 16, borderWidth: 1, paddingHorizontal: 14,
    alignItems: 'center', justifyContent: 'center',
  },
  body: { padding: 20 },
  summaryRow: { flexDirection: 'row', alignItems: 'center' },
  summaryNum: { fontSize: 26, letterSpacing: -1 },
  summaryLabel: { fontSize: 9, letterSpacing: 1, marginTop: 2 },
  summaryDivider: { width: 1, alignSelf: 'stretch', marginHorizontal: 14, opacity: 0.7 },
  countLabel: { fontSize: 10, letterSpacing: 1.2, marginBottom: 12 },
  hintWrap: { alignItems: 'center', paddingTop: 60 },
  hint: { fontSize: 14, marginBottom: 4 },
  hintSub: { fontSize: 12, textAlign: 'center', paddingHorizontal: 20 },
  loadingWrap: { alignItems: 'center', paddingTop: 60 },
});
