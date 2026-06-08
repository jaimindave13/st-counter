import React, { useMemo, useState } from 'react';
import {
  View, Text, ScrollView, Pressable, RefreshControl, StyleSheet,
} from 'react-native';
import type { Session } from '@supabase/supabase-js';
import { useTheme } from '../../../theme/ThemeContext';
import { FONT, RADIUS, formatINR } from '../../../theme/tokens';
import { Screen, GlassCard, StatusBadge, Skeleton } from '../../../design-system';
import { useTabBarClearance } from '../../../navigation/tabBar';
import { SyncBanner } from '../../sync';
import { BatteryGlyph } from '../../inventory/components/BatteryGlyph';
import { brandColor } from '../../inventory/lib/brandColors';
import { useDashboardToday } from '../api/useDashboardToday';
import { useLowStock } from '../api/useLowStock';
import { useMechanics } from '../../mechanics/api/useMechanics';
import { useSession } from '../../auth/api/useSession';
import type { InventoryItem } from '../../inventory/types';
import type { MechanicBalance } from '../../mechanics/types';

const TOP_DEBTORS_LIMIT = 5;

export default function HomeScreen({ navigation }: any) {
  const { t } = useTheme();
  const clearance = useTabBarClearance();
  const session = useSession();
  const today = useDashboardToday();
  const low = useLowStock(50);
  const mechanics = useMechanics();

  const firstName = firstNameFromSession(session.session);

  const onRefresh = () => {
    today.refetch();
    low.refetch();
    mechanics.refetch();
  };

  const refreshing = today.isRefetching || low.isRefetching || mechanics.isRefetching;

  return (
    <Screen edges={['top']}>
      <ScrollView
        contentContainerStyle={{ padding: 20, paddingBottom: clearance }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={t.ink2} />
        }
      >
        <Text style={[styles.eyebrow, { color: t.ink3, fontFamily: FONT.bold }]}>
          {todayLabel()}
        </Text>
        <Text style={[styles.greeting, { color: t.ink, fontFamily: FONT.display }]}>
          Good {timeOfDayGreeting()}{firstName ? `, ${firstName}` : ''}.
        </Text>

        <SyncBanner />

        {/* Hero */}
        <GlassCard radius={RADIUS.hero} padding={20} style={{ marginBottom: 20 }}>
          <Text style={[styles.label, { color: t.ink3, fontFamily: FONT.bold }]}>
            TODAY'S REVENUE
          </Text>
          {today.data ? (
            <Text style={[styles.amount, { color: t.ink, fontFamily: FONT.mono }]}>
              {formatINR(num(today.data.revenue_today))}
            </Text>
          ) : (
            <View style={{ marginBottom: 16 }}>
              <Skeleton width={180} height={36} />
            </View>
          )}
          <View style={styles.heroRow}>
            <HeroStat label="PROFIT" loading={!today.data} value={formatINR(num(today.data?.profit_today))} t={t} />
            <HeroStat label="SALES" loading={!today.data} value={String(num(today.data?.sales_count_today))} t={t} />
            <HeroStat label="MECH DUES ›" loading={!today.data} value={formatINR(num(today.data?.mechanic_outstanding))} t={t} bad={num(today.data?.mechanic_outstanding) > 0} onPress={() => navigation.navigate('Mechanics')} />
          </View>
        </GlassCard>

        {/* Low stock — severity-banded */}
        <LowStockBands
          items={low.data ?? []}
          loading={!low.data}
          onOpenInventory={() => navigation.navigate('Inventory')}
        />

        {/* Top mechanic debtors */}
        <TopDebtors
          mechanics={mechanics.data ?? []}
          loading={!mechanics.data}
          onOpenAll={() => navigation.navigate('Mechanics')}
          onOpenDetail={(id) => navigation.navigate('MechanicDetail', { mechanicId: id })}
        />
      </ScrollView>
    </Screen>
  );
}

