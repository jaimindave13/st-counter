import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import type { Session } from '@supabase/supabase-js';
import { Screen, GlassCard } from '../design-system';
import { useTabBarClearance } from '../navigation/tabBar';
import { useTheme } from '../theme/ThemeContext';
import { FONT, RADIUS } from '../theme/tokens';
import { useSession } from '../features/auth/api/useSession';
import { useLogout } from '../features/auth/api/useLogout';
import { EditNameSheet } from '../features/auth/components/EditNameSheet';
import {
  ReceiptIcon, UsersIcon, WrenchIcon, BarChartIcon, TruckIcon, ClipboardIcon,
  MoonIcon, LogOutIcon, ChevronRightIcon,
} from '../icons/MenuIcons';

type IconCmp = React.ComponentType<{ size?: number; color: string }>;

export default function MoreScreen({ navigation }: any) {
  const { t, dark, toggle } = useTheme();
  const clearance = useTabBarClearance();
  const session = useSession();
  const { logout, loading } = useLogout();

  const [editOpen, setEditOpen] = useState(false);

  const signedIn = session.status === 'signedIn' ? session.session : null;
  const name = displayName(signedIn);
  const email = signedIn?.user.email ?? '—';

  return (
    <Screen edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: clearance }}>
        <Text style={[styles.title, { color: t.ink, fontFamily: FONT.display }]}>More</Text>

        {/* Account — tap to edit name */}
        <GlassCard
          radius={RADIUS.hero}
          padding={18}
          style={{ marginTop: 14, marginBottom: 24 }}
          onPress={() => setEditOpen(true)}
        >
          <View style={styles.account}>
            <View style={[styles.avatar, { backgroundColor: t.glassHigh, borderColor: t.glassBrd }]}>
              <Text style={[styles.avatarTxt, { color: t.ink, fontFamily: FONT.display }]}>
                {initial(name, email)}
              </Text>
            </View>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={[styles.shop, { color: t.ink3, fontFamily: FONT.bold }]}>
                SHUBHAM TRADELINK · RAJKOT
              </Text>
              <Text
                numberOfLines={1}
                style={[styles.name, { color: t.ink, fontFamily: FONT.bold }]}
              >
                {name}
              </Text>
              <Text
                numberOfLines={1}
                style={[styles.email, { color: t.ink2, fontFamily: FONT.body }]}
              >
                {email}
              </Text>
            </View>
            <View style={styles.editGroup}>
              <Text style={[styles.editHint, { color: t.ink3, fontFamily: FONT.bold }]}>EDIT</Text>
              <ChevronRightIcon size={18} color={t.ink3} />
            </View>
          </View>
        </GlassCard>

        <Section
          label="RECORDS"
          rows={[
            { icon: ReceiptIcon, label: 'Sales register', onPress: () => navigation.navigate('SalesRegister') },
            { icon: UsersIcon, label: 'Customers', onPress: () => navigation.navigate('Customers') },
            { icon: WrenchIcon, label: 'Mechanics ledger', onPress: () => navigation.navigate('Mechanics') },
            { icon: TruckIcon, label: 'Suppliers', onPress: () => navigation.navigate('Suppliers') },
            { icon: ClipboardIcon, label: 'Purchase orders', onPress: () => navigation.navigate('PurchaseOrders') },
          ]}
        />

        <Section
          label="INSIGHTS"
          rows={[
            { icon: BarChartIcon, label: 'Reports & analytics', onPress: () => navigation.navigate('Reports') },
          ]}
        />

        <Section
          label="PREFERENCES"
          rows={[
            { icon: MoonIcon, label: 'Theme', value: dark ? 'Dark' : 'Light', onPress: toggle },
          ]}
        />

        <Pressable
          onPress={logout}
          disabled={loading}
          style={[styles.signOut, { borderColor: t.glassBrd, opacity: loading ? 0.5 : 1 }]}
        >
          <View style={[styles.iconChip, { backgroundColor: t.badBg }]}>
            <LogOutIcon size={20} color={t.bad} />
          </View>
          <Text style={[styles.signOutTxt, { color: t.bad, fontFamily: FONT.bold }]}>
            {loading ? 'Signing out…' : 'Sign out'}
          </Text>
        </Pressable>
      </ScrollView>

      <EditNameSheet
        visible={editOpen}
        onClose={() => setEditOpen(false)}
        currentName={name}
      />
    </Screen>
  );
}

