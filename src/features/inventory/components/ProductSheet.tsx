import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, ScrollView, Alert, StyleSheet } from 'react-native';
import { useTheme } from '../../../theme/ThemeContext';
import { FONT } from '../../../theme/tokens';
import { Sheet, Input, Button, Dropdown } from '../../../design-system';
import { useUpsertProduct } from '../api/useUpsertProduct';
import { useDeleteProduct } from '../api/useDeleteProduct';
import { useManagedBrands, useAddBrand, useRemoveBrand } from '../api/useManagedBrands';
import type { InventoryItem, ProductFormValues } from '../types';

type Props = {
  visible: boolean;
  onClose: () => void;
  editing?: InventoryItem | null;       // null/undefined = create mode
};

const VEHICLE_OPTS = ['Two-wheeler', 'Three-wheeler', 'Four-wheeler'];
const WARRANTY_OPTS = ['12', '24'];

const emptyForm: ProductFormValues = {
  brand: '',
  model: '',
  ah: '',
  vehicle_type: '',
  warranty_months: '24',
  buy_price: '',
  mrp: '',
  sell_price: '',
  mechanic_price: '',
  default_exchange_value: '0',
  qty: '0',
};

export function ProductSheet({ visible, onClose, editing }: Props) {
  const { t } = useTheme();
  const upsert = useUpsertProduct();
  const del = useDeleteProduct();
  const brands = useManagedBrands();
  const addBrand = useAddBrand();
  const removeBrand = useRemoveBrand();
  const [form, setForm] = useState<ProductFormValues>(emptyForm);
  const [error, setError] = useState<string | null>(null);
  // "Other" toggles for the warranty / vehicle dropdowns (a custom value
  // that isn't one of the fixed options).
  const [warrantyOther, setWarrantyOther] = useState(false);
  const [vehicleOther, setVehicleOther] = useState(false);

  useEffect(() => {
    if (visible) {
      setError(null);
      if (editing) {
        const wm = String(editing.warranty_months ?? 24);
        const vt = editing.vehicle_type ?? '';
        setWarrantyOther(!WARRANTY_OPTS.includes(wm));
        setVehicleOther(vt !== '' && !VEHICLE_OPTS.includes(vt));
        setForm({
          id: editing.product_id ?? undefined,
          brand: editing.brand ?? '',
          model: editing.model ?? '',
          ah: editing.ah != null ? String(editing.ah) : '',
          vehicle_type: vt,
          warranty_months: wm,
          buy_price: String(editing.buy_price ?? ''),
          mrp: editing.mrp != null ? String(editing.mrp) : String(editing.sell_price ?? ''),
          sell_price: String(editing.sell_price ?? ''),
          mechanic_price: editing.mechanic_price != null ? String(editing.mechanic_price) : '',
          default_exchange_value: String(editing.default_exchange_value ?? 0),
          qty: String(editing.current_qty ?? 0),
        });
      } else {
        setWarrantyOther(false);
        setVehicleOther(false);
        setForm(emptyForm);
      }
    }
  }, [visible, editing]);

  // Brand options: managed list, plus the product's current brand if it was
  // removed from the list (so it still shows as selected while editing).
  const brandOptions = useMemo(() => {
    const list = brands.data ?? [];
    if (form.brand && !list.some((b) => b.toLowerCase() === form.brand.toLowerCase())) {
      return [form.brand, ...list];
    }
    return list;
  }, [brands.data, form.brand]);

  function confirmRemoveBrand(name: string) {
    Alert.alert(
      'Remove brand?',
      `"${name}" will be removed from the dropdown. Existing products keep their brand.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Remove', style: 'destructive', onPress: () => removeBrand.mutate(name) },
      ],
    );
  }

  const set = <K extends keyof ProductFormValues>(k: K, v: ProductFormValues[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  async function onSubmit() {
    setError(null);
    const brand = form.brand.trim();
    const model = form.model.trim();
    if (!brand || !model) return setError('Brand and model are required.');

    const buy = parseFloat(form.buy_price);
    const mrp = parseFloat(form.mrp);
    const sell = parseFloat(form.sell_price);
    if (!isFinite(buy) || buy < 0) return setError('Buy price must be a non-negative number.');
    if (!isFinite(mrp) || mrp < 0) return setError('MRP must be a non-negative number.');
    if (!isFinite(sell) || sell < 0) return setError('Sell price must be a non-negative number.');
    if (sell > mrp) return setError('Sell price cannot exceed MRP.');

    const qty = parseInt(form.qty || '0', 10);
    if (!Number.isFinite(qty) || qty < 0) return setError('Quantity must be 0 or more.');

    try {
      await upsert.mutateAsync({
        id: form.id,
        brand,
        model,
        ah: form.ah ? parseInt(form.ah, 10) : null,
        vehicle_type: form.vehicle_type.trim() || null,
        warranty_months: parseInt(form.warranty_months || '0', 10) || 0,
        buy_price: buy,
        mrp,
        sell_price: sell,
        mechanic_price: form.mechanic_price ? parseFloat(form.mechanic_price) : null,
        default_exchange_value: parseFloat(form.default_exchange_value || '0') || 0,
        qty,
        current_qty: editing?.current_qty ?? 0,
      });
      onClose();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }

  function onDelete() {
    if (!editing?.product_id) return;
    Alert.alert(
      'Delete product?',
      `${editing.brand} ${editing.model} will be hidden from inventory. Past sales and warranties are preserved.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await del.mutateAsync(editing.product_id!);
              onClose();
            } catch (e: unknown) {
              setError(e instanceof Error ? e.message : String(e));
            }
          },
        },
      ],
    );
  }

  return (
    <Sheet visible={visible} onClose={onClose}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.body}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={[styles.title, { color: t.ink, fontFamily: FONT.display }]}>
          {editing ? 'Edit product' : 'Add product'}
        </Text>

        <Dropdown
          label="BRAND"
          value={form.brand || null}
          placeholder="Select or add a brand"
          options={brandOptions}
          onSelect={(b) => set('brand', b)}
          onAdd={(name) => addBrand.mutate(name)}
          onRemove={confirmRemoveBrand}
          addPlaceholder="New brand name"
        />
        <Spacer />
        <Input label="MODEL" value={form.model} onChangeText={(v) => set('model', v)} placeholder="Pro Hi-Life / XLTX14 / …" autoCapitalize="words" />
        <Spacer />

        <Input label="AH" value={form.ah} onChangeText={(v) => set('ah', v)} keyboardType="number-pad" placeholder="35" />
        <Spacer />

        <Dropdown
          label="WARRANTY"
          value={warrantyOther ? 'Other' : (form.warranty_months ? `${form.warranty_months} months` : null)}
          placeholder="Select warranty"
          options={['12 months', '24 months', 'Other']}
          onSelect={(opt) => {
            if (opt === 'Other') { setWarrantyOther(true); set('warranty_months', ''); }
            else { setWarrantyOther(false); set('warranty_months', opt === '12 months' ? '12' : '24'); }
          }}
        />
        {warrantyOther && (
          <>
            <View style={{ height: 8 }} />
            <Input
              label="WARRANTY (MONTHS)"
              value={form.warranty_months}
              onChangeText={(v) => set('warranty_months', v)}
              keyboardType="number-pad"
              placeholder="e.g. 36"
              autoFocus
            />
          </>
        )}
        <Spacer />

        <Dropdown
          label="VEHICLE TYPE"
          value={vehicleOther ? 'Other' : (form.vehicle_type || null)}
          placeholder="Select vehicle type"
          options={[...VEHICLE_OPTS, 'Other']}
          onSelect={(opt) => {
            if (opt === 'Other') { setVehicleOther(true); set('vehicle_type', ''); }
            else { setVehicleOther(false); set('vehicle_type', opt); }
          }}
        />
        {vehicleOther && (
          <>
            <View style={{ height: 8 }} />
            <Input
              label="VEHICLE TYPE"
              value={form.vehicle_type}
              onChangeText={(v) => set('vehicle_type', v)}
              placeholder="e.g. Inverter / Tractor"
              autoCapitalize="words"
              autoFocus
            />
          </>
        )}
        <Spacer />

        <View style={styles.row}>
          <View style={styles.col}>
            <Input label="BUY ₹" value={form.buy_price} onChangeText={(v) => set('buy_price', v)} keyboardType="decimal-pad" />
          </View>
          <View style={styles.col}>
            <Input label="MRP ₹" value={form.mrp} onChangeText={(v) => set('mrp', v)} keyboardType="decimal-pad" placeholder="Sticker price" />
          </View>
        </View>
        <Spacer />

        <View style={styles.row}>
          <View style={styles.col}>
            <Input label="SELL ₹" value={form.sell_price} onChangeText={(v) => set('sell_price', v)} keyboardType="decimal-pad" placeholder="Default selling" />
          </View>
          <View style={styles.col}>
            <DiscountReadout mrp={form.mrp} sell={form.sell_price} />
          </View>
        </View>
        <Spacer />

        <View style={styles.row}>
          <View style={styles.col}>
            <Input label="MECHANIC ₹ (OPT)" value={form.mechanic_price} onChangeText={(v) => set('mechanic_price', v)} keyboardType="decimal-pad" placeholder="Defaults to sell" />
          </View>
          <View style={styles.col}>
            <Input label="EXCHANGE ₹" value={form.default_exchange_value} onChangeText={(v) => set('default_exchange_value', v)} keyboardType="decimal-pad" />
          </View>
        </View>
        <Spacer />

        <Input
          label={editing ? 'CURRENT QTY (EDITING ADJUSTS STOCK)' : 'OPENING QTY'}
          value={form.qty}
          onChangeText={(v) => set('qty', v)}
          keyboardType="number-pad"
        />

        {error && (
          <Text style={[styles.err, { color: t.bad, fontFamily: FONT.semi }]}>{error}</Text>
        )}

        <View style={{ height: 16 }} />
        <Button
          label={editing ? 'Save changes' : 'Add product'}
          onPress={onSubmit}
          loading={upsert.isPending}
        />

        {editing && (
          <>
            <View style={{ height: 10 }} />
            <Button label="Delete product" variant="danger" onPress={onDelete} loading={del.isPending} />
          </>
        )}

        <View style={{ height: 12 }} />
        <Button label="Cancel" variant="ghost" onPress={onClose} />
      </ScrollView>
    </Sheet>
  );
}