function HeroStat({ label, value, t, bad, loading, onPress }: { label: string; value: string; t: ReturnType<typeof useTheme>['t']; bad?: boolean; loading?: boolean; onPress?: () => void }) {
  const inner = (
    <>
      <Text style={[styles.heroStatLabel, { color: t.ink3, fontFamily: FONT.bold }]}>{label}</Text>
      {loading ? (
        <View style={{ paddingVertical: 2 }}>
          <Skeleton width={64} height={14} />
        </View>
      ) : (
        <Text style={[styles.heroStatValue, { color: bad ? t.bad : t.ink, fontFamily: FONT.mono }]}>{value}</Text>
      )}
    </>
  );
  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [{ flex: 1, opacity: pressed ? 0.6 : 1 }]}>
        {inner}
      </Pressable>
    );
  }
  return <View style={{ flex: 1 }}>{inner}</View>;
}


function SectionHeader({ title, count, t }: { title: string; count: number; t: ReturnType<typeof useTheme>['t'] }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={[styles.sectionTitle, { color: t.ink3, fontFamily: FONT.bold }]}>{title}</Text>
      {count > 0 && <Text style={[styles.sectionCount, { color: t.ink3, fontFamily: FONT.bold }]}>{count}</Text>}
    </View>
  );
}

function LowStockBands({
  items, loading, onOpenInventory,
}: { items: InventoryItem[]; loading?: boolean; onOpenInventory: () => void }) {
  const { t } = useTheme();
  const { outItems, lowItems } = useMemo(() => {
    const out: InventoryItem[] = [];
    const low: InventoryItem[] = [];
    for (const it of items) {
      if ((it.stock_status ?? 'low') === 'out') out.push(it);
      else low.push(it);
    }
    return { outItems: out, lowItems: low };
  }, [items]);

  if (loading) {
    return (
      <View style={{ marginBottom: 20 }}>
        <SkeletonBand />
      </View>
    );
  }

  if (outItems.length === 0 && lowItems.length === 0) {
    return (
      <>
        <SectionHeader title="LOW STOCK" count={0} t={t} />
        <Text style={[styles.emptyLine, { color: t.ink3, fontFamily: FONT.body }]}>
          All stock levels are healthy.
        </Text>
      </>
    );
  }

  return (
    <View style={{ marginBottom: 20 }}>
      {outItems.length > 0 && (
        <Band
          tone="out"
          title="OUT OF STOCK"
          items={outItems}
          defaultOpen
          onRowPress={onOpenInventory}
        />
      )}
      {lowItems.length > 0 && (
        <Band
          tone="low"
          title="RUNNING LOW"
          items={lowItems}
          defaultOpen={outItems.length === 0}
          onRowPress={onOpenInventory}
        />
      )}
    </View>
  );
}

function Band({
  tone, title, items, defaultOpen, onRowPress,
}: {
  tone: 'out' | 'low';
  title: string;
  items: InventoryItem[];
  defaultOpen: boolean;
  onRowPress: () => void;
}) {
  const { t } = useTheme();
  const [open, setOpen] = useState(defaultOpen);
  const accent = tone === 'out' ? t.bad : t.warn;
  const accentBg = tone === 'out' ? t.badBg : t.warnBg;

  return (
    <GlassCard padding={0} radius={RADIUS.card} style={{ marginBottom: 10 }}>
      <Pressable
        onPress={() => setOpen((o) => !o)}
        style={({ pressed }) => [styles.bandHeader, { opacity: pressed ? 0.7 : 1 }]}
      >
        <View style={[styles.bandDot, { backgroundColor: accent }]} />
        <Text style={[styles.bandTitle, { color: t.ink, fontFamily: FONT.bold }]}>
          {title}
        </Text>
        <View style={[styles.bandCount, { backgroundColor: accentBg }]}>
          <Text style={{ color: accent, fontFamily: FONT.bold, fontSize: 11 }}>
            {items.length}
          </Text>
        </View>
        <Text style={[styles.bandChevron, { color: t.ink3, fontFamily: FONT.bold }]}>
          {open ? '⌃' : '⌄'}
        </Text>
      </Pressable>

      {open && items.map((item, idx) => (
        <BandRow
          key={item.product_id ?? `${item.brand}-${item.model}-${idx}`}
          item={item}
          tone={tone}
          isLast={idx === items.length - 1}
          onPress={onRowPress}
        />
      ))}
    </GlassCard>
  );
}

