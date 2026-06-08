import React, { useMemo, useState } from 'react';
import {
  View, Text, ScrollView, Pressable, RefreshControl,
  StyleSheet, useWindowDimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import MaskedView from '@react-native-masked-view/masked-view';
import { useTheme } from '../../../theme/ThemeContext';
import { FONT, formatINR } from '../../../theme/tokens';
import { Screen, GlassCard, Pill, Skeleton } from '../../../design-system';
import { useReportsRecent, useMonthlyTrend } from '../api/useReportsData';
import {
  kpiForRange, rangeFor, prevRangeFor, filterRange,
  periodLabel, periodChipLabel, prevPeriodLabel,
  last7DayBars, monthlyTrend, topSkus, paymentBreakdown,
  brandMix, deltaPercent,
  REPORT_PERIODS, type ReportPeriod,
} from '../lib/aggregate';
import { DeltaBadge } from '../components/DeltaBadge';
import { Bars7D } from '../components/Bars7D';
import { Sparkline } from '../components/Sparkline';
import { TopSkuBar } from '../components/TopSkuBar';
import { SegmentBar } from '../components/SegmentBar';
import { BrandMixBar } from '../components/BrandMixBar';

export default function ReportsScreen({ navigation }: any) {
  const { t } = useTheme();
  const { width: screenW } = useWindowDimensions();
  const recent = useReportsRecent();
  const monthly = useMonthlyTrend();

  const [period, setPeriod] = useState<ReportPeriod>('month');

  const sales = recent.data ?? [];
  const monthlyRows = monthly.data ?? [];

  // Period-driven aggregations (hero, top SKUs, payment, brand mix).
  const { kpi, prev, top, pay, brands, margin, revDelta } = useMemo(() => {
    const r = rangeFor(period);
    const p = prevRangeFor(period);
    const inRange = filterRange(sales, r.from, r.to);
    const k = kpiForRange(sales, r.from, r.to);
    const pk = kpiForRange(sales, p.from, p.to);
    return {
      kpi: k,
      prev: pk,
      top: topSkus(inRange, 5),
      pay: paymentBreakdown(inRange),
      brands: brandMix(inRange, 4),
      margin: k.revenue > 0 ? Math.round((k.profit / k.revenue) * 100) : 0,
      revDelta: deltaPercent(k.revenue, pk.revenue),
    };
  }, [sales, period]);

  // Trend charts stay fixed as recent context, independent of the selector.
  const sevenDay = useMemo(() => last7DayBars(sales), [sales]);
  const trend = useMemo(() => monthlyTrend(monthlyRows), [monthlyRows]);
  const sevenDayTotal = sevenDay.reduce((s, b) => s + b.revenue, 0);
  const sevenDayAvg = Math.round(sevenDayTotal / 7);

  const periodTag = periodChipLabel(period).toUpperCase();
  const refreshing = recent.isRefetching || monthly.isRefetching;
  const loading = recent.isLoading || monthly.isLoading;
  const sparkW = screenW - 40 - 36;

  return (
    <Screen edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={12} style={styles.back}>
          <Text style={[styles.backTxt, { color: t.ink2, fontFamily: FONT.bold }]}>‹</Text>
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={[styles.title, { color: t.ink, fontFamily: FONT.display }]}>Reports</Text>
          <Text style={[styles.sub, { color: t.ink3, fontFamily: FONT.bold }]}>
            ANALYTICS · {periodLabel(period)}
          </Text>
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipsScroll}
        contentContainerStyle={styles.chips}
      >
        {REPORT_PERIODS.map((p) => (
          <Pill
            key={p}
            label={periodChipLabel(p)}
            selected={p === period}
            onPress={() => setPeriod(p)}
          />
        ))}
      </ScrollView>

      {/* Top/bottom alpha fade so cards dissolve under the period chips and
          into the floating nav — same MaskedView pattern as the lists. */}
      <MaskedView
        style={styles.bodyMask}
        maskElement={
          <LinearGradient
            colors={['transparent', '#000', '#000', 'transparent']}
            locations={[0, 0.03, 0.94, 1]}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
        }
      >
      <ScrollView
        contentContainerStyle={styles.body}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              recent.refetch();
              monthly.refetch();
            }}
            tintColor={t.ink2}
          />
        }
      >
        {loading && sales.length === 0 ? (
          <ReportsSkeleton />
        ) : (
          <>
            {/* 1. Revenue overview */}
            <GlassCard radius={22} padding={20}>
              <View style={styles.heroHead}>
                <Text style={[styles.heroLabel, { color: t.ink3, fontFamily: FONT.bold }]}>
                  {periodLabel(period)} REVENUE
                </Text>
                <DeltaBadge percent={revDelta} />
              </View>
              <Text style={[styles.heroAmount, { color: t.ink, fontFamily: FONT.mono }]}>
                {formatINR(kpi.revenue)}
              </Text>

              <View style={styles.heroGrid}>
                <View style={styles.heroCell}>
                  <Text style={[styles.cellValue, { color: t.good, fontFamily: FONT.mono }]}>
                    {formatINR(kpi.profit)}
                  </Text>
                  <Text style={[styles.cellLabel, { color: t.ink3, fontFamily: FONT.bold }]}>
                    {kpi.revenue > 0 ? `PROFIT · ${margin}%` : 'PROFIT'}
                  </Text>
                </View>
                <View style={[styles.divider, { backgroundColor: t.glassBrd2 }]} />
                <View style={styles.heroCell}>
                  <Text style={[styles.cellValue, { color: t.ink, fontFamily: FONT.mono }]}>
                    {kpi.orders}
                  </Text>
                  <Text style={[styles.cellLabel, { color: t.ink3, fontFamily: FONT.bold }]}>
                    ORDERS
                  </Text>
                </View>
                <View style={[styles.divider, { backgroundColor: t.glassBrd2 }]} />
                <View style={styles.heroCell}>
                  <Text style={[styles.cellValue, { color: t.ink, fontFamily: FONT.mono }]}>
                    {kpi.orders > 0 ? formatINR(kpi.avgTicket) : '—'}
                  </Text>
                  <Text style={[styles.cellLabel, { color: t.ink3, fontFamily: FONT.bold }]}>
                    AVG ORDER
                  </Text>
                </View>
              </View>
            </GlassCard>

            <View style={{ height: 14 }} />

            {/* 2. vs previous period */}
            <GlassCard radius={16} padding={16}>
              <Text style={[styles.sectionLabel, { color: t.ink3, fontFamily: FONT.bold }]}>
                ↺ {prevPeriodLabel(period)}
              </Text>
              <View style={styles.smallGrid}>
                <SmallCell label="REVENUE" value={formatINR(prev.revenue)} t={t} />
                <SmallCell label="ORDERS" value={String(prev.orders)} t={t} />
                <SmallCell label="PROFIT" value={formatINR(prev.profit)} t={t} />
              </View>
            </GlassCard>

            <View style={{ height: 14 }} />

            {/* 3. Last 7 days bar chart (fixed recent context) */}
            <GlassCard radius={18} padding={18}>
              <Text style={[styles.sectionLabel, { color: t.ink3, fontFamily: FONT.bold }]}>
                LAST 7 DAYS
              </Text>
              <View style={{ height: 12 }} />
              <Bars7D bars={sevenDay} width={sparkW} />
              <View style={styles.barsFoot}>
                <Text style={[styles.footTxt, { color: t.ink3, fontFamily: FONT.bold }]}>
                  TOTAL <Text style={{ color: t.ink, fontFamily: FONT.mono }}>{formatINR(sevenDayTotal)}</Text>
                </Text>
                <Text style={[styles.footTxt, { color: t.ink3, fontFamily: FONT.bold }]}>
                  AVG/DAY <Text style={{ color: t.ink, fontFamily: FONT.mono }}>{formatINR(sevenDayAvg)}</Text>
                </Text>
              </View>
            </GlassCard>

            <View style={{ height: 14 }} />

            {/* 4. Monthly trend sparkline (fixed recent context) */}
            <GlassCard radius={18} padding={18}>
              <Text style={[styles.sectionLabel, { color: t.ink3, fontFamily: FONT.bold }]}>
                LAST 6 MONTHS
              </Text>
              <View style={{ height: 12 }} />
              <Sparkline points={trend} width={sparkW} />
            </GlassCard>

            <View style={{ height: 14 }} />

            {/* 5. Top SKUs */}
            <GlassCard radius={18} padding={18}>
              <Text style={[styles.sectionLabel, { color: t.ink3, fontFamily: FONT.bold }]}>
                TOP SKUS · {periodTag}
              </Text>
              <View style={{ height: 14 }} />
              {top.length === 0 ? (
                <Text style={{ color: t.ink3, fontFamily: FONT.body, fontSize: 12 }}>
                  No sales in this period.
                </Text>
              ) : (
                <>
                  {top.map((sku, idx) => (
                    <TopSkuBar
                      key={sku.product_id}
                      rank={idx + 1}
                      total={top.length}
                      sku={sku}
                      maxRevenue={top[0].revenue}
                    />
                  ))}
                  <Text style={[styles.skuFoot, { color: t.ink3, fontFamily: FONT.bold }]}>
                    {top.reduce((s, x) => s + x.qty, 0)} UNITS SOLD
                  </Text>
                </>
              )}
            </GlassCard>

            <View style={{ height: 14 }} />

            {/* 6. Brand mix */}
            <GlassCard radius={18} padding={18}>
              <Text style={[styles.sectionLabel, { color: t.ink3, fontFamily: FONT.bold }]}>
                BRAND MIX · {periodTag}
              </Text>
              <View style={{ height: 14 }} />
              <BrandMixBar rows={brands} />
            </GlassCard>

            <View style={{ height: 14 }} />

            {/* 7. Payment modes */}
            <GlassCard radius={18} padding={18}>
              <Text style={[styles.sectionLabel, { color: t.ink3, fontFamily: FONT.bold }]}>
                PAYMENT MODES · {periodTag}
              </Text>
              <View style={{ height: 14 }} />
              <SegmentBar rows={pay} />
            </GlassCard>
          </>
        )}
      </ScrollView>
      </MaskedView>
    </Screen>
  );
}

