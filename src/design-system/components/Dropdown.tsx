import React, { useState } from 'react';
import { View, Text, Pressable, TextInput, StyleSheet } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { FONT, RADIUS } from '../../theme/tokens';

type Props = {
  label?: string;
  value: string | null;
  placeholder?: string;
  options: string[];
  onSelect: (opt: string) => void;
  /** When provided, shows an "add new" input at the top of the panel. */
  onAdd?: (name: string) => void;
  /** When provided, shows a × on each option to remove it. */
  onRemove?: (opt: string) => void;
  addPlaceholder?: string;
};

// Inline-expanding select (no modal — safe inside a Sheet). The trigger is
// styled identically to the Input field; when open the option panel attaches
// directly beneath it as one continuous container (field rounded on top,
// panel rounded on bottom, divider lines inside).
export function Dropdown({
  label, value, placeholder = 'Select', options,
  onSelect, onAdd, onRemove, addPlaceholder = 'Add new',
}: Props) {
  const { t } = useTheme();
  const [open, setOpen] = useState(false);
  const [adding, setAdding] = useState('');

  function handleAdd() {
    const name = adding.trim();
    if (!name) return;
    onAdd?.(name);
    onSelect(name);
    setAdding('');
    setOpen(false);
  }

  return (
    <View>
      {/* Trigger — matches the Input box. Bottom corners square when open so
          it merges with the panel below. */}
      <Pressable
        onPress={() => setOpen((o) => !o)}
        style={[
          styles.field,
          { borderColor: t.glassBrd, backgroundColor: t.glass },
          open && styles.fieldOpen,
        ]}
      >
        {label && (
          <Text style={[styles.label, { color: t.ink3, fontFamily: FONT.bold }]}>{label}</Text>
        )}
        <View style={styles.valueRow}>
          <Text
            style={[styles.value, { color: value ? t.ink : t.ink3, fontFamily: FONT.semi }]}
            numberOfLines={1}
          >
            {value || placeholder}
          </Text>
          <Text style={{ color: t.ink3, fontFamily: FONT.bold, fontSize: 11 }}>{open ? '▲' : '▼'}</Text>
        </View>
      </Pressable>

      {open && (
        <View style={[styles.panel, { borderColor: t.glassBrd, backgroundColor: t.glass }]}>
          {onAdd && (
            <View style={styles.addRow}>
              <TextInput
                value={adding}
                onChangeText={setAdding}
                placeholder={addPlaceholder}
                placeholderTextColor={t.ink3}
                autoCapitalize="words"
                autoCorrect={false}
                onSubmitEditing={handleAdd}
                style={[styles.addInput, { color: t.ink, fontFamily: FONT.semi, borderColor: t.glassBrd, backgroundColor: t.bg2 }]}
              />
              <Pressable onPress={handleAdd} style={[styles.addBtn, { backgroundColor: t.btnBg }]}>
                <Text style={{ color: t.btnFg, fontFamily: FONT.bold, fontSize: 13 }}>Add</Text>
              </Pressable>
            </View>
          )}

          {options.length === 0 && (
            <Text style={[styles.empty, { color: t.ink3, fontFamily: FONT.body }]}>
              {onAdd ? 'No brands yet — add one above.' : 'No options'}
            </Text>
          )}

          {options.map((opt, i) => {
            const sel = opt === value;
            // Divider above every row except the very first panel child
            // (the field's bottom edge already separates it).
            const topDivider = onAdd ? true : i > 0;
            return (
              <View
                key={opt}
                style={[
                  styles.optRow,
                  sel && { backgroundColor: t.glassHigh },
                  topDivider && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: t.glassBrd },
                ]}
              >
                {/* Full-row Pressable: padding lives here, so the whole cell
                    is tappable (not just the text). */}
                <Pressable
                  style={styles.optHit}
                  onPress={() => { onSelect(opt); setOpen(false); }}
                >
                  <Text style={{ color: sel ? t.ink : t.ink2, fontFamily: sel ? FONT.bold : FONT.semi, fontSize: 15 }}>
                    {opt}
                  </Text>
                  {sel && <Text style={{ color: t.good, fontFamily: FONT.bold, fontSize: 14 }}>✓</Text>}
                </Pressable>
                {onRemove && (
                  <Pressable
                    onPress={() => onRemove(opt)}
                    hitSlop={8}
                    style={[styles.removeBtn, { borderLeftColor: t.glassBrd }]}
                  >
                    <Text style={{ color: t.ink3, fontFamily: FONT.bold, fontSize: 18 }}>×</Text>
                  </Pressable>
                )}
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  // Mirrors Input.tsx so dropdowns and text fields look identical.
  field: { borderRadius: RADIUS.input, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 10 },
  fieldOpen: { borderBottomLeftRadius: 0, borderBottomRightRadius: 0 },
  label: { fontSize: 9, letterSpacing: 1, marginBottom: 2 },
  valueRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  value: { fontSize: 15, paddingVertical: 4, flex: 1, marginRight: 8 },
  // Attached to the field: no top border (field's bottom border is the seam),
  // sides + bottom border, bottom corners rounded. overflow clips row bg.
  panel: {
    borderLeftWidth: 1, borderRightWidth: 1, borderBottomWidth: 1,
    borderBottomLeftRadius: RADIUS.input, borderBottomRightRadius: RADIUS.input,
    overflow: 'hidden',
  },
  addRow: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10 },
  addInput: { flex: 1, height: 44, borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, fontSize: 14 },
  addBtn: { height: 44, paddingHorizontal: 18, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  empty: { fontSize: 13, paddingVertical: 14, textAlign: 'center' },
  optRow: { flexDirection: 'row', alignItems: 'center' },
  optHit: {
    flex: 1, paddingVertical: 15, paddingHorizontal: 14,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  removeBtn: {
    paddingHorizontal: 16, alignSelf: 'stretch',
    alignItems: 'center', justifyContent: 'center',
    borderLeftWidth: StyleSheet.hairlineWidth,
  },
});