function BandRow({
  item, tone, isLast, onPress,
}: { item: InventoryItem; tone: 'out' | 'low'; isLast: boolean; onPress: () => void }) {
  const { t } = useTheme();
  const icon = brandColor(item.brand, t);
  const ah = item.ah ? `${item.ah}Ah` : null;
  const sub = [ah, item.vehicle_type].filter(Boolean).join(' · ');

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.bandRow,
        !isLast && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: t.glassBrd2 },
        { opacity: pressed ? 0.6 : 1 },
      ]}
    >
      <BatteryGlyph color={icon} size={26} />
      <View style={{ flex: 1, marginLeft: 12 }}>
        <Text style={{ color: t.ink, fontFamily: FONT.bold, fontSize: 13 }} numberOfLines={1}>
          {item.brand} · {item.model}
        </Text>
        {sub.length > 0 && (
          <Text style={{ color: t.ink2, fontFamily: FONT.semi, fontSize: 11, marginTop: 2 }} numberOfLines={1}>
            {sub}
          </Text>
        )}
      </View>
      <StatusBadge status={tone} qty={item.current_qty ?? 0} />
    </Pressable>
  );
}

function TopDebtors({
  mechanics, loading, onOpenAll, onOpenDetail,
}: {
  mechanics: MechanicBalance[];
  loading?: boolean;
  onOpenAll: () => void;
  onOpenDetail: (mechanicId: string) => void;
}) {
  const { t } = useTheme();
  const debtors = useMemo(
    () => mechanics.filter((m) => num(m.balance) > 0).slice(0, TOP_DEBTORS_LIMIT),
    [mechanics],
  );

  if (loading) {
    return <SkeletonBand />;
  }

  if (debtors.length === 0) {
    return (
      <>
        <SectionHeader title="TOP DEBTORS" count={0} t={t} />
        <Text style={[styles.emptyLine, { color: t.ink3, fontFamily: FONT.body }]}>
          No outstanding mechanic dues.
        </Text>
      </>
    );
  }

  const totalDebtorsCount = mechanics.filter((m) => num(m.balance) > 0).length;
  const showViewAll = totalDebtorsCount > debtors.length;

  return (
    <GlassCard padding={0} radius={RADIUS.card} style={{ marginBottom: 10 }}>
      <Pressable
        onPress={onOpenAll}
        style={({ pressed }) => [styles.bandHeader, { opacity: pressed ? 0.7 : 1 }]}
      >
        <View style={[styles.bandDot, { backgroundColor: t.bad }]} />
        <Text style={[styles.bandTitle, { color: t.ink, fontFamily: FONT.bold }]}>
          TOP DEBTORS
        </Text>
        <View style={[styles.bandCount, { backgroundColor: t.badBg }]}>
          <Text style={{ color: t.bad, fontFamily: FONT.bold, fontSize: 11 }}>
            {totalDebtorsCount}
          </Text>
        </View>
        {showViewAll && (
          <Text style={[styles.bandChevron, { color: t.ink3, fontFamily: FONT.bold }]}>›</Text>
        )}
      </Pressable>

      {debtors.map((m, idx) => (
        <DebtorRow
          key={m.mechanic_id}
          mechanic={m}
          isLast={idx === debtors.length - 1}
          onPress={() => onOpenDetail(m.mechanic_id)}
        />
      ))}
    </GlassCard>
  );
}

function DebtorRow({
  mechanic, isLast, onPress,
}: { mechanic: MechanicBalance; isLast: boolean; onPress: () => void }) {
  const { t } = useTheme();
  const sub = mechanic.shop_name || mechanic.phone;
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.bandRow,
        !isLast && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: t.glassBrd2 },
        { opacity: pressed ? 0.6 : 1 },
      ]}
    >
      <View style={{ flex: 1 }}>
        <Text style={{ color: t.ink, fontFamily: FONT.bold, fontSize: 13 }} numberOfLines={1}>
          {mechanic.name}
        </Text>
        <Text style={{ color: t.ink3, fontFamily: FONT.body, fontSize: 11, marginTop: 2 }} numberOfLines={1}>
          {sub ? `${sub} · ` : ''}{daysSince(mechanic.last_activity_at)}
        </Text>
      </View>
      <Text style={{ color: t.bad, fontFamily: FONT.mono, fontSize: 14 }}>
        {formatINR(num(mechanic.balance))}
      </Text>
    </Pressable>
  );
}