function SmallCell({
  label, value, t,
}: { label: string; value: string; t: { ink: string; ink3: string } }) {
  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <Text style={[styles.smallVal, { color: t.ink, fontFamily: FONT.mono }]}>{value}</Text>
      <Text style={[styles.smallLab, { color: t.ink3, fontFamily: FONT.bold }]}>{label}</Text>
    </View>
  );
}

function ReportsSkeleton() {
  return (
    <View>
      <GlassCard radius={22} padding={20}>
        <Skeleton width={90} height={11} />
        <View style={{ height: 12 }} />
        <Skeleton width={180} height={34} />
        <View style={{ height: 18 }} />
        <Skeleton width="100%" height={28} />
      </GlassCard>
      {[0, 1, 2].map((i) => (
        <View key={i}>
          <View style={{ height: 14 }} />
          <GlassCard radius={18} padding={18}>
            <Skeleton width={120} height={11} />
            <View style={{ height: 14 }} />
            <Skeleton width="100%" height={64} />
          </GlassCard>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 10,
  },
  back: { width: 28 },
  backTxt: { fontSize: 30, marginTop: -4 },
  title: { fontSize: 28, letterSpacing: -0.8 },
  sub: { fontSize: 10, letterSpacing: 1.1, marginTop: 2 },

  chipsScroll: { flexGrow: 0, flexShrink: 0 },
  chips: { paddingHorizontal: 20, paddingVertical: 8, gap: 8, alignItems: 'center' },

  bodyMask: { flex: 1 },

  body: { padding: 20, paddingTop: 6, paddingBottom: 140 },

  heroHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  heroLabel: { fontSize: 10, letterSpacing: 1.2 },
  heroAmount: { fontSize: 32, letterSpacing: -1.2, marginTop: 6, marginBottom: 18 },
  heroGrid: { flexDirection: 'row', alignItems: 'center' },
  heroCell: { flex: 1, alignItems: 'center' },
  cellValue: { fontSize: 16, letterSpacing: -0.3 },
  cellLabel: { fontSize: 8, letterSpacing: 1, marginTop: 4 },
  divider: { width: 1, height: 28 },

  sectionLabel: { fontSize: 10, letterSpacing: 1.3 },
  smallGrid: { flexDirection: 'row', marginTop: 12 },
  smallVal: { fontSize: 14, letterSpacing: -0.2 },
  smallLab: { fontSize: 8, letterSpacing: 1, marginTop: 4 },

  barsFoot: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 14 },
  footTxt: { fontSize: 10, letterSpacing: 0.8 },
  skuFoot: { fontSize: 9, letterSpacing: 1, marginTop: 6, textAlign: 'right' },
});
