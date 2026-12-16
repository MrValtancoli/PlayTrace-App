import React, { useMemo } from 'react';
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useHeaderHeight } from '@react-navigation/elements';
import { TAG_COLOR_PALETTE } from '../constants/defaultTags';
import { KEYBOARD_BEHAVIOR } from '../constants/keyboard';
import { useTranslation } from 'react-i18next';
import { Palette, useTheme } from '../constants/theme';
import { parseTagSet, pickTagSetText, shareTagSet } from '../services/tagSet';
import { isNoteTag } from '../services/notes';
import { useConfigStore } from '../store/configStore';
import { TagConfig } from '../types';

export function TagConfigScreen() {
  const c = useTheme();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const styles = useMemo(() => makeStyles(c), [c]);

  const tags = useConfigStore((s) => s.tags);
  const updateTag = useConfigStore((s) => s.updateTag);
  const resetTags = useConfigStore((s) => s.resetTags);
  const moveTag = useConfigStore((s) => s.moveTag);
  const replaceTags = useConfigStore((s) => s.replaceTags);

  const onShare = async () => {
    try {
      await shareTagSet(tags);
    } catch (err) {
      Alert.alert(
        t('export.failed'),
        err instanceof Error ? err.message : t('export.unknownError')
      );
    }
  };

  // Import replaces the whole board, so it always asks first. A rejected
  // file leaves the current tags untouched (#34).
  const onImport = async () => {
    let text: string | null;
    try {
      text = await pickTagSetText();
    } catch (err) {
      console.warn('Tag set import: the file could not be read', err);
      Alert.alert(t('tagSet.importFailed'), t('tagSet.error.readFailed'));
      return;
    }
    if (text === null) return;

    const result = parseTagSet(text);
    if (!result.ok) {
      Alert.alert(t('tagSet.importFailed'), t(`tagSet.error.${result.error}`));
      return;
    }
    Alert.alert(t('tagSet.confirmTitle'), t('tagSet.confirmBody'), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('tagSet.replace'), onPress: () => replaceTags(result.tags) },
    ]);
  };

  const cycleColor = (tag: TagConfig) => {
    const idx = TAG_COLOR_PALETTE.indexOf(tag.color);
    const next =
      TAG_COLOR_PALETTE[(idx + 1) % TAG_COLOR_PALETTE.length] ??
      TAG_COLOR_PALETTE[0];
    updateTag(tag.id, { color: next });
  };

  // Up/down arrows rather than drag and drop, which is fiddly inside a
  // scrolling list on a phone (#43). The id shown stays the tag's own.
  const renderItem = ({ item, index }: { item: TagConfig; index: number }) => (
    <View style={[styles.row, !item.enabled && styles.rowDisabled]}>
      <View style={styles.arrows}>
        <Pressable
          onPress={() => moveTag(item.id, -1)}
          disabled={index === 0}
          accessibilityRole="button"
          accessibilityLabel={t('tagConfig.moveUp', { name: item.name || item.id })}
          hitSlop={6}
        >
          <Text style={[styles.arrow, index === 0 && styles.arrowOff]}>▲</Text>
        </Pressable>
        <Pressable
          onPress={() => moveTag(item.id, 1)}
          disabled={index === tags.length - 1}
          accessibilityRole="button"
          accessibilityLabel={t('tagConfig.moveDown', { name: item.name || item.id })}
          hitSlop={6}
        >
          <Text
            style={[styles.arrow, index === tags.length - 1 && styles.arrowOff]}
          >
            ▼
          </Text>
        </Pressable>
      </View>
      <Text style={styles.id}>{item.id}</Text>
      <Pressable
        style={[styles.colorDot, { backgroundColor: item.color }]}
        onPress={() => cycleColor(item)}
      />
      <TextInput
        style={styles.input}
        value={item.name}
        onChangeText={(name) => updateTag(item.id, { name })}
        maxLength={20}
        placeholder={t('tagConfig.placeholder', { id: item.id })}
        placeholderTextColor={c.textMuted}
      />
      {/* A note tag opens a text field after recording the event (#49). */}
      <Pressable
        onPress={() =>
          updateTag(item.id, { kind: isNoteTag(item) ? 'normal' : 'note' })
        }
        accessibilityRole="switch"
        accessibilityState={{ checked: isNoteTag(item) }}
        accessibilityLabel={t('tagConfig.noteTag', { name: item.name || item.id })}
        hitSlop={6}
        style={[styles.noteToggle, isNoteTag(item) && styles.noteToggleOn]}
      >
        <Text style={[styles.noteIcon, isNoteTag(item) && styles.noteIconOn]}>✎</Text>
      </Pressable>
      <Switch
        value={item.enabled}
        onValueChange={(enabled) => updateTag(item.id, { enabled })}
        trackColor={{ false: c.border, true: c.accentDark }}
        thumbColor={item.enabled ? c.accent : c.textMuted}
      />
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={KEYBOARD_BEHAVIOR}
      keyboardVerticalOffset={headerHeight}
    >
      <FlatList
        keyboardShouldPersistTaps="handled"
        data={tags}
        keyExtractor={(t) => String(t.id)}
        renderItem={renderItem}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: insets.bottom + 16 },
        ]}
        ListHeaderComponent={
          <Text style={styles.note}>
            {t('tagConfig.hint')}
          </Text>
        }
        ListFooterComponent={
          <>
            <View style={styles.tagSetRow}>
              <Pressable style={styles.tagSetBtn} onPress={onShare}>
                <Text style={styles.tagSetText}>{t('tagSet.share')}</Text>
              </Pressable>
              <Pressable style={styles.tagSetBtn} onPress={onImport}>
                <Text style={styles.tagSetText}>{t('tagSet.import')}</Text>
              </Pressable>
            </View>
            <Pressable style={styles.resetBtn} onPress={resetTags}>
              <Text style={styles.resetText}>{t('tagConfig.reset')}</Text>
            </Pressable>
          </>
        }
      />
    </KeyboardAvoidingView>
  );
}

const makeStyles = (c: Palette) =>
  StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: c.bg,
  },
  list: {
    padding: 16,
  },
  note: {
    color: c.textMuted,
    fontSize: 13,
    fontStyle: 'italic',
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: c.card,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 8,
    gap: 10,
  },
  rowDisabled: {
    opacity: 0.5,
  },
  noteToggle: {
    width: 30,
    height: 30,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: c.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noteToggleOn: {
    backgroundColor: c.accent,
    borderColor: c.accent,
  },
  noteIcon: {
    color: c.textMuted,
    fontSize: 15,
  },
  noteIconOn: {
    color: c.onAccent,
  },
  arrows: {
    gap: 6,
  },
  arrow: {
    color: c.text,
    fontSize: 14,
  },
  arrowOff: {
    opacity: 0.2,
  },
  id: {
    color: c.textMuted,
    width: 22,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
  colorDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  input: {
    flex: 1,
    color: c.text,
    fontSize: 15,
    paddingVertical: 6,
  },
  tagSetRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  tagSetBtn: {
    flex: 1,
    backgroundColor: c.cardAlt,
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  tagSetText: {
    color: c.text,
    fontWeight: '700',
    fontSize: 15,
    textAlign: 'center',
  },
  resetBtn: {
    backgroundColor: c.cardAlt,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  resetText: {
    color: c.danger,
    fontWeight: '700',
    fontSize: 15,
  },
});
