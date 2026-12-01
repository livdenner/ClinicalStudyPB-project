import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { useSession } from '../../auth/AuthProvider';
import { ActionButton } from '../../components/ActionButton';
import { BackLink } from '../../components/BackLink';
import { BrandHeader } from '../../components/BrandHeader';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { MessageBanner } from '../../components/MessageBanner';
import { ScreenContainer } from '../../components/ScreenContainer';
import { TextField } from '../../components/TextField';
import { RescheduleRequestSummary } from '../../components/visits/RescheduleRequestSummary';
import { SuggestedDateTimeField } from '../../components/visits/SuggestedDateTimeField';
import { VisitStatusBadge } from '../../components/visits/VisitStatusBadge';
import { isHandledSessionError } from '../../services/auth/authErrors';
import {
  formatDateTime,
  formatIsoWithOffset,
} from '../../services/format/dateFormat';
import {
  confirmVisitPresence,
  getMyVisits,
  requestVisitReschedule,
  RESCHEDULE_REASON_MAX_LENGTH,
} from '../../services/visits/visitApi';
import {
  getPresenceConfirmationErrorMessage,
  getRescheduleRequestErrorMessage,
  getVisitLoadErrorMessage,
  PRESENCE_MESSAGES,
  RESCHEDULE_MESSAGES,
  rescheduleConfirmMessage,
  shouldReloadAfterVisitActionError,
  VISIT_ACTION_MESSAGES,
  VISIT_MESSAGES,
} from '../../services/visits/visitErrors';
import {
  canConfirmVisitPresence,
  canRequestVisitReschedule,
  findParticipantVisitById,
  isOverdueScheduledVisit,
  normalizeVisitStatus,
  parseVisitId,
} from '../../services/visits/visitPresentation';
import type { ParticipantVisit } from '../../services/visits/visitTypes';
import { colors, radii, spacing } from '../../theme/colors';

function openVisit(visitId: number): void {
  router.push({
    pathname: '/visits/[visitId]',
    params: { visitId: String(visitId) },
  });
}

/**
 * Detalhe de uma visita agendada ou finalizada do participante autenticado.
 * Resolve os dados a partir de `/me/visits` da própria conta. Em visita
 * agendada e futura, permite confirmar a presença prevista e solicitar o
 * reagendamento (RF19); a situação do pedido mais recente fica visível em
 * qualquer visita.
 */
