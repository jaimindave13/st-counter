import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Linking,
  Animated,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  CameraView,
  useCameraPermissions,
  type BarcodeScanningResult,
} from 'expo-camera';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../theme/ThemeContext';
import { FONT, RADIUS } from '../../theme/tokens';

type Props = {
  visible: boolean;
  onClose: () => void;
  onResult: (serial: string) => void;
  title?: string;
  allowManualEntry?: boolean;
};

const BARCODE_TYPES = ['code128', 'code39', 'code93', 'ean13', 'qr'] as const;
const SCAN_DEBOUNCE_MS = 1500;

function normalize(raw: string): string {
  return raw.trim().toUpperCase();
}

export function SerialScanner({
  visible,
  onClose,
  onResult,
  title = 'Scan serial number',
  allowManualEntry = true,
}: Props) {
  const { t } = useTheme();
  const [permission, requestPermission] = useCameraPermissions();
  const [manualMode, setManualMode] = useState(false);
  const [manualValue, setManualValue] = useState('');
  const [torch, setTorch] = useState(false);
  const lockRef = useRef(false);
  const flashAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      lockRef.current = false;
      setManualMode(false);
      setManualValue('');
      setTorch(false);
      if (permission && !permission.granted && permission.canAskAgain) {
        requestPermission();
      }
    }
  }, [visible, permission, requestPermission]);

  const flashOverlay = useCallback(() => {
    Animated.sequence([
      Animated.timing(flashAnim, { toValue: 0.6, duration: 80, useNativeDriver: true }),
      Animated.timing(flashAnim, { toValue: 0, duration: 220, useNativeDriver: true }),
    ]).start();
  }, [flashAnim]);

  const handleResult = useCallback(
    (raw: string) => {
      const serial = normalize(raw);
      if (!serial) return;
      onResult(serial);
      onClose();
    },
    [onResult, onClose],
  );

  const onBarcode = useCallback(
    ({ data }: BarcodeScanningResult) => {
      if (lockRef.current || !data) return;
      lockRef.current = true;
      Haptics.selectionAsync().catch(() => {});
      flashOverlay();
      setTimeout(() => {
        lockRef.current = false;
      }, SCAN_DEBOUNCE_MS);
      handleResult(data);
    },
    [flashOverlay, handleResult],
  );

  const submitManual = useCallback(() => {
    const serial = normalize(manualValue);
    if (!serial) return;
    handleResult(serial);
  }, [manualValue, handleResult]);

  const denied = permission?.granted === false && !permission.canAskAgain;
  const stillAsking = !permission;

  return (
    <Modal
      visible={visible}
      onRequestClose={onClose}
      animationType="slide"
      presentationStyle="fullScreen"
      statusBarTranslucent
    >
      <View style={[styles.root, { backgroundColor: '#000' }]}>
        {/* Camera or fallback */}
        {!manualMode && permission?.granted && (
          <CameraView
            style={StyleSheet.absoluteFill}
            facing="back"
            enableTorch={torch}
            barcodeScannerSettings={{ barcodeTypes: [...BARCODE_TYPES] }}
            onBarcodeScanned={onBarcode}
          />
        )}

        {/* Flash overlay on successful scan */}
        <Animated.View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: '#FFFFFF', opacity: flashAnim },
          ]}
        />

        <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={[styles.title, { fontFamily: FONT.display }]}>{title}</Text>
            <Pressable
              onPress={onClose}
              hitSlop={16}
              style={[styles.closeBtn, { borderColor: 'rgba(255,255,255,0.25)' }]}
            >
              <Text style={[styles.closeX, { fontFamily: FONT.bold }]}>✕</Text>
            </Pressable>
          </View>

          {/* Body */}
          <View style={styles.body}>
            {stillAsking ? (
              <Text style={[styles.dimText, { fontFamily: FONT.body }]}>
                Requesting camera access…
              </Text>
            ) : denied ? (
              <View style={styles.deniedCard}>
                <Text style={[styles.deniedTitle, { fontFamily: FONT.bold }]}>
                  Camera access is off
                </Text>
                <Text style={[styles.deniedSub, { fontFamily: FONT.body }]}>
                  Enable it in Settings to scan, or enter the serial manually.
                </Text>
                <View style={{ height: 14 }} />
                <DarkButton label="Open Settings" onPress={() => Linking.openSettings()} />
              </View>
            ) : manualMode ? (
              <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                style={styles.manualWrap}
              >
                <View style={styles.manualCard}>
                  <Text style={[styles.manualLabel, { fontFamily: FONT.bold }]}>
                    SERIAL NUMBER
                  </Text>
                  <TextInput
                    value={manualValue}
                    onChangeText={setManualValue}
                    autoCapitalize="characters"
                    autoCorrect={false}
                    autoFocus
                    placeholder="Type the serial"
                    placeholderTextColor="rgba(255,255,255,0.4)"
                    returnKeyType="done"
                    onSubmitEditing={submitManual}
                    style={[styles.manualInput, { fontFamily: FONT.mono }]}
                  />
                  <View style={{ height: 12 }} />
                  <DarkButton
                    label="Submit"
                    solid
                    onPress={submitManual}
                    disabled={!normalize(manualValue)}
                  />
                </View>
              </KeyboardAvoidingView>
            ) : (
              <View style={styles.viewfinderWrap} pointerEvents="none">
                <View style={styles.viewfinder}>
                  <View style={[styles.corner, styles.cornerTL]} />
                  <View style={[styles.corner, styles.cornerTR]} />
                  <View style={[styles.corner, styles.cornerBL]} />
                  <View style={[styles.corner, styles.cornerBR]} />
                </View>
              </View>
            )}
          </View>

          {/* Footer controls */}
          <View style={styles.footer}>
            {!manualMode && permission?.granted && (
              <View style={styles.controlsRow}>
                <Pressable
                  onPress={() => setTorch((v) => !v)}
                  style={[
                    styles.controlChip,
                    { borderColor: 'rgba(255,255,255,0.25)' },
                    torch && { backgroundColor: 'rgba(255,255,255,0.18)' },
                  ]}
                >
                  <Text style={[styles.controlText, { fontFamily: FONT.bold }]}>
                    {torch ? '🔦 Torch on' : '🔦 Torch'}
                  </Text>
                </Pressable>
                {allowManualEntry && (
                  <Pressable
                    onPress={() => setManualMode(true)}
                    style={[styles.controlChip, { borderColor: 'rgba(255,255,255,0.25)' }]}
                  >
                    <Text style={[styles.controlText, { fontFamily: FONT.bold }]}>
                      Enter manually
                    </Text>
                  </Pressable>
                )}
              </View>
            )}
            {manualMode && (
              <Pressable onPress={() => setManualMode(false)} style={styles.manualBack}>
                <Text style={[styles.controlText, { fontFamily: FONT.bold }]}>
                  ← Back to scanner
                </Text>
              </Pressable>
            )}
            {!manualMode && permission?.granted && (
              <Text style={[styles.hint, { fontFamily: FONT.body }]}>
                Hold steady · serial is on the side label
              </Text>
            )}
            {denied && allowManualEntry && (
              <View style={{ marginTop: 12 }}>
                <DarkButton label="Enter manually" solid onPress={() => setManualMode(true)} />
              </View>
            )}
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

