import { StyleSheet, Text, View } from 'react-native';

import { formatDateTime } from '../../services/format/dateFormat';
import { RESCHEDULE_MESSAGES } from '../../services/visits/visitErrors';
import {
  getRescheduleRequestStatusVisual,
  normalizeRescheduleRequestStatus,
  rescheduleRequestStatusLabel,
} from '../../services/visits/visitPresentation';
import type { ParticipantRescheduleRequest } from '../../services/visits/visitTypes';
import { colors, radii, spacing } from '../../theme/colors';
import { ActionButton } from '../ActionButton';
import { MessageBanner } from '../MessageBanner';
import { StatusBadge } from '../StatusBadge';

interface RescheduleRequestSummaryProps {
  request: ParticipantRescheduleRequest;
  /** Abre a nova visita criada no aceite, quando ela existir. */
  onOpenNewVisit?: (visitId: number) => void;
}

const NOTICE_BY_STATUS = {
  PENDING: RESCHEDULE_MESSAGES.pendingNotice,
  ACCEPTED: RESCHEDULE_MESSAGES.acceptedNotice,
  DECLINED: RESCHEDULE_MESSAGES.declinedNotice,
  CANCELLED: RESCHEDULE_MESSAGES.cancelledNotice,
  UNKNOWN: RESCHEDULE_MESSAGES.unknownNotice,
} as const;

function DetailLine({ label, value }: { label: string; value: string }) {
  return (
    <Text style={styles.meta}>
      <Text style={styles.metaLabel}>{label}: </Text>
      {value}
    </Text>
  );
}

/**
 * Situação do pedido de reagendamento mais recente da visita (RF19): pendente,
 * aceito (com a nova data), recusado (com a justificativa) ou cancelado.
 */
export function RescheduleRequestSummary({
  request,
  onOpenNewVisit,
}: RescheduleRequestSummaryProps) {
  const status = normalizeRescheduleRequestStatus(request.status);
  const label = rescheduleRequestStatusLabel(request.status);
  const visual = getRescheduleRequestStatusVisual(request.status);
  const createdAt = formatDateTime(request.createdAt);
  const suggestedAt = formatDateTime(request.suggestedScheduledAt);
  const decidedAt = formatDateTime(request.decidedAt);
  const newScheduledAt = formatDateTime(request.newScheduledAt);
  const reason = request.reason.trim();
  const decisionNote = request.decisionNote?.trim() || null;
  const newVisitId =
    status === 'ACCEPTED' ? (request.newScheduledVisitId ?? null) : null;

  return (
    <View accessibilityLiveRegion="polite" style={styles.card}>
      <View style={styles.header}>
        <Text accessibilityRole="header" style={styles.title}>
          {RESCHEDULE_MESSAGES.requestTitle}
        </Text>
        <StatusBadge
          accessibilityLabel={`Situação do pedido de reagendamento: ${label}`}
          backgroundColor={visual.backgroundColor}
          borderColor={visual.borderColor}
          label={label}
          symbol={visual.symbol}
          textColor={visual.textColor}
        />
      </View>

      {status === 'PENDING' ? (
        <MessageBanner message={NOTICE_BY_STATUS.PENDING} tone="warning" />
      ) : (
        <Text style={styles.notice}>{NOTICE_BY_STATUS[status]}</Text>
      )}

      <View style={styles.details}>
        {createdAt ? (
          <DetailLine label="Solicitado em" value={createdAt} />
        ) : null}
        {reason ? <DetailLine label="Motivo" value={reason} /> : null}
        {suggestedAt ? (
          <DetailLine label="Data sugerida" value={suggestedAt} />
        ) : null}
        {status === 'ACCEPTED' && newScheduledAt ? (
          <DetailLine label="Nova data" value={newScheduledAt} />
        ) : null}
        {status === 'DECLINED' && decisionNote ? (
          <DetailLine
            label="Justificativa da coordenação"
            value={decisionNote}
          />
        ) : null}
        {status !== 'DECLINED' && status !== 'PENDING' && decisionNote ? (
          <DetailLine label="Observação" value={decisionNote} />
        ) : null}
        {status !== 'PENDING' && decidedAt ? (
          <DetailLine label="Atualizado em" value={decidedAt} />
        ) : null}
      </View>

      {newVisitId !== null && onOpenNewVisit ? (
        <ActionButton
          accessibilityHint="Abre os detalhes da nova visita agendada"
          label="Ver nova visita"
          onPress={() => onOpenNewVisit(newVisitId)}
          variant="secondary"
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.lg,
    borderWidth: 1,
    gap: spacing.sm,
    padding: spacing.md,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'space-between',
  },
  title: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
  },
  notice: {
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 20,
  },
  details: {
    gap: spacing.xs + 2,
  },
  meta: {
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 20,
  },
  metaLabel: {
    color: colors.text,
    fontWeight: '600',
  },
});