export default function VisitDetailScreen() {
  const params = useLocalSearchParams<{
    visitId?: string | string[];
  }>();
  const visitId = parseVisitId(params.visitId);
  const { runAuthenticated, session } = useSession();
  const currentUserId = session?.user.id ?? null;

  const [visit, setVisit] = useState<ParticipantVisit | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(visitId !== null);
  const [reloadKey, setReloadKey] = useState(0);
  const [actionError, setActionError] = useState('');
  const [confirmingPresence, setConfirmingPresence] = useState(false);
  const [rescheduleFormOpen, setRescheduleFormOpen] = useState(false);
  const [rescheduleReason, setRescheduleReason] = useState('');
  const [suggestedAt, setSuggestedAt] = useState<Date | null>(null);
  const [reasonError, setReasonError] = useState('');
  const [suggestedAtError, setSuggestedAtError] = useState('');
  const [rescheduleConfirmVisible, setRescheduleConfirmVisible] =
    useState(false);
  const [submittingReschedule, setSubmittingReschedule] = useState(false);
  const mountedRef = useRef(true);
  const visitIdRef = useRef<number | null>(visitId);
  const actionRequestIdRef = useRef(0);
  const actionBusyRef = useRef(false);

  visitIdRef.current = visitId;

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
    };
  }, []);

  function resetRescheduleForm(): void {
    setRescheduleFormOpen(false);
    setRescheduleReason('');
    setSuggestedAt(null);
    setReasonError('');
    setSuggestedAtError('');
  }

  useEffect(() => {
    setVisit(null);
    setNotFound(false);
    setError('');
    // Uma resposta tardia de outra visita ou conta é descartada.
    actionRequestIdRef.current += 1;
    actionBusyRef.current = false;
    setConfirmingPresence(false);
    setSubmittingReschedule(false);
    setRescheduleConfirmVisible(false);
    setActionError('');
    resetRescheduleForm();
  }, [currentUserId, visitId]);

  useFocusEffect(
    useCallback(() => {
      if (visitId === null || currentUserId === null) {
        setLoading(false);
        return undefined;
      }

      const controller = new AbortController();
      let active = true;

      setLoading(true);
      setError('');
      setNotFound(false);

      async function load(targetVisitId: number): Promise<void> {
        try {
          const result = await runAuthenticated((accessToken) =>
            getMyVisits(accessToken, controller.signal),
          );
          if (!active || controller.signal.aborted) {
            return;
          }

          const matched = findParticipantVisitById(result, targetVisitId);
          if (matched === null) {
            setVisit(null);
            setNotFound(true);
            return;
          }

          setVisit(matched);
          setNotFound(false);
        } catch (caught) {
          if (
            !active ||
            controller.signal.aborted ||
            isHandledSessionError(caught)
          ) {
            return;
          }
          setError(getVisitLoadErrorMessage(caught, 'detail'));
        } finally {
          if (active) {
            setLoading(false);
          }
        }
      }

      void load(visitId);

      return () => {
        active = false;
        controller.abort();
      };
    }, [currentUserId, reloadKey, runAuthenticated, visitId]),
  );

  /**
   * Reserva o envio de uma ação do RF19 e devolve a verificação de que a
   * resposta ainda pertence à mesma visita, conta e tela.
   */
  function beginAction(id: number): () => boolean {
    const requestId = actionRequestIdRef.current + 1;
    actionRequestIdRef.current = requestId;
    actionBusyRef.current = true;
    setActionError('');

    return () =>
      mountedRef.current &&
      visitIdRef.current === id &&
      actionRequestIdRef.current === requestId;
  }

  function handleActionError(
    caught: unknown,
    message: string,
    onReload?: () => void,
  ): void {
    if (isHandledSessionError(caught)) {
      return;
    }
    setActionError(message);
    if (shouldReloadAfterVisitActionError(caught)) {
      // O estado remoto pode ter mudado: relê a visita, sem reenviar a ação.
      onReload?.();
      setReloadKey((key) => key + 1);
    }
  }

  async function confirmPresence(): Promise<void> {
    const id = visitId;
    if (actionBusyRef.current || id === null || visit === null) {
      return;
    }

    const isCurrentRequest = beginAction(id);
    setConfirmingPresence(true);

    try {
      const updated = await runAuthenticated((accessToken) =>
        confirmVisitPresence(id, accessToken),
      );
      if (!isCurrentRequest()) {
        return;
      }
      setVisit((current) =>
        current !== null && current.id === id
          ? { ...current, ...updated }
          : current,
      );
    } catch (caught) {
      if (!isCurrentRequest()) {
        return;
      }
      handleActionError(caught, getPresenceConfirmationErrorMessage(caught));
    } finally {
      if (isCurrentRequest()) {
        actionBusyRef.current = false;
        setConfirmingPresence(false);
      }
    }
  }

  function openRescheduleForm(): void {
    setActionError('');
    resetRescheduleForm();
    setRescheduleFormOpen(true);
  }

  function closeRescheduleForm(): void {
    if (actionBusyRef.current) {
      return;
    }
    resetRescheduleForm();
  }

  function reviewRescheduleRequest(): void {
    const reasonMissing = rescheduleReason.trim() === '';
    const suggestionInPast =
      suggestedAt !== null && suggestedAt.getTime() <= Date.now();

    setReasonError(reasonMissing ? RESCHEDULE_MESSAGES.reasonRequired : '');
    setSuggestedAtError(
      suggestionInPast ? RESCHEDULE_MESSAGES.dateNotFuture : '',
    );
    if (reasonMissing || suggestionInPast) {
      return;
    }

    setActionError('');
    setRescheduleConfirmVisible(true);
  }

  function cancelRescheduleConfirmation(): void {
    if (actionBusyRef.current) {
      return;
    }
    setRescheduleConfirmVisible(false);
  }

  async function confirmRescheduleRequest(): Promise<void> {
    const id = visitId;
    if (actionBusyRef.current || id === null || visit === null) {
      return;
    }

    const isCurrentRequest = beginAction(id);
    setSubmittingReschedule(true);
    const input = {
      reason: rescheduleReason,
      suggestedScheduledAt: suggestedAt
        ? formatIsoWithOffset(suggestedAt)
        : undefined,
    };

    try {
      const created = await runAuthenticated((accessToken) =>
        requestVisitReschedule(id, input, accessToken),
      );
      if (!isCurrentRequest()) {
        return;
      }
      setVisit((current) =>
        current !== null && current.id === id
          ? { ...current, rescheduleRequest: created }
          : current,
      );
      setRescheduleConfirmVisible(false);
      resetRescheduleForm();
    } catch (caught) {
      if (!isCurrentRequest()) {
        return;
      }
      setRescheduleConfirmVisible(false);
      handleActionError(
        caught,
        getRescheduleRequestErrorMessage(caught),
        resetRescheduleForm,
      );
    } finally {
      if (isCurrentRequest()) {
        actionBusyRef.current = false;
        setSubmittingReschedule(false);
      }
    }
  }

  const initialLoading = loading && visit === null;
  const normalizedStatus = visit ? normalizeVisitStatus(visit.status) : null;
  const visitTitle = visit
    ? visit.plannedVisitName.trim() || 'Visita agendada'
    : '';
  const scheduledLabel = visit ? formatDateTime(visit.scheduledAt) : null;
  const outcomeLabel =
    visit && normalizedStatus !== 'SCHEDULED' && visit.outcomeAt
      ? formatDateTime(visit.outcomeAt)
      : null;
  const cancellationReason =
    visit && normalizedStatus === 'CANCELLED'
      ? visit.cancellationReason?.trim() || null
      : null;
  const finalizedOutcome =
    normalizedStatus === 'DONE' ||
    normalizedStatus === 'ABSENT' ||
    normalizedStatus === 'CANCELLED';
  const errorMessage =
    visit !== null ? `${error} ${VISIT_MESSAGES.previousDetailData}` : error;

  const now = Date.now();
  const scheduled = normalizedStatus === 'SCHEDULED';
  const overdue = visit !== null && isOverdueScheduledVisit(visit, now);
  const canConfirmPresence =
    visit !== null && canConfirmVisitPresence(visit, now);
  const canReschedule = visit !== null && canRequestVisitReschedule(visit, now);
  const presenceConfirmedAt =
    scheduled && visit?.presenceConfirmedAt
      ? formatDateTime(visit.presenceConfirmedAt)
      : null;
  const presenceConfirmed = scheduled && Boolean(visit?.presenceConfirmedAt);
  const actionBusy = confirmingPresence || submittingReschedule;
  const showRf19Section =
    visit !== null &&
    (scheduled || Boolean(visit.rescheduleRequest) || Boolean(actionError));
  const suggestedLabel = suggestedAt
    ? formatDateTime(suggestedAt.toISOString())
    : null;

  return (
    <ScreenContainer>
      <BrandHeader />
      <BackLink
        onPress={() => {
          if (router.canGoBack()) {
            router.back();
          } else {
            router.replace('/visits');
          }
        }}
      />

      {visitId === null ? (
        <>
          <MessageBanner message={VISIT_MESSAGES.invalidId} tone="error" />
          <ActionButton
            label="Voltar às visitas"
            onPress={() => router.replace('/visits')}
            variant="secondary"
          />
        </>
      ) : null}

      {visitId !== null && initialLoading ? (
        <View
          accessibilityLabel="Carregando visita"
          accessibilityRole="progressbar"
          style={styles.loading}
        >
          <ActivityIndicator color={colors.brand} />
          <Text style={styles.loadingText}>Carregando visita…</Text>
        </View>
      ) : null}

      {visitId !== null && !initialLoading && loading && visit !== null ? (
        <Text accessibilityLiveRegion="polite" style={styles.loadingText}>
          Atualizando visita…
        </Text>
      ) : null}

      {visitId !== null && error ? (
        <MessageBanner message={errorMessage} tone="error" />
      ) : null}

      {visitId !== null && !loading && error ? (
        <ActionButton
          label="Tentar novamente"
          onPress={() => setReloadKey((key) => key + 1)}
          variant="secondary"
        />
      ) : null}

      {visitId !== null && !loading && !error && notFound ? (
        <>
          <MessageBanner message={VISIT_MESSAGES.notAvailable} tone="error" />
          <ActionButton
            label="Voltar às visitas"
            onPress={() => router.replace('/visits')}
            variant="secondary"
          />
        </>
      ) : null}

      {visitId !== null && visit !== null ? (
        <>
          <View style={styles.heading}>
            <Text accessibilityRole="header" style={styles.title}>
              Detalhes da visita
            </Text>
            <Text style={styles.subtitle}>Estudo: {visit.studyTitle}</Text>
          </View>

          <View style={styles.card}>
            <VisitStatusBadge status={visit.status} />
            <Text style={styles.visitTitle}>{visitTitle}</Text>
            <View style={styles.metaList}>
              <Text style={styles.meta}>
                <Text style={styles.metaLabel}>Estudo: </Text>
                {visit.studyTitle}
              </Text>
              <Text style={styles.meta}>
                <Text style={styles.metaLabel}>Data e hora: </Text>
                {scheduledLabel ?? 'Horário não informado'}
              </Text>
              {normalizedStatus !== 'SCHEDULED' && outcomeLabel ? (
                <Text style={styles.meta}>
                  <Text style={styles.metaLabel}>Desfecho registrado em: </Text>
                  {outcomeLabel}
                </Text>
              ) : null}
              {cancellationReason ? (
                <Text style={styles.cancellationReason}>
                  <Text style={styles.cancellationLabel}>
                    Motivo do cancelamento:{' '}
                  </Text>
                  {cancellationReason}
                </Text>
              ) : null}
            </View>
          </View>

          <View style={styles.card}>
            <Text accessibilityRole="header" style={styles.cardTitle}>
              Atividades previstas
            </Text>
            {visit.activities.length === 0 ? (
              <Text style={styles.muted}>{VISIT_MESSAGES.emptyActivities}</Text>
            ) : (
              <View style={styles.activityList}>
                {visit.activities.map((activity) => {
                  const description = activity.description.trim();
                  return (
                    <Text key={activity.id} style={styles.activityItem}>
                      {`• ${activity.name}${
                        description ? ` — ${description}` : ''
                      }`}
                    </Text>
                  );
                })}
              </View>
            )}
          </View>

          {finalizedOutcome ? (
            <MessageBanner
              message={VISIT_MESSAGES.finalizedOutcomeNotice}
              tone="info"
            />
          ) : null}

          {showRf19Section ? (
            <View style={styles.section}>
              <Text accessibilityRole="header" style={styles.sectionTitle}>
                {VISIT_MESSAGES.rf19SectionTitle}
              </Text>

              {actionError ? (
                <MessageBanner message={actionError} tone="error" />
              ) : null}

              {overdue ? (
                <MessageBanner
                  message={VISIT_ACTION_MESSAGES.pastVisit}
                  tone="info"
                />
              ) : null}

              {presenceConfirmed ? (
                <View accessibilityLiveRegion="polite" style={styles.group}>
                  <MessageBanner
                    message={
                      presenceConfirmedAt
                        ? `Presença confirmada em ${presenceConfirmedAt}.`
                        : 'Presença confirmada.'
                    }
                    tone="success"
                  />
                  <Text style={styles.muted}>
                    {PRESENCE_MESSAGES.confirmedNote}
                  </Text>
                </View>
              ) : null}

              {canConfirmPresence ? (
                <View style={styles.group}>
                  <Text style={styles.muted}>{PRESENCE_MESSAGES.intro}</Text>
                  <ActionButton
                    accessibilityHint="Registra que você pretende comparecer à visita"
                    disabled={submittingReschedule}
                    label="Confirmar presença"
                    loading={confirmingPresence}
                    onPress={() => {
                      void confirmPresence();
                    }}
                  />
                </View>
              ) : null}

              {visit.rescheduleRequest ? (
                <RescheduleRequestSummary
                  onOpenNewVisit={openVisit}
                  request={visit.rescheduleRequest}
                />
              ) : null}

              {canReschedule && !rescheduleFormOpen ? (
                <View style={styles.group}>
                  <Text style={styles.muted}>{RESCHEDULE_MESSAGES.intro}</Text>
                  <ActionButton
                    accessibilityHint="Abre o formulário do pedido de reagendamento"
                    disabled={actionBusy}
                    label="Solicitar reagendamento"
                    onPress={openRescheduleForm}
                    variant="secondary"
                  />
                </View>
              ) : null}

              {canReschedule && rescheduleFormOpen ? (
                <View style={styles.form}>
                  <Text accessibilityRole="header" style={styles.formTitle}>
                    Solicitar reagendamento
                  </Text>
                  <MessageBanner
                    message={RESCHEDULE_MESSAGES.currentStillValid}
                    tone="info"
                  />
                  <TextField
                    editable={!submittingReschedule}
                    error={reasonError}
                    hint={RESCHEDULE_MESSAGES.reasonHint}
                    label="Motivo do reagendamento"
                    maxLength={RESCHEDULE_REASON_MAX_LENGTH}
                    multiline
                    onChangeText={(text) => {
                      setRescheduleReason(text);
                      if (reasonError && text.trim()) {
                        setReasonError('');
                      }
                    }}
                    testID="reschedule-reason"
                    textAlignVertical="top"
                    value={rescheduleReason}
                  />
                  <SuggestedDateTimeField
                    disabled={submittingReschedule}
                    error={suggestedAtError}
                    hint={RESCHEDULE_MESSAGES.dateHint}
                    label="Data e hora desejadas (opcional)"
                    minimumDate={new Date(now)}
                    onChange={(value) => {
                      setSuggestedAt(value);
                      setSuggestedAtError('');
                    }}
                    value={suggestedAt}
                  />
                  <ActionButton
                    accessibilityHint="Abre a confirmação do pedido de reagendamento"
                    disabled={submittingReschedule}
                    label="Continuar"
                    onPress={reviewRescheduleRequest}
                  />
                  <ActionButton
                    disabled={submittingReschedule}
                    label="Cancelar"
                    onPress={closeRescheduleForm}
                    variant="secondary"
                  />
                </View>
              ) : null}
            </View>
          ) : null}
        </>
      ) : null}

      <ConfirmDialog
        cancelLabel="Voltar"
        confirmLabel="Enviar pedido"
        loading={submittingReschedule}
        message={rescheduleConfirmMessage(suggestedLabel)}
        onCancel={cancelRescheduleConfirmation}
        onConfirm={() => {
          void confirmRescheduleRequest();
        }}
        title={RESCHEDULE_MESSAGES.confirmTitle}
        visible={rescheduleConfirmVisible}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  heading: {
    gap: spacing.xs,
  },
  title: {
    color: colors.text,
    fontSize: 26,
    fontWeight: '700',
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 15,
    lineHeight: 21,
  },
  loading: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'center',
    paddingVertical: spacing.lg,
  },
  loadingText: {
    color: colors.textMuted,
    fontSize: 14,
  },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.lg,
    borderWidth: 1,
    gap: spacing.sm,
    padding: spacing.md,
  },
  visitTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 24,
  },
  cardTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '700',
  },
  metaList: {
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
  cancellationReason: {
    color: colors.error,
    fontSize: 14,
    lineHeight: 20,
  },
  cancellationLabel: {
    color: colors.error,
    fontWeight: '600',
  },
  activityList: {
    gap: spacing.xs + 2,
  },
  activityItem: {
    color: colors.text,
    fontSize: 14,
    lineHeight: 20,
  },
  muted: {
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 20,
  },
  section: {
    gap: spacing.sm + 4,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '700',
  },
  group: {
    gap: spacing.sm,
  },
  form: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.lg,
    borderWidth: 1,
    gap: spacing.sm + 4,
    padding: spacing.md,
  },
  formTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
  },
});
