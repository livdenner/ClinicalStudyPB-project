import DateTimePicker, {
  DateTimePickerAndroid,
} from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { formatDateTime } from '../../services/format/dateFormat';
import { colors, radii, spacing } from '../../theme/colors';
import { ActionButton } from '../ActionButton';

interface SuggestedDateTimeFieldProps {
  label: string;
  value: Date | null;
  onChange: (value: Date | null) => void;
  minimumDate: Date;
  hint?: string;
  error?: string;
  disabled?: boolean;
}

/** Sugestão inicial do seletor: dia seguinte às 9h, sem segundos. */
function defaultSuggestion(minimumDate: Date): Date {
  const suggestion = new Date(minimumDate);
  suggestion.setDate(suggestion.getDate() + 1);
  suggestion.setHours(9, 0, 0, 0);
  return suggestion;
}

function withoutSeconds(date: Date): Date {
  const normalized = new Date(date);
  normalized.setSeconds(0, 0);
  return normalized;
}

/**
 * Campo opcional de data e hora com o seletor nativo do sistema. No Android,
 * abre o calendário e, em seguida, o relógio; no iOS, mostra as roletas na
 * própria tela com a opção de confirmar ou cancelar. Datas anteriores a
 * `minimumDate` não podem ser escolhidas.
 */
export function SuggestedDateTimeField({
  label,
  value,
  onChange,
  minimumDate,
  hint,
  error,
  disabled = false,
}: SuggestedDateTimeFieldProps) {
  const [iosPickerOpen, setIosPickerOpen] = useState(false);
  const [iosDraft, setIosDraft] = useState<Date>(() =>
    defaultSuggestion(minimumDate),
  );
  const formatted = value ? formatDateTime(value.toISOString()) : null;

  function openAndroidPicker(): void {
    const initial = value ?? defaultSuggestion(minimumDate);
    DateTimePickerAndroid.open({
      mode: 'date',
      value: initial,
      minimumDate,
      onValueChange: (_event, pickedDate) => {
        DateTimePickerAndroid.open({
          mode: 'time',
          is24Hour: true,
          value: initial,
          onValueChange: (_timeEvent, pickedTime) => {
            const combined = new Date(pickedDate);
            combined.setHours(
              pickedTime.getHours(),
              pickedTime.getMinutes(),
              0,
              0,
            );
            onChange(combined);
          },
        });
      },
    });
  }

  function openPicker(): void {
    if (disabled) {
      return;
    }
    if (Platform.OS === 'android') {
      openAndroidPicker();
      return;
    }
    setIosDraft(value ?? defaultSuggestion(minimumDate));
    setIosPickerOpen(true);
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <Pressable
        accessibilityHint="Abre o seletor de data e hora"
        accessibilityLabel={`${label}: ${formatted ?? 'nenhuma data escolhida'}`}
        accessibilityRole="button"
        accessibilityState={{ disabled, expanded: iosPickerOpen }}
        disabled={disabled}
        onPress={openPicker}
        style={({ pressed }) => [
          styles.field,
          error ? styles.fieldError : null,
          pressed && !disabled ? styles.fieldPressed : null,
          disabled ? styles.fieldDisabled : null,
        ]}
        testID="suggested-date-time"
      >
        <Text style={formatted ? styles.value : styles.placeholder}>
          {formatted ?? 'Toque para escolher a data e a hora'}
        </Text>
      </Pressable>

      {iosPickerOpen ? (
        <View style={styles.iosPicker}>
          <DateTimePicker
            display="spinner"
            locale="pt-BR"
            minimumDate={minimumDate}
            mode="datetime"
            onValueChange={(_event, pickedDate) => setIosDraft(pickedDate)}
            textColor={colors.text}
            themeVariant="light"
            value={iosDraft}
          />
          <ActionButton
            label="Usar esta data"
            onPress={() => {
              onChange(withoutSeconds(iosDraft));
              setIosPickerOpen(false);
            }}
          />
          <ActionButton
            label="Fechar seletor"
            onPress={() => setIosPickerOpen(false)}
            variant="secondary"
          />
        </View>
      ) : null}

      {value && !iosPickerOpen ? (
        <Pressable
          accessibilityRole="button"
          disabled={disabled}
          hitSlop={spacing.sm}
          onPress={() => onChange(null)}
          style={styles.clear}
        >
          <Text style={styles.clearText}>Remover data sugerida</Text>
        </Pressable>
      ) : null}

      {hint && !error ? <Text style={styles.hint}>{hint}</Text> : null}
      {error ? (
        <Text accessibilityRole="alert" style={styles.error}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.xs + 2,
  },
  label: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '600',
  },
  field: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.sm + 2,
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 48,
    paddingHorizontal: spacing.md - 2,
    paddingVertical: spacing.sm + 2,
  },
  fieldError: {
    borderColor: colors.error,
  },
  fieldPressed: {
    opacity: 0.85,
  },
  fieldDisabled: {
    opacity: 0.6,
  },
  value: {
    color: colors.text,
    fontSize: 16,
  },
  placeholder: {
    color: colors.textMuted,
    fontSize: 16,
  },
  iosPicker: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.sm + 2,
    borderWidth: 1,
    gap: spacing.sm,
    padding: spacing.sm,
  },
  clear: {
    alignSelf: 'flex-start',
    minHeight: 32,
    justifyContent: 'center',
  },
  clearText: {
    color: colors.brandDark,
    fontSize: 14,
    fontWeight: '600',
  },
  hint: {
    color: colors.textMuted,
    fontSize: 12,
    lineHeight: 16,
  },
  error: {
    color: colors.error,
    fontSize: 12,
    lineHeight: 16,
  },
});
