import {
  type AndroidNativeProps,
  DateTimePickerAndroid,
  type DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Platform } from 'react-native';

import { SuggestedDateTimeField } from '../components/visits/SuggestedDateTimeField';
import { formatDateTime } from '../services/format/dateFormat';

const LABEL = 'Data e hora desejadas (opcional)';
const HINT = 'Opcional. A coordenação considera a sugestão.';
const PLACEHOLDER = 'Toque para escolher a data e a hora';

// Instante fixo para o mínimo do seletor: 05/12/2026 16:20 no fuso local.
const minimumDate = new Date(2026, 11, 5, 16, 20, 0);

function pickerEvent(date: Date): DateTimePickerEvent {
  return {
    type: 'set',
    nativeEvent: { timestamp: date.getTime(), utcOffset: 0 },
  };
}

function formatted(date: Date): string {
  return formatDateTime(date.toISOString()) as string;
}

async function renderField(
  props: Partial<Parameters<typeof SuggestedDateTimeField>[0]> = {},
) {
  const onChange = jest.fn();
  await render(
    <SuggestedDateTimeField
      hint={HINT}
      label={LABEL}
      minimumDate={minimumDate}
      onChange={onChange}
      value={null}
      {...props}
    />,
  );
  return onChange;
}

afterEach(() => {
  jest.restoreAllMocks();
});

describe('RF19 — campo de data e hora sugeridas', () => {
  describe('iOS: roletas na própria tela', () => {
    it('RF19: mostra o campo vazio e usa o dia seguinte às 9h como sugestão inicial', async () => {
      const onChange = await renderField();

      expect(screen.getByText(PLACEHOLDER)).toBeTruthy();
      expect(screen.getByText(HINT)).toBeTruthy();
      expect(
        screen.getByLabelText(`${LABEL}: nenhuma data escolhida`),
      ).toBeTruthy();
      expect(screen.queryByText('Remover data sugerida')).toBeNull();
      expect(screen.queryByText('Usar esta data')).toBeNull();

      await fireEvent.press(screen.getByTestId('suggested-date-time'));

      expect(screen.getByText('Usar esta data')).toBeTruthy();
      expect(screen.getByText('Fechar seletor')).toBeTruthy();
      expect(
        screen.getByTestId('suggested-date-time').props.accessibilityState,
      ).toMatchObject({ expanded: true });

      await fireEvent.press(screen.getByText('Usar esta data'));

      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenCalledWith(new Date(2026, 11, 6, 9, 0, 0, 0));
      expect(screen.queryByText('Usar esta data')).toBeNull();
    });

    it('RF19: fecha o seletor sem alterar a data', async () => {
      const onChange = await renderField();

      await fireEvent.press(screen.getByTestId('suggested-date-time'));
      await fireEvent.press(screen.getByText('Fechar seletor'));

      expect(screen.queryByText('Usar esta data')).toBeNull();
      expect(screen.getByText(PLACEHOLDER)).toBeTruthy();
      expect(onChange).not.toHaveBeenCalled();
    });

    it('RF19: exibe a data escolhida e permite removê-la', async () => {
      const value = new Date(2027, 0, 12, 10, 45, 0);
      const onChange = await renderField({ value });

      expect(screen.getByText(formatted(value))).toBeTruthy();
      expect(
        screen.getByLabelText(`${LABEL}: ${formatted(value)}`),
      ).toBeTruthy();
      expect(screen.queryByText(PLACEHOLDER)).toBeNull();

      // Com as roletas abertas, a remoção fica escondida.
      await fireEvent.press(screen.getByTestId('suggested-date-time'));
      expect(screen.queryByText('Remover data sugerida')).toBeNull();
      await fireEvent.press(screen.getByText('Fechar seletor'));

      await fireEvent.press(screen.getByText('Remover data sugerida'));

      expect(onChange).toHaveBeenCalledWith(null);
    });

    it('RF19: mostra o erro no lugar da dica', async () => {
      await renderField({ error: 'Escolha uma data e hora futuras.' });

      expect(
        screen.getByRole('alert', { name: 'Escolha uma data e hora futuras.' }),
      ).toBeTruthy();
      expect(screen.queryByText(HINT)).toBeNull();
    });

    it('RF19: não abre o seletor quando o campo está desabilitado', async () => {
      const openSpy = jest
        .spyOn(DateTimePickerAndroid, 'open')
        .mockImplementation(() => undefined);
      const onChange = await renderField({ disabled: true });

      await fireEvent.press(screen.getByTestId('suggested-date-time'));

      expect(screen.queryByText('Usar esta data')).toBeNull();
      expect(openSpy).not.toHaveBeenCalled();
      expect(onChange).not.toHaveBeenCalled();
    });
  });

  describe('Android: calendário e relógio do sistema', () => {
    function useAndroid() {
      jest.replaceProperty(Platform, 'OS', 'android');
      return jest
        .spyOn(DateTimePickerAndroid, 'open')
        .mockImplementation(() => undefined);
    }

    it('RF19: abre o calendário, depois o relógio de 24 h, e junta data e hora sem segundos', async () => {
      const openSpy = useAndroid();
      const onChange = await renderField();

      await fireEvent.press(screen.getByTestId('suggested-date-time'));

      expect(openSpy).toHaveBeenCalledTimes(1);
      const dateOptions = openSpy.mock.calls[0][0] as AndroidNativeProps;
      expect(dateOptions).toMatchObject({
        mode: 'date',
        minimumDate,
        value: new Date(2026, 11, 6, 9, 0, 0, 0),
      });
      // As roletas do iOS não aparecem no Android.
      expect(screen.queryByText('Usar esta data')).toBeNull();

      const pickedDate = new Date(2027, 1, 3, 9, 0, 0);
      await act(async () => {
        dateOptions.onValueChange?.(pickerEvent(pickedDate), pickedDate);
      });

      expect(openSpy).toHaveBeenCalledTimes(2);
      const timeOptions = openSpy.mock.calls[1][0] as AndroidNativeProps;
      expect(timeOptions).toMatchObject({ mode: 'time', is24Hour: true });
      expect(onChange).not.toHaveBeenCalled();

      const pickedTime = new Date(2026, 11, 6, 15, 40, 27);
      await act(async () => {
        timeOptions.onValueChange?.(pickerEvent(pickedTime), pickedTime);
      });

      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenCalledWith(new Date(2027, 1, 3, 15, 40, 0, 0));
    });

    it('RF19: parte da data já escolhida e não muda nada se o calendário for fechado', async () => {
      const openSpy = useAndroid();
      const value = new Date(2027, 0, 12, 10, 45, 0);
      const onChange = await renderField({ value });

      await fireEvent.press(screen.getByTestId('suggested-date-time'));

      expect(openSpy).toHaveBeenCalledTimes(1);
      expect(openSpy.mock.calls[0][0]).toMatchObject({ mode: 'date', value });
      // Fechar o calendário não chama onValueChange: nada é alterado.
      expect(onChange).not.toHaveBeenCalled();
      expect(screen.getByText(formatted(value))).toBeTruthy();
    });
  });
});
