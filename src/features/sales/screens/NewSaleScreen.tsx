import React, { useCallback, useEffect, useRef } from 'react';
import { Alert, View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../../theme/ThemeContext';
import { useSaleDraft } from '../store/useSaleDraft';
import { useProducts } from '../../inventory/api/useProducts';
import { StepHeader } from '../components/StepHeader';
import { CartStep } from '../components/cart/CartStep';
import { CustomerStep } from '../components/customer/CustomerStep';
import { PaymentStep } from '../components/payment/PaymentStep';
import { InvoiceStep } from '../components/invoice/InvoiceStep';
import type { SalePrefill } from '../types';

export default function NewSaleScreen({ route, navigation }: any) {
  const { t } = useTheme();
  const prefill: SalePrefill | undefined = route?.params?.prefill;
  const step = useSaleDraft((s) => s.step);
  const init = useSaleDraft((s) => s.init);
  const reset = useSaleDraft((s) => s.reset);
  const isDirty = useSaleDraft((s) => s.isDirty);
  const addLine = useSaleDraft((s) => s.addLine);
  const setCustomer = useSaleDraft((s) => s.setCustomer);
  const setPayment = useSaleDraft((s) => s.setPayment);
  const setSaleDate = useSaleDraft((s) => s.setSaleDate);

  // Inventory — only used to merge a prefill's lines with current stock/warranty.
  // Shares the cached inventory_view query, so it's free for a normal new sale.
  const products = useProducts({});
  const hydratedRef = useRef(false);

  // Fresh draft when the modal opens.
  useEffect(() => {
    init();
    return () => reset();
  }, [init, reset]);

  // Edit flow: hydrate the fresh draft from the voided sale once inventory loads.
  useEffect(() => {
    if (!prefill || hydratedRef.current) return;
    if (!products.isSuccess) return; // wait for inventory to actually load
    hydratedRef.current = true;

    const inv = products.data;
    for (const l of prefill.lines) {
      const p = inv.find((x) => x.product_id === l.productId);
      addLine({
        productId: l.productId,
        brand: l.brand,
        model: l.model,
        ah: l.ah,
        mrp: l.mrp,
        unitPrice: l.unitPrice,
        qty: l.qty,
        serials: l.serials,
        availableQty: p ? Number(p.current_qty ?? 0) : null,
        warrantyMonths: p ? Number(p.warranty_months ?? 0) : 0,
        defaultExchange: p ? Number(p.default_exchange_value ?? 0) : 0,
      });
    }
    setCustomer(prefill.customer);
    setPayment({ uiPayMode: prefill.uiPayMode, exchangeCredit: prefill.exchangeCredit, exchangeTouched: true });
    setSaleDate(prefill.saleDate);
  }, [prefill, products.isSuccess, products.data, addLine, setCustomer, setPayment, setSaleDate]);

  const requestClose = useCallback(() => {
    if (step === 4 || !isDirty()) {
      navigation.goBack();
      return;
    }
    Alert.alert(
      'Discard sale?',
      'Your cart and customer details will be lost.',
      [
        { text: 'Keep editing', style: 'cancel' },
        {
          text: 'Discard',
          style: 'destructive',
          onPress: () => navigation.goBack(),
        },
      ],
    );
  }, [step, isDirty, navigation]);

  const done = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: 'transparent' }} edges={['top']}>
      <View style={styles.wrap}>
        <StepHeader step={step} onClose={requestClose} />
        {step === 1 && <CartStep />}
        {step === 2 && <CustomerStep />}
        {step === 3 && <PaymentStep />}
        {step === 4 && <InvoiceStep onDone={done} />}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1 },
});
