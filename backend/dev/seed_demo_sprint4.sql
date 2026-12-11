-- Dados fictícios da Sprint 4 (T34.1): confirmação de presença e reagendamento (RF19),
-- solicitação de retirada voluntária (RF20) e conta de candidato nunca ativada com convite
-- expirado (gestão de pacientes, Backlog 2.2 a 2.4). O painel (RF21) e o relatório (RF22) leem
-- esses dados junto com os do acompanhamento.
--
-- Pré-requisitos: migrações até a V18 e, nessa ordem, backend/dev/seed_demo_users.sql,
-- backend/dev/seed_demo_studies.sql, backend/dev/seed_demo_recruitment.sql e
-- backend/dev/seed_demo_followup.sql.
--
-- Contas usadas (senha Demo@Clinical2026, exceto a do convite expirado):
-- - participante@clinicalstudypb.test: além da visita de 05/01/2027, ainda sem confirmação e
--   pronta para confirmar ou reagendar, recebe a visita de 6 meses com presença já confirmada.
-- - reagendamento@clinicalstudypb.test (Marta Ribeiro Lins): participante do estudo de diabetes
--   com pedido de reagendamento pendente na visita de 3 meses.
-- - retirada@clinicalstudypb.test (Paulo Sérgio Nunes): participante do estudo de diabetes com
--   solicitação de retirada voluntária pendente e uma visita futura agendada.
-- - expirado@clinicalstudypb.test (Sebastião Correia Dantas): candidato elegível na vacina que
--   nunca ativou a conta; o convite venceu em 21/11/2026 (situação EXPIRED, pode ser arquivado).
--
-- Repetível: contas, candidaturas, visitas e solicitações só são criadas se ainda não existirem.
-- Rodar de novo não duplica nada nem desfaz o que foi feito pela aplicação (um pedido aceito ou
-- uma retirada efetivada não voltam a ficar pendentes). Não é uma migração Flyway e não roda com
-- o backend. O script confere os cenários antes de gravar e falha sem gravar nada se algo estiver
-- incoerente.