function SkeletonBand() {
  return (
    <GlassCard padding={0} radius={RADIUS.card} style={{ marginBottom: 10 }}>
      <View style={styles.bandHeader}>
        <Skeleton width={8} height={8} radius={100} />
        <View style={{ flex: 1 }}>
          <Skeleton width={100} height={11} />
        </View>
        <Skeleton width={28} height={18} radius={100} />
      </View>
      {[0, 1].map((i) => (
        <View
          key={i}
          style={[
            styles.bandRow,
            i === 0 && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: 'rgba(255,255,255,0.06)' },
          ]}
        >
          <View style={{ flex: 1, gap: 6 }}>
            <Skeleton width={140} height={13} />
            <Skeleton width={90} height={10} />
          </View>
          <Skeleton width={70} height={14} />
        </View>
      ))}
    </GlassCard>
  );
}

function firstNameFromSession(session: Session | null): string {
  if (!session) return '';
  const md = (session.user.user_metadata ?? {}) as Record<string, unknown>;
  const raw = (md.display_name ?? md.full_name ?? md.name) as string | undefined;
  if (raw && typeof raw === 'string') {
    const first = raw.trim().split(/\s+/)[0];
    if (first && !first.includes('@')) return capitalize(first);
  }
  const email = session.user.email ?? '';
  const local = email.split('@')[0] ?? '';
  const cleaned = local.replace(/[._\-\d]+/g, ' ').trim().split(/\s+/)[0] ?? '';
  return cleaned ? capitalize(cleaned) : '';
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function daysSince(iso: string | null): string {
  if (!iso) return 'no activity yet';
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  if (days <= 0) return 'today';
  if (days === 1) return '1 day ago';
  if (days < 30) return `${days} days ago`;
  if (days < 365) return `${Math.floor(days / 30)}mo ago`;
  return `${Math.floor(days / 365)}y ago`;
}

function num(v: unknown): number {
  const n = typeof v === 'string' ? parseFloat(v) : (v as number);
  return Number.isFinite(n) ? n : 0;
}

function timeOfDayGreeting(): string {
  const h = new Date().getHours();
  if (h < 5) return 'evening';
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}

function todayLabel(): string {
  const d = new Date();
  return d.toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short' }).toUpperCase();
}

const styles = StyleSheet.create({
  eyebrow: { fontSize: 10, letterSpacing: 1.4, marginBottom: 6 },
  greeting: { fontSize: 28, letterSpacing: -0.8, marginBottom: 20 },
  label: { fontSize: 10, letterSpacing: 1.4, marginBottom: 6 },
  amount: { fontSize: 38, letterSpacing: -1.5, marginBottom: 16 },
  heroRow: { flexDirection: 'row', gap: 16 },
  heroStatLabel: { fontSize: 9, letterSpacing: 1, marginBottom: 4 },
  heroStatValue: { fontSize: 14, letterSpacing: -0.5 },
  sectionHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginTop: 4, marginBottom: 10,
  },
  sectionTitle: { fontSize: 10, letterSpacing: 1.4 },
  sectionCount: { fontSize: 10, letterSpacing: 1.2 },
  emptyLine: { fontSize: 12, marginBottom: 20 },
  bandHeader: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 14, paddingVertical: 12, gap: 10,
  },
  bandDot: { width: 8, height: 8, borderRadius: 100 },
  bandTitle: { flex: 1, fontSize: 11, letterSpacing: 1.2 },
  bandCount: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 100, minWidth: 24, alignItems: 'center' },
  bandChevron: { fontSize: 14, marginLeft: 4, width: 14, textAlign: 'center' },
  bandRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 14, paddingVertical: 12,
  },
});