type RowDef = { icon: IconCmp; label: string; value?: string; onPress: () => void };

function Section({ label, rows }: { label: string; rows: RowDef[] }) {
  const { t } = useTheme();
  return (
    <>
      <Text style={[styles.sectionLabel, { color: t.ink3, fontFamily: FONT.bold }]}>{label}</Text>
      <GlassCard padding={0} style={{ marginBottom: 22 }}>
        {rows.map((r, i) => {
          const Icon = r.icon;
          return (
            <Pressable
              key={r.label}
              onPress={r.onPress}
              style={[
                styles.row,
                i < rows.length - 1 && { borderBottomWidth: 1, borderBottomColor: t.glassBrd2 },
              ]}
            >
              <View style={[styles.iconChip, { backgroundColor: t.glassBrd2 }]}>
                <Icon size={20} color={t.ink2} />
              </View>
              <Text style={[styles.rowLabel, { color: t.ink, fontFamily: FONT.semi }]}>{r.label}</Text>
              <View style={{ flex: 1 }} />
              {r.value && (
                <Text style={[styles.rowValue, { color: t.ink2, fontFamily: FONT.body }]}>{r.value}</Text>
              )}
              <ChevronRightIcon size={18} color={t.ink3} />
            </Pressable>
          );
        })}
      </GlassCard>
    </>
  );
}

// Reuses the dashboard greeting logic: display_name from auth metadata,
// else a cleaned email prefix.
function displayName(session: Session | null): string {
  if (!session) return 'Owner';
  const md = (session.user.user_metadata ?? {}) as Record<string, unknown>;
  const raw = (md.display_name ?? md.full_name ?? md.name) as string | undefined;
  if (raw && typeof raw === 'string' && !raw.includes('@')) return raw.trim();
  const local = (session.user.email ?? '').split('@')[0] ?? '';
  const cleaned = local.replace(/[._\-\d]+/g, ' ').trim();
  return cleaned ? cleaned.replace(/\b\w/g, (c) => c.toUpperCase()) : 'Owner';
}

function initial(name: string, email: string): string {
  const src = name && name !== 'Owner' ? name : email;
  const ch = src.trim().charAt(0);
  return ch ? ch.toUpperCase() : 'S';
}

const styles = StyleSheet.create({
  title: { fontSize: 28, letterSpacing: -0.8 },

  account: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatar: {
    width: 52, height: 52, borderRadius: 26, borderWidth: 1,
    alignItems: 'center', justifyContent: 'center',
  },
  avatarTxt: { fontSize: 22, marginTop: -1 },
  shop: { fontSize: 10, letterSpacing: 0.8, marginBottom: 3 },
  name: { fontSize: 17, letterSpacing: -0.3 },
  email: { fontSize: 13, marginTop: 1 },
  editGroup: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  editHint: { fontSize: 10, letterSpacing: 1 },

  sectionLabel: { fontSize: 11, letterSpacing: 1, marginBottom: 8, marginLeft: 4 },

  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 13, paddingHorizontal: 14, gap: 13 },
  iconChip: {
    width: 34, height: 34, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
  },
  rowLabel: { fontSize: 15 },
  rowValue: { fontSize: 14, marginRight: 8 },

  signOut: {
    flexDirection: 'row', alignItems: 'center', gap: 13,
    padding: 14, borderRadius: RADIUS.card, borderWidth: 1,
  },
  signOutTxt: { fontSize: 15 },
});