function Spacer() {
  return <View style={{ height: 10 }} />;
}

function DiscountReadout({ mrp, sell }: { mrp: string; sell: string }) {
  const { t } = useTheme();
  const m = parseFloat(mrp);
  const s = parseFloat(sell);
  const valid = isFinite(m) && isFinite(s) && m > 0 && s >= 0;
  const diff = valid ? m - s : 0;
  const pct = valid && m > 0 ? (diff / m) * 100 : 0;
  const over = valid && s > m;
  return (
    <View style={styles.readoutBox}>
      <Text style={[styles.readoutLabel, { color: t.ink3, fontFamily: FONT.bold }]}>
        DISCOUNT
      </Text>
      <Text
        style={[
          styles.readoutVal,
          { color: over ? t.bad : valid ? t.ink : t.ink3, fontFamily: FONT.mono },
        ]}
      >
        {over ? 'Sell > MRP' : valid ? `₹${diff.toFixed(0)} · ${pct.toFixed(1)}%` : '—'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  // flex:1 lets the ScrollView claim the sheet's bounded height (the sheet
  // shell is top/bottom-pinned, so it has a known height) and scroll its
  // content internally instead of overflowing.
  scroll: { flex: 1 },
  body: { padding: 20, paddingBottom: 40 },
  title: { fontSize: 22, letterSpacing: -0.5, marginBottom: 16 },
  row: { flexDirection: 'row', gap: 10 },
  col: { flex: 1 },
  err: { fontSize: 12, marginTop: 10 },
  readoutBox: { justifyContent: 'center', paddingHorizontal: 4, paddingVertical: 10 },
  readoutLabel: { fontSize: 9, letterSpacing: 1, marginBottom: 4 },
  readoutVal: { fontSize: 14 },
});