// The scanner is an always-dark screen, so its buttons are theme-
// independent (white-on-dark) rather than using the app theme.
function DarkButton({
  label,
  onPress,
  disabled,
  solid,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  solid?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.darkBtn,
        solid
          ? { backgroundColor: disabled ? 'rgba(255,255,255,0.3)' : '#FFFFFF' }
          : { borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)' },
        pressed && { opacity: 0.7 },
      ]}
    >
      <Text
        style={[
          styles.darkBtnText,
          { color: solid ? '#0A0A0A' : '#FFFFFF', fontFamily: FONT.bold },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const VIEWFINDER_W = 280;
const VIEWFINDER_H = 180;
const CORNER = 28;
const CORNER_W = 3;

const styles = StyleSheet.create({
  root: { flex: 1 },
  safe: { flex: 1, justifyContent: 'space-between' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 12,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 18,
    letterSpacing: -0.3,
    flex: 1,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  closeX: { color: '#FFFFFF', fontSize: 14 },
  body: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 },
  dimText: { color: 'rgba(255,255,255,0.7)', fontSize: 14 },
  viewfinderWrap: { alignItems: 'center', justifyContent: 'center' },
  viewfinder: {
    width: VIEWFINDER_W,
    height: VIEWFINDER_H,
  },
  corner: {
    position: 'absolute',
    width: CORNER,
    height: CORNER,
    borderColor: '#FFFFFF',
  },
  cornerTL: { top: 0, left: 0, borderLeftWidth: CORNER_W, borderTopWidth: CORNER_W, borderTopLeftRadius: 8 },
  cornerTR: { top: 0, right: 0, borderRightWidth: CORNER_W, borderTopWidth: CORNER_W, borderTopRightRadius: 8 },
  cornerBL: { bottom: 0, left: 0, borderLeftWidth: CORNER_W, borderBottomWidth: CORNER_W, borderBottomLeftRadius: 8 },
  cornerBR: { bottom: 0, right: 0, borderRightWidth: CORNER_W, borderBottomWidth: CORNER_W, borderBottomRightRadius: 8 },
  deniedCard: {
    width: '100%',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderRadius: RADIUS.card,
    padding: 20,
  },
  deniedTitle: { color: '#FFFFFF', fontSize: 16, marginBottom: 6 },
  deniedSub: { color: 'rgba(255,255,255,0.7)', fontSize: 13, lineHeight: 18 },
  manualWrap: { width: '100%' },
  manualCard: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderRadius: RADIUS.card,
    padding: 16,
  },
  manualLabel: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 9,
    letterSpacing: 1,
    marginBottom: 6,
  },
  manualInput: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderColor: 'rgba(255,255,255,0.2)',
    borderWidth: 1,
    borderRadius: RADIUS.input,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: '#FFFFFF',
    fontSize: 15,
    letterSpacing: 0.5,
  },
  darkBtn: {
    height: 50,
    borderRadius: RADIUS.btn,
    alignItems: 'center',
    justifyContent: 'center',
  },
  darkBtnText: { fontSize: 14 },
  manualBack: { alignSelf: 'center', paddingVertical: 8, paddingHorizontal: 12 },
  footer: { paddingHorizontal: 20, paddingBottom: 8, alignItems: 'center' },
  controlsRow: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  controlChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  controlText: { color: '#FFFFFF', fontSize: 13 },
  hint: { color: 'rgba(255,255,255,0.55)', fontSize: 12 },
});
