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
import { PlannedVisitCard } from '../../components/protocol/PlannedVisitCard';
import { ParticipationStatusBadge } from '../../components/studies/ParticipationStatusBadge';
import { StudyStatusBadge } from '../../components/studies/StudyStatusBadge';
import { isHandledSessionError } from '../../services/auth/authErrors';
import { formatDateTime } from '../../services/format/dateFormat';
import {
  listMyStudies,
  requestVoluntaryWithdrawal,
  WITHDRAWAL_REASON_MAX_LENGTH,
} from '../../services/studies/studyApi';
import {
  getStudyLoadErrorMessage,
  getWithdrawalRequestErrorMessage,
  shouldReloadAfterWithdrawalRequestError,
  STUDY_MESSAGES,
  WITHDRAWAL_REQUEST_MESSAGES,
  withdrawalConfirmMessage,
} from '../../services/studies/studyErrors';
import {
  canRequestVoluntaryWithdrawal,
  formatStudyPeriod,
  hasPendingWithdrawalRequest,
  normalizeParticipationStatus,
  parseParticipantId,
} from '../../services/studies/studyPresentation';
import type { ParticipantStudy } from '../../services/studies/studyTypes';
import { colors, radii, spacing } from '../../theme/colors';

/**
 * Detalhe de uma participação do usuário autenticado com objetivo e protocolo
 * de visitas previstas. Resolve os dados exclusivamente pela lista autorizada
 * de `/me/studies` da própria conta. Participações ativas em estudo não
 * encerrado permitem solicitar a retirada voluntária (RF20), com motivo
 * opcional e confirmação; a coordenação efetiva a saída pela web (RF16).
 */
