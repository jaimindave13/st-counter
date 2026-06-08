import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../../theme/ThemeContext';
import { FONT, RADIUS } from '../../../theme/tokens';
import { Sheet, Input, Button } from '../../../design-system';
import { useUpdateDisplayName } from '../api/useUpdateDisplayName';

type Props = {
  visible: boolean;
  onClose: () => void;
  currentName: string;
};

export function EditNameSheet({ visible, onClose, currentName }: Props) {
  const { t } = useTheme();
  const update = useUpdateDisplayName();

  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      setName(currentName);
      setError(null);
    }
  }, [visible, currentName]);

  const canSave = name.trim().length > 0 && name.trim() !== currentName.trim() && !update.isPending;

  async function onSave() {
    setError(null);
    try {
      await update.mutateAsync(name);
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not update name.');
    }
  }

  return (
    <Sheet visible={visible} onClose={onClose}>
      <View style={styles.body}>
        <Text style={[styles.title, { color: t.ink, fontFamily: FONT.display }]}>
          Your name
        </Text>
        <Text style={[styles.sub, { color: t.ink2, fontFamily: FONT.body }]}>
          Shown on the dashboard greeting and receipts.
        </Text>

        <Input
          label="DISPLAY NAME"
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
          placeholder="Your name"
          autoFocus
        />

        {error && (
          <View style={[styles.errBox, { backgroundColor: t.badBg, borderColor: t.bad }]}>
            <Text style={[styles.errTxt, { color: t.bad, fontFamily: FONT.semi }]}>{error}</Text>
          </View>
        )}

        <View style={{ height: 18 }} />
        <Button
          label="Save"
          onPress={onSave}
          disabled={!canSave}
          loading={update.isPending}
        />
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12 },
  title: { fontSize: 22, letterSpacing: -0.6, marginBottom: 4 },
  sub: { fontSize: 13, marginBottom: 16 },
  errBox: { marginTop: 14, padding: 12, borderWidth: 1, borderRadius: RADIUS.card },
  errTxt: { fontSize: 12, lineHeight: 18 },
});
