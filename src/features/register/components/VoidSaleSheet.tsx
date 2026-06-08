import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../../theme/ThemeContext';
import { FONT, RADIUS } from '../../../theme/tokens';
import { Sheet, Input, Button } from '../../../design-system';
import { verifyPassword } from '../../auth/api/verifyPassword';
import { useVoidSale } from '../api/useVoidSale';

type Props = {
  visible: boolean;
  onClose: () => void;
  saleId: string;
  invoiceNo: string;
  onVoided: () => void;
  // 'edit' reuses the same password-gated void, but the copy explains it opens
  // an editable copy afterward (the caller navigates to the prefilled flow).
  mode?: 'void' | 'edit';
};

// Password-gated void confirmation. The owner must re-enter their account
// password — protects against anyone who isn't them voiding a sale on the
// shared counter phone. Only on a correct password do we fire the RPC.
export function VoidSaleSheet({ visible, onClose, saleId, invoiceNo, onVoided, mode = 'void' }: Props) {
  const { t } = useTheme();
  const voidSale = useVoidSale();
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      setPassword('');
      setError(null);
      setBusy(false);
    }
  }, [visible]);

  const canVoid = password.length > 0 && !busy;

  async function onConfirm() {
    setError(null);
    setBusy(true);
    try {
      const ok = await verifyPassword(password);
      if (!ok) {
        setError('Incorrect password.');
        setBusy(false);
        return;
      }
      await voidSale.mutateAsync({ saleId });
      setBusy(false);
      onClose();
      onVoided();
    } catch (e) {
      setBusy(false);
      setError(e instanceof Error ? e.message : 'Could not void the sale.');
    }
  }

  const isEdit = mode === 'edit';

  return (
    <Sheet visible={visible} onClose={onClose}>
      <View style={styles.body}>
        <Text style={[styles.title, { color: t.ink, fontFamily: FONT.display }]}>
          {isEdit ? `Edit ${invoiceNo}` : `Void ${invoiceNo}?`}
        </Text>
        <Text style={[styles.warn, { color: t.ink2, fontFamily: FONT.body }]}>
          {isEdit
            ? "Editing voids this invoice (stock is restored, warranties voided) and opens an editable copy as a new sale with a new invoice number. Enter your password to continue."
            : "This reverses the sale — stock is restored and any warranties are voided. It can't be undone. Enter your password to confirm."}
        </Text>

        <Input
          label="YOUR PASSWORD"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoCapitalize="none"
          autoComplete="password"
          placeholder="••••••••"
        />

        {error && (
          <View style={[styles.errBox, { backgroundColor: t.badBg, borderColor: t.bad }]}>
            <Text style={[styles.errTxt, { color: t.bad, fontFamily: FONT.semi }]}>{error}</Text>
          </View>
        )}

        <View style={{ height: 18 }} />
        <Button
          label={isEdit ? 'Void & edit' : 'Void sale'}
          variant="danger"
          onPress={onConfirm}
          disabled={!canVoid}
          loading={busy}
        />
        <View style={{ height: 10 }} />
        <Button label="Cancel" variant="ghost" onPress={onClose} disabled={busy} />
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12 },
  title: { fontSize: 22, letterSpacing: -0.6, marginBottom: 6 },
  warn: { fontSize: 13, lineHeight: 19, marginBottom: 16 },
  errBox: { marginTop: 14, padding: 12, borderWidth: 1, borderRadius: RADIUS.card },
  errTxt: { fontSize: 12, lineHeight: 18 },
});