DO $$
DECLARE
    followup_study CONSTANT TEXT := 'Controle glicêmico no diabetes tipo 2';
    -- Hash bcrypt de Demo@Clinical2026, o mesmo de participante@clinicalstudypb.test.
    demo_password_hash CONSTANT TEXT := '{bcrypt}$2b$12$jSnGPYvh0vkCUSWuFw38lu1kVC3aJcpNfAlG1M.PKDVVvNa9qAkHG';
    -- Hash sem senha conhecida, como nas contas ainda não ativadas das outras cargas.
    pending_password_hash CONSTANT TEXT := '{bcrypt}$2a$10$XvTRsPld615GPVfvH3j3fuIKUt4rxnR2D5IRbtCKk/WoUOM6m7ooy';
    expired_email CONSTANT TEXT := 'expirado@clinicalstudypb.test';
    expired_invite_created CONSTANT TIMESTAMPTZ := '2026-11-18T11:00:00-03:00';
    accounts CONSTANT JSONB := $json$
    [
      {"email": "reagendamento@clinicalstudypb.test", "name": "Marta Ribeiro Lins", "active": true},
      {"email": "retirada@clinicalstudypb.test", "name": "Paulo Sérgio Nunes", "active": true},
      {"email": "expirado@clinicalstudypb.test", "name": "Sebastião Correia Dantas", "active": false}
    ]
    $json$;
    -- Mesmo formato de seed_demo_followup.sql. As inclusões no diabetes ficam dentro do período de
    -- recrutamento do estudo (20/08 a 01/10/2026).
    candidacies CONSTANT JSONB := $json$
    [
      {"study": "Controle glicêmico no diabetes tipo 2", "email": "reagendamento@clinicalstudypb.test",
       "name": "Marta Ribeiro Lins", "age": 58, "phone": "(83) 98888-0003", "answers": [true, false],
       "evaluatedAt": "2026-09-02T10:00:00-03:00", "consent": "GRANTED",
       "consentAt": "2026-09-09T10:00:00-03:00", "includedAt": "2026-09-16T10:00:00-03:00"},
      {"study": "Controle glicêmico no diabetes tipo 2", "email": "retirada@clinicalstudypb.test",
       "name": "Paulo Sérgio Nunes", "age": 63, "phone": "(83) 98888-0004", "answers": [true, false],
       "evaluatedAt": "2026-09-03T10:00:00-03:00", "consent": "GRANTED",
       "consentAt": "2026-09-10T10:00:00-03:00", "includedAt": "2026-09-17T10:00:00-03:00"},
      {"study": "Vacina contra influenza em idosos", "email": "expirado@clinicalstudypb.test",
       "name": "Sebastião Correia Dantas", "age": 72, "phone": "(83) 98888-0005", "answers": [true, true, false],
       "evaluatedAt": "2026-11-18T10:00:00-03:00"}
    ]
    $json$;
    -- Visitas futuras do estudo de diabetes (EXECUTION). `visit` é a posição da visita prevista.
    visits CONSTANT JSONB := $json$
    [
      {"who": "Participante Demo", "visit": 3, "at": "2027-04-05T11:00:00-03:00",
       "createdAt": "2026-11-20T09:30:00-03:00", "presenceConfirmedAt": "2026-12-01T19:00:00-03:00"},
      {"who": "Marta Ribeiro Lins", "visit": 2, "at": "2027-01-05T15:00:00-03:00",
       "createdAt": "2026-10-20T09:40:00-03:00",
       "reschedule": {"reason": "Viagem a trabalho na semana da visita.",
                      "suggestedAt": "2027-01-12T15:00:00-03:00",
                      "createdAt": "2026-12-02T10:00:00-03:00"}},
      {"who": "Paulo Sérgio Nunes", "visit": 2, "at": "2027-01-05T16:00:00-03:00",
       "createdAt": "2026-10-20T09:50:00-03:00"}
    ]
    $json$;
    withdrawal_who CONSTANT TEXT := 'Paulo Sérgio Nunes';
    withdrawal_text CONSTANT TEXT := 'Não consigo mais conciliar as visitas com o novo horário de trabalho.';
    withdrawal_requested_at CONSTANT TIMESTAMPTZ := '2026-12-03T08:30:00-03:00';
    coordinator BIGINT;
    followup_study_id BIGINT;
    target_user BIGINT;
    target_study BIGINT;
    target_participant BIGINT;
    target_planned_visit BIGINT;
    target_visit BIGINT;
    entry JSONB;
    criterion_ids BIGINT[];
    computed_status TEXT;
    new_candidate_id BIGINT;
    position_index INTEGER;
    created_accounts INTEGER := 0;
    created_candidacies INTEGER := 0;
    created_visits INTEGER := 0;
    created_requests INTEGER := 0;
    affected INTEGER;
