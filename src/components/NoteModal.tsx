import React, { useMemo, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputInstance,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { KEYBOARD_BEHAVIOR } from '../constants/keyboard';
import { Palette, useTheme } from '../constants/theme';
import { NOTE_MAX_LENGTH } from '../services/notes';

interface Props {
  visible: boolean;
  /** The tag pressed and the match time already recorded for the event. */
  tagName: string;
  time: string;
  onConfirm: (note: string) => void;
  onCancel: () => void;
}

/**
 * A note for an event already recorded (#49). The event was timed when the
 * tag was pressed; this only offers to attach text, so Cancel keeps it. The
 * timer keeps running underneath. Deliberately minimal: a field and two
 * buttons.
 */
export function NoteModal({ visible, tagName, time, onConfirm, onCancel }: Props) {
  const c = useTheme();
  const { t } = useTranslation();
  const styles = useMemo(() => makeStyles(c), [c]);

  const inputRef = useRef<TextInputInstance>(null);
  const [text, setText] = useState('');

  const confirm = () => {
    onConfirm(text);
    setText('');
  };

  const cancel = () => {
    setText('');
    onCancel();
  };

  return (
    // Focus once the modal is on screen, as in StartTimeModal.
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onShow={() => inputRef.current?.focus()}
      onRequestClose={cancel}
    >
      <KeyboardAvoidingView behavior={KEYBOARD_BEHAVIOR} style={styles.backdrop}>
        <View style={styles.card}>
          <Text style={styles.title}>{t('note.title', { tag: tagName })}</Text>
          <Text style={styles.subtitle}>{t('note.recordedAt', { time })}</Text>

          <TextInput
            ref={inputRef}
            style={styles.input}
            value={text}
            onChangeText={setText}
            multiline
            maxLength={NOTE_MAX_LENGTH}
            placeholder={t('note.placeholder')}
            placeholderTextColor={c.textMuted}
            accessibilityLabel={t('note.placeholder')}
            textAlignVertical="top"
          />
          <Text style={styles.counter}>
            {text.length}/{NOTE_MAX_LENGTH}
          </Text>

          <View style={styles.row}>
            <Pressable style={[styles.btn, styles.btnGhost]} onPress={cancel}>
              <Text style={styles.btnGhostText}>{t('note.skip')}</Text>
            </Pressable>
            <Pressable style={[styles.btn, styles.btnPrimary]} onPress={confirm}>
              <Text style={styles.btnPrimaryText}>{t('note.save')}</Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const makeStyles = (c: Palette) =>
  StyleSheet.create({
    backdrop: {
      flex: 1,
      backgroundColor: c.overlay,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
    },
    card: {
      width: '100%',
      maxWidth: 360,
      backgroundColor: c.card,
      borderRadius: 16,
      padding: 20,
      borderWidth: 1,
      borderColor: c.border,
    },
    title: {
      color: c.text,
      fontSize: 18,
      fontWeight: '700',
      marginBottom: 4,
    },
    subtitle: {
      color: c.textMuted,
      fontSize: 14,
      marginBottom: 12,
    },
    input: {
      minHeight: 110,
      backgroundColor: c.bg,
      color: c.text,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: c.border,
      fontSize: 16,
      padding: 10,
    },
    counter: {
      color: c.textMuted,
      fontSize: 12,
      textAlign: 'right',
      marginTop: 4,
      marginBottom: 12,
    },
    row: {
      flexDirection: 'row',
      gap: 10,
    },
    btn: {
      flex: 1,
      borderRadius: 10,
      paddingVertical: 12,
      alignItems: 'center',
    },
    btnPrimary: {
      backgroundColor: c.accent,
    },
    btnPrimaryText: {
      color: c.onAccent,
      fontWeight: '700',
      fontSize: 16,
    },
    btnGhost: {
      backgroundColor: c.cardAlt,
    },
    btnGhostText: {
      color: c.text,
      fontWeight: '600',
      fontSize: 16,
    },
  });