export default function StudyDetailScreen() {
  const params = useLocalSearchParams<{
    participantId?: string | string[];
  }>();
  const participantId = parseParticipantId(params.participantId);
  const { runAuthenticated, session } = useSession();
  const currentUserId = session?.user.id ?? null;

  const [study, setStudy] = useState<ParticipantStudy | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(participantId !== null);
  const [reloadKey, setReloadKey] = useState(0);
  const [withdrawalFormOpen, setWithdrawalFormOpen] = useState(false);
  const [withdrawalReason, setWithdrawalReason] = useState('');
  const [withdrawalConfirmVisible, setWithdrawalConfirmVisible] =
    useState(false);
  const [submittingWithdrawal, setSubmittingWithdrawal] = useState(false);
  const [withdrawalError, setWithdrawalError] = useState('');
  const mountedRef = useRef(true);
  const participantIdRef = useRef<number | null>(participantId);
  const withdrawalRequestIdRef = useRef(0);
  const submittingWithdrawalRef = useRef(false);

  participantIdRef.current = participantId;

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    setStudy(null);
    setNotFound(false);
    setError('');
    // Uma resposta tardia de outra participação ou conta é descartada.
    withdrawalRequestIdRef.current += 1;
    submittingWithdrawalRef.current = false;
    setSubmittingWithdrawal(false);
    setWithdrawalFormOpen(false);
    setWithdrawalReason('');
    setWithdrawalConfirmVisible(false);
    setWithdrawalError('');
  }, [currentUserId, participantId]);

  useFocusEffect(
    useCallback(() => {
      if (participantId === null || currentUserId === null) {
        setLoading(false);
        return undefined;
      }

      const controller = new AbortController();
      let active = true;

      setLoading(true);
      setError('');
      setNotFound(false);

      async function load(targetParticipantId: number): Promise<void> {
        try {
          const result = await runAuthenticated((accessToken) =>
            listMyStudies(accessToken, controller.signal),
          );
          if (!active || controller.signal.aborted) {
            return;
          }

          const matched =
            result.find(
              (item) => item.participantId === targetParticipantId,
            ) ?? null;

          if (matched === null) {
            setStudy(null);
            setNotFound(true);
            return;
          }

          setStudy(matched);
          setNotFound(false);
        } catch (caught) {
          if (!active || controller.signal.aborted) {
            return;
          }
          if (isHandledSessionError(caught)) {
            return;
          }
          setError(getStudyLoadErrorMessage(caught, 'detail'));
        } finally {
          if (active) {
            setLoading(false);
          }
        }
      }

      void load(participantId);

      return () => {
        active = false;
        controller.abort();
      };
    }, [currentUserId, participantId, reloadKey, runAuthenticated]),
  );

  function openWithdrawalForm(): void {
    setWithdrawalError('');
    setWithdrawalReason('');
    setWithdrawalFormOpen(true);
  }

  function closeWithdrawalForm(): void {
    if (submittingWithdrawalRef.current) {
      return;
    }
    setWithdrawalFormOpen(false);
    setWithdrawalReason('');
  }

  function cancelWithdrawalConfirmation(): void {
    if (submittingWithdrawalRef.current) {
      return;
    }
    setWithdrawalConfirmVisible(false);
  }

  async function confirmWithdrawalRequest(): Promise<void> {
    const id = participantId;
    if (submittingWithdrawalRef.current || id === null || study === null) {
      return;
    }

    const requestId = withdrawalRequestIdRef.current + 1;
    withdrawalRequestIdRef.current = requestId;
    const isCurrentRequest = (): boolean =>
      mountedRef.current &&
      participantIdRef.current === id &&
      withdrawalRequestIdRef.current === requestId;

    submittingWithdrawalRef.current = true;
    setSubmittingWithdrawal(true);
    setWithdrawalError('');
    const reason = withdrawalReason;

    try {
      const created = await runAuthenticated((accessToken) =>
        requestVoluntaryWithdrawal(id, reason, accessToken),
      );
      if (!isCurrentRequest()) {
        return;
      }
      setStudy((current) =>
        current !== null && current.participantId === id
          ? { ...current, withdrawalRequest: created }
          : current,
      );
      setWithdrawalConfirmVisible(false);
      setWithdrawalFormOpen(false);
      setWithdrawalReason('');
    } catch (caught) {
      if (!isCurrentRequest()) {
        return;
      }
      setWithdrawalConfirmVisible(false);
      if (isHandledSessionError(caught)) {
        return;
      }
      setWithdrawalError(getWithdrawalRequestErrorMessage(caught));
      if (shouldReloadAfterWithdrawalRequestError(caught)) {
        // O estado remoto pode ter mudado: relê o estudo, sem reenviar o pedido.
        setWithdrawalFormOpen(false);
        setWithdrawalReason('');
        setReloadKey((key) => key + 1);
      }
    } finally {
      if (isCurrentRequest()) {
        submittingWithdrawalRef.current = false;
        setSubmittingWithdrawal(false);
      }
    }
  }

  const initialLoading = loading && study === null;
  const period = study
    ? formatStudyPeriod(study.startDate, study.endDate)
    : null;
  const includedAt = study ? formatDateTime(study.includedAt) : null;
  const withdrawnAt = study ? formatDateTime(study.withdrawnAt) : null;
  const withdrawn =
    study !== null &&
    normalizeParticipationStatus(study.participationStatus) === 'WITHDRAWN';
  const pendingWithdrawal =
    study !== null && !withdrawn && hasPendingWithdrawalRequest(study);
  const pendingWithdrawalRequestedAt = pendingWithdrawal
    ? formatDateTime(study?.withdrawalRequest?.requestedAt)
    : null;
  const pendingWithdrawalReason = pendingWithdrawal
    ? study?.withdrawalRequest?.reason?.trim() || null
    : null;
  const canRequestWithdrawal =
    study !== null && canRequestVoluntaryWithdrawal(study);
  const errorMessage =
    study !== null ? `${error} ${STUDY_MESSAGES.previousDetailData}` : error;

  return (
    <ScreenContainer>
      <BrandHeader />
      <BackLink
        onPress={() => {
          if (router.canGoBack()) {
            router.back();
          } else {
            router.replace('/studies');
          }
        }}
      />

      {participantId === null ? (
        <>
          <MessageBanner message={STUDY_MESSAGES.invalidId} tone="error" />
          <ActionButton
            label="Voltar aos estudos"
            onPress={() => router.replace('/studies')}
            variant="secondary"
          />
        </>
      ) : null}

      {participantId !== null && initialLoading ? (
        <View
          accessibilityLabel="Carregando estudo"
          accessibilityRole="progressbar"
          style={styles.loading}
        >
          <ActivityIndicator color={colors.brand} />
          <Text style={styles.loadingText}>Carregando estudo…</Text>
        </View>
      ) : null}

      {participantId !== null && !initialLoading && loading && study !== null ? (
        <Text accessibilityLiveRegion="polite" style={styles.loadingText}>
          Atualizando estudo…
        </Text>
      ) : null}

      {participantId !== null && error ? (
        <MessageBanner message={errorMessage} tone="error" />
      ) : null}

      {participantId !== null && !loading && error ? (
        <ActionButton
          label="Tentar novamente"
          onPress={() => setReloadKey((key) => key + 1)}
          variant="secondary"
        />
      ) : null}

      {participantId !== null && !loading && !error && notFound ? (
        <>
          <MessageBanner message={STUDY_MESSAGES.notAvailable} tone="error" />
          <ActionButton
            label="Voltar aos estudos"
            onPress={() => router.replace('/studies')}
            variant="secondary"
          />
        </>
      ) : null}

      {participantId !== null && study !== null ? (
        <>
          <View style={styles.heading}>
            <View style={styles.badges}>
              <StudyStatusBadge status={study.studyStatus} />
              <ParticipationStatusBadge status={study.participationStatus} />
            </View>
            <Text accessibilityRole="header" style={styles.title}>
              {study.studyTitle}
            </Text>
            <Text style={styles.subtitle}>
              {period
                ? `${study.responsibleName} · ${period}`
                : study.responsibleName}
            </Text>
          </View>

          {withdrawn ? (
            <MessageBanner
              message={STUDY_MESSAGES.withdrawnNotice}
              tone="neutral"
            />
          ) : null}

          {pendingWithdrawal ? (
            <View
              accessibilityLiveRegion="polite"
              style={styles.pendingWithdrawal}
            >
              <MessageBanner
                message={WITHDRAWAL_REQUEST_MESSAGES.pendingNotice}
                tone="warning"
              />
              {pendingWithdrawalRequestedAt ? (
                <Text style={styles.meta}>
                  <Text style={styles.metaLabel}>Solicitada em: </Text>
                  {pendingWithdrawalRequestedAt}
                </Text>
              ) : null}
              {pendingWithdrawalReason ? (
                <Text style={styles.meta}>
                  <Text style={styles.metaLabel}>Motivo informado: </Text>
                  {pendingWithdrawalReason}
                </Text>
              ) : null}
            </View>
          ) : null}

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Sobre o estudo</Text>
            <Text style={styles.cardText}>{study.studyObjective}</Text>
            <View style={styles.metaList}>
              <Text style={styles.meta}>
                <Text style={styles.metaLabel}>Pesquisador responsável: </Text>
                {study.responsibleName}
              </Text>
              {period ? (
                <Text style={styles.meta}>
                  <Text style={styles.metaLabel}>Período: </Text>
                  {period}
                </Text>
              ) : null}
              <Text style={styles.meta}>
                <Text style={styles.metaLabel}>Inclusão: </Text>
                {includedAt ?? 'Data indisponível'}
              </Text>
              {withdrawnAt ? (
                <Text style={styles.meta}>
                  <Text style={styles.metaLabel}>Retirada: </Text>
                  {withdrawnAt}
                </Text>
              ) : null}
            </View>
          </View>

          <View style={styles.section}>
            <Text accessibilityRole="header" style={styles.sectionTitle}>
              Visitas previstas
            </Text>
            <Text style={styles.muted}>
              Datas previstas do protocolo do estudo (não representam
              agendamento confirmado).
            </Text>
            {study.plannedVisits.length === 0 ? (
              <MessageBanner message={STUDY_MESSAGES.emptyVisits} tone="info" />
            ) : (
              study.plannedVisits.map((visit) => (
                <PlannedVisitCard
                  datePrefix="Data prevista"
                  key={visit.id}
                  visit={visit}
                />
              ))
            )}
          </View>

          {canRequestWithdrawal || withdrawalError ? (
            <View style={styles.section}>
              <Text accessibilityRole="header" style={styles.sectionTitle}>
                Retirada do estudo
              </Text>
              {withdrawalError ? (
                <MessageBanner message={withdrawalError} tone="error" />
              ) : null}
              {canRequestWithdrawal && !withdrawalFormOpen ? (
                <>
                  <Text style={styles.muted}>
                    {WITHDRAWAL_REQUEST_MESSAGES.sectionIntro}
                  </Text>
                  <ActionButton
                    accessibilityHint="Abre o formulário da solicitação de retirada"
                    label="Solicitar retirada do estudo"
                    onPress={openWithdrawalForm}
                    variant="secondary"
                  />
                </>
              ) : null}
              {canRequestWithdrawal && withdrawalFormOpen ? (
                <View style={styles.withdrawalForm}>
                  <TextField
                    editable={!submittingWithdrawal}
                    hint={WITHDRAWAL_REQUEST_MESSAGES.formHint}
                    label="Motivo da retirada (opcional)"
                    maxLength={WITHDRAWAL_REASON_MAX_LENGTH}
                    multiline
                    onChangeText={setWithdrawalReason}
                    testID="withdrawal-reason"
                    textAlignVertical="top"
                    value={withdrawalReason}
                  />
                  <ActionButton
                    accessibilityHint="Abre a confirmação da solicitação de retirada"
                    disabled={submittingWithdrawal}
                    label="Continuar"
                    onPress={() => {
                      setWithdrawalError('');
                      setWithdrawalConfirmVisible(true);
                    }}
                  />
                  <ActionButton
                    disabled={submittingWithdrawal}
                    label="Cancelar"
                    onPress={closeWithdrawalForm}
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
        confirmLabel="Solicitar retirada"
        loading={submittingWithdrawal}
        message={withdrawalConfirmMessage(study?.studyTitle ?? '')}
        onCancel={cancelWithdrawalConfirmation}
        onConfirm={() => {
          void confirmWithdrawalRequest();
        }}
        title={WITHDRAWAL_REQUEST_MESSAGES.confirmTitle}
        visible={withdrawalConfirmVisible}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  heading: {
    gap: spacing.sm,
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  title: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '700',
    lineHeight: 30,
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 20,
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
  cardTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '700',
  },
  cardText: {
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 21,
  },
  metaList: {
    gap: spacing.xs + 2,
  },
  meta: {
    color: colors.textMuted,
    fontSize: 13,
    lineHeight: 18,
  },
  metaLabel: {
    color: colors.text,
    fontWeight: '600',
  },
  section: {
    gap: spacing.sm + 4,
  },
  pendingWithdrawal: {
    gap: spacing.xs + 2,
  },
  withdrawalForm: {
    gap: spacing.sm + 4,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '700',
  },
  muted: {
    color: colors.textMuted,
    fontSize: 13,
    lineHeight: 19,
  },
});