BEGIN
    -- Pré-requisitos: contas, estudos e acompanhamento das cargas anteriores.
    SELECT id INTO coordinator FROM users
     WHERE email = 'coordenador@clinicalstudypb.test' AND role = 'COORDINATOR';
    IF coordinator IS NULL THEN
        RAISE EXCEPTION 'Contas de demonstração não encontradas. Execute antes backend/dev/seed_demo_users.sql.';
    END IF;
    SELECT id INTO followup_study_id FROM studies WHERE title = followup_study AND status = 'EXECUTION';
    IF followup_study_id IS NULL
       OR NOT EXISTS (SELECT 1 FROM participants p JOIN candidates c ON c.id = p.candidate_id
                       JOIN users u ON u.id = c.user_id
                       WHERE p.study_id = followup_study_id
                         AND u.email = 'participante@clinicalstudypb.test')
       OR NOT EXISTS (SELECT 1 FROM scheduled_visits WHERE study_id = followup_study_id) THEN
        RAISE EXCEPTION 'Acompanhamento do estudo "%" não encontrado. Execute antes backend/dev/seed_demo_studies.sql, backend/dev/seed_demo_recruitment.sql e backend/dev/seed_demo_followup.sql.',
            followup_study;
    END IF;

    -- Contas: as ativas entram no aplicativo com a senha de demonstração; a expirada nunca foi ativada.
    FOR entry IN SELECT value FROM jsonb_array_elements(accounts) WITH ORDINALITY ORDER BY ordinality LOOP
        INSERT INTO users (name, email, password_hash, role, active, activation_pending)
        VALUES (entry ->> 'name', entry ->> 'email',
                CASE WHEN (entry ->> 'active')::BOOLEAN THEN demo_password_hash ELSE pending_password_hash END,
                'PARTICIPANT', (entry ->> 'active')::BOOLEAN, NOT (entry ->> 'active')::BOOLEAN)
        ON CONFLICT (email) DO NOTHING;
        GET DIAGNOSTICS affected = ROW_COUNT;
        created_accounts := created_accounts + affected;
    END LOOP;

    -- Candidaturas, consentimentos e inclusões (mesmas regras de seed_demo_followup.sql).
    FOR entry IN SELECT value FROM jsonb_array_elements(candidacies) WITH ORDINALITY ORDER BY ordinality LOOP
        SELECT id INTO target_study FROM studies WHERE title = entry ->> 'study';
        SELECT id INTO target_user FROM users WHERE email = entry ->> 'email';
        IF target_study IS NULL OR target_user IS NULL THEN
            RAISE EXCEPTION 'Estudo "%" ou conta % não encontrados.', entry ->> 'study', entry ->> 'email';
        END IF;
        CONTINUE WHEN EXISTS (SELECT 1 FROM candidates WHERE study_id = target_study AND user_id = target_user);

        SELECT array_agg(id ORDER BY id) INTO criterion_ids FROM study_criteria WHERE study_id = target_study;
        IF jsonb_array_length(entry -> 'answers') <> COALESCE(array_length(criterion_ids, 1), 0) THEN
            RAISE EXCEPTION 'A candidatura de "%" em "%" precisa responder a todos os critérios.',
                entry ->> 'name', entry ->> 'study';
        END IF;
        computed_status := CASE
            WHEN EXISTS (SELECT 1
                           FROM jsonb_array_elements(entry -> 'answers') WITH ORDINALITY a(answer, idx)
                           JOIN study_criteria k ON k.id = criterion_ids[a.idx::INTEGER]
                          WHERE (a.answer)::BOOLEAN <> (k.type = 'INCLUSION')) THEN 'INELIGIBLE'
            ELSE 'ELIGIBLE'
        END;

        INSERT INTO candidates (study_id, name, name_key, age, email, phone, user_id, eligibility_status)
        VALUES (target_study, entry ->> 'name', lower(entry ->> 'name'), (entry ->> 'age')::INTEGER,
                entry ->> 'email', entry ->> 'phone', target_user, computed_status)
        RETURNING id INTO new_candidate_id;

        FOR position_index IN 1 .. array_length(criterion_ids, 1) LOOP
            INSERT INTO eligibility_answers (candidate_id, criterion_id, matches)
            VALUES (new_candidate_id, criterion_ids[position_index],
                    (entry -> 'answers' -> (position_index - 1))::BOOLEAN);
        END LOOP;
        INSERT INTO eligibility_evaluations (candidate_id, evaluated_by, evaluated_at)
        VALUES (new_candidate_id, coordinator, (entry ->> 'evaluatedAt')::TIMESTAMPTZ);

        IF entry ? 'consent' THEN
            INSERT INTO simulated_consents (
                candidate_id, status, recorded_at, locked_after_inclusion, recorded_by_user_id
            )
            VALUES (new_candidate_id, entry ->> 'consent', (entry ->> 'consentAt')::TIMESTAMPTZ,
                    entry ? 'includedAt', target_user);
        END IF;

        IF entry ? 'includedAt' THEN
            IF computed_status <> 'ELIGIBLE' OR entry ->> 'consent' IS DISTINCT FROM 'GRANTED' THEN
                RAISE EXCEPTION 'A candidatura de "%" não pode ser incluída.', entry ->> 'name';
            END IF;
            INSERT INTO participants (study_id, candidate_id, included_by, included_at)
            VALUES (target_study, new_candidate_id, coordinator, (entry ->> 'includedAt')::TIMESTAMPTZ);
        END IF;
        created_candidacies := created_candidacies + 1;
    END LOOP;

    -- Visitas futuras: confirmada (RF19), com pedido de reagendamento pendente (RF19) e da
    -- participação com retirada pendente (RF20). Cada uma só é criada se o participante ainda não
    -- tiver nenhum agendamento daquela visita prevista; o pedido só nasce junto com a visita.
    FOR entry IN SELECT value FROM jsonb_array_elements(visits) WITH ORDINALITY ORDER BY ordinality LOOP
        SELECT p.id INTO target_participant
          FROM participants p JOIN candidates c ON c.id = p.candidate_id
         WHERE p.study_id = followup_study_id AND c.name = entry ->> 'who';
        SELECT id INTO target_planned_visit
          FROM planned_visits
         WHERE study_id = followup_study_id AND position = (entry ->> 'visit')::INTEGER;
        IF target_participant IS NULL OR target_planned_visit IS NULL THEN
            RAISE EXCEPTION 'Participante "%" ou visita % não encontrados em "%".',
                entry ->> 'who', entry ->> 'visit', followup_study;
        END IF;
        CONTINUE WHEN EXISTS (SELECT 1 FROM scheduled_visits
                               WHERE participant_id = target_participant
                                 AND planned_visit_id = target_planned_visit);
        IF (entry ->> 'createdAt')::TIMESTAMPTZ >= (entry ->> 'at')::TIMESTAMPTZ THEN
            RAISE EXCEPTION 'O agendamento de "%" precisa ser criado antes da data da visita.', entry ->> 'who';
        END IF;

        INSERT INTO scheduled_visits (
            study_id, participant_id, planned_visit_id, scheduled_at, status,
            created_by_user_id, created_at, presence_confirmed_at, version
        )
        VALUES (followup_study_id, target_participant, target_planned_visit, (entry ->> 'at')::TIMESTAMPTZ,
                'SCHEDULED', coordinator, (entry ->> 'createdAt')::TIMESTAMPTZ,
                (entry ->> 'presenceConfirmedAt')::TIMESTAMPTZ, 0)
        RETURNING id INTO target_visit;
        created_visits := created_visits + 1;

        IF entry ? 'reschedule' THEN
            SELECT c.user_id INTO target_user
              FROM participants p JOIN candidates c ON c.id = p.candidate_id
             WHERE p.id = target_participant;
            INSERT INTO visit_reschedule_requests (
                study_id, participant_id, scheduled_visit_id, status, reason, suggested_scheduled_at,
                requested_by_user_id, created_at, version
            )
            VALUES (followup_study_id, target_participant, target_visit, 'PENDING',
                    entry -> 'reschedule' ->> 'reason',
                    (entry -> 'reschedule' ->> 'suggestedAt')::TIMESTAMPTZ, target_user,
                    (entry -> 'reschedule' ->> 'createdAt')::TIMESTAMPTZ, 0);
            created_requests := created_requests + 1;
        END IF;
    END LOOP;

    -- Retirada voluntária pendente (RF20), como em POST /api/me/studies/{id}/withdrawal-request:
    -- só se a participação ainda estiver ativa e nunca tiver tido uma solicitação.
    SELECT p.id INTO target_participant
      FROM participants p JOIN candidates c ON c.id = p.candidate_id
     WHERE p.study_id = followup_study_id AND c.name = withdrawal_who AND p.status = 'ACTIVE';
    IF target_participant IS NOT NULL
       AND NOT EXISTS (SELECT 1 FROM withdrawal_requests WHERE participant_id = target_participant) THEN
        INSERT INTO withdrawal_requests (study_id, participant_id, status, reason, requested_at)
        VALUES (followup_study_id, target_participant, 'PENDING', withdrawal_text, withdrawal_requested_at);
        created_requests := created_requests + 1;
    END IF;

    -- Convite vencido da conta nunca ativada (EXPIRED). Datas fixas no passado: rodar de novo não
    -- renova o prazo, e a conta arquivada pelo coordenador não recebe convite novo.
    SELECT id INTO target_user FROM users
     WHERE email = expired_email AND activation_pending AND NOT active AND archived_at IS NULL;
    IF target_user IS NOT NULL THEN
        INSERT INTO candidate_activation_invites (user_id, code_hash, created_at, expires_at)
        VALUES (target_user, md5(gen_random_uuid()::text) || md5(gen_random_uuid()::text),
                expired_invite_created, expired_invite_created + INTERVAL '72 hours')
        ON CONFLICT (user_id) DO NOTHING;
    END IF;

    RAISE NOTICE 'Sprint 4 de demonstração: % contas, % candidaturas, % agendamentos e % solicitações criados.',
        created_accounts, created_candidacies, created_visits, created_requests;
END
$$;
