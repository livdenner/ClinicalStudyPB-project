# Execução de testes — 08/12/2026 17:26

<!-- resumo: {"data":"2026-12-08T17:26","sha":"1c02f8c560c98564980b770ac1b42c164053174a","branch":"development","ambiente":"CI (GitHub Actions)","integracao":{"pr":153,"branch":"feat/web-patients-management-t32-4","titulo":"feat(web): gerencia pacientes com testes de filtros e ações (T32.4 e …","emRevisao":false},"total":2098,"passou":2098,"falhou":0,"ignorado":0,"instavel":0,"duracaoMs":449884,"fontesAusentes":[]} -->

[Voltar à execução da CI](README.md)

| Campo | Valor |
| --- | --- |
| Situação | ✅ todos os testes passaram |
| Commit | [`1c02f8c`](https://github.com/livdenner/ClinicalStudyPB-project/commit/1c02f8c560c98564980b770ac1b42c164053174a) |
| Branch | `development` |
| Integração | [PR #153](https://github.com/livdenner/ClinicalStudyPB-project/pull/153) (`feat/web-patients-management-t32-4`): feat(web): gerencia pacientes com testes de filtros e ações (T32.4 e … |
| Ambiente | CI (GitHub Actions) — [execução na CI](https://github.com/livdenner/ClinicalStudyPB-project/actions/runs/48152520384) |
| Data/hora | 08/12/2026 17:26:37 (America/Fortaleza) |

## Resumo por origem

| Origem | Testes | ✅ Passou | ❌ Falhou | ⏭️ Ignorado | ⚠️ Instável | Duração somada |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Backend · JUnit | 1099 | 1099 | 0 | 0 | 0 | 5 min 26 s |
| Web · Vitest | 621 | 621 | 0 | 0 | 0 | 1 min 11 s |
| Web E2E · Playwright | 24 | 24 | 0 | 0 | 0 | 35,66 s |
| Mobile · Jest | 354 | 354 | 0 | 0 | 0 | 17,30 s |
| **Total** | **2098** | **2098** | **0** | **0** | **0** | **7 min 30 s** |

## Falhas, testes ignorados e instáveis

Nenhum teste falhou, foi ignorado ou precisou de nova tentativa.

## Todos os testes

| Suíte | Teste | Resultado | Duração | Origem |
| --- | --- | --- | ---: | --- |
| ActivationIntegrationTest | activationWaitsForConcurrentInviteReplacementAndRejectsPreviousCode | ✅ passou | 38 ms | Backend · JUnit |
| ActivationIntegrationTest | cancellingCandidateAfterStartingActivationBlocksPasswordSetupEvenAfterReregistration | ✅ passou | 544 ms | Backend · JUnit |
| ActivationIntegrationTest | expiredCodeIsGoneAndDoesNotActivateAccount | ✅ passou | 11 ms | Backend · JUnit |
| ActivationIntegrationTest | invalidActivationPayloadReturnsActivationInvalidProblemDetail | ✅ passou | 10 ms | Backend · JUnit |
| ActivationIntegrationTest | invalidCodeOrUnknownEmailDoesNotActivateAccount | ✅ passou | 9 ms | Backend · JUnit |
| ActivationIntegrationTest | invalidInitialPasswordKeepsInvitePendingAndAllowsRetry | ✅ passou | 11 ms | Backend · JUnit |
| ActivationIntegrationTest | passwordChangeWithoutTokenIsUnauthorized | ✅ passou | 6 ms | Backend · JUnit |
| ActivationIntegrationTest | regularUserPasswordChangeRequiresCurrentPasswordAndUpdatesLogin | ✅ passou | 595 ms | Backend · JUnit |
| ActivationIntegrationTest | replacedCodeIsRejected | ✅ passou | 10 ms | Backend · JUnit |
| ActivationIntegrationTest | settingInitialPasswordConsumesCodeUnlocksSessionAndAllowsLogin | ✅ passou | 158 ms | Backend · JUnit |
| ActivationIntegrationTest | unicodePasswordWithin72CharactersCanBeUsedForLogin | ✅ passou | 229 ms | Backend · JUnit |
| ActivationIntegrationTest | validCodeActivatesAccountButKeepsPasswordAndCodePending | ✅ passou | 10 ms | Backend · JUnit |
| ActivityResultControllerTest | getMapsResourceNotFoundToProblemDetail | ✅ passou | 2 ms | Backend · JUnit |
| ActivityResultControllerTest | getReturnsVisitActivitiesAndOmitsMissingResultField | ✅ passou | 6 ms | Backend · JUnit |
| ActivityResultControllerTest | putAcceptsExactBoundaryLengthsForValueAndNote | ✅ passou | 7 ms | Backend · JUnit |
| ActivityResultControllerTest | putMapsVisitNotDoneStudyReadOnlyAndNotFoundExceptionsToProblemDetail | ✅ passou | 8 ms | Backend · JUnit |
| ActivityResultControllerTest | putRejectsFieldsLongerThanContractLimitBeforeCallingService(String)[1] | ✅ passou | 4 ms | Backend · JUnit |
| ActivityResultControllerTest | putRejectsFieldsLongerThanContractLimitBeforeCallingService(String)[2] | ✅ passou | 2 ms | Backend · JUnit |
| ActivityResultControllerTest | putRejectsMissingOrBlankValueBeforeCallingService(String)[1] | ✅ passou | 24 ms | Backend · JUnit |
| ActivityResultControllerTest | putRejectsMissingOrBlankValueBeforeCallingService(String)[2] | ✅ passou | 2 ms | Backend · JUnit |
| ActivityResultControllerTest | putRejectsMissingOrBlankValueBeforeCallingService(String)[3] | ✅ passou | 3 ms | Backend · JUnit |
| ActivityResultControllerTest | putRejectsMissingOrBlankValueBeforeCallingService(String)[4] | ✅ passou | 3 ms | Backend · JUnit |
| ActivityResultControllerTest | putReturnsCreatedWhenResultIsInserted | ✅ passou | 2 ms | Backend · JUnit |
| ActivityResultControllerTest | putReturnsOkWhenExistingResultIsReplacedAndOmitsNullNote | ✅ passou | 2 ms | Backend · JUnit |
| ActivityResultIntegrationTest | absentVisitRejectsResultWithVisitNotDoneConflictWithoutPersisting | ✅ passou | 773 ms | Backend · JUnit |
| ActivityResultIntegrationTest | activityFromAnotherPlannedVisitOrStudyOrParticipantReturnsNotFound | ✅ passou | 837 ms | Backend · JUnit |
| ActivityResultIntegrationTest | activityWithResultsCannotBeDeletedOrOmittedFromProtocolUpdate | ✅ passou | 776 ms | Backend · JUnit |
| ActivityResultIntegrationTest | cancelledStudyRejectsNewAndUpdatedResultsPreservingExistingData | ✅ passou | 759 ms | Backend · JUnit |
| ActivityResultIntegrationTest | cancelledVisitRejectsResultWithVisitNotDoneConflictWithoutPersisting | ✅ passou | 748 ms | Backend · JUnit |
| ActivityResultIntegrationTest | doneVisitOfWithdrawnParticipantAcceptsResultsWhileCancelledFutureVisitIsRejected | ✅ passou | 783 ms | Backend · JUnit |
| ActivityResultIntegrationTest | getListsProtocolOrderAndMissingResultsForAnyVisitStatus | ✅ passou | 761 ms | Backend · JUnit |
| ActivityResultIntegrationTest | getRoleMatrixRejectsAdminParticipantAndUnauthenticatedRequests | ✅ passou | 753 ms | Backend · JUnit |
| ActivityResultIntegrationTest | getSupportsAllVisitStatusesAndCrossScopeIsRejected(ScheduledVisitStatus)[1] | ✅ passou | 764 ms | Backend · JUnit |
| ActivityResultIntegrationTest | getSupportsAllVisitStatusesAndCrossScopeIsRejected(ScheduledVisitStatus)[2] | ✅ passou | 756 ms | Backend · JUnit |
| ActivityResultIntegrationTest | getSupportsAllVisitStatusesAndCrossScopeIsRejected(ScheduledVisitStatus)[3] | ✅ passou | 756 ms | Backend · JUnit |
| ActivityResultIntegrationTest | onlyDoneVisitsInWritableStudiesAcceptResultsAndValidationRejectsBlankValue | ✅ passou | 763 ms | Backend · JUnit |
| ActivityResultIntegrationTest | onlyResponsibleResearcherCanWriteAndActivityMustBelongToVisit | ✅ passou | 756 ms | Backend · JUnit |
| ActivityResultIntegrationTest | putCreatesThenReplacesAndClearsNoteWhilePreservingSingleRow | ✅ passou | 795 ms | Backend · JUnit |
| ActivityResultIntegrationTest | replacementUpdatesAuthorAndInstantWhenStudyResponsibilityChanges | ✅ passou | 781 ms | Backend · JUnit |
| ActivityResultIntegrationTest | simultaneousPutRequestsForSameActivitySerializeIntoSinglePersistedRow | ✅ passou | 760 ms | Backend · JUnit |
| ActivityResultIntegrationTest | validationRejectsOversizedFieldsAndAcceptsContractMaxBoundaries | ✅ passou | 753 ms | Backend · JUnit |
| ActivityResultServiceTest | findByVisitIdMapsPersistedResults | ✅ passou | 1 ms | Backend · JUnit |
| ActivityResultServiceTest | findByVisitIdsGroupsByVisitPreservingRepositoryOrder | ✅ passou | 1 ms | Backend · JUnit |
| ActivityResultServiceTest | findByVisitIdsReturnsEmptyMapWithoutQueryingWhenCollectionIsEmpty | ✅ passou | 1 ms | Backend · JUnit |
| ActivityResultServiceTest | getListsAllProtocolActivitiesOrderedByPositionEvenForNonDoneVisit | ✅ passou | 1 ms | Backend · JUnit |
| ActivityResultServiceTest | getRejectsUnknownStudyWithoutQueryingVisitsOrResults | ✅ passou | 2 ms | Backend · JUnit |
| ActivityResultServiceTest | getRejectsVisitOutsideStudyOrParticipantScope | ✅ passou | 1 ms | Backend · JUnit |
| ActivityResultServiceTest | getRejectsWhenPlannedVisitIsMissing | ✅ passou | 1 ms | Backend · JUnit |
| ActivityResultServiceTest | putCreatesResultTrimmingFieldsRecordingActorAndTruncatingInstant | ✅ passou | 2 ms | Backend · JUnit |
| ActivityResultServiceTest | putCreatesResultWithNullNoteWhenNoteIsBlank | ✅ passou | 2 ms | Backend · JUnit |
| ActivityResultServiceTest | putRejectsActivityNotBelongingToScheduledVisitProtocol | ✅ passou | 2 ms | Backend · JUnit |
| ActivityResultServiceTest | putRejectsNonDoneVisitsWithVisitNotDoneConflict(ScheduledVisitStatus)[1] | ✅ passou | 1 ms | Backend · JUnit |
| ActivityResultServiceTest | putRejectsNonDoneVisitsWithVisitNotDoneConflict(ScheduledVisitStatus)[2] | ✅ passou | 1 ms | Backend · JUnit |
| ActivityResultServiceTest | putRejectsNonDoneVisitsWithVisitNotDoneConflict(ScheduledVisitStatus)[3] | ✅ passou | 1 ms | Backend · JUnit |
| ActivityResultServiceTest | putRejectsNonResponsibleResearcherBeforeLoadingVisitOrResults | ✅ passou | 2 ms | Backend · JUnit |
| ActivityResultServiceTest | putRejectsReadOnlyStudiesEvenForDoneVisit(StudyStatus)[1] | ✅ passou | 2 ms | Backend · JUnit |
| ActivityResultServiceTest | putRejectsReadOnlyStudiesEvenForDoneVisit(StudyStatus)[2] | ✅ passou | 2 ms | Backend · JUnit |
| ActivityResultServiceTest | putRejectsVisitMissingFromStudyAndParticipantScope | ✅ passou | 2 ms | Backend · JUnit |
| ActivityResultServiceTest | putRejectsWhenPlannedVisitCannotBeLoaded | ✅ passou | 15 ms | Backend · JUnit |
| ActivityResultServiceTest | putReplacesExistingResultUpdatingAuthorInstantAndClearingOmittedNote | ✅ passou | 2 ms | Backend · JUnit |
| ActivityResultTest | constructorAllowsOptionalNullNote | ✅ passou | 0 ms | Backend · JUnit |
| ActivityResultTest | constructorStoresResultLinksValueNoteAuthorAndInstant | ✅ passou | 0 ms | Backend · JUnit |
| ActivityResultTest | replaceClearsPreviousNoteWhenNewNoteIsNull | ✅ passou | 1 ms | Backend · JUnit |
| ActivityResultTest | replaceUpdatesValueNoteAuthorAndInstantPreservingVisitAndActivity | ✅ passou | 0 ms | Backend · JUnit |
| AuthControllerValidationTest | invalidActivationRequestReturnsProblemDetailAndSkipsService | ✅ passou | 8 ms | Backend · JUnit |
| AuthControllerValidationTest | invalidEmailReturnsFieldError | ✅ passou | 6 ms | Backend · JUnit |
| AuthIntegrationTest | expiredTokenIsUnauthorized_CA02_5 | ✅ passou | 153 ms | Backend · JUnit |
| AuthIntegrationTest | inactiveUserCannotLoginWithCorrectPassword_CA02_3 | ✅ passou | 226 ms | Backend · JUnit |
| AuthIntegrationTest | invalidLoginBodyReturnsFieldErrors | ✅ passou | 160 ms | Backend · JUnit |
| AuthIntegrationTest | loginIgnoresEmailCase | ✅ passou | 225 ms | Backend · JUnit |
| AuthIntegrationTest | loginReturnsBearerTokenAndPublicUserData_CA02_1 | ✅ passou | 229 ms | Backend · JUnit |
| AuthIntegrationTest | logoutWithoutTokenIsUnauthorized | ✅ passou | 151 ms | Backend · JUnit |
| AuthIntegrationTest | logoutWithValidTokenReturnsNoContent | ✅ passou | 224 ms | Backend · JUnit |
| AuthIntegrationTest | malformedTokenIsUnauthorized_CA02_5 | ✅ passou | 151 ms | Backend · JUnit |
| AuthIntegrationTest | requestWithoutTokenIsUnauthorized_CA02_5 | ✅ passou | 152 ms | Backend · JUnit |
| AuthIntegrationTest | tokenIssuedAtLoginGrantsAccessToProtectedEndpoint_CA02_1 | ✅ passou | 227 ms | Backend · JUnit |
| AuthIntegrationTest | tokenSignedWithAnotherKeyIsUnauthorized_CA02_5 | ✅ passou | 152 ms | Backend · JUnit |
| AuthIntegrationTest | tokenWithForgedAdministratorRoleIsUnauthorized_CA02_5 | ✅ passou | 225 ms | Backend · JUnit |
| AuthIntegrationTest | unknownEmailAndWrongPasswordReturnTheSameBody_CA02_2 | ✅ passou | 230 ms | Backend · JUnit |
| AuthIntegrationTest | userDeactivatedByAdministratorCannotLoginAnymore_CA01_4 | ✅ passou | 301 ms | Backend · JUnit |
| AuthIntegrationTest | wrongPasswordReturnsGenericUnauthorized_CA02_2 | ✅ passou | 225 ms | Backend · JUnit |
| AuthorizationIntegrationTest | administratorIsAllowedOnEveryUserEndpoint(Endpoint)[1] | ✅ passou | 378 ms | Backend · JUnit |
| AuthorizationIntegrationTest | administratorIsAllowedOnEveryUserEndpoint(Endpoint)[2] | ✅ passou | 376 ms | Backend · JUnit |
| AuthorizationIntegrationTest | administratorIsAllowedOnEveryUserEndpoint(Endpoint)[3] | ✅ passou | 449 ms | Backend · JUnit |
| AuthorizationIntegrationTest | administratorIsAllowedOnEveryUserEndpoint(Endpoint)[4] | ✅ passou | 379 ms | Backend · JUnit |
| AuthorizationIntegrationTest | administratorIsAllowedOnEveryUserEndpoint(Endpoint)[5] | ✅ passou | 377 ms | Backend · JUnit |
| AuthorizationIntegrationTest | administratorIsAllowedOnEveryUserEndpoint(Endpoint)[6] | ✅ passou | 379 ms | Backend · JUnit |
| AuthorizationIntegrationTest | administratorIsAllowedOnEveryUserEndpoint(Endpoint)[7] | ✅ passou | 378 ms | Backend · JUnit |
| AuthorizationIntegrationTest | coordinatorCanReadStudiesStatusHistoryAndPlannedVisits(Endpoint)[1] | ✅ passou | 376 ms | Backend · JUnit |
| AuthorizationIntegrationTest | coordinatorCanReadStudiesStatusHistoryAndPlannedVisits(Endpoint)[2] | ✅ passou | 379 ms | Backend · JUnit |
| AuthorizationIntegrationTest | coordinatorCanReadStudiesStatusHistoryAndPlannedVisits(Endpoint)[3] | ✅ passou | 375 ms | Backend · JUnit |
| AuthorizationIntegrationTest | coordinatorCanReadStudiesStatusHistoryAndPlannedVisits(Endpoint)[4] | ✅ passou | 376 ms | Backend · JUnit |
| AuthorizationIntegrationTest | coordinatorCanReadStudiesStatusHistoryAndPlannedVisits(Endpoint)[5] | ✅ passou | 375 ms | Backend · JUnit |
| AuthorizationIntegrationTest | coordinatorCanReadStudiesStatusHistoryAndPlannedVisits(Endpoint)[6] | ✅ passou | 379 ms | Backend · JUnit |
| AuthorizationIntegrationTest | coordinatorCanReadStudiesStatusHistoryAndPlannedVisits(Endpoint)[7] | ✅ passou | 375 ms | Backend · JUnit |
| AuthorizationIntegrationTest | deprecatedPutConsentReturnsForbiddenConsentDecidedByCandidateForAllRoles(UserRole)[1] | ✅ passou | 380 ms | Backend · JUnit |
| AuthorizationIntegrationTest | deprecatedPutConsentReturnsForbiddenConsentDecidedByCandidateForAllRoles(UserRole)[2] | ✅ passou | 380 ms | Backend · JUnit |
| AuthorizationIntegrationTest | deprecatedPutConsentReturnsForbiddenConsentDecidedByCandidateForAllRoles(UserRole)[3] | ✅ passou | 381 ms | Backend · JUnit |
| AuthorizationIntegrationTest | deprecatedPutConsentReturnsForbiddenConsentDecidedByCandidateForAllRoles(UserRole)[4] | ✅ passou | 379 ms | Backend · JUnit |
| AuthorizationIntegrationTest | everyRoleCanLogout(UserRole)[1] | ✅ passou | 374 ms | Backend · JUnit |
| AuthorizationIntegrationTest | everyRoleCanLogout(UserRole)[2] | ✅ passou | 375 ms | Backend · JUnit |
| AuthorizationIntegrationTest | everyRoleCanLogout(UserRole)[3] | ✅ passou | 386 ms | Backend · JUnit |
| AuthorizationIntegrationTest | everyRoleCanLogout(UserRole)[4] | ✅ passou | 376 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyAdministratorManagesUsers_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[1] | ✅ passou | 378 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyAdministratorManagesUsers_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[10] | ✅ passou | 379 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyAdministratorManagesUsers_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[11] | ✅ passou | 381 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyAdministratorManagesUsers_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[12] | ✅ passou | 380 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyAdministratorManagesUsers_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[13] | ✅ passou | 379 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyAdministratorManagesUsers_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[14] | ✅ passou | 380 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyAdministratorManagesUsers_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[15] | ✅ passou | 381 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyAdministratorManagesUsers_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[16] | ✅ passou | 382 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyAdministratorManagesUsers_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[17] | ✅ passou | 381 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyAdministratorManagesUsers_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[18] | ✅ passou | 380 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyAdministratorManagesUsers_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[19] | ✅ passou | 381 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyAdministratorManagesUsers_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[2] | ✅ passou | 378 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyAdministratorManagesUsers_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[20] | ✅ passou | 381 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyAdministratorManagesUsers_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[21] | ✅ passou | 380 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyAdministratorManagesUsers_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[3] | ✅ passou | 379 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyAdministratorManagesUsers_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[4] | ✅ passou | 378 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyAdministratorManagesUsers_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[5] | ✅ passou | 379 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyAdministratorManagesUsers_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[6] | ✅ passou | 380 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyAdministratorManagesUsers_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[7] | ✅ passou | 379 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyAdministratorManagesUsers_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[8] | ✅ passou | 379 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyAdministratorManagesUsers_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[9] | ✅ passou | 379 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyCoordinatorAccessesConsent_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[1] | ✅ passou | 380 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyCoordinatorAccessesConsent_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[2] | ✅ passou | 380 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyCoordinatorAccessesConsent_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[3] | ✅ passou | 381 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyParticipantAccessesInvitations_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[1] | ✅ passou | 379 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyParticipantAccessesInvitations_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[2] | ✅ passou | 380 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyParticipantAccessesInvitations_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[3] | ✅ passou | 381 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyParticipantAccessesInvitations_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[4] | ✅ passou | 380 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyParticipantAccessesInvitations_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[5] | ✅ passou | 385 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyParticipantAccessesInvitations_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[6] | ✅ passou | 383 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyParticipantAccessesInvitations_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[7] | ✅ passou | 380 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyParticipantAccessesInvitations_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[8] | ✅ passou | 383 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyParticipantAccessesInvitations_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[9] | ✅ passou | 381 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyResearcherManagesStudies_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[1] | ✅ passou | 389 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyResearcherManagesStudies_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[10] | ✅ passou | 378 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyResearcherManagesStudies_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[11] | ✅ passou | 380 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyResearcherManagesStudies_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[12] | ✅ passou | 380 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyResearcherManagesStudies_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[13] | ✅ passou | 380 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyResearcherManagesStudies_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[14] | ✅ passou | 383 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyResearcherManagesStudies_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[15] | ✅ passou | 381 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyResearcherManagesStudies_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[16] | ✅ passou | 381 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyResearcherManagesStudies_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[17] | ✅ passou | 381 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyResearcherManagesStudies_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[18] | ✅ passou | 381 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyResearcherManagesStudies_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[19] | ✅ passou | 381 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyResearcherManagesStudies_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[2] | ✅ passou | 389 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyResearcherManagesStudies_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[20] | ✅ passou | 379 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyResearcherManagesStudies_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[21] | ✅ passou | 380 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyResearcherManagesStudies_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[22] | ✅ passou | 381 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyResearcherManagesStudies_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[23] | ✅ passou | 380 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyResearcherManagesStudies_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[24] | ✅ passou | 381 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyResearcherManagesStudies_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[25] | ✅ passou | 383 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyResearcherManagesStudies_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[26] | ✅ passou | 381 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyResearcherManagesStudies_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[27] | ✅ passou | 383 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyResearcherManagesStudies_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[28] | ✅ passou | 382 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyResearcherManagesStudies_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[29] | ✅ passou | 380 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyResearcherManagesStudies_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[3] | ✅ passou | 387 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyResearcherManagesStudies_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[30] | ✅ passou | 380 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyResearcherManagesStudies_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[31] | ✅ passou | 380 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyResearcherManagesStudies_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[32] | ✅ passou | 380 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyResearcherManagesStudies_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[33] | ✅ passou | 382 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyResearcherManagesStudies_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[34] | ✅ passou | 380 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyResearcherManagesStudies_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[35] | ✅ passou | 390 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyResearcherManagesStudies_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[36] | ✅ passou | 381 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyResearcherManagesStudies_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[37] | ✅ passou | 380 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyResearcherManagesStudies_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[38] | ✅ passou | 381 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyResearcherManagesStudies_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[39] | ✅ passou | 380 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyResearcherManagesStudies_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[4] | ✅ passou | 383 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyResearcherManagesStudies_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[40] | ✅ passou | 381 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyResearcherManagesStudies_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[41] | ✅ passou | 381 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyResearcherManagesStudies_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[5] | ✅ passou | 382 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyResearcherManagesStudies_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[6] | ✅ passou | 380 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyResearcherManagesStudies_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[7] | ✅ passou | 380 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyResearcherManagesStudies_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[8] | ✅ passou | 384 ms | Backend · JUnit |
| AuthorizationIntegrationTest | onlyResearcherManagesStudies_otherRolesAreForbiddenWithoutSideEffects(UserRole, Endpoint)[9] | ✅ passou | 379 ms | Backend · JUnit |
| AuthorizationIntegrationTest | researcherIsAllowedOnEveryStudyEndpoint(Endpoint)[1] | ✅ passou | 375 ms | Backend · JUnit |
| AuthorizationIntegrationTest | researcherIsAllowedOnEveryStudyEndpoint(Endpoint)[10] | ✅ passou | 379 ms | Backend · JUnit |
| AuthorizationIntegrationTest | researcherIsAllowedOnEveryStudyEndpoint(Endpoint)[11] | ✅ passou | 379 ms | Backend · JUnit |
| AuthorizationIntegrationTest | researcherIsAllowedOnEveryStudyEndpoint(Endpoint)[12] | ✅ passou | 377 ms | Backend · JUnit |
| AuthorizationIntegrationTest | researcherIsAllowedOnEveryStudyEndpoint(Endpoint)[13] | ✅ passou | 378 ms | Backend · JUnit |
| AuthorizationIntegrationTest | researcherIsAllowedOnEveryStudyEndpoint(Endpoint)[14] | ✅ passou | 376 ms | Backend · JUnit |
| AuthorizationIntegrationTest | researcherIsAllowedOnEveryStudyEndpoint(Endpoint)[15] | ✅ passou | 377 ms | Backend · JUnit |
| AuthorizationIntegrationTest | researcherIsAllowedOnEveryStudyEndpoint(Endpoint)[16] | ✅ passou | 378 ms | Backend · JUnit |
| AuthorizationIntegrationTest | researcherIsAllowedOnEveryStudyEndpoint(Endpoint)[2] | ✅ passou | 375 ms | Backend · JUnit |
| AuthorizationIntegrationTest | researcherIsAllowedOnEveryStudyEndpoint(Endpoint)[3] | ✅ passou | 376 ms | Backend · JUnit |
| AuthorizationIntegrationTest | researcherIsAllowedOnEveryStudyEndpoint(Endpoint)[4] | ✅ passou | 377 ms | Backend · JUnit |
| AuthorizationIntegrationTest | researcherIsAllowedOnEveryStudyEndpoint(Endpoint)[5] | ✅ passou | 381 ms | Backend · JUnit |
| AuthorizationIntegrationTest | researcherIsAllowedOnEveryStudyEndpoint(Endpoint)[6] | ✅ passou | 376 ms | Backend · JUnit |
| AuthorizationIntegrationTest | researcherIsAllowedOnEveryStudyEndpoint(Endpoint)[7] | ✅ passou | 377 ms | Backend · JUnit |
| AuthorizationIntegrationTest | researcherIsAllowedOnEveryStudyEndpoint(Endpoint)[8] | ✅ passou | 375 ms | Backend · JUnit |
| AuthorizationIntegrationTest | researcherIsAllowedOnEveryStudyEndpoint(Endpoint)[9] | ✅ passou | 377 ms | Backend · JUnit |
| AuthServiceTest | inactiveUserWithCorrectPasswordIsRejected_CA02_3 | ✅ passou | 145 ms | Backend · JUnit |
| AuthServiceTest | loginNormalizesEmailBeforeLookup | ✅ passou | 144 ms | Backend · JUnit |
| AuthServiceTest | loginWithUnknownEmailIsRejectedWithoutIssuingToken_CA02_2 | ✅ passou | 1 ms | Backend · JUnit |
| AuthServiceTest | loginWithValidCredentialsReturnsTokenAndUser_CA02_1 | ✅ passou | 160 ms | Backend · JUnit |
| AuthServiceTest | loginWithWrongPasswordIsRejectedWithoutIssuingToken_CA02_2 | ✅ passou | 146 ms | Backend · JUnit |
| AuthServiceTest | unknownEmailAndWrongPasswordProduceTheSameMessage_CA02_2 | ✅ passou | 145 ms | Backend · JUnit |
| CandidateConcurrencyIntegrationTest | cancelWaitsForUserLockAndInvalidatesInviteWhenLastActiveCandidacyCloses | ✅ passou | 502 ms | Backend · JUnit |
| CandidateConcurrencyIntegrationTest | databaseRejectsCandidateAgesOutsideContractRange | ✅ passou | 228 ms | Backend · JUnit |
| CandidateConcurrencyIntegrationTest | missingStudyReturnsNotFoundOnBothReadEndpointsForResearcher | ✅ passou | 232 ms | Backend · JUnit |
| CandidateConcurrencyIntegrationTest | registrationWaitsForConcurrentStudyTransitionAndRejectsClosedRecruitment | ✅ passou | 409 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[1] | ✅ passou | 612 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[10] | ✅ passou | 532 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[11] | ✅ passou | 609 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[12] | ✅ passou | 609 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[13] | ✅ passou | 607 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[14] | ✅ passou | 605 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[15] | ✅ passou | 531 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[16] | ✅ passou | 608 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[17] | ✅ passou | 608 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[18] | ✅ passou | 609 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[19] | ✅ passou | 605 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[2] | ✅ passou | 611 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[20] | ✅ passou | 531 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[21] | ✅ passou | 609 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[22] | ✅ passou | 609 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[23] | ✅ passou | 609 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[24] | ✅ passou | 607 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[25] | ✅ passou | 536 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[26] | ✅ passou | 609 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[27] | ✅ passou | 607 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[28] | ✅ passou | 613 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[29] | ✅ passou | 626 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[3] | ✅ passou | 691 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[30] | ✅ passou | 539 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[31] | ✅ passou | 604 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[32] | ✅ passou | 604 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[33] | ✅ passou | 603 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[34] | ✅ passou | 606 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[35] | ✅ passou | 529 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[36] | ✅ passou | 603 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[37] | ✅ passou | 605 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[38] | ✅ passou | 604 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[39] | ✅ passou | 603 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[4] | ✅ passou | 611 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[40] | ✅ passou | 528 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[41] | ✅ passou | 601 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[42] | ✅ passou | 605 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[43] | ✅ passou | 605 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[44] | ✅ passou | 609 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[45] | ✅ passou | 531 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[46] | ✅ passou | 605 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[47] | ✅ passou | 606 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[48] | ✅ passou | 604 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[49] | ✅ passou | 613 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[5] | ✅ passou | 537 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[50] | ✅ passou | 531 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[51] | ✅ passou | 606 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[52] | ✅ passou | 605 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[53] | ✅ passou | 605 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[54] | ✅ passou | 608 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[55] | ✅ passou | 529 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[56] | ✅ passou | 747 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[57] | ✅ passou | 746 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[58] | ✅ passou | 744 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[59] | ✅ passou | 744 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[6] | ✅ passou | 608 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[60] | ✅ passou | 528 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[61] | ✅ passou | 606 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[62] | ✅ passou | 602 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[63] | ✅ passou | 607 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[64] | ✅ passou | 602 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[65] | ✅ passou | 529 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[7] | ✅ passou | 615 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[8] | ✅ passou | 610 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | everyProfileGetsTheContractStatusOnEveryFlowRoute_T17_5(Route, Profile)[9] | ✅ passou | 607 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | restrictedFirstAccessSessionOnlyChangesPassword_RF02(Route)[1] | ✅ passou | 754 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | restrictedFirstAccessSessionOnlyChangesPassword_RF02(Route)[10] | ✅ passou | 695 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | restrictedFirstAccessSessionOnlyChangesPassword_RF02(Route)[11] | ✅ passou | 690 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | restrictedFirstAccessSessionOnlyChangesPassword_RF02(Route)[12] | ✅ passou | 771 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | restrictedFirstAccessSessionOnlyChangesPassword_RF02(Route)[2] | ✅ passou | 704 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | restrictedFirstAccessSessionOnlyChangesPassword_RF02(Route)[3] | ✅ passou | 699 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | restrictedFirstAccessSessionOnlyChangesPassword_RF02(Route)[4] | ✅ passou | 696 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | restrictedFirstAccessSessionOnlyChangesPassword_RF02(Route)[5] | ✅ passou | 694 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | restrictedFirstAccessSessionOnlyChangesPassword_RF02(Route)[6] | ✅ passou | 693 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | restrictedFirstAccessSessionOnlyChangesPassword_RF02(Route)[7] | ✅ passou | 692 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | restrictedFirstAccessSessionOnlyChangesPassword_RF02(Route)[8] | ✅ passou | 692 ms | Backend · JUnit |
| CandidateFlowPermissionMatrixIntegrationTest | restrictedFirstAccessSessionOnlyChangesPassword_RF02(Route)[9] | ✅ passou | 693 ms | Backend · JUnit |
| CandidateIntegrationTest | acceptsMinimumAndMaximumContractAges | ✅ passou | 454 ms | Backend · JUnit |
| CandidateIntegrationTest | anonymousRegistrationReturnsUnauthorizedWithoutCreatingCandidate | ✅ passou | 301 ms | Backend · JUnit |
| CandidateIntegrationTest | cancelPreservesInviteWhenInactiveUserHasAnotherActiveCandidacy | ✅ passou | 392 ms | Backend · JUnit |
| CandidateIntegrationTest | cancelUpdatesStatusInvalidatesInviteAndAllowsReregistration | ✅ passou | 403 ms | Backend · JUnit |
| CandidateIntegrationTest | cancelValidatesReasonScopePermissionsAndStudyStatus | ✅ passou | 394 ms | Backend · JUnit |
| CandidateIntegrationTest | candidateCannotBeRegisteredOutsideRecruitment | ✅ passou | 304 ms | Backend · JUnit |
| CandidateIntegrationTest | coordinatorAndResponsibleResearcherCanReadButOnlyCoordinatorCanRegister | ✅ passou | 535 ms | Backend · JUnit |
| CandidateIntegrationTest | createPersistsCandidateAndReturnsCreatedLocation | ✅ passou | 383 ms | Backend · JUnit |
| CandidateIntegrationTest | duplicateCandidateInSameStudyReturnsConflictWithoutAnotherRow | ✅ passou | 382 ms | Backend · JUnit |
| CandidateIntegrationTest | existingActiveParticipantIsLinkedWithoutNewAccountOrCode | ✅ passou | 381 ms | Backend · JUnit |
| CandidateIntegrationTest | invalidEmailAndPhoneDoNotCreateAccountsOrCandidates | ✅ passou | 320 ms | Backend · JUnit |
| CandidateIntegrationTest | invalidRequiredFieldsReturnBadRequestWithoutPersistence | ✅ passou | 306 ms | Backend · JUnit |
| CandidateIntegrationTest | listAndGetReturnCandidatesForTheRequestedStudy | ✅ passou | 382 ms | Backend · JUnit |
| CandidateIntegrationTest | missingCandidateOrCandidateFromAnotherStudyReturnsNotFound | ✅ passou | 385 ms | Backend · JUnit |
| CandidateIntegrationTest | missingStudyReturnsNotFoundWithoutPersistence | ✅ passou | 304 ms | Backend · JUnit |
| CandidateIntegrationTest | newCodeInvalidatesPreviousCodeAndIsNeverReturnedByGet | ✅ passou | 383 ms | Backend · JUnit |
| CandidateIntegrationTest | sameCandidateCanBeRegisteredInDifferentStudiesAndListsRemainIsolated | ✅ passou | 392 ms | Backend · JUnit |
| CandidateIntegrationTest | staffEmailIsRejectedWithoutCreatingCandidate | ✅ passou | 305 ms | Backend · JUnit |
| CandidateIntegrationTest | unauthorizedProfilesCannotRegisterListOrReadCandidate(UserRole)[1] | ✅ passou | 537 ms | Backend · JUnit |
| CandidateIntegrationTest | unauthorizedProfilesCannotRegisterListOrReadCandidate(UserRole)[2] | ✅ passou | 533 ms | Backend · JUnit |
| CandidateServiceTest | activeParticipantIsReusedWithoutInvitation | ✅ passou | 1 ms | Backend · JUnit |
| CandidateServiceTest | cancelKeepsInviteWhenInactiveUserHasAnotherActiveCandidacyOrIsAlreadyActive | ✅ passou | 3 ms | Backend · JUnit |
| CandidateServiceTest | cancelSuspendsStartedPendingActivationAndInvalidatesInvite | ✅ passou | 1 ms | Backend · JUnit |
| CandidateServiceTest | cancelTrimsReasonAndInvalidatesInviteWhenNoOtherActiveCandidacy | ✅ passou | 1 ms | Backend · JUnit |
| CandidateServiceTest | cancelValidatesReasonAndRejectsConflicts | ✅ passou | 2 ms | Backend · JUnit |
| CandidateServiceTest | disabledAccountIsRejected | ✅ passou | 1 ms | Backend · JUnit |
| CandidateServiceTest | duplicateAccountInStudyIsRejectedBeforeReplacingCode | ✅ passou | 1 ms | Backend · JUnit |
| CandidateServiceTest | invalidNormalizedPhonesAreRejectedAndValidPhoneIsTrimmed | ✅ passou | 2 ms | Backend · JUnit |
| CandidateServiceTest | invitedParticipantAfterCancelledInviteIsReissuedCode | ✅ passou | 1 ms | Backend · JUnit |
| CandidateServiceTest | invitedParticipantGetsNewCode | ✅ passou | 1 ms | Backend · JUnit |
| CandidateServiceTest | listAndGetPreserveRepositoryOrderAndStudyScope | ✅ passou | 1 ms | Backend · JUnit |
| CandidateServiceTest | newEmailCreatesInactiveParticipantAndInvitation | ✅ passou | 1 ms | Backend · JUnit |
| CandidateServiceTest | outsideRecruitmentIsRejected | ✅ passou | 1 ms | Backend · JUnit |
| CandidateServiceTest | reissueRejectsCancelledCandidateAndSnapshotKeepsConsentStatus | ✅ passou | 1 ms | Backend · JUnit |
| CandidateServiceTest | staffEmailIsRejectedWithoutCandidate | ✅ passou | 1 ms | Backend · JUnit |
| Decisão de consentimento duplicada | concurrentDecisionsRecordExactlyOneAnswer_RF10 | ✅ passou | 382 ms | Backend · JUnit |
| Decisão de consentimento duplicada | secondDecisionIsRejectedAndKeepsTheFirstOne_RF10(ConsentDecision)[1] | ✅ passou | 389 ms | Backend · JUnit |
| Decisão de consentimento duplicada | secondDecisionIsRejectedAndKeepsTheFirstOne_RF10(ConsentDecision)[2] | ✅ passou | 388 ms | Backend · JUnit |
| Decisão fora do estado esperado | cancelledCandidacyCannotBeDecided_RF08_RF10 | ✅ passou | 461 ms | Backend · JUnit |
| Decisão fora do estado esperado | candidateWithoutCompletedEligibilityCannotDecide_RF09_RF10 | ✅ passou | 455 ms | Backend · JUnit |
| Decisão fora do estado esperado | decisionOutsideRecruitmentIsRejected_RF10 | ✅ passou | 380 ms | Backend · JUnit |
| Decisão fora do estado esperado | onlyGrantedOrDeclinedAreAccepted_RF10 | ✅ passou | 376 ms | Backend · JUnit |
| DemoSeedIntegrationTest | acompanhamentoCobreDesfechosResultadosERetirada | ✅ passou | 365 ms | Backend · JUnit |
| DemoSeedIntegrationTest | ajustaDecisoesDeBancosCarregadosAntesDaT266 | ✅ passou | 52 ms | Backend · JUnit |
| DemoSeedIntegrationTest | apiLeCandidatosElegibilidadeEConsentimentoDoSeed | ✅ passou | 401 ms | Backend · JUnit |
| DemoSeedIntegrationTest | apiLeEstudosVisitasEHistoricoDoSeed | ✅ passou | 348 ms | Backend · JUnit |
| DemoSeedIntegrationTest | apiRecusaCandidatoDuplicadoDoSeed | ✅ passou | 349 ms | Backend · JUnit |
| DemoSeedIntegrationTest | apiTrataParticipanteDoSeedComoJaIncluido | ✅ passou | 352 ms | Backend · JUnit |
| DemoSeedIntegrationTest | candidatosCobremTodasAsSituacoesDeRecrutamento | ✅ passou | 50 ms | Backend · JUnit |
| DemoSeedIntegrationTest | conviteComCodigoConhecidoPermitePrimeiroAcesso | ✅ passou | 63 ms | Backend · JUnit |
| DemoSeedIntegrationTest | coordenadorVeAceiteRecusaEConvitesNaSituacaoDaApi | ✅ passou | 404 ms | Backend · JUnit |
| DemoSeedIntegrationTest | criaUmEstudoEmCadaEstadoComHistoricoCoerente | ✅ passou | 49 ms | Backend · JUnit |
| DemoSeedIntegrationTest | estadosDoEstudoSaoCoerentesComCriteriosECandidatos | ✅ passou | 66 ms | Backend · JUnit |
| DemoSeedIntegrationTest | estudoCanceladoPodeSerRestauradoPelaApi | ✅ passou | 366 ms | Backend · JUnit |
| DemoSeedIntegrationTest | estudoDeUltimaVagaTemUmaVagaEDoisCandidatosProntos | ✅ passou | 57 ms | Backend · JUnit |
| DemoSeedIntegrationTest | estudoEmPlanejamentoPodeAbrirRecrutamentoPelaApi | ✅ passou | 342 ms | Backend · JUnit |
| DemoSeedIntegrationTest | naoSobrescreveEstudoQueJaTemCriterios | ✅ passou | 55 ms | Backend · JUnit |
| DemoSeedIntegrationTest | participanteDemoVeEstudosVisitasEConviteNoAplicativo | ✅ passou | 390 ms | Backend · JUnit |
| DemoSeedIntegrationTest | participantesRespeitamAsRegrasDeInclusao | ✅ passou | 56 ms | Backend · JUnit |
| DemoSeedIntegrationTest | rodarDeNovoNaoDuplicaDados | ✅ passou | 56 ms | Backend · JUnit |
| DemoSeedIntegrationTest | rodarDeNovoRenovaOCodigoAindaNaoUsado | ✅ passou | 39 ms | Backend · JUnit |
| DemoSeedIntegrationTest | semAsContasDeDemonstracaoFalhaSemGravarEstudos | ✅ passou | 26 ms | Backend · JUnit |
| DemoSeedIntegrationTest | semORecrutamentoFalhaSemGravarAcompanhamento | ✅ passou | 34 ms | Backend · JUnit |
| DemoSeedIntegrationTest | semOsEstudosDeDemonstracaoFalhaSemGravarRecrutamento | ✅ passou | 24 ms | Backend · JUnit |
| EligibilityConcurrencyIntegrationTest | evaluationReadsCriterionCommittedWhileWaitingAndRemainsPending | ✅ passou | 336 ms | Backend · JUnit |
| EligibilityConcurrencyIntegrationTest | evaluationWaitsForConcurrentInclusionAndPreservesPreviousEvaluation | ✅ passou | 330 ms | Backend · JUnit |
| EligibilityEvaluationIntegrationTest | anonymousRequestsAreUnauthorized | ✅ passou | 326 ms | Backend · JUnit |
| EligibilityEvaluationIntegrationTest | beforeFirstEvaluationReturnsPendingWithNoAnswersOrTimestamp | ✅ passou | 303 ms | Backend · JUnit |
| EligibilityEvaluationIntegrationTest | cancelledCandidateCannotBeEvaluatedAndPreservesStoredEvaluation | ✅ passou | 355 ms | Backend · JUnit |
| EligibilityEvaluationIntegrationTest | completeEvaluationPersistsResultAndAuthenticatedAuthor(boolean, boolean, boolean, boolean, EligibilityStatus)[1] | ✅ passou | 314 ms | Backend · JUnit |
| EligibilityEvaluationIntegrationTest | completeEvaluationPersistsResultAndAuthenticatedAuthor(boolean, boolean, boolean, boolean, EligibilityStatus)[2] | ✅ passou | 312 ms | Backend · JUnit |
| EligibilityEvaluationIntegrationTest | completeEvaluationPersistsResultAndAuthenticatedAuthor(boolean, boolean, boolean, boolean, EligibilityStatus)[3] | ✅ passou | 310 ms | Backend · JUnit |
| EligibilityEvaluationIntegrationTest | completeEvaluationPersistsResultAndAuthenticatedAuthor(boolean, boolean, boolean, boolean, EligibilityStatus)[4] | ✅ passou | 315 ms | Backend · JUnit |
| EligibilityEvaluationIntegrationTest | completeEvaluationPersistsResultAndAuthenticatedAuthor(boolean, boolean, boolean, boolean, EligibilityStatus)[5] | ✅ passou | 309 ms | Backend · JUnit |
| EligibilityEvaluationIntegrationTest | criterionFromAnotherStudyIsRejectedWithoutReplacingExistingAnswers | ✅ passou | 313 ms | Backend · JUnit |
| EligibilityEvaluationIntegrationTest | everyMissingCriterionKeepsPendingEvenWhenOtherAnswersFail(int)[1] | ✅ passou | 305 ms | Backend · JUnit |
| EligibilityEvaluationIntegrationTest | everyMissingCriterionKeepsPendingEvenWhenOtherAnswersFail(int)[2] | ✅ passou | 304 ms | Backend · JUnit |
| EligibilityEvaluationIntegrationTest | everyMissingCriterionKeepsPendingEvenWhenOtherAnswersFail(int)[3] | ✅ passou | 307 ms | Backend · JUnit |
| EligibilityEvaluationIntegrationTest | everyMissingCriterionKeepsPendingEvenWhenOtherAnswersFail(int)[4] | ✅ passou | 305 ms | Backend · JUnit |
| EligibilityEvaluationIntegrationTest | firstAnswerPreventsAddingMoreCriteriaToStudyProtocol | ✅ passou | 383 ms | Backend · JUnit |
| EligibilityEvaluationIntegrationTest | includedCandidateCannotBeReevaluatedAndKeepsItsStoredEvaluation | ✅ passou | 315 ms | Backend · JUnit |
| EligibilityEvaluationIntegrationTest | invalidPayloadPreservesPreviouslyStoredEvaluation(String)[1] | ✅ passou | 317 ms | Backend · JUnit |
| EligibilityEvaluationIntegrationTest | invalidPayloadPreservesPreviouslyStoredEvaluation(String)[10] | ✅ passou | 314 ms | Backend · JUnit |
| EligibilityEvaluationIntegrationTest | invalidPayloadPreservesPreviouslyStoredEvaluation(String)[11] | ✅ passou | 315 ms | Backend · JUnit |
| EligibilityEvaluationIntegrationTest | invalidPayloadPreservesPreviouslyStoredEvaluation(String)[2] | ✅ passou | 312 ms | Backend · JUnit |
| EligibilityEvaluationIntegrationTest | invalidPayloadPreservesPreviouslyStoredEvaluation(String)[3] | ✅ passou | 314 ms | Backend · JUnit |
| EligibilityEvaluationIntegrationTest | invalidPayloadPreservesPreviouslyStoredEvaluation(String)[4] | ✅ passou | 315 ms | Backend · JUnit |
| EligibilityEvaluationIntegrationTest | invalidPayloadPreservesPreviouslyStoredEvaluation(String)[5] | ✅ passou | 313 ms | Backend · JUnit |
| EligibilityEvaluationIntegrationTest | invalidPayloadPreservesPreviouslyStoredEvaluation(String)[6] | ✅ passou | 312 ms | Backend · JUnit |
| EligibilityEvaluationIntegrationTest | invalidPayloadPreservesPreviouslyStoredEvaluation(String)[7] | ✅ passou | 313 ms | Backend · JUnit |
| EligibilityEvaluationIntegrationTest | invalidPayloadPreservesPreviouslyStoredEvaluation(String)[8] | ✅ passou | 315 ms | Backend · JUnit |
| EligibilityEvaluationIntegrationTest | invalidPayloadPreservesPreviouslyStoredEvaluation(String)[9] | ✅ passou | 316 ms | Backend · JUnit |
| EligibilityEvaluationIntegrationTest | missingResourcesOrCandidateOutsideRouteReturnNotFound(String)[1] | ✅ passou | 308 ms | Backend · JUnit |
| EligibilityEvaluationIntegrationTest | missingResourcesOrCandidateOutsideRouteReturnNotFound(String)[2] | ✅ passou | 310 ms | Backend · JUnit |
| EligibilityEvaluationIntegrationTest | missingResourcesOrCandidateOutsideRouteReturnNotFound(String)[3] | ✅ passou | 311 ms | Backend · JUnit |
| EligibilityEvaluationIntegrationTest | onlyCoordinatorCanReadAndWriteEligibility(UserRole)[1] | ✅ passou | 376 ms | Backend · JUnit |
| EligibilityEvaluationIntegrationTest | onlyCoordinatorCanReadAndWriteEligibility(UserRole)[2] | ✅ passou | 449 ms | Backend · JUnit |
| EligibilityEvaluationIntegrationTest | onlyCoordinatorCanReadAndWriteEligibility(UserRole)[3] | ✅ passou | 453 ms | Backend · JUnit |
| EligibilityEvaluationIntegrationTest | replacementRemovesOmittedAnswersAndUpdatesAuthorAndTimestamp | ✅ passou | 469 ms | Backend · JUnit |
| EligibilityEvaluationIntegrationTest | singleCriterionStudyCanBeEvaluated(CriterionType, boolean, EligibilityStatus)[1] | ✅ passou | 316 ms | Backend · JUnit |
| EligibilityEvaluationIntegrationTest | singleCriterionStudyCanBeEvaluated(CriterionType, boolean, EligibilityStatus)[2] | ✅ passou | 312 ms | Backend · JUnit |
| EligibilityEvaluationIntegrationTest | singleCriterionStudyCanBeEvaluated(CriterionType, boolean, EligibilityStatus)[3] | ✅ passou | 311 ms | Backend · JUnit |
| EligibilityEvaluationIntegrationTest | singleCriterionStudyCanBeEvaluated(CriterionType, boolean, EligibilityStatus)[4] | ✅ passou | 311 ms | Backend · JUnit |
| EligibilityEvaluationIntegrationTest | studyWithoutCriteriaCannotBeEvaluated | ✅ passou | 382 ms | Backend · JUnit |
| EligibilityEvaluationIntegrationTest | swaggerExposesBothOperationsAndRequiresAtLeastOneAnswer | ✅ passou | 919 ms | Backend · JUnit |
| EligibilityEvaluationServiceTest | anyMissingCriterionKeepsPendingEvenWithAnAlreadyFailingAnswer(int)[1] | ✅ passou | 2 ms | Backend · JUnit |
| EligibilityEvaluationServiceTest | anyMissingCriterionKeepsPendingEvenWithAnAlreadyFailingAnswer(int)[2] | ✅ passou | 1 ms | Backend · JUnit |
| EligibilityEvaluationServiceTest | anyMissingCriterionKeepsPendingEvenWithAnAlreadyFailingAnswer(int)[3] | ✅ passou | 1 ms | Backend · JUnit |
| EligibilityEvaluationServiceTest | anyMissingCriterionKeepsPendingEvenWithAnAlreadyFailingAnswer(int)[4] | ✅ passou | 2 ms | Backend · JUnit |
| EligibilityEvaluationServiceTest | cancelledCandidateCannotBeEvaluated | ✅ passou | 1 ms | Backend · JUnit |
| EligibilityEvaluationServiceTest | completeEvaluationUsesInclusionAndExclusionRules(boolean, boolean, EligibilityStatus)[1] | ✅ passou | 8 ms | Backend · JUnit |
| EligibilityEvaluationServiceTest | completeEvaluationUsesInclusionAndExclusionRules(boolean, boolean, EligibilityStatus)[2] | ✅ passou | 2 ms | Backend · JUnit |
| EligibilityEvaluationServiceTest | completeEvaluationUsesInclusionAndExclusionRules(boolean, boolean, EligibilityStatus)[3] | ✅ passou | 1 ms | Backend · JUnit |
| EligibilityEvaluationServiceTest | completeEvaluationUsesInclusionAndExclusionRules(boolean, boolean, EligibilityStatus)[4] | ✅ passou | 1 ms | Backend · JUnit |
| EligibilityEvaluationServiceTest | getBeforeFirstEvaluationReturnsPendingWithoutTimestamp | ✅ passou | 1 ms | Backend · JUnit |
| EligibilityEvaluationServiceTest | getReturnsStoredAnswersStatusAndTimestamp | ✅ passou | 86 ms | Backend · JUnit |
| EligibilityEvaluationServiceTest | includedCandidateCannotBeReevaluated | ✅ passou | 1 ms | Backend · JUnit |
| EligibilityEvaluationServiceTest | invalidAnswersDoNotReplaceResponsesOrChangeResult(List)[1] | ✅ passou | 2 ms | Backend · JUnit |
| EligibilityEvaluationServiceTest | invalidAnswersDoNotReplaceResponsesOrChangeResult(List)[2] | ✅ passou | 1 ms | Backend · JUnit |
| EligibilityEvaluationServiceTest | invalidAnswersDoNotReplaceResponsesOrChangeResult(List)[3] | ✅ passou | 2 ms | Backend · JUnit |
| EligibilityEvaluationServiceTest | invalidAnswersDoNotReplaceResponsesOrChangeResult(List)[4] | ✅ passou | 1 ms | Backend · JUnit |
| EligibilityEvaluationServiceTest | invalidAnswersDoNotReplaceResponsesOrChangeResult(List)[5] | ✅ passou | 1 ms | Backend · JUnit |
| EligibilityEvaluationServiceTest | invalidAnswersDoNotReplaceResponsesOrChangeResult(List)[6] | ✅ passou | 1 ms | Backend · JUnit |
| EligibilityEvaluationServiceTest | invalidAnswersDoNotReplaceResponsesOrChangeResult(List)[7] | ✅ passou | 1 ms | Backend · JUnit |
| EligibilityEvaluationServiceTest | missingCandidateIsNotFoundForGetAndPut(boolean)[1] | ✅ passou | 2 ms | Backend · JUnit |
| EligibilityEvaluationServiceTest | missingCandidateIsNotFoundForGetAndPut(boolean)[2] | ✅ passou | 2 ms | Backend · JUnit |
| EligibilityEvaluationServiceTest | missingStudyIsRejectedBeforeReadingCandidate(boolean)[1] | ✅ passou | 2 ms | Backend · JUnit |
| EligibilityEvaluationServiceTest | missingStudyIsRejectedBeforeReadingCandidate(boolean)[2] | ✅ passou | 2 ms | Backend · JUnit |
| EligibilityEvaluationServiceTest | noCriteriaRejectsEvaluationWithoutPersistence | ✅ passou | 1 ms | Backend · JUnit |
| EligibilityEvaluationServiceTest | singleCriterionIsEvaluatedAccordingToItsType(CriterionType, boolean, EligibilityStatus)[1] | ✅ passou | 3 ms | Backend · JUnit |
| EligibilityEvaluationServiceTest | singleCriterionIsEvaluatedAccordingToItsType(CriterionType, boolean, EligibilityStatus)[2] | ✅ passou | 1 ms | Backend · JUnit |
| EligibilityEvaluationServiceTest | singleCriterionIsEvaluatedAccordingToItsType(CriterionType, boolean, EligibilityStatus)[3] | ✅ passou | 1 ms | Backend · JUnit |
| EligibilityEvaluationServiceTest | singleCriterionIsEvaluatedAccordingToItsType(CriterionType, boolean, EligibilityStatus)[4] | ✅ passou | 1 ms | Backend · JUnit |
| EligibilityEvaluationServiceTest | unidentifiedAuthorCannotCausePersistence | ✅ passou | 2 ms | Backend · JUnit |
| Inclusão sem aceite (GRANTED) | candidateDecisionInTheAppEnablesInclusionByCoordinator_RF10_RF11 | ✅ passou | 463 ms | Backend · JUnit |
| Inclusão sem aceite (GRANTED) | declinedConsentBlocksInclusion_RF11 | ✅ passou | 459 ms | Backend · JUnit |
| Inclusão sem aceite (GRANTED) | pendingConsentBlocksInclusion_RF11 | ✅ passou | 384 ms | Backend · JUnit |
| IntegratedStudyReadinessTest | checksCriteriaThroughCriterionService | ✅ passou | 18 ms | Backend · JUnit |
| IntegratedStudyReadinessTest | executionReadinessRequiresAtLeastOneActiveParticipant | ✅ passou | 1 ms | Backend · JUnit |
| JwtServiceTest | issuedTokenCarriesIssuerSubjectUserIdAndRole_CA02_1 | ✅ passou | 1 ms | Backend · JUnit |
| JwtServiceTest | issuedTokenExpiresAfterConfiguredSeconds | ✅ passou | 0 ms | Backend · JUnit |
| JwtServiceTest | nonPositiveExpirationIsRejected(long)[1] | ✅ passou | 2 ms | Backend · JUnit |
| JwtServiceTest | nonPositiveExpirationIsRejected(long)[2] | ✅ passou | 0 ms | Backend · JUnit |
| JwtServiceTest | tamperedPayloadIsRejectedByDecoder_CA02_5 | ✅ passou | 1 ms | Backend · JUnit |
| JwtServiceTest | tokenSignedWithAnotherSecretIsRejected_CA02_5 | ✅ passou | 2 ms | Backend · JUnit |
| MonitoringControllerTest | getDashboardMapsInvalidStudyIdAndNotFoundToProblemDetail | ✅ passou | 5 ms | Backend · JUnit |
| MonitoringControllerTest | getDashboardRejectsNonNumericStudyIdBeforeCallingService | ✅ passou | 2 ms | Backend · JUnit |
| MonitoringControllerTest | getDashboardWithoutStudyIdOmitsStudyIdAndSerializesFullNestedMetrics | ✅ passou | 11 ms | Backend · JUnit |
| MonitoringControllerTest | getDashboardWithStudyIdForwardsParameterAndSerializesStudyId | ✅ passou | 3 ms | Backend · JUnit |
| MonitoringDashboardIntegrationTest | aggregatesRealMetricsAcrossStudiesAndSupportsStudyFilter | ✅ passou | 1,36 s | Backend · JUnit |
| MonitoringDashboardIntegrationTest | emptyDatabaseReturnsValidZerosAndEmptyStudiesList | ✅ passou | 757 ms | Backend · JUnit |
| MonitoringDashboardIntegrationTest | emptyDatabaseWithStudyFilterReturnsNotFoundAndFilteredEmptyStudyReturnsZeros | ✅ passou | 753 ms | Backend · JUnit |
| MonitoringDashboardIntegrationTest | enforcesCandidatePrecedenceCrossStudyDistinctActiveWithdrawnAndOverdueMicrosecondBoundary | ✅ passou | 977 ms | Backend · JUnit |
| MonitoringDashboardIntegrationTest | rejectsInvalidFiltersAndUnknownStudiesWhileEnforcingRoles | ✅ passou | 765 ms | Backend · JUnit |
| MonitoringDashboardIntegrationTest | repositoryTimeWindowsApplyHalfOpenIntervalsForParticipantsAndVisits | ✅ passou | 924 ms | Backend · JUnit |
| MonitoringDashboardIntegrationTest | swaggerOpenApiExposesMonitoringDashboardEndpoint | ✅ passou | 1,47 s | Backend · JUnit |
| MonitoringServiceTest | emptyDatabaseReturnsValidZerosWithoutRunningAggregations | ✅ passou | 1 ms | Backend · JUnit |
| MonitoringServiceTest | filteredDashboardSetsStudyIdAndReturnsSingleStudyMetrics | ✅ passou | 1 ms | Backend · JUnit |
| MonitoringServiceTest | nonPositiveStudyIdThrowsInvalidMonitoringFilterException | ✅ passou | 1 ms | Backend · JUnit |
| MonitoringServiceTest | preservesGlobalDistinctCountsAndZeroDefaultsForStudiesWithoutRecords | ✅ passou | 1 ms | Backend · JUnit |
| MonitoringServiceTest | studyCountsAndMonitoringRecordsHandleNullCollectionsAndAllStatuses | ✅ passou | 2 ms | Backend · JUnit |
| MonitoringServiceTest | studyReportConvertsFortalezaDatesToUtcBoundsAndSupportsOpenEndedRanges | ✅ passou | 2 ms | Backend · JUnit |
| MonitoringServiceTest | studyReportValidatesStudyIdInvertedPeriodAndMissingStudy | ✅ passou | 2 ms | Backend · JUnit |
| MonitoringServiceTest | studyReportWithoutDatesReusesUnboundedAggregations | ✅ passou | 28 ms | Backend · JUnit |
| MonitoringServiceTest | summaryDistinctPeopleUsesRepositoryGlobalValueInsteadOfSummingStudies | ✅ passou | 2 ms | Backend · JUnit |
| MonitoringServiceTest | unknownStudyIdThrowsResourceNotFoundException | ✅ passou | 1 ms | Backend · JUnit |
| ParticipantConcurrencyIntegrationTest | competingForLastPlaceOrSameCandidateCreatesExactlyOneParticipant(boolean)[1] | ✅ passou | 831 ms | Backend · JUnit |
| ParticipantConcurrencyIntegrationTest | competingForLastPlaceOrSameCandidateCreatesExactlyOneParticipant(boolean)[2] | ✅ passou | 601 ms | Backend · JUnit |
| ParticipantConcurrencyIntegrationTest | inclusionReadsReducedCapacityAfterConcurrentStudyEditCommits | ✅ passou | 831 ms | Backend · JUnit |
| ParticipantConcurrencyIntegrationTest | inclusionUsesConsentCommittedWhileWaitingForTheStudyLock | ✅ passou | 852 ms | Backend · JUnit |
| ParticipantConcurrencyIntegrationTest | inclusionUsesEligibilityCommittedWhileWaitingForTheStudyLock | ✅ passou | 578 ms | Backend · JUnit |
| ParticipantConcurrencyIntegrationTest | inclusionWaitsForTransitionAndRejectsStudyThatStoppedRecruitment | ✅ passou | 597 ms | Backend · JUnit |
| ParticipantConcurrencyIntegrationTest | lockingOneStudyDoesNotBlockInclusionInAnotherStudy | ✅ passou | 829 ms | Backend · JUnit |
| ParticipantHistoryIntegrationTest | historyNeverMixesOtherParticipantsOfTheSameStudy | ✅ passou | 1,08 s | Backend · JUnit |
| ParticipantHistoryIntegrationTest | participantOfAnotherStudyOrMissingRecordsReturnNotFound | ✅ passou | 1,08 s | Backend · JUnit |
| ParticipantHistoryIntegrationTest | participantWithoutHistoryGetsEmptyVisitsThenSeesResultRecordedThroughTheApi | ✅ passou | 1,11 s | Backend · JUnit |
| ParticipantHistoryIntegrationTest | researcherAndCoordinatorReadWhileOtherProfilesAreRefused | ✅ passou | 1,08 s | Backend · JUnit |
| ParticipantHistoryIntegrationTest | returnsVisitsInChronologicalOrderWithOutcomesAndResultsInProtocolOrder | ✅ passou | 1,12 s | Backend · JUnit |
| ParticipantHistoryIntegrationTest | withdrawnParticipantShowsWithdrawalCancelledFutureVisitAndEarlierResults | ✅ passou | 1,09 s | Backend · JUnit |
| ParticipantIntegrationTest | absentOrDeclinedConsentReturnsConflictWithoutCreatingOrLockingAnything(ConsentDecision)[1] | ✅ passou | 733 ms | Backend · JUnit |
| ParticipantIntegrationTest | absentOrDeclinedConsentReturnsConflictWithoutCreatingOrLockingAnything(ConsentDecision)[2] | ✅ passou | 810 ms | Backend · JUnit |
| ParticipantIntegrationTest | anonymousRequestsAreUnauthorizedAndDoNotPersist | ✅ passou | 816 ms | Backend · JUnit |
| ParticipantIntegrationTest | cancelledCandidateCannotBeIncludedAndIncludedCandidateCannotBeCancelled | ✅ passou | 845 ms | Backend · JUnit |
| ParticipantIntegrationTest | candidateFromAnotherStudyAndMissingResourcesReturnNotFoundWithoutWrites | ✅ passou | 589 ms | Backend · JUnit |
| ParticipantIntegrationTest | duplicateInclusionDoesNotConsumeAnotherPlaceOrChangeAudit | ✅ passou | 571 ms | Backend · JUnit |
| ParticipantIntegrationTest | executionRequiresRealParticipantAndThenBlocksRegistrationInclusionConsentAndReevaluation | ✅ passou | 918 ms | Backend · JUnit |
| ParticipantIntegrationTest | failedInsertRollsBackAlreadyFlushedConsentLockAndLeavesPlaceAvailable | ✅ passou | 575 ms | Backend · JUnit |
| ParticipantIntegrationTest | includedCandidateCannotChangeConsentOrEligibilityDuringRecruitmentEither | ✅ passou | 655 ms | Backend · JUnit |
| ParticipantIntegrationTest | inclusionOutsideRecruitmentReturnsConflictWithoutPartialWrites(StudyStatus)[1] | ✅ passou | 560 ms | Backend · JUnit |
| ParticipantIntegrationTest | inclusionOutsideRecruitmentReturnsConflictWithoutPartialWrites(StudyStatus)[2] | ✅ passou | 810 ms | Backend · JUnit |
| ParticipantIntegrationTest | inclusionOutsideRecruitmentReturnsConflictWithoutPartialWrites(StudyStatus)[3] | ✅ passou | 816 ms | Backend · JUnit |
| ParticipantIntegrationTest | inclusionOutsideRecruitmentReturnsConflictWithoutPartialWrites(StudyStatus)[4] | ✅ passou | 572 ms | Backend · JUnit |
| ParticipantIntegrationTest | inclusionPersistsAuditAndReturnsContractPayloadAndUsableLocation | ✅ passou | 578 ms | Backend · JUnit |
| ParticipantIntegrationTest | incompleteOrNegativeEligibilityReturnsConflictAndPreservesAllRecords(EligibilityStatus)[1] | ✅ passou | 725 ms | Backend · JUnit |
| ParticipantIntegrationTest | incompleteOrNegativeEligibilityReturnsConflictAndPreservesAllRecords(EligibilityStatus)[2] | ✅ passou | 740 ms | Backend · JUnit |
| ParticipantIntegrationTest | lastPlaceCanBeFilledButNextCandidateIsRejectedWithoutLockingConsent | ✅ passou | 1,08 s | Backend · JUnit |
| ParticipantIntegrationTest | limitCanEqualIncludedCountButCannotBeReducedBelowIt(int)[1] | ✅ passou | 832 ms | Backend · JUnit |
| ParticipantIntegrationTest | limitCanEqualIncludedCountButCannotBeReducedBelowIt(int)[2] | ✅ passou | 830 ms | Backend · JUnit |
| ParticipantIntegrationTest | limitCanEqualIncludedCountButCannotBeReducedBelowIt(int)[3] | ✅ passou | 828 ms | Backend · JUnit |
| ParticipantIntegrationTest | listsAreIsolatedByStudyAndEmptyStudyReturnsEmptyArray | ✅ passou | 847 ms | Backend · JUnit |
| ParticipantIntegrationTest | roleMatrixChecksAllRoutesAndDeniedInclusionDoesNotPersist(UserRole)[1] | ✅ passou | 962 ms | Backend · JUnit |
| ParticipantIntegrationTest | roleMatrixChecksAllRoutesAndDeniedInclusionDoesNotPersist(UserRole)[2] | ✅ passou | 955 ms | Backend · JUnit |
| ParticipantIntegrationTest | roleMatrixChecksAllRoutesAndDeniedInclusionDoesNotPersist(UserRole)[3] | ✅ passou | 964 ms | Backend · JUnit |
| ParticipantIntegrationTest | swaggerDocumentsAllParticipantOperationsAndResponseSchema | ✅ passou | 583 ms | Backend · JUnit |
| ParticipantQueryServiceTest | delegatesInclusionTotalActiveCountAndAccountListing | ✅ passou | 32 ms | Backend · JUnit |
| ParticipantSelfControllerTest | getStudiesExposesWithdrawalRequestWithoutResolvedByUserIdAndOmitsWhenAbsent | ✅ passou | 7 ms | Backend · JUnit |
| ParticipantSelfControllerTest | postVisitConfirmationSerializesPresenceAndMapsConflicts | ✅ passou | 8 ms | Backend · JUnit |
| ParticipantSelfControllerTest | postVisitRescheduleRequestForwardsSuggestedDateAndMapsErrors | ✅ passou | 5 ms | Backend · JUnit |
| ParticipantSelfControllerTest | postWithdrawalRequestAcceptsAbsentBodyAndOmitsNullFields | ✅ passou | 5 ms | Backend · JUnit |
| ParticipantSelfControllerTest | postWithdrawalRequestForwardsReasonAndRejectsMalformedJson | ✅ passou | 12 ms | Backend · JUnit |
| ParticipantSelfControllerTest | postWithdrawalRequestMapsConflictCodesValidationAndNotFound(String)[1] | ✅ passou | 3 ms | Backend · JUnit |
| ParticipantSelfControllerTest | postWithdrawalRequestMapsConflictCodesValidationAndNotFound(String)[2] | ✅ passou | 3 ms | Backend · JUnit |
| ParticipantSelfControllerTest | postWithdrawalRequestMapsConflictCodesValidationAndNotFound(String)[3] | ✅ passou | 3 ms | Backend · JUnit |
| ParticipantSelfControllerTest | postWithdrawalRequestMapsInvalidReasonAndNotFoundToProblemDetail | ✅ passou | 4 ms | Backend · JUnit |
| ParticipantSelfControllerTest | postWithdrawalRequestRejectsNonNumericParticipantIdBeforeCallingService | ✅ passou | 2 ms | Backend · JUnit |
| ParticipantSelfIntegrationTest | accountWithCandidacyButNoInclusionGetsEmptyLists | ✅ passou | 624 ms | Backend · JUnit |
| ParticipantSelfIntegrationTest | historyHasDoneAbsentAndCancelledMostRecentFirstAcrossStudies | ✅ passou | 624 ms | Backend · JUnit |
| ParticipantSelfIntegrationTest | participantSeesOwnActiveAndWithdrawnStudiesMostRecentInclusionFirst | ✅ passou | 647 ms | Backend · JUnit |
| ParticipantSelfIntegrationTest | requestsWithoutTokenAreUnauthorized | ✅ passou | 612 ms | Backend · JUnit |
| ParticipantSelfIntegrationTest | staffProfilesAreForbiddenOnParticipantRoutes(UserRole)[1] | ✅ passou | 760 ms | Backend · JUnit |
| ParticipantSelfIntegrationTest | staffProfilesAreForbiddenOnParticipantRoutes(UserRole)[2] | ✅ passou | 687 ms | Backend · JUnit |
| ParticipantSelfIntegrationTest | staffProfilesAreForbiddenOnParticipantRoutes(UserRole)[3] | ✅ passou | 761 ms | Backend · JUnit |
| ParticipantSelfIntegrationTest | studyWithoutPlannedVisitsReturnsEmptyArrayAndPreservesAccountIsolation | ✅ passou | 634 ms | Backend · JUnit |
| ParticipantSelfIntegrationTest | twoParticipantsOfTheSameStudyNeverSeeEachOthersStudiesOrVisits | ✅ passou | 639 ms | Backend · JUnit |
| ParticipantSelfIntegrationTest | upcomingVisitsComeSoonestFirstIncludingOverdueOnesWithoutOutcome | ✅ passou | 629 ms | Backend · JUnit |
| ParticipantSelfIntegrationTest | visitQueryByParticipationsReturnsOnlyRequestedOnesAndNothingForEmptySet | ✅ passou | 613 ms | Backend · JUnit |
| ParticipantSelfServiceTest | accountWithoutInclusionNeverQueriesVisitsOrStudies | ✅ passou | 2 ms | Backend · JUnit |
| ParticipantSelfServiceTest | responseShowsCancellationReasonOnlyForCancelledVisitsAndHidesStaffNotes | ✅ passou | 2 ms | Backend · JUnit |
| ParticipantSelfServiceTest | rf19ActionsResolveOwnedVisitScopeDelegateAndRejectUnownedVisit | ✅ passou | 2 ms | Backend · JUnit |
| ParticipantSelfServiceTest | studiesAttachLatestWithdrawalRequestInBatchAndDelegateVoluntaryWithdrawal | ✅ passou | 3 ms | Backend · JUnit |
| ParticipantSelfServiceTest | studiesCachePlannedVisitsPerStudyAndNormalizeNullToEmptyList | ✅ passou | 2 ms | Backend · JUnit |
| ParticipantSelfServiceTest | studiesComeFromTokenAccountAndLookUpEachResponsibleOnce | ✅ passou | 3 ms | Backend · JUnit |
| ParticipantSelfServiceTest | visitsSplitScheduledFromOutcomesAndOrderHistoryMostRecentFirstWithIdTieBreak | ✅ passou | 69 ms | Backend · JUnit |
| ParticipantServiceTest | candidateOutsideStudyStopsWithoutPersistence | ✅ passou | 1 ms | Backend · JUnit |
| ParticipantServiceTest | emptyStudyReturnsEmptyListWithoutLoadingCandidates | ✅ passou | 1 ms | Backend · JUnit |
| ParticipantServiceTest | failureWhileCancellingVisitsLeavesParticipantActiveAndUnsaved | ✅ passou | 2 ms | Backend · JUnit |
| ParticipantServiceTest | includesLastAvailablePlaceAndRecordsAuthenticatedAuthorAndFixedTime | ✅ passou | 1 ms | Backend · JUnit |
| ParticipantServiceTest | individualLookupRespectsStudyAndReturnsCandidateName | ✅ passou | 2 ms | Backend · JUnit |
| ParticipantServiceTest | listPreservesParticipantOrderAndLoadsCandidateNamesInOneCall | ✅ passou | 2 ms | Backend · JUnit |
| ParticipantServiceTest | missingAuthenticatedActorPreventsLockingConsentAndPersistence | ✅ passou | 1 ms | Backend · JUnit |
| ParticipantServiceTest | missingOrDeclinedConsentPreventsSavingParticipant | ✅ passou | 1 ms | Backend · JUnit |
| ParticipantServiceTest | participantRejectsSecondWithdrawalAndInvalidDataAtDomainLevel | ✅ passou | 2 ms | Backend · JUnit |
| ParticipantServiceTest | readOnlyStudyTakesPrecedenceOverAlreadyWithdrawnParticipant | ✅ passou | 1 ms | Backend · JUnit |
| ParticipantServiceTest | refusesFullOrAlreadyExceededCapacity(long)[1] | ✅ passou | 9 ms | Backend · JUnit |
| ParticipantServiceTest | refusesFullOrAlreadyExceededCapacity(long)[2] | ✅ passou | 2 ms | Backend · JUnit |
| ParticipantServiceTest | rejectsCancelledCandidateBeforeOtherInclusionChecks | ✅ passou | 2 ms | Backend · JUnit |
| ParticipantServiceTest | rejectsCandidateWithoutCompletePositiveEligibility(EligibilityStatus)[1] | ✅ passou | 1 ms | Backend · JUnit |
| ParticipantServiceTest | rejectsCandidateWithoutCompletePositiveEligibility(EligibilityStatus)[2] | ✅ passou | 1 ms | Backend · JUnit |
| ParticipantServiceTest | rejectsDuplicateBeforeLockingConsentOrSaving | ✅ passou | 2 ms | Backend · JUnit |
| ParticipantServiceTest | rejectsStudyOutsideRecruitmentBeforeAnyWrite(StudyStatus)[1] | ✅ passou | 1 ms | Backend · JUnit |
| ParticipantServiceTest | rejectsStudyOutsideRecruitmentBeforeAnyWrite(StudyStatus)[2] | ✅ passou | 1 ms | Backend · JUnit |
| ParticipantServiceTest | rejectsStudyOutsideRecruitmentBeforeAnyWrite(StudyStatus)[3] | ✅ passou | 1 ms | Backend · JUnit |
| ParticipantServiceTest | rejectsStudyOutsideRecruitmentBeforeAnyWrite(StudyStatus)[4] | ✅ passou | 1 ms | Backend · JUnit |
| ParticipantServiceTest | secondWithdrawalIsRejectedWithoutCancellingAgainOrChangingAudit | ✅ passou | 1 ms | Backend · JUnit |
| ParticipantServiceTest | unknownParticipantOrOtherStudyReturnsNotFoundWithoutCandidateLookup | ✅ passou | 2 ms | Backend · JUnit |
| ParticipantServiceTest | unknownStudyStopsBeforeCandidateLookup | ✅ passou | 1 ms | Backend · JUnit |
| ParticipantServiceTest | withdrawalAcceptsReasonWithExactlyFiveHundredCharactersAfterTrim | ✅ passou | 1 ms | Backend · JUnit |
| ParticipantServiceTest | withdrawalInReadOnlyStudyIsRejectedWithoutCancellingOrSaving(StudyStatus)[1] | ✅ passou | 1 ms | Backend · JUnit |
| ParticipantServiceTest | withdrawalInReadOnlyStudyIsRejectedWithoutCancellingOrSaving(StudyStatus)[2] | ✅ passou | 1 ms | Backend · JUnit |
| ParticipantServiceTest | withdrawalInUnknownStudyStopsBeforeLockingParticipant | ✅ passou | 1 ms | Backend · JUnit |
| ParticipantServiceTest | withdrawalIsAllowedDuringRecruitmentAndKeepsZeroCancelledVisits | ✅ passou | 1 ms | Backend · JUnit |
| ParticipantServiceTest | withdrawalLocksStudyThenParticipantCancelsFutureVisitsAndRecordsAudit | ✅ passou | 2 ms | Backend · JUnit |
| ParticipantServiceTest | withdrawalOfParticipantOutsideStudyReturnsNotFoundWithoutWriting | ✅ passou | 1 ms | Backend · JUnit |
| ParticipantServiceTest | withdrawalRejectsMissingOrBlankReasonBeforeAnyLock(String)[1] | ✅ passou | 2 ms | Backend · JUnit |
| ParticipantServiceTest | withdrawalRejectsMissingOrBlankReasonBeforeAnyLock(String)[2] | ✅ passou | 1 ms | Backend · JUnit |
| ParticipantServiceTest | withdrawalRejectsMissingOrBlankReasonBeforeAnyLock(String)[3] | ✅ passou | 1 ms | Backend · JUnit |
| ParticipantServiceTest | withdrawalRejectsMissingOrBlankReasonBeforeAnyLock(String)[4] | ✅ passou | 1 ms | Backend · JUnit |
| ParticipantServiceTest | withdrawalRejectsReasonLongerThanFiveHundredCharactersBeforeAnyLock | ✅ passou | 1 ms | Backend · JUnit |
| ParticipantWithdrawalIntegrationTest | afterWithdrawalVisitsShowCancellationAndNewScheduleIsRejected | ✅ passou | 600 ms | Backend · JUnit |
| ParticipantWithdrawalIntegrationTest | closedOrCancelledStudyRejectsWithdrawal(StudyStatus)[1] | ✅ passou | 566 ms | Backend · JUnit |
| ParticipantWithdrawalIntegrationTest | closedOrCancelledStudyRejectsWithdrawal(StudyStatus)[2] | ✅ passou | 575 ms | Backend · JUnit |
| ParticipantWithdrawalIntegrationTest | concurrentScheduleAndWithdrawalNeverLeaveFutureVisitScheduled | ✅ passou | 583 ms | Backend · JUnit |
| ParticipantWithdrawalIntegrationTest | executionIsBlockedWithOnlyWithdrawnParticipantsAndAllowedOnceAnActiveParticipantExists | ✅ passou | 819 ms | Backend · JUnit |
| ParticipantWithdrawalIntegrationTest | failureWhileCancellingFutureVisitsRollsBackWithdrawal | ✅ passou | 584 ms | Backend · JUnit |
| ParticipantWithdrawalIntegrationTest | failureWhileSavingWithdrawalRollsBackVisitCancellation | ✅ passou | 576 ms | Backend · JUnit |
| ParticipantWithdrawalIntegrationTest | invalidReasonReturnsBadRequestWithoutAnyChange(String)[1] | ✅ passou | 583 ms | Backend · JUnit |
| ParticipantWithdrawalIntegrationTest | invalidReasonReturnsBadRequestWithoutAnyChange(String)[2] | ✅ passou | 570 ms | Backend · JUnit |
| ParticipantWithdrawalIntegrationTest | invalidReasonReturnsBadRequestWithoutAnyChange(String)[3] | ✅ passou | 565 ms | Backend · JUnit |
| ParticipantWithdrawalIntegrationTest | invalidReasonReturnsBadRequestWithoutAnyChange(String)[4] | ✅ passou | 570 ms | Backend · JUnit |
| ParticipantWithdrawalIntegrationTest | invalidReasonReturnsBadRequestWithoutAnyChange(String)[5] | ✅ passou | 573 ms | Backend · JUnit |
| ParticipantWithdrawalIntegrationTest | onlyCoordinatorCanWithdraw | ✅ passou | 710 ms | Backend · JUnit |
| ParticipantWithdrawalIntegrationTest | participantOutsideStudyOrUnknownStudyReturnsNotFound | ✅ passou | 579 ms | Backend · JUnit |
| ParticipantWithdrawalIntegrationTest | secondWithdrawalReturnsConflictAndKeepsFirstRecord | ✅ passou | 573 ms | Backend · JUnit |
| ParticipantWithdrawalIntegrationTest | simultaneousWithdrawalsRecordOnlyOneAndCancelVisitsOnce | ✅ passou | 572 ms | Backend · JUnit |
| ParticipantWithdrawalIntegrationTest | visitCancellationOutsideWithdrawalTransactionIsRefused | ✅ passou | 571 ms | Backend · JUnit |
| ParticipantWithdrawalIntegrationTest | visitScheduledExactlyAtWithdrawalInstantIsNotFutureAndStaysScheduled | ✅ passou | 580 ms | Backend · JUnit |
| ParticipantWithdrawalIntegrationTest | withdrawalCancelsOnlyFutureScheduledVisitsAndRecordsAudit | ✅ passou | 583 ms | Backend · JUnit |
| ParticipantWithdrawalIntegrationTest | withdrawalCancelsOnlyVisitsOfTheWithdrawnParticipant | ✅ passou | 827 ms | Backend · JUnit |
| ParticipantWithdrawalIntegrationTest | withdrawnParticipantKeepsPlaceAndCannotBeIncludedAgain | ✅ passou | 1,08 s | Backend · JUnit |
| PasswordChangeServiceTest | firstAccessSetsPasswordClearsPendingFlagAndConsumesInvite | ✅ passou | 216 ms | Backend · JUnit |
| PasswordChangeServiceTest | firstAccessWhenPendingAccountWasSuspendedIsRejectedEvenWithNewInvite | ✅ passou | 73 ms | Backend · JUnit |
| PasswordChangeServiceTest | firstAccessWithConsumedInviteIsRejected | ✅ passou | 73 ms | Backend · JUnit |
| PasswordChangeServiceTest | firstAccessWithoutInviteIsRejectedWithoutActivatingOrChangingPassword | ✅ passou | 73 ms | Backend · JUnit |
| PasswordChangeServiceTest | missingOrDeactivatedUserThrowsInvalidCredentials | ✅ passou | 74 ms | Backend · JUnit |
| PasswordChangeServiceTest | passwordBoundaryLengthsAt8And72AreAccepted | ✅ passou | 577 ms | Backend · JUnit |
| PasswordChangeServiceTest | passwordOver72CharactersIsRejected | ✅ passou | 74 ms | Backend · JUnit |
| PasswordChangeServiceTest | regularUserChangesPasswordWhenCurrentPasswordMatches | ✅ passou | 290 ms | Backend · JUnit |
| PasswordChangeServiceTest | regularUserWithMissingOrWrongCurrentPasswordIsRejected(String)[1] | ✅ passou | 73 ms | Backend · JUnit |
| PasswordChangeServiceTest | regularUserWithMissingOrWrongCurrentPasswordIsRejected(String)[2] | ✅ passou | 74 ms | Backend · JUnit |
| PasswordChangeServiceTest | regularUserWithMissingOrWrongCurrentPasswordIsRejected(String)[3] | ✅ passou | 146 ms | Backend · JUnit |
| PasswordChangeServiceTest | regularUserWithMissingOrWrongCurrentPasswordIsRejected(String)[4] | ✅ passou | 145 ms | Backend · JUnit |
| PasswordChangeServiceTest | unicodePasswordWithin72CharactersUsesAllItsUtf8Bytes | ✅ passou | 289 ms | Backend · JUnit |
| PasswordChangeServiceTest | weakPasswordIsRejectedWithoutConsumingInviteOrChangingHash(String)[1] | ✅ passou | 73 ms | Backend · JUnit |
| PasswordChangeServiceTest | weakPasswordIsRejectedWithoutConsumingInviteOrChangingHash(String)[2] | ✅ passou | 73 ms | Backend · JUnit |
| PasswordChangeServiceTest | weakPasswordIsRejectedWithoutConsumingInviteOrChangingHash(String)[3] | ✅ passou | 73 ms | Backend · JUnit |
| PasswordChangeServiceTest | weakPasswordIsRejectedWithoutConsumingInviteOrChangingHash(String)[4] | ✅ passou | 73 ms | Backend · JUnit |
| PasswordChangeServiceTest | weakPasswordIsRejectedWithoutConsumingInviteOrChangingHash(String)[5] | ✅ passou | 73 ms | Backend · JUnit |
| PasswordChangeServiceTest | weakPasswordIsRejectedWithoutConsumingInviteOrChangingHash(String)[6] | ✅ passou | 77 ms | Backend · JUnit |
| PatientManagementIntegrationTest | archiveExpiredBlocksOldCodeAllowsReissueAndReregistrationAndSupportsTransitionToDeactivated | ✅ passou | 707 ms | Backend · JUnit |
| PatientManagementIntegrationTest | deactivateBlocksActiveParticipationSucceedsAfterRf16WithdrawalBlocksLoginAndPreservesHistory | ✅ passou | 641 ms | Backend · JUnit |
| PatientManagementIntegrationTest | enforcesPermissionsNotFoundForStaffConcurrencyAndSwaggerExposure | ✅ passou | 1,45 s | Backend · JUnit |
| PatientManagementIntegrationTest | listPatientsIsolatesStaffDerivesAllStatusesFiltersByStatusAndSearchAndOrdersDeterministically | ✅ passou | 665 ms | Backend · JUnit |
| PatientServiceTest | archiveExpiredAcceptsOnlyExpiredAndRejectsOtherStatuses | ✅ passou | 3 ms | Backend · JUnit |
| PatientServiceTest | deactivateClearsArchivedAtInvalidatesInviteAndReturnsDeactivatedView | ✅ passou | 38 ms | Backend · JUnit |
| PatientServiceTest | deactivateRejectsStaffUnknownAlreadyDeactivatedAndActiveParticipation | ✅ passou | 2 ms | Backend · JUnit |
| PatientServiceTest | listDerivesAllFiveStatusesFiltersAndValidatesSearchLength | ✅ passou | 3 ms | Backend · JUnit |
| PlannedVisitIntegrationTest | coordinatorCanReadButCannotWriteAndOtherResearcherCannotAlter | ✅ passou | 462 ms | Backend · JUnit |
| PlannedVisitIntegrationTest | createAndReorderVisitsKeepContiguousPositions | ✅ passou | 182 ms | Backend · JUnit |
| PlannedVisitIntegrationTest | deletingVisitClosesThePositionGap | ✅ passou | 176 ms | Backend · JUnit |
| PlannedVisitIntegrationTest | duplicateActivityNameAndOutOfRangeDateAreRejected | ✅ passou | 167 ms | Backend · JUnit |
| PlannedVisitIntegrationTest | executedStudyRejectsProtocolChanges | ✅ passou | 162 ms | Backend · JUnit |
| PlannedVisitIntegrationTest | invalidActivityIdRollsBackVisitAndActivityChanges | ✅ passou | 167 ms | Backend · JUnit |
| PlannedVisitIntegrationTest | jpaReadsVisitWithOrderedActivitiesAndStableIdentifiers | ✅ passou | 160 ms | Backend · JUnit |
| PlannedVisitIntegrationTest | recruitmentCannotDeleteItsLastPlannedVisit | ✅ passou | 175 ms | Backend · JUnit |
| PlannedVisitIntegrationTest | sameNamesAreAllowedInDifferentVisitsButPositionsRemainUnique | ✅ passou | 170 ms | Backend · JUnit |
| PlannedVisitIntegrationTest | staleProtocolVersionReturnsConflictWithoutCreatingVisit | ✅ passou | 165 ms | Backend · JUnit |
| PlannedVisitIntegrationTest | updateKeepsActivityIdAndDeleteRejectsLastActivity | ✅ passou | 181 ms | Backend · JUnit |
| PlannedVisitIntegrationTest | updatingVisitReordersActivitiesWithoutReplacingTheirIds | ✅ passou | 172 ms | Backend · JUnit |
| ScheduledVisitControllerTest | getMapsResourceNotFoundToNotFoundProblemDetail | ✅ passou | 15 ms | Backend · JUnit |
| ScheduledVisitControllerTest | listByStudyForwardsFiltersAndSerializesItems | ✅ passou | 9 ms | Backend · JUnit |
| ScheduledVisitControllerTest | listByStudyRejectsInvalidStatusEnumBeforeCallingService | ✅ passou | 9 ms | Backend · JUnit |
| ScheduledVisitControllerTest | recordOutcomeMapsValidationConflictAndNotFoundToProblemDetail | ✅ passou | 6 ms | Backend · JUnit |
| ScheduledVisitControllerTest | recordOutcomeRejectsInvalidBodyBeforeCallingService(String)[1] | ✅ passou | 4 ms | Backend · JUnit |
| ScheduledVisitControllerTest | recordOutcomeRejectsInvalidBodyBeforeCallingService(String)[2] | ✅ passou | 3 ms | Backend · JUnit |
| ScheduledVisitControllerTest | recordOutcomeRejectsInvalidBodyBeforeCallingService(String)[3] | ✅ passou | 3 ms | Backend · JUnit |
| ScheduledVisitControllerTest | recordOutcomeRejectsInvalidIfMatchBeforeCallingService(String)[1] | ✅ passou | 3 ms | Backend · JUnit |
| ScheduledVisitControllerTest | recordOutcomeRejectsInvalidIfMatchBeforeCallingService(String)[2] | ✅ passou | 2 ms | Backend · JUnit |
| ScheduledVisitControllerTest | recordOutcomeRejectsInvalidIfMatchBeforeCallingService(String)[3] | ✅ passou | 4 ms | Backend · JUnit |
| ScheduledVisitControllerTest | recordOutcomeRejectsInvalidIfMatchBeforeCallingService(String)[4] | ✅ passou | 3 ms | Backend · JUnit |
| ScheduledVisitControllerTest | recordOutcomeRejectsInvalidIfMatchBeforeCallingService(String)[5] | ✅ passou | 2 ms | Backend · JUnit |
| ScheduledVisitControllerTest | recordOutcomeRejectsMissingIfMatchHeaderBeforeCallingService | ✅ passou | 3 ms | Backend · JUnit |
| ScheduledVisitControllerTest | recordOutcomeReturnsOkWithUpdatedETagAndPayload | ✅ passou | 33 ms | Backend · JUnit |
| ScheduledVisitControllerTest | scheduleMapsConflictExceptionToConflictProblemDetail | ✅ passou | 9 ms | Backend · JUnit |
| ScheduledVisitControllerTest | scheduleMapsInvalidVisitExceptionToBadRequestProblemDetail | ✅ passou | 4 ms | Backend · JUnit |
| ScheduledVisitControllerTest | scheduleRejectsBeanValidationViolationsBeforeCallingService(String)[1] | ✅ passou | 18 ms | Backend · JUnit |
| ScheduledVisitControllerTest | scheduleRejectsBeanValidationViolationsBeforeCallingService(String)[2] | ✅ passou | 4 ms | Backend · JUnit |
| ScheduledVisitControllerTest | scheduleRejectsBeanValidationViolationsBeforeCallingService(String)[3] | ✅ passou | 4 ms | Backend · JUnit |
| ScheduledVisitControllerTest | scheduleRejectsBeanValidationViolationsBeforeCallingService(String)[4] | ✅ passou | 4 ms | Backend · JUnit |
| ScheduledVisitControllerTest | scheduleReturnsCreatedWithLocationETagAndConvertedUtcInstant | ✅ passou | 4 ms | Backend · JUnit |
| ScheduledVisitIntegrationTest | absentWithoutNoteIsAcceptedAndCanBeRescheduled | ✅ passou | 640 ms | Backend · JUnit |
| ScheduledVisitIntegrationTest | cancellationChangesOnlyPendingVisitsAndKeepsSameAuthorAndInstant | ✅ passou | 649 ms | Backend · JUnit |
| ScheduledVisitIntegrationTest | cancellationRequiresReasonAndStoresNormalizedReason | ✅ passou | 700 ms | Backend · JUnit |
| ScheduledVisitIntegrationTest | cancelledOutcomeAllowsReschedulingForSamePlannedVisit | ✅ passou | 660 ms | Backend · JUnit |
| ScheduledVisitIntegrationTest | closedRejectsPendingVisitWithoutChangingStudyOrVisit | ✅ passou | 649 ms | Backend · JUnit |
| ScheduledVisitIntegrationTest | doneVisitBlocksNewScheduleWhileAbsentVisitAllowsReschedule | ✅ passou | 670 ms | Backend · JUnit |
| ScheduledVisitIntegrationTest | duplicateVisitReturnsConflictAndKeepsOneRow | ✅ passou | 642 ms | Backend · JUnit |
| ScheduledVisitIntegrationTest | finalOutcomesCannotBeOverwrittenBySubsequentRequests(VisitOutcome, VisitOutcome)[1] | ✅ passou | 651 ms | Backend · JUnit |
| ScheduledVisitIntegrationTest | finalOutcomesCannotBeOverwrittenBySubsequentRequests(VisitOutcome, VisitOutcome)[2] | ✅ passou | 648 ms | Backend · JUnit |
| ScheduledVisitIntegrationTest | finalOutcomesCannotBeOverwrittenBySubsequentRequests(VisitOutcome, VisitOutcome)[3] | ✅ passou | 650 ms | Backend · JUnit |
| ScheduledVisitIntegrationTest | finalOutcomesCannotBeOverwrittenBySubsequentRequests(VisitOutcome, VisitOutcome)[4] | ✅ passou | 651 ms | Backend · JUnit |
| ScheduledVisitIntegrationTest | finalOutcomesCannotBeOverwrittenBySubsequentRequests(VisitOutcome, VisitOutcome)[5] | ✅ passou | 644 ms | Backend · JUnit |
| ScheduledVisitIntegrationTest | finalOutcomesCannotBeOverwrittenBySubsequentRequests(VisitOutcome, VisitOutcome)[6] | ✅ passou | 644 ms | Backend · JUnit |
| ScheduledVisitIntegrationTest | finalOutcomesCannotBeOverwrittenBySubsequentRequests(VisitOutcome, VisitOutcome)[7] | ✅ passou | 638 ms | Backend · JUnit |
| ScheduledVisitIntegrationTest | finalOutcomesCannotBeOverwrittenBySubsequentRequests(VisitOutcome, VisitOutcome)[8] | ✅ passou | 640 ms | Backend · JUnit |
| ScheduledVisitIntegrationTest | finalOutcomesCannotBeOverwrittenBySubsequentRequests(VisitOutcome, VisitOutcome)[9] | ✅ passou | 639 ms | Backend · JUnit |
| ScheduledVisitIntegrationTest | invalidOutcomeNoteAndVersionLeaveScheduledVisitUntouched | ✅ passou | 1,48 s | Backend · JUnit |
| ScheduledVisitIntegrationTest | nonIncludedCandidateAndCrossStudyReferencesAreRejectedWithoutPersisting | ✅ passou | 822 ms | Backend · JUnit |
| ScheduledVisitIntegrationTest | onlyCoordinatorCanRegisterOutcome | ✅ passou | 631 ms | Backend · JUnit |
| ScheduledVisitIntegrationTest | outcomeChecksStudyAndParticipantScopeAndStudyReadOnly | ✅ passou | 628 ms | Backend · JUnit |
| ScheduledVisitIntegrationTest | outcomeDonePersistsAuthorInstantNoteAndNewVersion | ✅ passou | 631 ms | Backend · JUnit |
| ScheduledVisitIntegrationTest | outcomeRejectsCancelledStudyMissingStudyAndMissingIfMatch | ✅ passou | 656 ms | Backend · JUnit |
| ScheduledVisitIntegrationTest | outcomeRoleMatrixEnforcesCoordinatorOnlyWithoutSideEffects(UserRole, int)[1] | ✅ passou | 667 ms | Backend · JUnit |
| ScheduledVisitIntegrationTest | outcomeRoleMatrixEnforcesCoordinatorOnlyWithoutSideEffects(UserRole, int)[2] | ✅ passou | 646 ms | Backend · JUnit |
| ScheduledVisitIntegrationTest | outcomeRoleMatrixEnforcesCoordinatorOnlyWithoutSideEffects(UserRole, int)[3] | ✅ passou | 645 ms | Backend · JUnit |
| ScheduledVisitIntegrationTest | outcomeRoleMatrixEnforcesCoordinatorOnlyWithoutSideEffects(UserRole, int)[4] | ✅ passou | 651 ms | Backend · JUnit |
| ScheduledVisitIntegrationTest | outdatedVersionAndFinalOutcomeHaveDifferentConflictCodes | ✅ passou | 665 ms | Backend · JUnit |
| ScheduledVisitIntegrationTest | queriesFilterOrderBreakTiesIncludeWithdrawnAndRejectCrossParticipantAccess | ✅ passou | 906 ms | Backend · JUnit |
| ScheduledVisitIntegrationTest | researcherCannotScheduleAndAnonymousCannotRead | ✅ passou | 617 ms | Backend · JUnit |
| ScheduledVisitIntegrationTest | restoringCancelledRecruitmentLeavesVisitCancelledAndAllowsNewSchedule | ✅ passou | 704 ms | Backend · JUnit |
| ScheduledVisitIntegrationTest | scheduleCreatesVisitAndExposesItWithHeadersAndNames | ✅ passou | 662 ms | Backend · JUnit |
| ScheduledVisitIntegrationTest | schedulingRoleMatrixEnforcesPermissionsWithoutSideEffects(UserRole, HttpMethod, String, int)[1] | ✅ passou | 697 ms | Backend · JUnit |
| ScheduledVisitIntegrationTest | schedulingRoleMatrixEnforcesPermissionsWithoutSideEffects(UserRole, HttpMethod, String, int)[10] | ✅ passou | 673 ms | Backend · JUnit |
| ScheduledVisitIntegrationTest | schedulingRoleMatrixEnforcesPermissionsWithoutSideEffects(UserRole, HttpMethod, String, int)[11] | ✅ passou | 656 ms | Backend · JUnit |
| ScheduledVisitIntegrationTest | schedulingRoleMatrixEnforcesPermissionsWithoutSideEffects(UserRole, HttpMethod, String, int)[12] | ✅ passou | 656 ms | Backend · JUnit |
| ScheduledVisitIntegrationTest | schedulingRoleMatrixEnforcesPermissionsWithoutSideEffects(UserRole, HttpMethod, String, int)[13] | ✅ passou | 669 ms | Backend · JUnit |
| ScheduledVisitIntegrationTest | schedulingRoleMatrixEnforcesPermissionsWithoutSideEffects(UserRole, HttpMethod, String, int)[14] | ✅ passou | 658 ms | Backend · JUnit |
| ScheduledVisitIntegrationTest | schedulingRoleMatrixEnforcesPermissionsWithoutSideEffects(UserRole, HttpMethod, String, int)[15] | ✅ passou | 651 ms | Backend · JUnit |
| ScheduledVisitIntegrationTest | schedulingRoleMatrixEnforcesPermissionsWithoutSideEffects(UserRole, HttpMethod, String, int)[16] | ✅ passou | 647 ms | Backend · JUnit |
| ScheduledVisitIntegrationTest | schedulingRoleMatrixEnforcesPermissionsWithoutSideEffects(UserRole, HttpMethod, String, int)[2] | ✅ passou | 654 ms | Backend · JUnit |
| ScheduledVisitIntegrationTest | schedulingRoleMatrixEnforcesPermissionsWithoutSideEffects(UserRole, HttpMethod, String, int)[3] | ✅ passou | 650 ms | Backend · JUnit |
| ScheduledVisitIntegrationTest | schedulingRoleMatrixEnforcesPermissionsWithoutSideEffects(UserRole, HttpMethod, String, int)[4] | ✅ passou | 651 ms | Backend · JUnit |
| ScheduledVisitIntegrationTest | schedulingRoleMatrixEnforcesPermissionsWithoutSideEffects(UserRole, HttpMethod, String, int)[5] | ✅ passou | 707 ms | Backend · JUnit |
| ScheduledVisitIntegrationTest | schedulingRoleMatrixEnforcesPermissionsWithoutSideEffects(UserRole, HttpMethod, String, int)[6] | ✅ passou | 671 ms | Backend · JUnit |
| ScheduledVisitIntegrationTest | schedulingRoleMatrixEnforcesPermissionsWithoutSideEffects(UserRole, HttpMethod, String, int)[7] | ✅ passou | 662 ms | Backend · JUnit |
| ScheduledVisitIntegrationTest | schedulingRoleMatrixEnforcesPermissionsWithoutSideEffects(UserRole, HttpMethod, String, int)[8] | ✅ passou | 657 ms | Backend · JUnit |
| ScheduledVisitIntegrationTest | schedulingRoleMatrixEnforcesPermissionsWithoutSideEffects(UserRole, HttpMethod, String, int)[9] | ✅ passou | 664 ms | Backend · JUnit |
| ScheduledVisitIntegrationTest | simultaneousConflictingOutcomesAcceptOneAndKeepWinningOutcomeConsistent | ✅ passou | 635 ms | Backend · JUnit |
| ScheduledVisitIntegrationTest | simultaneousOutcomesAcceptOneAndRejectStaleVersion | ✅ passou | 657 ms | Backend · JUnit |
| ScheduledVisitIntegrationTest | simultaneousRequestsForSameVisitCreateExactlyOneRow | ✅ passou | 640 ms | Backend · JUnit |
| ScheduledVisitIntegrationTest | unauthenticatedRequestsReturnUnauthorized(HttpMethod, String)[1] | ✅ passou | 625 ms | Backend · JUnit |
| ScheduledVisitIntegrationTest | unauthenticatedRequestsReturnUnauthorized(HttpMethod, String)[2] | ✅ passou | 637 ms | Backend · JUnit |
| ScheduledVisitIntegrationTest | unauthenticatedRequestsReturnUnauthorized(HttpMethod, String)[3] | ✅ passou | 638 ms | Backend · JUnit |
| ScheduledVisitIntegrationTest | unauthenticatedRequestsReturnUnauthorized(HttpMethod, String)[4] | ✅ passou | 635 ms | Backend · JUnit |
| ScheduledVisitIntegrationTest | unauthenticatedRequestsReturnUnauthorized(HttpMethod, String)[5] | ✅ passou | 632 ms | Backend · JUnit |
| ScheduledVisitIntegrationTest | withdrawnParticipantCannotReceiveVisit | ✅ passou | 640 ms | Backend · JUnit |
| ScheduledVisitIntegrationTest | withdrawnParticipantCanReceiveOutcomeForVisitThatRemainedPending | ✅ passou | 629 ms | Backend · JUnit |
| ScheduledVisitLifecycleTest | studyLifecycleChecksAndCancelsOnlyScheduledVisits | ✅ passou | 2 ms | Backend · JUnit |
| ScheduledVisitLifecycleTest | withdrawalLifecycleCancelsFutureScheduledVisitsAndReturnsCount | ✅ passou | 2 ms | Backend · JUnit |
| ScheduledVisitParticipantWithdrawalTest | cancelsOnlyScheduledVisitsAfterWithdrawalWithContractNoteAndWithdrawalAuthor | ✅ passou | 17 ms | Backend · JUnit |
| ScheduledVisitParticipantWithdrawalTest | failureWhileCancellingVisitsIsPropagatedToTheWithdrawal | ✅ passou | 1,37 s | Backend · JUnit |
| ScheduledVisitParticipantWithdrawalTest | visitCancellationRequiresTheWithdrawalTransaction | ✅ passou | 10 ms | Backend · JUnit |
| ScheduledVisitParticipantWithdrawalTest | withdrawalWithoutFutureScheduledVisitsCancelsNothing | ✅ passou | 13 ms | Backend · JUnit |
| ScheduledVisitServiceTest | acceptsExecutionStudyAtStartDateMidnightFortalezaAndTruncatesSubMicros | ✅ passou | 3 ms | Backend · JUnit |
| ScheduledVisitServiceTest | acceptsLastStudyDayInFortalezaEvenWhenInstantIsNextUtcDay | ✅ passou | 7 ms | Backend · JUnit |
| ScheduledVisitServiceTest | allowsOutcomeForWithdrawnParticipantStillHoldingPendingVisit | ✅ passou | 3 ms | Backend · JUnit |
| ScheduledVisitServiceTest | checksVersionBeforeAlreadyFinalOutcome | ✅ passou | 4 ms | Backend · JUnit |
| ScheduledVisitServiceTest | getFallsBackToEmptyPlannedVisitNameWhenProtocolVisitMissing | ✅ passou | 4 ms | Backend · JUnit |
| ScheduledVisitServiceTest | getThrowsNotFoundWhenVisitDoesNotMatchStudyAndParticipant | ✅ passou | 3 ms | Backend · JUnit |
| ScheduledVisitServiceTest | listByParticipantResolvesNamesWithFallbackWhenVisitsExist | ✅ passou | 6 ms | Backend · JUnit |
| ScheduledVisitServiceTest | listByStudyAppliesFilterPartitionsAndSkipsNameLookupWhenEmpty(ScheduledVisitStatus, Long)[1] | ✅ passou | 5 ms | Backend · JUnit |
| ScheduledVisitServiceTest | listByStudyAppliesFilterPartitionsAndSkipsNameLookupWhenEmpty(ScheduledVisitStatus, Long)[2] | ✅ passou | 3 ms | Backend · JUnit |
| ScheduledVisitServiceTest | listByStudyAppliesFilterPartitionsAndSkipsNameLookupWhenEmpty(ScheduledVisitStatus, Long)[3] | ✅ passou | 2 ms | Backend · JUnit |
| ScheduledVisitServiceTest | listByStudyAppliesFilterPartitionsAndSkipsNameLookupWhenEmpty(ScheduledVisitStatus, Long)[4] | ✅ passou | 3 ms | Backend · JUnit |
| ScheduledVisitServiceTest | listByStudyMapsParticipantAndPlannedVisitNames | ✅ passou | 5 ms | Backend · JUnit |
| ScheduledVisitServiceTest | listByStudyRejectsNonPositiveParticipantIdBoundary(Long)[1] | ✅ passou | 3 ms | Backend · JUnit |
| ScheduledVisitServiceTest | listByStudyRejectsNonPositiveParticipantIdBoundary(Long)[2] | ✅ passou | 2 ms | Backend · JUnit |
| ScheduledVisitServiceTest | recordsFinalOutcomeWithNormalizedNoteAndAuthor | ✅ passou | 5 ms | Backend · JUnit |
| ScheduledVisitServiceTest | rejectsAlreadyScheduledVisit | ✅ passou | 3 ms | Backend · JUnit |
| ScheduledVisitServiceTest | rejectsCancellationWithoutReasonBeforeSaving | ✅ passou | 3 ms | Backend · JUnit |
| ScheduledVisitServiceTest | rejectsClosedAndCancelledStudies(StudyStatus)[1] | ✅ passou | 3 ms | Backend · JUnit |
| ScheduledVisitServiceTest | rejectsClosedAndCancelledStudies(StudyStatus)[2] | ✅ passou | 3 ms | Backend · JUnit |
| ScheduledVisitServiceTest | rejectsInstantImmediatelyBeforeStartDateInFortaleza | ✅ passou | 4 ms | Backend · JUnit |
| ScheduledVisitServiceTest | rejectsInstantWhoseFortalezaDateIsAfterStudyEnd | ✅ passou | 5 ms | Backend · JUnit |
| ScheduledVisitServiceTest | rejectsMissingOrForeignPlannedVisit(Long)[1] | ✅ passou | 6 ms | Backend · JUnit |
| ScheduledVisitServiceTest | rejectsMissingOrForeignPlannedVisit(Long)[2] | ✅ passou | 7 ms | Backend · JUnit |
| ScheduledVisitServiceTest | rejectsNullExpectedVersionWithVersionMismatch | ✅ passou | 3 ms | Backend · JUnit |
| ScheduledVisitServiceTest | rejectsNullOrSubMicrosecondFutureScheduledAt(Instant)[1] | ✅ passou | 4 ms | Backend · JUnit |
| ScheduledVisitServiceTest | rejectsNullOrSubMicrosecondFutureScheduledAt(Instant)[2] | ✅ passou | 2 ms | Backend · JUnit |
| ScheduledVisitServiceTest | rejectsNullOutcomeBeforeLockingStudy | ✅ passou | 5 ms | Backend · JUnit |
| ScheduledVisitServiceTest | rejectsOutcomeNoteLongerThan500CharactersBeforeLockingStudy | ✅ passou | 3 ms | Backend · JUnit |
| ScheduledVisitServiceTest | rejectsOutcomeWhenScheduledVisitNotFoundInScope | ✅ passou | 4 ms | Backend · JUnit |
| ScheduledVisitServiceTest | rejectsPlanningStudy | ✅ passou | 4 ms | Backend · JUnit |
| ScheduledVisitServiceTest | rejectsReadOnlyStudyBeforeCheckingVersion(StudyStatus)[1] | ✅ passou | 3 ms | Backend · JUnit |
| ScheduledVisitServiceTest | rejectsReadOnlyStudyBeforeCheckingVersion(StudyStatus)[2] | ✅ passou | 3 ms | Backend · JUnit |
| ScheduledVisitServiceTest | rejectsTransitionFromAnyFinalStatusWithoutModifyingVisit(ScheduledVisitStatus, VisitOutcome)[1] | ✅ passou | 5 ms | Backend · JUnit |
| ScheduledVisitServiceTest | rejectsTransitionFromAnyFinalStatusWithoutModifyingVisit(ScheduledVisitStatus, VisitOutcome)[2] | ✅ passou | 4 ms | Backend · JUnit |
| ScheduledVisitServiceTest | rejectsTransitionFromAnyFinalStatusWithoutModifyingVisit(ScheduledVisitStatus, VisitOutcome)[3] | ✅ passou | 4 ms | Backend · JUnit |
| ScheduledVisitServiceTest | rejectsTransitionFromAnyFinalStatusWithoutModifyingVisit(ScheduledVisitStatus, VisitOutcome)[4] | ✅ passou | 4 ms | Backend · JUnit |
| ScheduledVisitServiceTest | rejectsTransitionFromAnyFinalStatusWithoutModifyingVisit(ScheduledVisitStatus, VisitOutcome)[5] | ✅ passou | 4 ms | Backend · JUnit |
| ScheduledVisitServiceTest | rejectsTransitionFromAnyFinalStatusWithoutModifyingVisit(ScheduledVisitStatus, VisitOutcome)[6] | ✅ passou | 3 ms | Backend · JUnit |
| ScheduledVisitServiceTest | rejectsTransitionFromAnyFinalStatusWithoutModifyingVisit(ScheduledVisitStatus, VisitOutcome)[7] | ✅ passou | 3 ms | Backend · JUnit |
| ScheduledVisitServiceTest | rejectsTransitionFromAnyFinalStatusWithoutModifyingVisit(ScheduledVisitStatus, VisitOutcome)[8] | ✅ passou | 4 ms | Backend · JUnit |
| ScheduledVisitServiceTest | rejectsTransitionFromAnyFinalStatusWithoutModifyingVisit(ScheduledVisitStatus, VisitOutcome)[9] | ✅ passou | 3 ms | Backend · JUnit |
| ScheduledVisitServiceTest | rejectsVisitAtCurrentInstant | ✅ passou | 5 ms | Backend · JUnit |
| ScheduledVisitServiceTest | rejectsWithdrawnParticipantBeforeCreatingVisit | ✅ passou | 3 ms | Backend · JUnit |
| ScheduledVisitServiceTest | rethrowsUnrelatedDataIntegrityViolation | ✅ passou | 6 ms | Backend · JUnit |
| ScheduledVisitServiceTest | scheduledToAbsentRecordsAuthorAndInstantWithoutNote | ✅ passou | 7 ms | Backend · JUnit |
| ScheduledVisitServiceTest | scheduledToCancelledAccepts500CharacterBoundaryNote | ✅ passou | 79 ms | Backend · JUnit |
| ScheduledVisitServiceTest | scheduledToDoneAcceptsRecruitmentStudyAndStripsNote | ✅ passou | 7 ms | Backend · JUnit |
| ScheduledVisitServiceTest | scheduledToDoneNormalizesBlankNoteToNullAndFallsBackToEmptyVisitName | ✅ passou | 4 ms | Backend · JUnit |
| ScheduledVisitServiceTest | translatesActiveUniqueConstraintViolationToConflict | ✅ passou | 4 ms | Backend · JUnit |
| ScheduledVisitTest | absentToAbsentIsRejectedPreservingFinalState | ✅ passou | 1 ms | Backend · JUnit |
| ScheduledVisitTest | absentToCancelledIsRejectedPreservingFinalState | ✅ passou | 0 ms | Backend · JUnit |
| ScheduledVisitTest | absentToDoneIsRejectedPreservingFinalState | ✅ passou | 1 ms | Backend · JUnit |
| ScheduledVisitTest | cancelledToAbsentIsRejectedPreservingFinalState | ✅ passou | 1 ms | Backend · JUnit |
| ScheduledVisitTest | cancelledToCancelledIsRejectedPreservingFinalState | ✅ passou | 0 ms | Backend · JUnit |
| ScheduledVisitTest | cancelledToDoneIsRejectedPreservingFinalState | ✅ passou | 0 ms | Backend · JUnit |
| ScheduledVisitTest | confirmPresenceRecordsFirstTimestampIdempotentlyAndRejectsFinalStatuses | ✅ passou | 20 ms | Backend · JUnit |
| ScheduledVisitTest | doneToAbsentIsRejectedPreservingFinalState | ✅ passou | 0 ms | Backend · JUnit |
| ScheduledVisitTest | doneToCancelledIsRejectedPreservingFinalState | ✅ passou | 0 ms | Backend · JUnit |
| ScheduledVisitTest | doneToDoneIsRejectedPreservingFinalState | ✅ passou | 1 ms | Backend · JUnit |
| ScheduledVisitTest | scheduledToAbsentRecordsOutcomeMetadata | ✅ passou | 0 ms | Backend · JUnit |
| ScheduledVisitTest | scheduledToCancelledRecordsOutcomeMetadata | ✅ passou | 0 ms | Backend · JUnit |
| ScheduledVisitTest | scheduledToDoneRecordsOutcomeMetadata | ✅ passou | 1 ms | Backend · JUnit |
| ScheduledVisitTest | scheduledToNonFinalStatusIsRejectedWithoutChangingState(ScheduledVisitStatus)[1] | ✅ passou | 1 ms | Backend · JUnit |
| ScheduledVisitTest | scheduledToNonFinalStatusIsRejectedWithoutChangingState(ScheduledVisitStatus)[2] | ✅ passou | 0 ms | Backend · JUnit |
| SimulatedConsentIntegrationTest | cancelledCandidateRejectsDecisionWithCancelledPriorityAndPreservesHistory | ✅ passou | 475 ms | Backend · JUnit |
| SimulatedConsentIntegrationTest | consentCannotBeDecidedOutsideRecruitment(StudyStatus)[1] | ✅ passou | 455 ms | Backend · JUnit |
| SimulatedConsentIntegrationTest | consentCannotBeDecidedOutsideRecruitment(StudyStatus)[2] | ✅ passou | 455 ms | Backend · JUnit |
| SimulatedConsentIntegrationTest | consentCannotBeDecidedOutsideRecruitment(StudyStatus)[3] | ✅ passou | 461 ms | Backend · JUnit |
| SimulatedConsentIntegrationTest | consentCannotBeDecidedOutsideRecruitment(StudyStatus)[4] | ✅ passou | 461 ms | Backend · JUnit |
| SimulatedConsentIntegrationTest | decisionWaitsForStudyTransitionAndConcurrentDecisionsPersistOnlyOne | ✅ passou | 524 ms | Backend · JUnit |
| SimulatedConsentIntegrationTest | deprecatedPutConsentReturnsForbiddenConsentDecidedByCandidateForAllProfiles(UserRole)[1] | ✅ passou | 450 ms | Backend · JUnit |
| SimulatedConsentIntegrationTest | deprecatedPutConsentReturnsForbiddenConsentDecidedByCandidateForAllProfiles(UserRole)[2] | ✅ passou | 452 ms | Backend · JUnit |
| SimulatedConsentIntegrationTest | deprecatedPutConsentReturnsForbiddenConsentDecidedByCandidateForAllProfiles(UserRole)[3] | ✅ passou | 597 ms | Backend · JUnit |
| SimulatedConsentIntegrationTest | deprecatedPutConsentReturnsForbiddenConsentDecidedByCandidateForAllProfiles(UserRole)[4] | ✅ passou | 451 ms | Backend · JUnit |
| SimulatedConsentIntegrationTest | includedCandidateRejectsDecisionWithConsentNotAvailableAndHidesInvitation | ✅ passou | 484 ms | Backend · JUnit |
| SimulatedConsentIntegrationTest | inclusionLockRequiresGrantedConsent | ✅ passou | 462 ms | Backend · JUnit |
| SimulatedConsentIntegrationTest | invalidDecisionOrInvitationFilterReturnsBadRequest | ✅ passou | 461 ms | Backend · JUnit |
| SimulatedConsentIntegrationTest | legacyDecisionWithoutAuthorRemainsReadableWithoutRecordedByUserId | ✅ passou | 456 ms | Backend · JUnit |
| SimulatedConsentIntegrationTest | missingTokenIsRejected | ✅ passou | 457 ms | Backend · JUnit |
| SimulatedConsentIntegrationTest | newCandidateHasPendingConsentWithoutTimestampActorOrStoredRow | ✅ passou | 452 ms | Backend · JUnit |
| SimulatedConsentIntegrationTest | otherRolesCannotConsultCoordinatorConsentEndpoint(UserRole)[1] | ✅ passou | 455 ms | Backend · JUnit |
| SimulatedConsentIntegrationTest | otherRolesCannotConsultCoordinatorConsentEndpoint(UserRole)[2] | ✅ passou | 600 ms | Backend · JUnit |
| SimulatedConsentIntegrationTest | otherRolesCannotConsultCoordinatorConsentEndpoint(UserRole)[3] | ✅ passou | 453 ms | Backend · JUnit |
| SimulatedConsentIntegrationTest | participantCanGrantAndCoordinatorReadsPersistedDecisionWithAuthor | ✅ passou | 457 ms | Backend · JUnit |
| SimulatedConsentIntegrationTest | participantCanListFilterAndInspectInvitationWithProtocolAndSimulatedTerm | ✅ passou | 476 ms | Backend · JUnit |
| SimulatedConsentIntegrationTest | secondDecisionIsRejectedAndPreservesFirstDecisionAndAuthor | ✅ passou | 473 ms | Backend · JUnit |
| SimulatedConsentIntegrationTest | staffRolesCannotAccessParticipantInvitations(UserRole)[1] | ✅ passou | 456 ms | Backend · JUnit |
| SimulatedConsentIntegrationTest | staffRolesCannotAccessParticipantInvitations(UserRole)[2] | ✅ passou | 456 ms | Backend · JUnit |
| SimulatedConsentIntegrationTest | staffRolesCannotAccessParticipantInvitations(UserRole)[3] | ✅ passou | 604 ms | Backend · JUnit |
| SimulatedConsentIntegrationTest | wrongStudyAnotherAccountOrNonVisibleStatusesReturnNotFound | ✅ passou | 622 ms | Backend · JUnit |
| Só o candidato registra o consentimento | anotherParticipantCannotSeeOrDecideSomeoneElsesInvitation_RF10 | ✅ passou | 455 ms | Backend · JUnit |
| Só o candidato registra o consentimento | candidateDecisionIsVisibleToTheCoordinatorAsRecorded_RF10 | ✅ passou | 458 ms | Backend · JUnit |
| Só o candidato registra o consentimento | ownerStillInRestrictedFirstAccessSessionCannotDecide_RF02_RF10 | ✅ passou | 458 ms | Backend · JUnit |
| Só o candidato registra o consentimento | staffCannotRecordConsentThroughAnyRoute_RF10(UserRole)[1] | ✅ passou | 381 ms | Backend · JUnit |
| Só o candidato registra o consentimento | staffCannotRecordConsentThroughAnyRoute_RF10(UserRole)[2] | ✅ passou | 381 ms | Backend · JUnit |
| Só o candidato registra o consentimento | staffCannotRecordConsentThroughAnyRoute_RF10(UserRole)[3] | ✅ passou | 383 ms | Backend · JUnit |
| StudyControllerTest | advanceStatusRejectsMissingStatusBeforeCallingService | ✅ passou | 2 ms | Backend · JUnit |
| StudyControllerTest | advanceStatusReturnsConflictForForbiddenTransition | ✅ passou | 9 ms | Backend · JUnit |
| StudyControllerTest | advanceStatusReturnsUpdatedStudy | ✅ passou | 1 ms | Backend · JUnit |
| StudyControllerTest | businessRuleViolationReturnsBadRequestWithExplanation | ✅ passou | 2 ms | Backend · JUnit |
| StudyControllerTest | createReturnsStudyAndLocation | ✅ passou | 6 ms | Backend · JUnit |
| StudyControllerTest | getReturnsStudyOrNotFound | ✅ passou | 2 ms | Backend · JUnit |
| StudyControllerTest | invalidRequestIsRejectedBeforeCallingService | ✅ passou | 3 ms | Backend · JUnit |
| StudyControllerTest | listReturnsStudies | ✅ passou | 2 ms | Backend · JUnit |
| StudyControllerTest | updateReturnsChangedStudy | ✅ passou | 2 ms | Backend · JUnit |
| StudyCriterionIntegrationTest | addingCriterionAfterFirstEligibilityResponseReturnsConflictWithoutPersistence | ✅ passou | 463 ms | Backend · JUnit |
| StudyCriterionIntegrationTest | anonymousRequestsCannotCreateListOrReadCriteria | ✅ passou | 469 ms | Backend · JUnit |
| StudyCriterionIntegrationTest | criterionFromAnotherStudyIsNotFound | ✅ passou | 470 ms | Backend · JUnit |
| StudyCriterionIntegrationTest | emptyStudyReturnsAnEmptyCriteriaList | ✅ passou | 461 ms | Backend · JUnit |
| StudyCriterionIntegrationTest | invalidTypeAndRequiredDescriptionsReturnBadRequestWithoutPersistence | ✅ passou | 474 ms | Backend · JUnit |
| StudyCriterionIntegrationTest | nonexistentStudyReturnsNotFoundWithoutPersistence | ✅ passou | 466 ms | Backend · JUnit |
| StudyCriterionIntegrationTest | onlyResearcherCanWriteAndOnlyAuthorizedProfilesCanRead | ✅ passou | 535 ms | Backend · JUnit |
| StudyCriterionIntegrationTest | protocolChangeIsBlockedOutsideEditableStudyStates(StudyStatus)[1] | ✅ passou | 467 ms | Backend · JUnit |
| StudyCriterionIntegrationTest | protocolChangeIsBlockedOutsideEditableStudyStates(StudyStatus)[2] | ✅ passou | 465 ms | Backend · JUnit |
| StudyCriterionIntegrationTest | protocolChangeIsBlockedOutsideEditableStudyStates(StudyStatus)[3] | ✅ passou | 467 ms | Backend · JUnit |
| StudyCriterionIntegrationTest | readsStudyCriteriaInStableOrder | ✅ passou | 465 ms | Backend · JUnit |
| StudyCriterionIntegrationTest | researcherCreatesBothCriterionTypesAndReadsThem(StudyStatus)[1] | ✅ passou | 542 ms | Backend · JUnit |
| StudyCriterionIntegrationTest | researcherCreatesBothCriterionTypesAndReadsThem(StudyStatus)[2] | ✅ passou | 485 ms | Backend · JUnit |
| StudyCriterionIntegrationTest | unauthorizedProfilesCannotCreateListOrReadCriteria(UserRole)[1] | ✅ passou | 639 ms | Backend · JUnit |
| StudyCriterionIntegrationTest | unauthorizedProfilesCannotCreateListOrReadCriteria(UserRole)[2] | ✅ passou | 473 ms | Backend · JUnit |
| StudyCriterionServiceTest | createsExclusionCriterion | ✅ passou | 1 ms | Backend · JUnit |
| StudyCriterionServiceTest | createsInclusionCriterionAndTrimsDescription | ✅ passou | 2 ms | Backend · JUnit |
| StudyCriterionServiceTest | criterionModuleDoesNotClaimAnIncludedParticipant | ✅ passou | 0 ms | Backend · JUnit |
| StudyCriterionServiceTest | firstEligibilityResponsePreventsCriterionPersistence | ✅ passou | 1 ms | Backend · JUnit |
| StudyCriterionServiceTest | getsCriterionWithinItsStudy | ✅ passou | 1 ms | Backend · JUnit |
| StudyCriterionServiceTest | listsCriteriaOnlyAfterConfirmingStudyExists | ✅ passou | 1 ms | Backend · JUnit |
| StudyCriterionServiceTest | missingCriterionReturnsNotFound | ✅ passou | 82 ms | Backend · JUnit |
| StudyCriterionServiceTest | missingStudyPreventsCriterionPersistence | ✅ passou | 1 ms | Backend · JUnit |
| StudyCriterionServiceTest | missingStudyPreventsListingCriteria | ✅ passou | 1 ms | Backend · JUnit |
| StudyCriterionServiceTest | nonEditableStudyPreventsCriterionPersistence | ✅ passou | 2 ms | Backend · JUnit |
| StudyCriterionServiceTest | readinessRequiresBothInclusionAndExclusion(boolean, boolean, boolean)[1] | ✅ passou | 10 ms | Backend · JUnit |
| StudyCriterionServiceTest | readinessRequiresBothInclusionAndExclusion(boolean, boolean, boolean)[2] | ✅ passou | 1 ms | Backend · JUnit |
| StudyCriterionServiceTest | readinessRequiresBothInclusionAndExclusion(boolean, boolean, boolean)[3] | ✅ passou | 1 ms | Backend · JUnit |
| StudyCriterionServiceTest | readinessRequiresBothInclusionAndExclusion(boolean, boolean, boolean)[4] | ✅ passou | 1 ms | Backend · JUnit |
| StudyIntegrationTest | createAcceptsAndPersistsParticipantLimitBoundaries(int)[1] | ✅ passou | 154 ms | Backend · JUnit |
| StudyIntegrationTest | createAcceptsAndPersistsParticipantLimitBoundaries(int)[2] | ✅ passou | 155 ms | Backend · JUnit |
| StudyIntegrationTest | createRejectsInvalidParticipantLimitBeforePersistence(Integer)[1] | ✅ passou | 153 ms | Backend · JUnit |
| StudyIntegrationTest | createRejectsInvalidParticipantLimitBeforePersistence(Integer)[2] | ✅ passou | 155 ms | Backend · JUnit |
| StudyIntegrationTest | createRejectsInvalidParticipantLimitBeforePersistence(Integer)[3] | ✅ passou | 154 ms | Backend · JUnit |
| StudyIntegrationTest | createRejectsInvalidParticipantLimitBeforePersistence(Integer)[4] | ✅ passou | 155 ms | Backend · JUnit |
| StudyIntegrationTest | createRejectsInvalidParticipantLimitBeforePersistence(Integer)[5] | ✅ passou | 156 ms | Backend · JUnit |
| StudyIntegrationTest | createResponseLocationPointsToTheNewStudy | ✅ passou | 153 ms | Backend · JUnit |
| StudyIntegrationTest | createStudyPersistsTrimmedDataAndReturnsLocation_CA04_1 | ✅ passou | 156 ms | Backend · JUnit |
| StudyIntegrationTest | endDateBeforeStartDateIsRejected | ✅ passou | 156 ms | Backend · JUnit |
| StudyIntegrationTest | listIsEmptyWhenThereAreNoStudies | ✅ passou | 153 ms | Backend · JUnit |
| StudyIntegrationTest | listReturnsEveryPersistedStudy | ✅ passou | 156 ms | Backend · JUnit |
| StudyIntegrationTest | missingRequiredFieldsAreRejectedBeforeReachingTheDatabase | ✅ passou | 154 ms | Backend · JUnit |
| StudyIntegrationTest | nonPositiveParticipantLimitIsRejected_CA04_3 | ✅ passou | 153 ms | Backend · JUnit |
| StudyIntegrationTest | rejectedUpdateKeepsTheStoredStudyUnchanged | ✅ passou | 155 ms | Backend · JUnit |
| StudyIntegrationTest | responsibleResearcherMustBeActive | ✅ passou | 228 ms | Backend · JUnit |
| StudyIntegrationTest | responsibleUserMustBeAResearcher | ✅ passou | 228 ms | Backend · JUnit |
| StudyIntegrationTest | studyStartingAndEndingOnTheSameDayIsAccepted | ✅ passou | 153 ms | Backend · JUnit |
| StudyIntegrationTest | unknownResponsibleUserIsNotFound | ✅ passou | 155 ms | Backend · JUnit |
| StudyIntegrationTest | unknownStudyIsNotFound | ✅ passou | 154 ms | Backend · JUnit |
| StudyIntegrationTest | updateAcceptsAndPersistsParticipantLimitBoundaries(int)[1] | ✅ passou | 159 ms | Backend · JUnit |
| StudyIntegrationTest | updateAcceptsAndPersistsParticipantLimitBoundaries(int)[2] | ✅ passou | 157 ms | Backend · JUnit |
| StudyIntegrationTest | updateOfUnknownStudyIsNotFound | ✅ passou | 153 ms | Backend · JUnit |
| StudyIntegrationTest | updateRejectsInvalidParticipantLimitAndPreservesStoredData(Integer)[1] | ✅ passou | 161 ms | Backend · JUnit |
| StudyIntegrationTest | updateRejectsInvalidParticipantLimitAndPreservesStoredData(Integer)[2] | ✅ passou | 161 ms | Backend · JUnit |
| StudyIntegrationTest | updateRejectsInvalidParticipantLimitAndPreservesStoredData(Integer)[3] | ✅ passou | 158 ms | Backend · JUnit |
| StudyIntegrationTest | updateRejectsInvalidParticipantLimitAndPreservesStoredData(Integer)[4] | ✅ passou | 157 ms | Backend · JUnit |
| StudyIntegrationTest | updateRejectsInvalidParticipantLimitAndPreservesStoredData(Integer)[5] | ✅ passou | 157 ms | Backend · JUnit |
| StudyIntegrationTest | updateStudyPersistsTheNewData | ✅ passou | 157 ms | Backend · JUnit |
| StudyInvitationControllerTest | coordinatorConsentReadOmitsRecordedByUserIdWhenLegacyActorIsNull | ✅ passou | 2 ms | Backend · JUnit |
| StudyInvitationControllerTest | coordinatorConsentReadSerializesRecordedByUserId | ✅ passou | 3 ms | Backend · JUnit |
| StudyInvitationControllerTest | deprecatedPutConsentReturnsForbiddenProblemDetailEvenWithoutBody | ✅ passou | 2 ms | Backend · JUnit |
| StudyInvitationControllerTest | listAndDecisionValidateStatusParametersAndForwardValidDecision | ✅ passou | 13 ms | Backend · JUnit |
| StudyInvitationServiceTest | cancelledCandidacyTakesPriorityOverConsentNotAvailable | ✅ passou | 1 ms | Backend · JUnit |
| StudyInvitationServiceTest | decidePersistsAuthorAndReturnsProtocolAndSimulatedTerm | ✅ passou | 1 ms | Backend · JUnit |
| StudyInvitationServiceTest | decideRejectsIncludedAlreadyDecidedPendingEligibilityAndClosedStudyInContractOrder | ✅ passou | 3 ms | Backend · JUnit |
| StudyInvitationServiceTest | decideRequiresAuthenticatedActorAndDomainConstructorRejectsNullActor | ✅ passou | 1 ms | Backend · JUnit |
| StudyInvitationServiceTest | listAndGetOnlyExposeVisibleInvitationStatuses | ✅ passou | 59 ms | Backend · JUnit |
| StudyLifecycleIntegrationTest | cancellationStoresActorReasonAndCanRestorePlanning | ✅ passou | 196 ms | Backend · JUnit |
| StudyLifecycleIntegrationTest | coordinatorReadsHistoryButOtherResearcherCannotChangeStatus | ✅ passou | 493 ms | Backend · JUnit |
| StudyLifecycleIntegrationTest | recruitmentIsBlockedWhenExclusionCriterionIsMissing | ✅ passou | 165 ms | Backend · JUnit |
| StudyLifecycleIntegrationTest | recruitmentIsBlockedWhenInclusionCriterionIsMissing | ✅ passou | 161 ms | Backend · JUnit |
| StudyLifecycleIntegrationTest | recruitmentRequiresVisitAndCriteriaIntegration | ✅ passou | 162 ms | Backend · JUnit |
| StudyLifecycleIntegrationTest | recruitmentStartsWhenBothCriterionTypesAndAValidVisitExist | ✅ passou | 169 ms | Backend · JUnit |
| StudyLifecycleIntegrationTest | staleStatusChangeIsRejectedAfterCancellation | ✅ passou | 166 ms | Backend · JUnit |
| StudyProtocolFlowIntegrationTest | bancoRejeitaCriterioForaDasConstraints | ✅ passou | 167 ms | Backend · JUnit |
| StudyProtocolFlowIntegrationTest | cadastrarCriterioInvalidaVersaoUsadaPelasVisitas | ✅ passou | 158 ms | Backend · JUnit |
| StudyProtocolFlowIntegrationTest | estadoEsperadoDesatualizadoRetorna409 | ✅ passou | 167 ms | Backend · JUnit |
| StudyProtocolFlowIntegrationTest | estadoInvalidoRetorna400SemAlterarEstudo | ✅ passou | 156 ms | Backend · JUnit |
| StudyProtocolFlowIntegrationTest | estudoInexistenteRetorna404 | ✅ passou | 157 ms | Backend · JUnit |
| StudyProtocolFlowIntegrationTest | execucaoExigeParticipanteIncluido | ✅ passou | 172 ms | Backend · JUnit |
| StudyProtocolFlowIntegrationTest | fluxoCompletoGravaProtocoloEAbreRecrutamento | ✅ passou | 168 ms | Backend · JUnit |
| StudyProtocolFlowIntegrationTest | protocoloNaoMudaForaDosEstadosEditaveis(StudyStatus)[1] | ✅ passou | 168 ms | Backend · JUnit |
| StudyProtocolFlowIntegrationTest | protocoloNaoMudaForaDosEstadosEditaveis(StudyStatus)[2] | ✅ passou | 167 ms | Backend · JUnit |
| StudyProtocolFlowIntegrationTest | protocoloNaoMudaForaDosEstadosEditaveis(StudyStatus)[3] | ✅ passou | 165 ms | Backend · JUnit |
| StudyProtocolFlowIntegrationTest | recrutamentoExigeCriterios | ✅ passou | 162 ms | Backend · JUnit |
| StudyProtocolFlowIntegrationTest | recrutamentoExigeVisitaComAtividadeAntesDosCriterios | ✅ passou | 164 ms | Backend · JUnit |
| StudyProtocolFlowIntegrationTest | removerEstudoRemoveCriteriosVisitasEAtividades | ✅ passou | 178 ms | Backend · JUnit |
| StudyProtocolFlowIntegrationTest | somenteOResponsavelAlteraOProtocolo | ✅ passou | 313 ms | Backend · JUnit |
| StudyProtocolFlowIntegrationTest | voltarAoPlanejamentoPreservaCriteriosEVisitas | ✅ passou | 172 ms | Backend · JUnit |
| StudyReportCsvExporterTest | exportsExactSectionOrderWithEmptyOptionalDatesAndRealAggregates | ✅ passou | 0 ms | Backend · JUnit |
| StudyReportCsvExporterTest | includesAppliedPeriodDatesAndEscapesCommasQuotesAndNewlinesPerRfc4180 | ✅ passou | 0 ms | Backend · JUnit |
| StudyReportCsvExporterTest | neutralizesFormulaInjectionPrefixesBeforeRfc4180Serialization(String, String)[1] | ✅ passou | 2 ms | Backend · JUnit |
| StudyReportCsvExporterTest | neutralizesFormulaInjectionPrefixesBeforeRfc4180Serialization(String, String)[2] | ✅ passou | 1 ms | Backend · JUnit |
| StudyReportCsvExporterTest | neutralizesFormulaInjectionPrefixesBeforeRfc4180Serialization(String, String)[3] | ✅ passou | 0 ms | Backend · JUnit |
| StudyReportCsvExporterTest | neutralizesFormulaInjectionPrefixesBeforeRfc4180Serialization(String, String)[4] | ✅ passou | 0 ms | Backend · JUnit |
| StudyReportCsvExporterTest | neutralizesFormulaInjectionPrefixesBeforeRfc4180Serialization(String, String)[5] | ✅ passou | 1 ms | Backend · JUnit |
| StudyReportCsvExporterTest | neutralizesFormulaInjectionPrefixesBeforeRfc4180Serialization(String, String)[6] | ✅ passou | 1 ms | Backend · JUnit |
| StudyReportCsvExporterTest | neutralizesFormulaInjectionPrefixesBeforeRfc4180Serialization(String, String)[7] | ✅ passou | 1 ms | Backend · JUnit |
| StudyReportIntegrationTest | csvEndpointSanitizesFormulaTitleWithSpecialCharacters | ✅ passou | 757 ms | Backend · JUnit |
| StudyReportIntegrationTest | enforcesPeriodValidationMissingStudyAndRoleMatrixOnJsonAndCsv | ✅ passou | 794 ms | Backend · JUnit |
| StudyReportIntegrationTest | periodFilterUsesFortalezaBoundariesAndKeepsCandidatesConsolidated | ✅ passou | 995 ms | Backend · JUnit |
| StudyReportIntegrationTest | reportAndCsvMatchDashboardWithoutPeriodFilterAndExcludeNominalNames | ✅ passou | 989 ms | Backend · JUnit |
| StudyServiceTest | advanceStatusAllowsOnlyTheNextState | ✅ passou | 323 ms | Backend · JUnit |
| StudyServiceTest | advanceStatusRejectsSkippedAndRepeatedTransitionsWithoutChangingState | ✅ passou | 1 ms | Backend · JUnit |
| StudyServiceTest | advanceStatusRejectsUnknownStudy | ✅ passou | 1 ms | Backend · JUnit |
| StudyServiceTest | cancellationDelegatesPendingVisitsWithinStatusTransaction | ✅ passou | 1 ms | Backend · JUnit |
| StudyServiceTest | cancellationDuringExecutionCannotBeRestored | ✅ passou | 1 ms | Backend · JUnit |
| StudyServiceTest | cancellationRequiresReasonAndStaleStatusIsRejected | ✅ passou | 1 ms | Backend · JUnit |
| StudyServiceTest | cancelledRecruitmentCanReturnOnlyToRecruitment | ✅ passou | 1 ms | Backend · JUnit |
| StudyServiceTest | closedStudyRequiresEveryScheduledVisitToHaveAnOutcome | ✅ passou | 1 ms | Backend · JUnit |
| StudyServiceTest | closingOrCancellingStudyDelegatesPendingWithdrawalRequestCancellationOnlyForTerminalStates | ✅ passou | 2 ms | Backend · JUnit |
| StudyServiceTest | createStudyAcceptsParticipantLimitBoundaries(int)[1] | ✅ passou | 2 ms | Backend · JUnit |
| StudyServiceTest | createStudyAcceptsParticipantLimitBoundaries(int)[2] | ✅ passou | 1 ms | Backend · JUnit |
| StudyServiceTest | createStudyPersistsTrimmedDataForResearcher | ✅ passou | 2 ms | Backend · JUnit |
| StudyServiceTest | createStudyRejectsEndDateBeforeStartDate | ✅ passou | 1 ms | Backend · JUnit |
| StudyServiceTest | createStudyRejectsInactiveResearcher | ✅ passou | 1 ms | Backend · JUnit |
| StudyServiceTest | createStudyRejectsParticipantLimitOutsideContract(Integer)[1] | ✅ passou | 1 ms | Backend · JUnit |
| StudyServiceTest | createStudyRejectsParticipantLimitOutsideContract(Integer)[2] | ✅ passou | 1 ms | Backend · JUnit |
| StudyServiceTest | createStudyRejectsParticipantLimitOutsideContract(Integer)[3] | ✅ passou | 1 ms | Backend · JUnit |
| StudyServiceTest | createStudyRejectsParticipantLimitOutsideContract(Integer)[4] | ✅ passou | 1 ms | Backend · JUnit |
| StudyServiceTest | createStudyRejectsParticipantLimitOutsideContract(Integer)[5] | ✅ passou | 1 ms | Backend · JUnit |
| StudyServiceTest | createStudyRejectsUnknownResponsibleUser | ✅ passou | 1 ms | Backend · JUnit |
| StudyServiceTest | createStudyRejectsUserWithoutResearcherRole | ✅ passou | 1 ms | Backend · JUnit |
| StudyServiceTest | executionIsBlockedUntilParticipantModuleProvidesReadiness | ✅ passou | 1 ms | Backend · JUnit |
| StudyServiceTest | executionIsBlockedWhenNoActiveParticipantExists | ✅ passou | 2 ms | Backend · JUnit |
| StudyServiceTest | getStudyRejectsUnknownId | ✅ passou | 2 ms | Backend · JUnit |
| StudyServiceTest | listAndGetStudiesReturnRepositoryResults | ✅ passou | 1 ms | Backend · JUnit |
| StudyServiceTest | otherResearcherCannotUpdateOrChangeStatus | ✅ passou | 2 ms | Backend · JUnit |
| StudyServiceTest | recruitmentCanReturnToPlanning | ✅ passou | 2 ms | Backend · JUnit |
| StudyServiceTest | recruitmentIsBlockedUntilCriteriaModuleProvidesReadiness | ✅ passou | 2 ms | Backend · JUnit |
| StudyServiceTest | updateStudyAcceptsParticipantLimitBoundaries(int)[1] | ✅ passou | 1 ms | Backend · JUnit |
| StudyServiceTest | updateStudyAcceptsParticipantLimitBoundaries(int)[2] | ✅ passou | 1 ms | Backend · JUnit |
| StudyServiceTest | updateStudyChangesManagedEntityAfterValidation | ✅ passou | 2 ms | Backend · JUnit |
| StudyServiceTest | updateStudyKeepsOriginalDataWhenValidationFails | ✅ passou | 1 ms | Backend · JUnit |
| StudyServiceTest | updateStudyRejectsInvalidParticipantLimitWithoutChangingData(Integer)[1] | ✅ passou | 1 ms | Backend · JUnit |
| StudyServiceTest | updateStudyRejectsInvalidParticipantLimitWithoutChangingData(Integer)[2] | ✅ passou | 1 ms | Backend · JUnit |
| StudyServiceTest | updateStudyRejectsInvalidParticipantLimitWithoutChangingData(Integer)[3] | ✅ passou | 1 ms | Backend · JUnit |
| StudyServiceTest | updateStudyRejectsInvalidParticipantLimitWithoutChangingData(Integer)[4] | ✅ passou | 1 ms | Backend · JUnit |
| StudyServiceTest | updateStudyRejectsInvalidParticipantLimitWithoutChangingData(Integer)[5] | ✅ passou | 0 ms | Backend · JUnit |
| StudyStatusIntegrationTest | cancellationRequiresReasonAndRestoresOnlyThePreviousState | ✅ passou | 180 ms | Backend · JUnit |
| StudyStatusIntegrationTest | cancelledExecutionCannotBeRestored | ✅ passou | 173 ms | Backend · JUnit |
| StudyStatusIntegrationTest | cancelledRecruitmentCanReturnToRecruitment | ✅ passou | 172 ms | Backend · JUnit |
| StudyStatusIntegrationTest | missingOrUnknownStatusIsRejectedBeforeChangingTheStudy | ✅ passou | 162 ms | Backend · JUnit |
| StudyStatusIntegrationTest | otherResearcherCannotChangeThisStudy | ✅ passou | 331 ms | Backend · JUnit |
| StudyStatusIntegrationTest | recruitmentCanReturnToPlanningButClosedStudyCannotReturn | ✅ passou | 182 ms | Backend · JUnit |
| StudyStatusIntegrationTest | recruitmentNeedsVisitAndCriteriaAndExecutionNeedsIncludedParticipant | ✅ passou | 204 ms | Backend · JUnit |
| StudyStatusIntegrationTest | rolesOtherThanResearcherCannotChangeStatus(UserRole)[1] | ✅ passou | 307 ms | Backend · JUnit |
| StudyStatusIntegrationTest | rolesOtherThanResearcherCannotChangeStatus(UserRole)[2] | ✅ passou | 307 ms | Backend · JUnit |
| StudyStatusIntegrationTest | rolesOtherThanResearcherCannotChangeStatus(UserRole)[3] | ✅ passou | 305 ms | Backend · JUnit |
| StudyStatusIntegrationTest | skippedAndRepeatedTransitionsReturnConflictWithoutChangingStoredState | ✅ passou | 170 ms | Backend · JUnit |
| StudyStatusIntegrationTest | staleExpectedStatusReturnsItsOwnConflict | ✅ passou | 168 ms | Backend · JUnit |
| StudyStatusIntegrationTest | unauthenticatedRequestCannotChangeStatus | ✅ passou | 157 ms | Backend · JUnit |
| StudyStatusIntegrationTest | unknownStudyReturnsNotFound | ✅ passou | 164 ms | Backend · JUnit |
| StudyStatusIntegrationTest | validTransitionsPersistAndEditingDoesNotResetStatus | ✅ passou | 194 ms | Backend · JUnit |
| Token expirado | expiredActivationCodeIsReplacedByCoordinatorAndOnlyTheNewCodeWorks_RF02_RF08 | ✅ passou | 539 ms | Backend · JUnit |
| Token expirado | expiredCoordinatorTokenCannotInviteCancelOrInclude_RF08_RF11 | ✅ passou | 458 ms | Backend · JUnit |
| Token expirado | expiredParticipantTokenCannotListOrDecideInvitations_RF10 | ✅ passou | 305 ms | Backend · JUnit |
| Token expirado | expiredTokenCannotChangePassword_RF02 | ✅ passou | 303 ms | Backend · JUnit |
| UserControllerTest | createReturnsLocationAndNeverExposesPasswordHash | ✅ passou | 2 ms | Backend · JUnit |
| UserControllerTest | deactivateReturnsInactiveUser | ✅ passou | 5 ms | Backend · JUnit |
| UserControllerTest | deleteReturnsNoContent | ✅ passou | 2 ms | Backend · JUnit |
| UserControllerTest | duplicateEmailIsReportedAsConflict | ✅ passou | 14 ms | Backend · JUnit |
| UserControllerTest | invalidBodyIsRejectedBeforeCallingService | ✅ passou | 4 ms | Backend · JUnit |
| UserControllerTest | lastActiveAdministratorIsReportedAsConflictWithContractCode | ✅ passou | 3 ms | Backend · JUnit |
| UserControllerTest | missingUserIsReportedAsNotFound | ✅ passou | 3 ms | Backend · JUnit |
| UserControllerTest | selfAccountChangeIsReportedAsConflictWithContractCode | ✅ passou | 18 ms | Backend · JUnit |
| UserControllerTest | updateAcceptsDetailsAndRole | ✅ passou | 7 ms | Backend · JUnit |
| UserIntegrationTest | administratorCanEditOwnNameAndEmailButCannotChangeRoleDeactivateOrDeleteSelf | ✅ passou | 237 ms | Backend · JUnit |
| UserIntegrationTest | concurrentDeactivationOfTwoActiveAdministratorsKeepsOneActive | ✅ passou | 394 ms | Backend · JUnit |
| UserIntegrationTest | createAndUpdateRejectParticipantRoleWithoutChangingUsers | ✅ passou | 234 ms | Backend · JUnit |
| UserIntegrationTest | createdUserIsStoredWithBcryptHashAndCanLogin | ✅ passou | 378 ms | Backend · JUnit |
| UserIntegrationTest | createResponseLocationPointsToTheNewUser | ✅ passou | 307 ms | Backend · JUnit |
| UserIntegrationTest | deactivatedUserIsKeptAndCanBeReactivatedToLoginAgain | ✅ passou | 389 ms | Backend · JUnit |
| UserIntegrationTest | deleteOfUnknownUserIsNotFound | ✅ passou | 254 ms | Backend · JUnit |
| UserIntegrationTest | deleteRemovesTheUser | ✅ passou | 234 ms | Backend · JUnit |
| UserIntegrationTest | duplicateEmailIgnoringCaseIsAConflict | ✅ passou | 232 ms | Backend · JUnit |
| UserIntegrationTest | emailIsStoredInLowerCase | ✅ passou | 314 ms | Backend · JUnit |
| UserIntegrationTest | getReturnsTheStoredUser | ✅ passou | 231 ms | Backend · JUnit |
| UserIntegrationTest | invalidBodyIsRejectedWithoutCreatingUser | ✅ passou | 233 ms | Backend · JUnit |
| UserIntegrationTest | lastActiveAdministratorCannotBeDemotedDeactivatedOrDeleted | ✅ passou | 387 ms | Backend · JUnit |
| UserIntegrationTest | listExcludesParticipantAccounts | ✅ passou | 306 ms | Backend · JUnit |
| UserIntegrationTest | listReturnsEveryUserWithoutPasswordData | ✅ passou | 231 ms | Backend · JUnit |
| UserIntegrationTest | participantAccountIsNotAccessibleThroughAdministrativeRoutes | ✅ passou | 250 ms | Backend · JUnit |
| UserIntegrationTest | researcherResponsibleForAStudyCannotBeDeleted | ✅ passou | 236 ms | Backend · JUnit |
| UserIntegrationTest | unknownRoleIsRejectedWithoutCreatingUser | ✅ passou | 233 ms | Backend · JUnit |
| UserIntegrationTest | unknownUserIsNotFound | ✅ passou | 230 ms | Backend · JUnit |
| UserIntegrationTest | updateKeepingTheSameEmailIsAccepted | ✅ passou | 233 ms | Backend · JUnit |
| UserIntegrationTest | updateOfUnknownUserIsNotFound | ✅ passou | 230 ms | Backend · JUnit |
| UserIntegrationTest | updatePersistsDetailsAndRoleAndTheNewEmailIsUsedToLogin | ✅ passou | 312 ms | Backend · JUnit |
| UserIntegrationTest | updateToAnEmailOfAnotherUserIsAConflictAndKeepsTheStoredData | ✅ passou | 234 ms | Backend · JUnit |
| UserServiceTest | createUserNormalizesEmailAndStoresDelegatingBcryptHash | ✅ passou | 148 ms | Backend · JUnit |
| UserServiceTest | createUserRejectsEmailAlreadyInUseIgnoringCase | ✅ passou | 1 ms | Backend · JUnit |
| UserServiceTest | deactivateAndDeleteRejectOwnAccount | ✅ passou | 2 ms | Backend · JUnit |
| UserServiceTest | deactivateAndReactivateUserWithoutDeletingIt | ✅ passou | 1 ms | Backend · JUnit |
| UserServiceTest | delegatingEncoderAcceptsExistingDemoUserHash | ✅ passou | 289 ms | Backend · JUnit |
| UserServiceTest | deleteUserDoesNotRemoveUnknownRecord | ✅ passou | 1 ms | Backend · JUnit |
| UserServiceTest | deleteUserRemovesExistingRecord | ✅ passou | 1 ms | Backend · JUnit |
| UserServiceTest | getUserRejectsUnknownId | ✅ passou | 52 ms | Backend · JUnit |
| UserServiceTest | operationsAllowRemovingAdminStatusWhenAnotherActiveAdministratorRemains | ✅ passou | 1 ms | Backend · JUnit |
| UserServiceTest | operationsRejectRemovingLastActiveAdministrator | ✅ passou | 2 ms | Backend · JUnit |
| UserServiceTest | suspendPendingActivationRevertsActiveFlagOnlyForPendingParticipants | ✅ passou | 1 ms | Backend · JUnit |
| UserServiceTest | updateUserAllowsAdministratorToEditOwnNameAndEmailKeepingRole | ✅ passou | 1 ms | Backend · JUnit |
| UserServiceTest | updateUserAllowsSameEmailAndChangesDetailsAndRole | ✅ passou | 1 ms | Backend · JUnit |
| UserServiceTest | updateUserPreservesDataWhenNewEmailIsAlreadyInUse | ✅ passou | 2 ms | Backend · JUnit |
| UserServiceTest | updateUserRejectsChangingOwnRole | ✅ passou | 1 ms | Backend · JUnit |
| Vínculo da conta e convite | activeAccountDoesNotReceiveANewActivationCode_RF08 | ✅ passou | 381 ms | Backend · JUnit |
| Vínculo da conta e convite | cancelledCandidacyDoesNotReceiveANewActivationCode_RF08 | ✅ passou | 533 ms | Backend · JUnit |
| Vínculo da conta e convite | deactivatedParticipantAccountIsNotLinked_RF08 | ✅ passou | 453 ms | Backend · JUnit |
| Vínculo da conta e convite | emailIsMatchedIgnoringCaseAndLinksTheExistingAccount_RF08 | ✅ passou | 458 ms | Backend · JUnit |
| Vínculo da conta e convite | sameAccountCannotHaveTwoOpenCandidaciesInTheStudy_RF08 | ✅ passou | 378 ms | Backend · JUnit |
| VisitRescheduleControllerTest | decideMapsConflictValidationAndNotFoundExceptionsToProblemDetail | ✅ passou | 7 ms | Backend · JUnit |
| VisitRescheduleControllerTest | decideRejectsInvalidIfMatchHeaderBeforeCallingService(String)[1] | ✅ passou | 3 ms | Backend · JUnit |
| VisitRescheduleControllerTest | decideRejectsInvalidIfMatchHeaderBeforeCallingService(String)[2] | ✅ passou | 3 ms | Backend · JUnit |
| VisitRescheduleControllerTest | decideRejectsInvalidIfMatchHeaderBeforeCallingService(String)[3] | ✅ passou | 2 ms | Backend · JUnit |
| VisitRescheduleControllerTest | decideRejectsInvalidIfMatchHeaderBeforeCallingService(String)[4] | ✅ passou | 3 ms | Backend · JUnit |
| VisitRescheduleControllerTest | decideRejectsInvalidIfMatchHeaderBeforeCallingService(String)[5] | ✅ passou | 2 ms | Backend · JUnit |
| VisitRescheduleControllerTest | decideReturnsEtagAndNewVisitOnAcceptAndOmitsNewVisitOnDecline | ✅ passou | 21 ms | Backend · JUnit |
| VisitRescheduleControllerTest | listForwardsFiltersRejectsInvalidStatusEnumAndMapsErrors | ✅ passou | 22 ms | Backend · JUnit |
| VisitRescheduleControllerTest | listSerializesPendingWithoutNullFieldsAndAcceptedWithResolutionMetadata | ✅ passou | 4 ms | Backend · JUnit |
| VisitRescheduleIntegrationTest | acceptingRescheduleAtomicallyCancelsOriginalAndCreatesNewVisitWithoutConfirmation | ✅ passou | 822 ms | Backend · JUnit |
| VisitRescheduleIntegrationTest | acceptRollsBackAtomicallyWhenUpdatingRequestFailsAndSucceedsOnRetry | ✅ passou | 863 ms | Backend · JUnit |
| VisitRescheduleIntegrationTest | boundariesTimezonePasswordChangeBlockAuthAndCrossStudyIsolationAreEnforced | ✅ passou | 910 ms | Backend · JUnit |
| VisitRescheduleIntegrationTest | concurrentConfirmationsAndDuplicateRescheduleRequestsStayConsistent | ✅ passou | 799 ms | Backend · JUnit |
| VisitRescheduleIntegrationTest | concurrentDecisionsAndRequestAgainstOutcomeNeverLeaveInconsistentState | ✅ passou | 817 ms | Backend · JUnit |
| VisitRescheduleIntegrationTest | confirmationIsIdempotentPreservesScheduledStatusAndDoesNotIncrementVersion | ✅ passou | 924 ms | Backend · JUnit |
| VisitRescheduleIntegrationTest | confirmationValidatesOwnershipPermissionsAndStateConflicts | ✅ passou | 830 ms | Backend · JUnit |
| VisitRescheduleIntegrationTest | databaseConstraintsEnforceV16IntegrityRules | ✅ passou | 770 ms | Backend · JUnit |
| VisitRescheduleIntegrationTest | decliningValidatesRulesWorksInPlanningPreservesVisitAndAllowsNewRequest | ✅ passou | 828 ms | Backend · JUnit |
| VisitRescheduleIntegrationTest | listStudyRescheduleRequestsOrdersPendingFifoThenDecidedDescendingAndFilters | ✅ passou | 865 ms | Backend · JUnit |
| VisitRescheduleIntegrationTest | pendingRequestsAreCancelledAutomaticallyOnOutcomeWithdrawalAndStudyCancellation | ✅ passou | 862 ms | Backend · JUnit |
| VisitRescheduleIntegrationTest | rescheduleRequestValidatesInputBlocksDuplicateAndAllowsConfirmationWhilePending | ✅ passou | 946 ms | Backend · JUnit |
| VisitRescheduleIntegrationTest | swaggerOpenApiExposesAllRf19Endpoints | ✅ passou | 2,29 s | Backend · JUnit |
| VisitRescheduleRequestTest | acceptTransitionsPendingRequestAndBlocksSecondDecision | ✅ passou | 1 ms | Backend · JUnit |
| VisitRescheduleRequestTest | cancelledRequestRejectsAcceptAndDecline | ✅ passou | 1 ms | Backend · JUnit |
| VisitRescheduleRequestTest | declineRejectsMissingOrBlankJustification(String)[1] | ✅ passou | 2 ms | Backend · JUnit |
| VisitRescheduleRequestTest | declineRejectsMissingOrBlankJustification(String)[2] | ✅ passou | 1 ms | Backend · JUnit |
| VisitRescheduleRequestTest | declineRejectsMissingOrBlankJustification(String)[3] | ✅ passou | 1 ms | Backend · JUnit |
| VisitRescheduleRequestTest | declineRejectsMissingOrBlankJustification(String)[4] | ✅ passou | 1 ms | Backend · JUnit |
| VisitRescheduleRequestTest | declineRequiresNonBlankNoteTransitionsPendingRequestAndBlocksRepeatedDecision | ✅ passou | 1 ms | Backend · JUnit |
| VisitRescheduleServiceTest | confirmPresenceLocksInOrderPersistsOnceAndIsIdempotentOnRepeat | ✅ passou | 366 ms | Backend · JUnit |
| VisitRescheduleServiceTest | confirmPresenceRejectsReadOnlyStudies(StudyStatus)[1] | ✅ passou | 5 ms | Backend · JUnit |
| VisitRescheduleServiceTest | confirmPresenceRejectsReadOnlyStudies(StudyStatus)[2] | ✅ passou | 4 ms | Backend · JUnit |
| VisitRescheduleServiceTest | confirmPresenceRejectsWithdrawnParticipantFinalVisitAndNonFutureVisit | ✅ passou | 8 ms | Backend · JUnit |
| VisitRescheduleServiceTest | confirmPresenceThrowsNotFoundWhenLockedVisitDisappears | ✅ passou | 5 ms | Backend · JUnit |
| VisitRescheduleServiceTest | createRequestEnforcesFortalezaTimezonePeriodBoundariesAndExactFutureCheck | ✅ passou | 7 ms | Backend · JUnit |
| VisitRescheduleServiceTest | createRequestTranslatesUniqueIndexViolationAndRethrowsUnrelatedIntegrityError | ✅ passou | 7 ms | Backend · JUnit |
| VisitRescheduleServiceTest | decideAcceptedLocksInOrderCreatesNewVisitAndHandlesActiveVisitConflicts | ✅ passou | 13 ms | Backend · JUnit |
| VisitRescheduleServiceTest | decideAcceptedTranslatesActiveVisitUniqueConstraintAndRethrowsUnrelated | ✅ passou | 20 ms | Backend · JUnit |
| VisitRescheduleServiceTest | decideRejectsVersionMismatchReadOnlyPlanningAcceptWithdrawnNonPendingAndFinalVisit | ✅ passou | 12 ms | Backend · JUnit |
| VisitRescheduleServiceTest | decideThrowsNotFoundWhenScopeVisitOrRequestMissing | ✅ passou | 6 ms | Backend · JUnit |
| VisitRescheduleServiceTest | decideValidatesInputPayloadBeforeAcquiringAnyLock | ✅ passou | 4 ms | Backend · JUnit |
| VisitRescheduleServiceTest | findLatestByVisitIdsSkipsEmptyAndKeepsMostRecentPerVisit | ✅ passou | 6 ms | Backend · JUnit |
| VisitRescheduleServiceTest | listByStudyRejectsNonPositiveParticipantId(long)[1] | ✅ passou | 5 ms | Backend · JUnit |
| VisitRescheduleServiceTest | listByStudyRejectsNonPositiveParticipantId(long)[2] | ✅ passou | 3 ms | Backend · JUnit |
| VisitRescheduleServiceTest | listByStudySupportsAllFilterCombinationsTieBreaksByIdAndHandlesMissingMetadata | ✅ passou | 7 ms | Backend · JUnit |
| VisitRescheduleServiceTest | validateReasonAcceptsExactFiveHundredAndRejectsLonger | ✅ passou | 3 ms | Backend · JUnit |
| VisitRescheduleServiceTest | validateReasonRejectsBlankBeforeAnyLock(String)[1] | ✅ passou | 14 ms | Backend · JUnit |
| VisitRescheduleServiceTest | validateReasonRejectsBlankBeforeAnyLock(String)[2] | ✅ passou | 4 ms | Backend · JUnit |
| VisitRescheduleServiceTest | validateReasonRejectsBlankBeforeAnyLock(String)[3] | ✅ passou | 3 ms | Backend · JUnit |
| VisitRescheduleServiceTest | validateReasonRejectsBlankBeforeAnyLock(String)[4] | ✅ passou | 3 ms | Backend · JUnit |
| WithdrawalRequestControllerTest | listForwardsOptionalStatusAndParticipantIdFilters | ✅ passou | 2 ms | Backend · JUnit |
| WithdrawalRequestControllerTest | listMapsInvalidParticipantIdAndNotFoundToProblemDetail | ✅ passou | 6 ms | Backend · JUnit |
| WithdrawalRequestControllerTest | listRejectsInvalidStatusEnumBeforeCallingService | ✅ passou | 2 ms | Backend · JUnit |
| WithdrawalRequestControllerTest | listSerializesPendingWithoutNullFieldsAndResolvedWithResolutionMetadata | ✅ passou | 7 ms | Backend · JUnit |
| WithdrawalRequestIntegrationTest | closingOrCancellingStudyAutomaticallyCancelsPendingWithdrawalRequests | ✅ passou | 998 ms | Backend · JUnit |
| WithdrawalRequestIntegrationTest | concurrentVoluntaryRequestAgainstRf16NeverLeavesPendingRequestForWithdrawnParticipant | ✅ passou | 673 ms | Backend · JUnit |
| WithdrawalRequestIntegrationTest | concurrentVoluntaryRequestAgainstStudyCancellationNeverLeavesPendingRequestInCancelledStudy | ✅ passou | 656 ms | Backend · JUnit |
| WithdrawalRequestIntegrationTest | concurrentWithdrawalRequestsAllowOnlyOnePendingRecord | ✅ passou | 739 ms | Backend · JUnit |
| WithdrawalRequestIntegrationTest | databaseConstraintsRejectInvalidStatusBlankReasonAndInconsistentResolutionMetadata | ✅ passou | 569 ms | Backend · JUnit |
| WithdrawalRequestIntegrationTest | executingRf16WithdrawalAtomicallyCompletesPendingRequestAndCancelsFutureVisits | ✅ passou | 668 ms | Backend · JUnit |
| WithdrawalRequestIntegrationTest | listStudyWithdrawalRequestsOrdersPendingFifoThenResolvedDescendingAndFilters | ✅ passou | 2,16 s | Backend · JUnit |
| WithdrawalRequestIntegrationTest | participantRequestsWithdrawalWithAndWithoutReasonBlocksDuplicateAndSeesPendingInMeStudies | ✅ passou | 1,59 s | Backend · JUnit |
| WithdrawalRequestIntegrationTest | reasonBoundaryPasswordChangeBlockAndListQueryValidationAreEnforced | ✅ passou | 1,23 s | Backend · JUnit |
| WithdrawalRequestIntegrationTest | rf16IntegrationRollsBackAtomicallyOnRequestCompletionOrVisitCancellationFailure | ✅ passou | 678 ms | Backend · JUnit |
| WithdrawalRequestIntegrationTest | rf16WithdrawalCompletesOnlyTargetParticipantAndWorksWithoutVoluntaryRequest | ✅ passou | 1,61 s | Backend · JUnit |
| WithdrawalRequestIntegrationTest | studyLifecycleEnforcesMandatoryTxPreservesCompletedAndIsolatesOtherStudies | ✅ passou | 1,61 s | Backend · JUnit |
| WithdrawalRequestIntegrationTest | swaggerOpenApiExposesAllRf20Endpoints | ✅ passou | 1,03 s | Backend · JUnit |
| WithdrawalRequestIntegrationTest | withdrawalRequestValidatesOwnershipPermissionsPlanningAndReadOnlyOrWithdrawnConflicts | ✅ passou | 1,19 s | Backend · JUnit |
| WithdrawalRequestServiceTest | findLatestByParticipantIdsHandlesEmptyAndKeepsFirstOrderedRowPerParticipant | ✅ passou | 0 ms | Backend · JUnit |
| WithdrawalRequestServiceTest | lifecycleAdapterDelegatesCancelPendingWithdrawalRequests | ✅ passou | 1 ms | Backend · JUnit |
| WithdrawalRequestServiceTest | listByStudyRejectsNonPositiveParticipantIdBeforeQuerying(long)[1] | ✅ passou | 1 ms | Backend · JUnit |
| WithdrawalRequestServiceTest | listByStudyRejectsNonPositiveParticipantIdBeforeQuerying(long)[2] | ✅ passou | 1 ms | Backend · JUnit |
| WithdrawalRequestServiceTest | listByStudyRejectsNonPositiveParticipantIdBeforeQuerying(long)[3] | ✅ passou | 1 ms | Backend · JUnit |
| WithdrawalRequestServiceTest | listByStudySupportsAllFilterCombinationsAndSkipsNameLookupWhenEmpty | ✅ passou | 1 ms | Backend · JUnit |
| WithdrawalRequestServiceTest | listByStudyTieBreaksEqualRequestedAtById | ✅ passou | 2 ms | Backend · JUnit |
| WithdrawalRequestServiceTest | participantViewResponseReturnsNullForMissingRequest | ✅ passou | 1 ms | Backend · JUnit |
| WithdrawalRequestServiceTest | requestVoluntaryWithdrawalAcceptsExactFiveHundredCharsAndRejectsLongerBeforeLocking | ✅ passou | 2 ms | Backend · JUnit |
| WithdrawalRequestServiceTest | requestVoluntaryWithdrawalAllowsAllWritableStudyStatuses(StudyStatus)[1] | ✅ passou | 33 ms | Backend · JUnit |
| WithdrawalRequestServiceTest | requestVoluntaryWithdrawalAllowsAllWritableStudyStatuses(StudyStatus)[2] | ✅ passou | 1 ms | Backend · JUnit |
| WithdrawalRequestServiceTest | requestVoluntaryWithdrawalAllowsAllWritableStudyStatuses(StudyStatus)[3] | ✅ passou | 2 ms | Backend · JUnit |
| WithdrawalRequestServiceTest | requestVoluntaryWithdrawalLocksStudyBeforeParticipantAndTruncatesTimestamp | ✅ passou | 2 ms | Backend · JUnit |
| WithdrawalRequestServiceTest | requestVoluntaryWithdrawalNormalizesNullOrBlankReasonToNull(String)[1] | ✅ passou | 1 ms | Backend · JUnit |
| WithdrawalRequestServiceTest | requestVoluntaryWithdrawalNormalizesNullOrBlankReasonToNull(String)[2] | ✅ passou | 1 ms | Backend · JUnit |
| WithdrawalRequestServiceTest | requestVoluntaryWithdrawalNormalizesNullOrBlankReasonToNull(String)[3] | ✅ passou | 1 ms | Backend · JUnit |
| WithdrawalRequestServiceTest | requestVoluntaryWithdrawalNormalizesNullOrBlankReasonToNull(String)[4] | ✅ passou | 1 ms | Backend · JUnit |
| WithdrawalRequestServiceTest | requestVoluntaryWithdrawalRejectsAlreadyWithdrawnParticipant | ✅ passou | 1 ms | Backend · JUnit |
| WithdrawalRequestServiceTest | requestVoluntaryWithdrawalRejectsExistingPendingRequest | ✅ passou | 2 ms | Backend · JUnit |
| WithdrawalRequestServiceTest | requestVoluntaryWithdrawalRejectsMissingOwnershipWithoutLockingStudy | ✅ passou | 1 ms | Backend · JUnit |
| WithdrawalRequestServiceTest | requestVoluntaryWithdrawalRejectsReadOnlyStudyStatuses(StudyStatus)[1] | ✅ passou | 1 ms | Backend · JUnit |
| WithdrawalRequestServiceTest | requestVoluntaryWithdrawalRejectsReadOnlyStudyStatuses(StudyStatus)[2] | ✅ passou | 1 ms | Backend · JUnit |
| WithdrawalRequestServiceTest | requestVoluntaryWithdrawalThrowsNotFoundWhenLockedParticipantDisappears | ✅ passou | 0 ms | Backend · JUnit |
| WithdrawalRequestServiceTest | requestVoluntaryWithdrawalTranslatesPendingUniqueIndexViolationAndRethrowsOtherIntegrityErrors | ✅ passou | 2 ms | Backend · JUnit |
| web/src/components/auth/ProtectedRoute.test.tsx | Rotas protegidas e menu por perfil (T5.2) › bloqueia /dashboard e oculta o atalho para ADMINISTRATOR sem consultar a API | ✅ passou | 25 ms | Web · Vitest |
| web/src/components/auth/ProtectedRoute.test.tsx | Rotas protegidas e menu por perfil (T5.2) › bloqueia acesso direto de COORDINATOR a /usuarios sem consultar a API | ✅ passou | 35 ms | Web · Vitest |
| web/src/components/auth/ProtectedRoute.test.tsx | Rotas protegidas e menu por perfil (T5.2) › bloqueia acesso direto de RESEARCHER à rota /usuarios com página 403 | ✅ passou | 25 ms | Web · Vitest |
| web/src/components/auth/ProtectedRoute.test.tsx | Rotas protegidas e menu por perfil (T5.2) › encaminha PARTICIPANT autenticado para tela 403 sem itens administrativos no menu | ✅ passou | 16 ms | Web · Vitest |
| web/src/components/auth/ProtectedRoute.test.tsx | Rotas protegidas e menu por perfil (T5.2) › exibe apenas os itens de menu permitidos para o perfil ADMINISTRATOR e bloqueia /estudos com 403 | ✅ passou | 44 ms | Web · Vitest |
| web/src/components/auth/ProtectedRoute.test.tsx | Rotas protegidas e menu por perfil (T5.2) › exibe apenas os itens de menu permitidos para o perfil RESEARCHER | ✅ passou | 172 ms | Web · Vitest |
| web/src/components/auth/ProtectedRoute.test.tsx | Rotas protegidas e menu por perfil (T5.2) › redireciona usuário não autenticado para /login ao acessar rota protegida | ✅ passou | 23 ms | Web · Vitest |
| web/src/components/auth/ProtectedRoute.test.tsx | Rotas protegidas e menu por perfil (T5.2) › T32.4: bloqueia /pacientes para ADMINISTRATOR sem consultar a API nem mostrar o menu | ✅ passou | 205 ms | Web · Vitest |
| web/src/components/auth/ProtectedRoute.test.tsx | Rotas protegidas e menu por perfil (T5.2) › T32.4: bloqueia /pacientes para PARTICIPANT sem consultar a API nem mostrar o menu | ✅ passou | 17 ms | Web · Vitest |
| web/src/components/auth/ProtectedRoute.test.tsx | Rotas protegidas e menu por perfil (T5.2) › T32.4: bloqueia /pacientes para RESEARCHER sem consultar a API nem mostrar o menu | ✅ passou | 42 ms | Web · Vitest |
| web/src/components/auth/ProtectedRoute.test.tsx | Rotas protegidas e menu por perfil (T5.2) › T32.4: coordenador acessa /pacientes e vê o menu dedicado | ✅ passou | 87 ms | Web · Vitest |
| web/src/components/candidatos/AvaliacaoElegibilidade.test.tsx | RF09 / RF10 — integração com o andamento (T17.8) › RF09-E01: respostas locais completas não antecipam o parecer retornado pela API | ✅ passou | 257 ms | Web · Vitest |
| web/src/components/candidatos/AvaliacaoElegibilidade.test.tsx | Tela de avaliação de elegibilidade (RF09 - T13.3 / T13.4) › apresenta visualmente resultado Inelegível quando critério de exclusão se aplica | ✅ passou | 25 ms | Web · Vitest |
| web/src/components/candidatos/AvaliacaoElegibilidade.test.tsx | Tela de avaliação de elegibilidade (RF09 - T13.3 / T13.4) › bloqueia edição para perfil sem permissão (RESEARCHER) e para estudo fora de recrutamento | ✅ passou | 42 ms | Web · Vitest |
| web/src/components/candidatos/AvaliacaoElegibilidade.test.tsx | Tela de avaliação de elegibilidade (RF09 - T13.3 / T13.4) › envia avaliação completa, confere payload JSON e apresenta visualmente resultado Elegível | ✅ passou | 62 ms | Web · Vitest |
| web/src/components/candidatos/AvaliacaoElegibilidade.test.tsx | Tela de avaliação de elegibilidade (RF09 - T13.3 / T13.4) › envia avaliação parcial apenas com os critérios respondidos e mantém status pendente | ✅ passou | 140 ms | Web · Vitest |
| web/src/components/candidatos/AvaliacaoElegibilidade.test.tsx | Tela de avaliação de elegibilidade (RF09 - T13.3 / T13.4) › exibe aviso claro quando o estudo não possui critérios cadastrados | ✅ passou | 28 ms | Web · Vitest |
| web/src/components/candidatos/AvaliacaoElegibilidade.test.tsx | Tela de avaliação de elegibilidade (RF09 - T13.3 / T13.4) › renderiza critérios separando visualmente inclusão e exclusão e exibe parecer pendente | ✅ passou | 58 ms | Web · Vitest |
| web/src/components/candidatos/AvaliacaoElegibilidade.test.tsx | Tela de avaliação de elegibilidade (RF09 - T13.3 / T13.4) › trata falha HTTP ao salvar (HTTP 409) e ao carregar sem perder o contexto da tela | ✅ passou | 77 ms | Web · Vitest |
| web/src/components/candidatos/CardCandidato.test.tsx | RF08-CARD02 / T24.5: ACTIVE mantém a cor semântica e as ações permitidas | ✅ passou | 18 ms | Web · Vitest |
| web/src/components/candidatos/CardCandidato.test.tsx | RF08-CARD02 / T24.5: CANCELLED mantém a cor semântica e as ações permitidas | ✅ passou | 4 ms | Web · Vitest |
| web/src/components/candidatos/CardCandidato.test.tsx | RF08-CARD02 / T24.5: CONSENT_PENDING mantém a cor semântica e as ações permitidas | ✅ passou | 20 ms | Web · Vitest |
| web/src/components/candidatos/CardCandidato.test.tsx | RF08-CARD02 / T24.5: DECLINED mantém a cor semântica e as ações permitidas | ✅ passou | 18 ms | Web · Vitest |
| web/src/components/candidatos/CardCandidato.test.tsx | RF08-CARD02 / T24.5: GRANTED mantém a cor semântica e as ações permitidas | ✅ passou | 28 ms | Web · Vitest |
| web/src/components/candidatos/CardCandidato.test.tsx | RF08-CARD02 / T24.5: INCLUDED mantém a cor semântica e as ações permitidas | ✅ passou | 4 ms | Web · Vitest |
| web/src/components/candidatos/CardCandidato.test.tsx | RF08-CARD02 / T24.5: INVITED mantém a cor semântica e as ações permitidas | ✅ passou | 18 ms | Web · Vitest |
| web/src/components/candidatos/CardCandidato.test.tsx | RF08-CARD04: encaminha o candidato original nas ações sem acrescentar dados de apresentação | ✅ passou | 17 ms | Web · Vitest |
| web/src/components/candidatos/CardCandidato.test.tsx | RF08-CARD05: mantém situação e elegibilidade visíveis em modo de consulta | ✅ passou | 5 ms | Web · Vitest |
| web/src/components/candidatos/CardCandidato.test.tsx | RF10-CARD06: preserva a decisão final do candidato e o motivo do cancelamento | ✅ passou | 8 ms | Web · Vitest |
| web/src/components/candidatos/CardCandidato.test.tsx | RF11-CARD01: bloqueia a inclusão e explica estudo fora do recrutamento | ✅ passou | 147 ms | Web · Vitest |
| web/src/components/candidatos/CardCandidato.test.tsx | RF11-CARD01: bloqueia a inclusão e explica sem vagas | ✅ passou | 29 ms | Web · Vitest |
| web/src/components/candidatos/CardCandidato.test.tsx | RF11-CARD01: bloqueia a inclusão e explica vagas ainda desconhecidas | ✅ passou | 13 ms | Web · Vitest |
| web/src/components/candidatos/CardCandidato.test.tsx | RF11-CARD03: não oferece inclusão sem as pré-condições do candidato ({ …(2) }) | ✅ passou | 3 ms | Web · Vitest |
| web/src/components/candidatos/CardCandidato.test.tsx | RF11-CARD03: não oferece inclusão sem as pré-condições do candidato ({ eligibilityStatus: 'ELIGIBLE', …(1) }) | ✅ passou | 3 ms | Web · Vitest |
| web/src/components/candidatos/CardCandidato.test.tsx | RF11-CARD03: não oferece inclusão sem as pré-condições do candidato ({ eligibilityStatus: 'ELIGIBLE', …(1) }) | ✅ passou | 2 ms | Web · Vitest |
| web/src/components/candidatos/CardCandidato.test.tsx | RF11-CARD03: não oferece inclusão sem as pré-condições do candidato ({ eligibilityStatus: 'PENDING', …(1) }) | ✅ passou | 3 ms | Web · Vitest |
| web/src/components/candidatos/CardCandidato.test.tsx | RF11-CARD07: não presume recrutamento quando o contexto do estudo não foi informado | ✅ passou | 9 ms | Web · Vitest |
| web/src/components/candidatos/CardCandidato.test.tsx | RF11-CARD08: consentimento e elegibilidade não sobrescrevem situação ACTIVE da API | ✅ passou | 3 ms | Web · Vitest |
| web/src/components/candidatos/CardCandidato.test.tsx | RF11-CARD08: consentimento e elegibilidade não sobrescrevem situação CANCELLED da API | ✅ passou | 4 ms | Web · Vitest |
| web/src/components/candidatos/CardCandidato.test.tsx | RF11-CARD08: consentimento e elegibilidade não sobrescrevem situação CONSENT_PENDING da API | ✅ passou | 6 ms | Web · Vitest |
| web/src/components/candidatos/CardCandidato.test.tsx | RF11-CARD08: consentimento e elegibilidade não sobrescrevem situação DECLINED da API | ✅ passou | 7 ms | Web · Vitest |
| web/src/components/candidatos/CardCandidato.test.tsx | RF11-CARD08: consentimento e elegibilidade não sobrescrevem situação INCLUDED da API | ✅ passou | 6 ms | Web · Vitest |
| web/src/components/candidatos/CardCandidato.test.tsx | RF11-CARD08: consentimento e elegibilidade não sobrescrevem situação INVITED da API | ✅ passou | 4 ms | Web · Vitest |
| web/src/components/candidatos/CardCandidato.test.tsx | T24.5 — Elegibilidade: ELIGIBLE usa a cor documentada | ✅ passou | 3 ms | Web · Vitest |
| web/src/components/candidatos/CardCandidato.test.tsx | T24.5 — Elegibilidade: INELIGIBLE usa a cor documentada | ✅ passou | 3 ms | Web · Vitest |
| web/src/components/candidatos/CardCandidato.test.tsx | T24.5 — Elegibilidade: PENDING usa a cor documentada | ✅ passou | 4 ms | Web · Vitest |
| web/src/components/candidatos/ConsentimentoSimulado.test.tsx | RF10 — ConsentimentoSimulado adaptado ao andamento da API (T17.8) › RF10-CS01: decisão CONSENT_PENDING é consultada sem ação de registrar ou reverter consentimento | ✅ passou | 265 ms | Web · Vitest |
| web/src/components/candidatos/ConsentimentoSimulado.test.tsx | RF10 — ConsentimentoSimulado adaptado ao andamento da API (T17.8) › RF10-CS01: decisão DECLINED é consultada sem ação de registrar ou reverter consentimento | ✅ passou | 55 ms | Web · Vitest |
| web/src/components/candidatos/ConsentimentoSimulado.test.tsx | RF10 — ConsentimentoSimulado adaptado ao andamento da API (T17.8) › RF10-CS01: decisão GRANTED é consultada sem ação de registrar ou reverter consentimento | ✅ passou | 69 ms | Web · Vitest |
| web/src/components/candidatos/ConsentimentoSimulado.test.tsx | RF10 — ConsentimentoSimulado adaptado ao andamento da API (T17.8) › RF10-CS02: atualizar consulta aceite registrado no app e então libera inclusão | ✅ passou | 114 ms | Web · Vitest |
| web/src/components/candidatos/ConsentimentoSimulado.test.tsx | RF10 — ConsentimentoSimulado adaptado ao andamento da API (T17.8) › RF10-CS03: pesquisador consulta a decisão final sem controles de escrita | ✅ passou | 42 ms | Web · Vitest |
| web/src/components/candidatos/ModalCancelarCandidatura.test.tsx | RF08 / OBS-CANCELAMENTO — T17.8 › OBS-C01: motivo acima de 500 não envia POST | ✅ passou | 67 ms | Web · Vitest |
| web/src/components/candidatos/ModalCancelarCandidatura.test.tsx | RF08 / OBS-CANCELAMENTO — T17.8 › OBS-C01: motivo espaços não envia POST | ✅ passou | 90 ms | Web · Vitest |
| web/src/components/candidatos/ModalCancelarCandidatura.test.tsx | RF08 / OBS-CANCELAMENTO — T17.8 › OBS-C01: motivo vazio não envia POST | ✅ passou | 274 ms | Web · Vitest |
| web/src/components/candidatos/ModalCancelarCandidatura.test.tsx | RF08 / OBS-CANCELAMENTO — T17.8 › OBS-C02: aceita limite máximo do motivo sem espaços externos | ✅ passou | 79 ms | Web · Vitest |
| web/src/components/candidatos/ModalCancelarCandidatura.test.tsx | RF08 / OBS-CANCELAMENTO — T17.8 › OBS-C02: aceita limite mínimo do motivo sem espaços externos | ✅ passou | 82 ms | Web · Vitest |
| web/src/components/candidatos/ModalCancelarCandidatura.test.tsx | RF08 / OBS-CANCELAMENTO — T17.8 › OBS-C03: conflito CANDIDATE_ALREADY_CANCELLED é literal e atualiza o contexto sem repetir POST | ✅ passou | 101 ms | Web · Vitest |
| web/src/components/candidatos/ModalCancelarCandidatura.test.tsx | RF08 / OBS-CANCELAMENTO — T17.8 › OBS-C03: conflito CANDIDATE_ALREADY_INCLUDED é literal e atualiza o contexto sem repetir POST | ✅ passou | 119 ms | Web · Vitest |
| web/src/components/candidatos/ModalCancelarCandidatura.test.tsx | RF08 / OBS-CANCELAMENTO — T17.8 › OBS-C03: conflito STUDY_NOT_RECRUITING é literal e atualiza o contexto sem repetir POST | ✅ passou | 96 ms | Web · Vitest |
| web/src/components/candidatos/ModalCancelarCandidatura.test.tsx | RF08 / OBS-CANCELAMENTO — T17.8 › OBS-C04: atualização falha bloqueia confirmação e o botão de recuperação não repete POST | ✅ passou | 114 ms | Web · Vitest |
| web/src/components/candidatos/ModalCancelarCandidatura.test.tsx | RF08 / OBS-CANCELAMENTO — T17.8 › OBS-C05: erro de campo da API é literal e mantém o motivo | ✅ passou | 71 ms | Web · Vitest |
| web/src/components/candidatos/ModalCancelarCandidatura.test.tsx | RF08 / OBS-CANCELAMENTO — T17.8 › OBS-C06: contexto não permitido (ACTIVE) impede confirmação | ✅ passou | 26 ms | Web · Vitest |
| web/src/components/candidatos/ModalCancelarCandidatura.test.tsx | RF08 / OBS-CANCELAMENTO — T17.8 › OBS-C06: contexto não permitido (CANCELLED) impede confirmação | ✅ passou | 31 ms | Web · Vitest |
| web/src/components/candidatos/ModalCancelarCandidatura.test.tsx | RF08 / OBS-CANCELAMENTO — T17.8 › OBS-C06: contexto não permitido (INCLUDED) impede confirmação | ✅ passou | 32 ms | Web · Vitest |
| web/src/components/candidatos/ModalCancelarCandidatura.test.tsx | RF08 / OBS-CANCELAMENTO — T17.8 › OBS-C07: envio pendente impede envio duplicado e fechamento | ✅ passou | 66 ms | Web · Vitest |
| web/src/components/candidatos/ModalCancelarCandidatura.test.tsx | RF08 / OBS-CANCELAMENTO — T17.8 › OBS-C08: voltar ou fechar não envia cancelamento | ✅ passou | 32 ms | Web · Vitest |
| web/src/components/candidatos/ModalConfirmarInclusao.test.tsx | Confirmação de inclusão (RF11) › confirma uma única vez mesmo com cliques repetidos | ✅ passou | 25 ms | Web · Vitest |
| web/src/components/candidatos/ModalConfirmarInclusao.test.tsx | Confirmação de inclusão (RF11) › fecha sem incluir ao cancelar | ✅ passou | 14 ms | Web · Vitest |
| web/src/components/candidatos/ModalConfirmarInclusao.test.tsx | Confirmação de inclusão (RF11) › mantém o modal aberto e mostra a falha de conexão | ✅ passou | 39 ms | Web · Vitest |
| web/src/components/candidatos/ModalConfirmarInclusao.test.tsx | Confirmação de inclusão (RF11) › mantém o modal aberto e mostra a falta de permissão | ✅ passou | 52 ms | Web · Vitest |
| web/src/components/candidatos/ModalConfirmarInclusao.test.tsx | Confirmação de inclusão (RF11) › mantém o modal aberto e mostra a sessão expirada | ✅ passou | 44 ms | Web · Vitest |
| web/src/components/candidatos/ModalConfirmarInclusao.test.tsx | Confirmação de inclusão (RF11) › mantém o modal aberto e mostra o motivo do 409 | ✅ passou | 68 ms | Web · Vitest |
| web/src/components/candidatos/ModalConfirmarInclusao.test.tsx | Confirmação de inclusão (RF11) › mantém o modal aberto e mostra o recurso não encontrado | ✅ passou | 49 ms | Web · Vitest |
| web/src/components/candidatos/ModalConfirmarInclusao.test.tsx | Confirmação de inclusão (RF11) › mostra o candidato, o estudo e as vagas que restam | ✅ passou | 20 ms | Web · Vitest |
| web/src/components/candidatos/ModalConfirmarInclusao.test.tsx | Confirmação de inclusão (RF11) › RF11-IN01: confirmação bloqueada sem aceite, elegibilidade ou vaga ({ consentStatus: 'DECLINED', …(3) }) | ✅ passou | 28 ms | Web · Vitest |
| web/src/components/candidatos/ModalConfirmarInclusao.test.tsx | Confirmação de inclusão (RF11) › RF11-IN01: confirmação bloqueada sem aceite, elegibilidade ou vaga ({ consentStatus: 'GRANTED', …(3) }) | ✅ passou | 35 ms | Web · Vitest |
| web/src/components/candidatos/ModalConfirmarInclusao.test.tsx | Confirmação de inclusão (RF11) › RF11-IN01: confirmação bloqueada sem aceite, elegibilidade ou vaga ({ consentStatus: 'GRANTED', …(3) }) | ✅ passou | 18 ms | Web · Vitest |
| web/src/components/candidatos/ModalConfirmarInclusao.test.tsx | Confirmação de inclusão (RF11) › RF11-IN01: confirmação bloqueada sem aceite, elegibilidade ou vaga ({ consentStatus: 'GRANTED', …(3) }) | ✅ passou | 21 ms | Web · Vitest |
| web/src/components/candidatos/ModalConfirmarInclusao.test.tsx | Confirmação de inclusão (RF11) › RF11-IN01: confirmação bloqueada sem aceite, elegibilidade ou vaga ({ consentStatus: 'PENDING', …(3) }) | ✅ passou | 190 ms | Web · Vitest |
| web/src/components/candidatos/ModalNovoCandidato.test.tsx | RF08 — cadastro e convite (T17.8) › RF08-C01: obrigatórios destacam os quatro campos e focam o primeiro sem HTTP | ✅ passou | 406 ms | Web · Vitest |
| web/src/components/candidatos/ModalNovoCandidato.test.tsx | RF08 — cadastro e convite (T17.8) › RF08-C02: bloqueia e-mail longo antes do cadastro | ✅ passou | 136 ms | Web · Vitest |
| web/src/components/candidatos/ModalNovoCandidato.test.tsx | RF08 — cadastro e convite (T17.8) › RF08-C02: bloqueia e-mail malformado antes do cadastro | ✅ passou | 155 ms | Web · Vitest |
| web/src/components/candidatos/ModalNovoCandidato.test.tsx | RF08 — cadastro e convite (T17.8) › RF08-C02: bloqueia idade acima do limite antes do cadastro | ✅ passou | 147 ms | Web · Vitest |
| web/src/components/candidatos/ModalNovoCandidato.test.tsx | RF08 — cadastro e convite (T17.8) › RF08-C02: bloqueia idade fracionária antes do cadastro | ✅ passou | 139 ms | Web · Vitest |
| web/src/components/candidatos/ModalNovoCandidato.test.tsx | RF08 — cadastro e convite (T17.8) › RF08-C02: bloqueia idade zero antes do cadastro | ✅ passou | 154 ms | Web · Vitest |
| web/src/components/candidatos/ModalNovoCandidato.test.tsx | RF08 — cadastro e convite (T17.8) › RF08-C02: bloqueia nome longo antes do cadastro | ✅ passou | 99 ms | Web · Vitest |
| web/src/components/candidatos/ModalNovoCandidato.test.tsx | RF08 — cadastro e convite (T17.8) › RF08-C02: bloqueia telefone com letras antes do cadastro | ✅ passou | 235 ms | Web · Vitest |
| web/src/components/candidatos/ModalNovoCandidato.test.tsx | RF08 — cadastro e convite (T17.8) › RF08-C02: bloqueia telefone com poucos dígitos antes do cadastro | ✅ passou | 127 ms | Web · Vitest |
| web/src/components/candidatos/ModalNovoCandidato.test.tsx | RF08 — cadastro e convite (T17.8) › RF08-C03: aceita idade limite 1 e normaliza o payload | ✅ passou | 159 ms | Web · Vitest |
| web/src/components/candidatos/ModalNovoCandidato.test.tsx | RF08 — cadastro e convite (T17.8) › RF08-C03: aceita idade limite 130 e normaliza o payload | ✅ passou | 143 ms | Web · Vitest |
| web/src/components/candidatos/ModalNovoCandidato.test.tsx | RF08 — cadastro e convite (T17.8) › RF08-C04: e-mail de conta existente mostra vínculo sem código de ativação | ✅ passou | 125 ms | Web · Vitest |
| web/src/components/candidatos/ModalNovoCandidato.test.tsx | RF08 — cadastro e convite (T17.8) › RF08-C05: mantém campos e exibe literalmente erro geral e de campo da API | ✅ passou | 146 ms | Web · Vitest |
| web/src/components/candidatos/ModalNovoCandidato.test.tsx | RF08 — cadastro e convite (T17.8) › RF08-C06: bloqueia envios e fechamento durante o cadastro pendente | ✅ passou | 120 ms | Web · Vitest |
| web/src/components/candidatos/ModalNovoCandidato.test.tsx | RF08 — cadastro e convite (T17.8) › RF08-C07: cancelar ou fechar antes do envio não cadastra | ✅ passou | 52 ms | Web · Vitest |
| web/src/components/candidatos/PainelParticipantesVagas.test.tsx | Participantes e vagas (RF11) › avisa quando o limite de vagas foi atingido | ✅ passou | 22 ms | Web · Vitest |
| web/src/components/candidatos/PainelParticipantesVagas.test.tsx | Participantes e vagas (RF11) › lista os participantes e desconta as vagas ocupadas | ✅ passou | 51 ms | Web · Vitest |
| web/src/components/candidatos/PainelParticipantesVagas.test.tsx | Participantes e vagas (RF11) › mostra o carregamento | ✅ passou | 7 ms | Web · Vitest |
| web/src/components/candidatos/PainelParticipantesVagas.test.tsx | Participantes e vagas (RF11) › mostra o erro e permite tentar novamente | ✅ passou | 24 ms | Web · Vitest |
| web/src/components/candidatos/PainelParticipantesVagas.test.tsx | Participantes e vagas (RF11) › mostra o estudo sem participantes e com todas as vagas livres | ✅ passou | 163 ms | Web · Vitest |
| web/src/components/candidatos/PainelParticipantesVagas.test.tsx | RF12 — ações da agenda no painel (T18.5) › RF12-PV01: participante ativo oferece agendamento para o participante selecionado | ✅ passou | 16 ms | Web · Vitest |
| web/src/components/candidatos/PainelParticipantesVagas.test.tsx | RF12 — ações da agenda no painel (T18.5) › RF12-PV02: participante retirado não recebe ação de agendar e mantém consulta do histórico | ✅ passou | 27 ms | Web · Vitest |
| web/src/components/candidatos/PainelParticipantesVagas.test.tsx | RF12 — ações da agenda no painel (T18.5) › RF12-PV03: ausência de autorização para agendar mantém somente a consulta | ✅ passou | 23 ms | Web · Vitest |
| web/src/components/candidatos/PainelParticipantesVagas.test.tsx | RF12 — ações da agenda no painel (T18.5) › T21.2/T22.3: reúne quatro ações e preserva as duas consultas para retirados | ✅ passou | 81 ms | Web · Vitest |
| web/src/components/candidatos/ResultadoCadastroCandidato.test.tsx | RF08 — confirmação do cadastro (T17.8) › RF08-R01: convite mostra código único, validade e aviso de demonstração sem persistir no navegador | ✅ passou | 259 ms | Web · Vitest |
| web/src/components/candidatos/ResultadoCadastroCandidato.test.tsx | RF08 — confirmação do cadastro (T17.8) › RF08-R02: copia exatamente o código e confirma a cópia | ✅ passou | 74 ms | Web · Vitest |
| web/src/components/candidatos/ResultadoCadastroCandidato.test.tsx | RF08 — confirmação do cadastro (T17.8) › RF08-R03: falha na área de transferência orienta a cópia manual e preserva o código | ✅ passou | 52 ms | Web · Vitest |
| web/src/components/candidatos/ResultadoCadastroCandidato.test.tsx | RF08 — confirmação do cadastro (T17.8) › RF08-R04: conta vinculada não mostra convite nem código e permite concluir | ✅ passou | 39 ms | Web · Vitest |
| web/src/components/estudos/BuscaFiltroEstudos.test.tsx | BuscaFiltroEstudos › exibe a busca atual e informa a digitação e a limpeza pelo callback | ✅ passou | 165 ms | Web · Vitest |
| web/src/components/estudos/CabecalhoEstudo.test.tsx | T24.5 — Ação indisponível: explica o bloqueio sem impedir o cancelamento | ✅ passou | 58 ms | Web · Vitest |
| web/src/components/estudos/CabecalhoEstudo.test.tsx | T24.5 — Botões do estudo: agrupa apenas as transições permitidas em CANCELLED | ✅ passou | 88 ms | Web · Vitest |
| web/src/components/estudos/CabecalhoEstudo.test.tsx | T24.5 — Botões do estudo: agrupa apenas as transições permitidas em CLOSED | ✅ passou | 4 ms | Web · Vitest |
| web/src/components/estudos/CabecalhoEstudo.test.tsx | T24.5 — Botões do estudo: agrupa apenas as transições permitidas em EXECUTION | ✅ passou | 91 ms | Web · Vitest |
| web/src/components/estudos/CabecalhoEstudo.test.tsx | T24.5 — Botões do estudo: agrupa apenas as transições permitidas em PLANNING | ✅ passou | 341 ms | Web · Vitest |
| web/src/components/estudos/CabecalhoEstudo.test.tsx | T24.5 — Botões do estudo: agrupa apenas as transições permitidas em RECRUITMENT | ✅ passou | 90 ms | Web · Vitest |
| web/src/components/estudos/CabecalhoEstudo.test.tsx | T24.5 — Botões do estudo: recolhe o menu ao solicitar uma transição | ✅ passou | 79 ms | Web · Vitest |
| web/src/components/estudos/CabecalhoEstudo.test.tsx | T24.5 — Envio em andamento: bloqueia alterações duplicadas | ✅ passou | 17 ms | Web · Vitest |
| web/src/components/estudos/CabecalhoEstudo.test.tsx | T24.5 — Permissões: oculta ações de alteração para COORDINATOR de id 7 | ✅ passou | 6 ms | Web · Vitest |
| web/src/components/estudos/CabecalhoEstudo.test.tsx | T24.5 — Permissões: oculta ações de alteração para RESEARCHER de id 99 | ✅ passou | 5 ms | Web · Vitest |
| web/src/components/estudos/CabecalhoEstudo.test.tsx | T24.5 — Restauração: não oferece ação com origem EXECUTION | ✅ passou | 3 ms | Web · Vitest |
| web/src/components/estudos/CabecalhoEstudo.test.tsx | T24.5 — Restauração: não oferece ação com origem null | ✅ passou | 3 ms | Web · Vitest |
| web/src/components/estudos/CampoData.test.tsx | CampoData › bloqueia o calendário e a alteração pelo teclado quando está desabilitado | ✅ passou | 52 ms | Web · Vitest |
| web/src/components/estudos/CampoData.test.tsx | CampoData › envia a nova data quando o usuário altera um segmento pelo teclado | ✅ passou | 74 ms | Web · Vitest |
| web/src/components/estudos/CampoData.test.tsx | CampoData › exibe a data recebida em segmentos acessíveis | ✅ passou | 208 ms | Web · Vitest |
| web/src/components/estudos/CampoData.test.tsx | CampoData › mostra a mensagem de erro recebida pelo formulário | ✅ passou | 32 ms | Web · Vitest |
| web/src/components/estudos/EstadosParticipantes.test.tsx | T24.5 — Estados dos participantes: ACTIVE mantém sua cor e texto no celular | ✅ passou | 8 ms | Web · Vitest |
| web/src/components/estudos/EstadosParticipantes.test.tsx | T24.5 — Estados dos participantes: ACTIVE mantém sua cor e texto no desktop | ✅ passou | 107 ms | Web · Vitest |
| web/src/components/estudos/EstadosParticipantes.test.tsx | T24.5 — Estados dos participantes: WITHDRAWN mantém sua cor e texto no celular | ✅ passou | 5 ms | Web · Vitest |
| web/src/components/estudos/EstadosParticipantes.test.tsx | T24.5 — Estados dos participantes: WITHDRAWN mantém sua cor e texto no desktop | ✅ passou | 21 ms | Web · Vitest |
| web/src/components/estudos/HistoricoParticipante.test.tsx | apresenta a retirada como último evento mesmo com visita futura cancelada | ✅ passou | 69 ms | Web · Vitest |
| web/src/components/estudos/HistoricoParticipante.test.tsx | exibe a mensagem de erro da API e a opção de tentar novamente | ✅ passou | 30 ms | Web · Vitest |
| web/src/components/estudos/HistoricoParticipante.test.tsx | informa o carregamento e cancela a consulta ao sair do histórico | ✅ passou | 13 ms | Web · Vitest |
| web/src/components/estudos/HistoricoParticipante.test.tsx | orienta quando o histórico está vazio | ✅ passou | 33 ms | Web · Vitest |
| web/src/components/estudos/HistoricoParticipante.test.tsx | permite voltar à lista pelo botão de navegação | ✅ passou | 13 ms | Web · Vitest |
| web/src/components/estudos/HistoricoParticipante.test.tsx | preserva a ordem cronológica recebida da API, independentemente dos IDs | ✅ passou | 52 ms | Web · Vitest |
| web/src/components/estudos/HistoricoParticipante.test.tsx | recupera o histórico ao tentar novamente após falha | ✅ passou | 86 ms | Web · Vitest |
| web/src/components/estudos/HistoricoParticipante.test.tsx | renderiza histórico completo com visitas, datas, desfechos e resultados sob demanda | ✅ passou | 426 ms | Web · Vitest |
| web/src/components/estudos/HistoricoParticipante.test.tsx | RF15 / T27.3: exibe o nome da API em cada resultado, sem substituir pelo identificador | ✅ passou | 103 ms | Web · Vitest |
| web/src/components/estudos/HistoricoParticipante.test.tsx | RF15 / T27.3: usa fallback apenas quando o nome não foi recebido (campo ausente) | ✅ passou | 110 ms | Web · Vitest |
| web/src/components/estudos/HistoricoParticipante.test.tsx | RF15 / T27.3: usa fallback apenas quando o nome não foi recebido (campo nulo) | ✅ passou | 69 ms | Web · Vitest |
| web/src/components/estudos/ListaEstudos.test.tsx | ListaEstudos › encaminha o registro correto ao callback de edição | ✅ passou | 53 ms | Web · Vitest |
| web/src/components/estudos/ListaEstudos.test.tsx | ListaEstudos › mostra responsáveis, limites e períodos inclusive quando atravessam o ano | ✅ passou | 267 ms | Web · Vitest |
| web/src/components/estudos/ListaEstudos.test.tsx | ListaEstudos › orienta o usuário quando não existem estudos para exibir | ✅ passou | 4 ms | Web · Vitest |
| web/src/components/estudos/ModalEditarEstudo.test.tsx | permissões de edição do estudo › bloqueia a edição por outro pesquisador, inclusive o envio direto do formulário | ✅ passou | 108 ms | Web · Vitest |
| web/src/components/estudos/ModalEditarEstudo.test.tsx | permissões de edição do estudo › mantém execução, encerrado e cancelado somente leitura para o próprio responsável | ✅ passou | 230 ms | Web · Vitest |
| web/src/components/estudos/ModalEditarEstudo.test.tsx | permissões de edição do estudo › permite ao responsável salvar em recrutamento sem enviar estado | ✅ passou | 489 ms | Web · Vitest |
| web/src/components/estudos/ModalEstudo.test.tsx | ModalEstudo › aceita limite mínimo e datas de início e término iguais | ✅ passou | 111 ms | Web · Vitest |
| web/src/components/estudos/ModalEstudo.test.tsx | ModalEstudo › aceita o limite máximo de 1.000.000 participantes | ✅ passou | 155 ms | Web · Vitest |
| web/src/components/estudos/ModalEstudo.test.tsx | ModalEstudo › bloqueia campos, calendários e fechamento enquanto salva | ✅ passou | 183 ms | Web · Vitest |
| web/src/components/estudos/ModalEstudo.test.tsx | ModalEstudo › chama onFechar ao acionar Cancelar sem enviar dados | ✅ passou | 93 ms | Web · Vitest |
| web/src/components/estudos/ModalEstudo.test.tsx | ModalEstudo › chama onFechar ao acionar Fechar modal sem enviar dados | ✅ passou | 76 ms | Web · Vitest |
| web/src/components/estudos/ModalEstudo.test.tsx | ModalEstudo › envia os dados normalizados e preserva o responsável na edição | ✅ passou | 252 ms | Web · Vitest |
| web/src/components/estudos/ModalEstudo.test.tsx | ModalEstudo › impede salvar o limite inválido -1 | ✅ passou | 182 ms | Web · Vitest |
| web/src/components/estudos/ModalEstudo.test.tsx | ModalEstudo › impede salvar o limite inválido 0 | ✅ passou | 178 ms | Web · Vitest |
| web/src/components/estudos/ModalEstudo.test.tsx | ModalEstudo › impede salvar o limite inválido 1.5 | ✅ passou | 150 ms | Web · Vitest |
| web/src/components/estudos/ModalEstudo.test.tsx | ModalEstudo › impede salvar o limite inválido 1000001 | ✅ passou | 136 ms | Web · Vitest |
| web/src/components/estudos/ModalEstudo.test.tsx | ModalEstudo › mostra o erro de campo da API sem duplicar o resumo e preserva os valores | ✅ passou | 207 ms | Web · Vitest |
| web/src/components/estudos/ModalEstudo.test.tsx | ModalEstudo › trata HTTP 401 e mantém o formulário disponível | ✅ passou | 203 ms | Web · Vitest |
| web/src/components/estudos/ModalEstudo.test.tsx | ModalEstudo › trata HTTP 403 e mantém o formulário disponível | ✅ passou | 133 ms | Web · Vitest |
| web/src/components/estudos/ModalEstudo.test.tsx | ModalEstudo › valida os campos obrigatórios no cadastro e direciona o foco para o nome | ✅ passou | 539 ms | Web · Vitest |
| web/src/components/estudos/ParticipantesEstudo.rf20.test.tsx | RF20 / T29.7: consulta pendente informa carregamento e bloqueia abertura antes de conhecer o pedido | ✅ passou | 104 ms | Web · Vitest |
| web/src/components/estudos/ParticipantesEstudo.rf20.test.tsx | RF20 / T29.7: efetiva pedido e exibe conclusão da API (cards: false) | ✅ passou | 505 ms | Web · Vitest |
| web/src/components/estudos/ParticipantesEstudo.rf20.test.tsx | RF20 / T29.7: efetiva pedido e exibe conclusão da API (cards: true) | ✅ passou | 151 ms | Web · Vitest |
| web/src/components/estudos/ParticipantesEstudo.rf20.test.tsx | RF20 / T29.7: erro 409 PARTICIPANT_ALREADY_WITHDRAWN mantém pedido pendente, motivo e participante intactos | ✅ passou | 174 ms | Web · Vitest |
| web/src/components/estudos/ParticipantesEstudo.rf20.test.tsx | RF20 / T29.7: erro 409 STUDY_READ_ONLY mantém pedido pendente, motivo e participante intactos | ✅ passou | 142 ms | Web · Vitest |
| web/src/components/estudos/ParticipantesEstudo.rf20.test.tsx | RF20 / T29.7: erro 500 INTERNAL_ERROR mantém pedido pendente, motivo e participante intactos | ✅ passou | 140 ms | Web · Vitest |
| web/src/components/estudos/ParticipantesEstudo.rf20.test.tsx | RF20 / T29.7: falha da consulta é literal e permite atualizar sem esconder participantes | ✅ passou | 90 ms | Web · Vitest |
| web/src/components/estudos/ParticipantesEstudo.rf20.test.tsx | RF20 / T29.7: lista distingue pendências de pedidos concluídos e cancelados | ✅ passou | 73 ms | Web · Vitest |
| web/src/components/estudos/ParticipantesEstudo.rf20.test.tsx | RF20 / T29.7: mostra estado vazio sem inventar pedidos (com participante ativo) | ✅ passou | 49 ms | Web · Vitest |
| web/src/components/estudos/ParticipantesEstudo.rf20.test.tsx | RF20 / T29.7: mostra estado vazio sem inventar pedidos (sem participantes) | ✅ passou | 23 ms | Web · Vitest |
| web/src/components/estudos/ParticipantesEstudo.rf20.test.tsx | RF20 / T29.7: não associa pedido de outro estudo ao participante exibido | ✅ passou | 52 ms | Web · Vitest |
| web/src/components/estudos/ParticipantesEstudo.rf20.test.tsx | RF20 / T29.7: pedido sem motivo exige justificativa do coordenador no modal existente | ✅ passou | 142 ms | Web · Vitest |
| web/src/components/estudos/ParticipantesEstudo.rf20.test.tsx | RF20 / T29.7: permite corrigir o motivo e tentar novamente após erro 500 | ✅ passou | 208 ms | Web · Vitest |
| web/src/components/estudos/ParticipantesEstudo.rf20.test.tsx | RF20 / T29.7: pesquisador consulta pendência e motivo sem efetivar nem recusar | ✅ passou | 54 ms | Web · Vitest |
| web/src/components/estudos/ParticipantesEstudo.test.tsx | abre o histórico pela lista e retorna sem recarregar os participantes | ✅ passou | 122 ms | Web · Vitest |
| web/src/components/estudos/ParticipantesEstudo.test.tsx | cancela a consulta ao sair do estudo | ✅ passou | 11 ms | Web · Vitest |
| web/src/components/estudos/ParticipantesEstudo.test.tsx | consulta apenas o estudo solicitado e diferencia participantes ativos e retirados | ✅ passou | 66 ms | Web · Vitest |
| web/src/components/estudos/ParticipantesEstudo.test.tsx | fecha a confirmação sem alterar o participante ao voltar | ✅ passou | 116 ms | Web · Vitest |
| web/src/components/estudos/ParticipantesEstudo.test.tsx | não envia retirada sem motivo para a API | ✅ passou | 475 ms | Web · Vitest |
| web/src/components/estudos/ParticipantesEstudo.test.tsx | não oferece retirada ao perfil ADMINISTRATOR | ✅ passou | 56 ms | Web · Vitest |
| web/src/components/estudos/ParticipantesEstudo.test.tsx | não oferece retirada ao perfil PARTICIPANT | ✅ passou | 31 ms | Web · Vitest |
| web/src/components/estudos/ParticipantesEstudo.test.tsx | não oferece retirada ao perfil RESEARCHER | ✅ passou | 44 ms | Web · Vitest |
| web/src/components/estudos/ParticipantesEstudo.test.tsx | não oferece retirada em estudo CANCELLED | ✅ passou | 41 ms | Web · Vitest |
| web/src/components/estudos/ParticipantesEstudo.test.tsx | não oferece retirada em estudo CLOSED | ✅ passou | 51 ms | Web · Vitest |
| web/src/components/estudos/ParticipantesEstudo.test.tsx | oferece retirada só ao participante ativo no estado EXECUTION | ✅ passou | 52 ms | Web · Vitest |
| web/src/components/estudos/ParticipantesEstudo.test.tsx | oferece retirada só ao participante ativo no estado PLANNING | ✅ passou | 83 ms | Web · Vitest |
| web/src/components/estudos/ParticipantesEstudo.test.tsx | oferece retirada só ao participante ativo no estado RECRUITMENT | ✅ passou | 74 ms | Web · Vitest |
| web/src/components/estudos/ParticipantesEstudo.test.tsx | orienta quando o estudo não tem participantes | ✅ passou | 18 ms | Web · Vitest |
| web/src/components/estudos/ParticipantesEstudo.test.tsx | recupera uma consulta após erro usando Tentar novamente | ✅ passou | 39 ms | Web · Vitest |
| web/src/components/estudos/ParticipantesEstudo.test.tsx | registra a retirada no estudo, atualiza o selo e remove a ação sem consultar a lista novamente | ✅ passou | 238 ms | Web · Vitest |
| web/src/components/estudos/SeloEstadoEstudo.test.tsx | T24.5 — Cores dos estudos: CANCELLED mantém texto, ícone e tokens documentados | ✅ passou | 4 ms | Web · Vitest |
| web/src/components/estudos/SeloEstadoEstudo.test.tsx | T24.5 — Cores dos estudos: CLOSED mantém texto, ícone e tokens documentados | ✅ passou | 4 ms | Web · Vitest |
| web/src/components/estudos/SeloEstadoEstudo.test.tsx | T24.5 — Cores dos estudos: EXECUTION mantém texto, ícone e tokens documentados | ✅ passou | 4 ms | Web · Vitest |
| web/src/components/estudos/SeloEstadoEstudo.test.tsx | T24.5 — Cores dos estudos: PLANNING mantém texto, ícone e tokens documentados | ✅ passou | 53 ms | Web · Vitest |
| web/src/components/estudos/SeloEstadoEstudo.test.tsx | T24.5 — Cores dos estudos: RECRUITMENT mantém texto, ícone e tokens documentados | ✅ passou | 6 ms | Web · Vitest |
| web/src/components/estudos/SeloEstadoEstudo.test.tsx | T24.5 — Estado desconhecido: informa indisponibilidade em tom neutro | ✅ passou | 3 ms | Web · Vitest |
| web/src/components/participantes/ModalRegistrarRetirada.test.tsx | aceita o limite de 500 caracteres do motivo | ✅ passou | 63 ms | Web · Vitest |
| web/src/components/participantes/ModalRegistrarRetirada.test.tsx | bloqueia motivo inválido e destaca o campo: apenas espaços | ✅ passou | 90 ms | Web · Vitest |
| web/src/components/participantes/ModalRegistrarRetirada.test.tsx | bloqueia motivo inválido e destaca o campo: mais de 500 caracteres | ✅ passou | 83 ms | Web · Vitest |
| web/src/components/participantes/ModalRegistrarRetirada.test.tsx | bloqueia motivo inválido e destaca o campo: vazio | ✅ passou | 338 ms | Web · Vitest |
| web/src/components/participantes/ModalRegistrarRetirada.test.tsx | confirma com o motivo sem espaços nas extremidades e informa o efeito nas vagas | ✅ passou | 79 ms | Web · Vitest |
| web/src/components/participantes/ModalRegistrarRetirada.test.tsx | exibe o erro de campo da API e devolve o foco ao motivo | ✅ passou | 81 ms | Web · Vitest |
| web/src/components/participantes/ModalRegistrarRetirada.test.tsx | impede envio duplicado e fechamento enquanto aguarda a API | ✅ passou | 82 ms | Web · Vitest |
| web/src/components/participantes/ModalRegistrarRetirada.test.tsx | mantém o modal aberto e mostra a mensagem exata da API | ✅ passou | 91 ms | Web · Vitest |
| web/src/components/participantes/ModalRegistrarRetirada.test.tsx | permite fechar com Escape sem confirmar a retirada | ✅ passou | 29 ms | Web · Vitest |
| web/src/components/participantes/ModalRegistrarRetirada.test.tsx | permite tentar novamente após uma falha inesperada | ✅ passou | 82 ms | Web · Vitest |
| web/src/components/participantes/ModalRegistrarRetirada.test.tsx | permite voltar sem registrar a retirada | ✅ passou | 34 ms | Web · Vitest |
| web/src/components/ui/CardPadrao.test.tsx | mantém o conteúdo e as ações no mesmo card e executa o callback correto | ✅ passou | 15 ms | Web · Vitest |
| web/src/components/ui/CardPadrao.test.tsx | preserva títulos completos e associa cada card ao seu próprio título | ✅ passou | 193 ms | Web · Vitest |
| web/src/components/ui/ErrorMessage.test.tsx | mostra a mensagem de erro | ✅ passou | 93 ms | Web · Vitest |
| web/src/components/ui/ErrorMessage.test.tsx | não renderiza sem mensagem | ✅ passou | 1 ms | Web · Vitest |
| web/src/components/ui/FormField.test.tsx | mostra o label e o erro | ✅ passou | 145 ms | Web · Vitest |
| web/src/components/usuarios/BuscaFiltroUsuarios.test.tsx | BuscaFiltroUsuarios › converte a seleção de Administrador para o perfil esperado | ✅ passou | 369 ms | Web · Vitest |
| web/src/components/usuarios/BuscaFiltroUsuarios.test.tsx | BuscaFiltroUsuarios › converte a seleção de Ativo para a situação esperada | ✅ passou | 146 ms | Web · Vitest |
| web/src/components/usuarios/BuscaFiltroUsuarios.test.tsx | BuscaFiltroUsuarios › converte a seleção de Coordenador para o perfil esperado | ✅ passou | 117 ms | Web · Vitest |
| web/src/components/usuarios/BuscaFiltroUsuarios.test.tsx | BuscaFiltroUsuarios › converte a seleção de Inativo para a situação esperada | ✅ passou | 87 ms | Web · Vitest |
| web/src/components/usuarios/BuscaFiltroUsuarios.test.tsx | BuscaFiltroUsuarios › converte a seleção de Pesquisador para o perfil esperado | ✅ passou | 154 ms | Web · Vitest |
| web/src/components/usuarios/BuscaFiltroUsuarios.test.tsx | BuscaFiltroUsuarios › envia o texto digitado para o callback de busca | ✅ passou | 135 ms | Web · Vitest |
| web/src/components/usuarios/BuscaFiltroUsuarios.test.tsx | BuscaFiltroUsuarios › limpa os filtros com Todos os perfis e Todas as situações | ✅ passou | 194 ms | Web · Vitest |
| web/src/components/usuarios/BuscaFiltroUsuarios.test.tsx | não oferece Participante no filtro de perfis | ✅ passou | 114 ms | Web · Vitest |
| web/src/components/usuarios/ModalUsuario.test.tsx | bloqueia perfil e situação da própria conta e permite editar seus dados | ✅ passou | 181 ms | Web · Vitest |
| web/src/components/usuarios/ModalUsuario.test.tsx | mantém os controles habilitados para outro administrador | ✅ passou | 54 ms | Web · Vitest |
| web/src/components/usuarios/ModalUsuario.test.tsx | ModalUsuario › bloqueia o cadastro quando os campos obrigatórios estão vazios | ✅ passou | 391 ms | Web · Vitest |
| web/src/components/usuarios/ModalUsuario.test.tsx | ModalUsuario › bloqueia os controles e impede envios repetidos durante o cadastro | ✅ passou | 222 ms | Web · Vitest |
| web/src/components/usuarios/ModalUsuario.test.tsx | ModalUsuario › chama onFechar ao acionar Cancelar sem salvar | ✅ passou | 60 ms | Web · Vitest |
| web/src/components/usuarios/ModalUsuario.test.tsx | ModalUsuario › chama onFechar ao acionar Fechar modal sem salvar | ✅ passou | 74 ms | Web · Vitest |
| web/src/components/usuarios/ModalUsuario.test.tsx | ModalUsuario › envia o perfil selecionado e o nome sem espaços ao cadastrar | ✅ passou | 337 ms | Web · Vitest |
| web/src/components/usuarios/ModalUsuario.test.tsx | ModalUsuario › informa sessão expirada e mantém os dados para nova tentativa | ✅ passou | 138 ms | Web · Vitest |
| web/src/components/usuarios/ModalUsuario.test.tsx | ModalUsuario › mostra e oculta a senha sem alterar o valor digitado | ✅ passou | 212 ms | Web · Vitest |
| web/src/components/usuarios/ModalUsuario.test.tsx | ModalUsuario › preenche a edição sem oferecer alteração de senha | ✅ passou | 66 ms | Web · Vitest |
| web/src/components/usuarios/ModalUsuario.test.tsx | ModalUsuario › rejeita nome e senha formados apenas por espaços | ✅ passou | 270 ms | Web · Vitest |
| web/src/components/usuarios/ModalUsuario.test.tsx | usa Pesquisador como padrão válido e não oferece Participante | ✅ passou | 164 ms | Web · Vitest |
| web/src/components/usuarios/TabelaUsuarios.test.tsx | TabelaUsuarios › envia ao callback o usuário correspondente ao botão de edição | ✅ passou | 76 ms | Web · Vitest |
| web/src/components/usuarios/TabelaUsuarios.test.tsx | TabelaUsuarios › exibe identificação, perfil e situação de cada usuário | ✅ passou | 295 ms | Web · Vitest |
| web/src/components/usuarios/TabelaUsuarios.test.tsx | TabelaUsuarios › exibe orientação quando não existem resultados | ✅ passou | 4 ms | Web · Vitest |
| web/src/components/visitas/FormularioResultadoAtividade.test.tsx | RF14 — campos do resultado (T20.5) › RF14-F01: resultado obrigatório bloqueia gravação e recebe foco | ✅ passou | 210 ms | Web · Vitest |
| web/src/components/visitas/FormularioResultadoAtividade.test.tsx | RF14 — campos do resultado (T20.5) › RF14-F02: resultado acima de 200 caracteres impede envio | ✅ passou | 64 ms | Web · Vitest |
| web/src/components/visitas/FormularioResultadoAtividade.test.tsx | RF14 — campos do resultado (T20.5) › RF14-F03: observação acima de 500 caracteres impede envio | ✅ passou | 26 ms | Web · Vitest |
| web/src/components/visitas/FormularioResultadoAtividade.test.tsx | RF14 — campos do resultado (T20.5) › RF14-F04: aceita os limites de 200 e 500 caracteres | ✅ passou | 24 ms | Web · Vitest |
| web/src/components/visitas/FormularioResultadoAtividade.test.tsx | RF14 — campos do resultado (T20.5) › RF14-F05: limpar observação existente omite note na substituição completa | ✅ passou | 59 ms | Web · Vitest |
| web/src/components/visitas/FormularioResultadoAtividade.test.tsx | RF14 — campos do resultado (T20.5) › RF14-F06: erros de valor e observação da API aparecem literalmente com rascunho intacto | ✅ passou | 43 ms | Web · Vitest |
| web/src/components/visitas/FormularioResultadoAtividade.test.tsx | RF14 — campos do resultado (T20.5) › RF14-F07: perda de permissão preserva rascunho e distingue o registro confirmado | ✅ passou | 15 ms | Web · Vitest |
| web/src/components/visitas/FormularioResultadoAtividade.test.tsx | RF14 — campos do resultado (T20.5) › RF14-F08: gravação pendente bloqueia duplicidade | ✅ passou | 27 ms | Web · Vitest |
| web/src/components/visitas/FormularioResultadoAtividade.test.tsx | RF14 — campos do resultado (T20.5) › RF14-F09: falha inesperada permite nova tentativa sem apagar o valor | ✅ passou | 34 ms | Web · Vitest |
| web/src/components/visitas/FormularioResultadoAtividade.test.tsx | RF14 — campos do resultado (T20.5) › RF14-F10: consulta sem resultado prévio respeita ocupado=false e não grava | ✅ passou | 4 ms | Web · Vitest |
| web/src/components/visitas/FormularioResultadoAtividade.test.tsx | RF14 — campos do resultado (T20.5) › RF14-F10: consulta sem resultado prévio respeita ocupado=true e não grava | ✅ passou | 4 ms | Web · Vitest |
| web/src/components/visitas/ListaVisitasAgendadas.test.tsx | RF12 — lista de agendamentos (T18.5) › RF12-LS01: lista vazia apresenta orientação sem uma tabela fictícia | ✅ passou | 39 ms | Web · Vitest |
| web/src/components/visitas/ListaVisitasAgendadas.test.tsx | RF12 — lista de agendamentos (T18.5) › RF12-LS02: situação ABSENT da API é exibida como Ausente | ✅ passou | 33 ms | Web · Vitest |
| web/src/components/visitas/ListaVisitasAgendadas.test.tsx | RF12 — lista de agendamentos (T18.5) › RF12-LS02: situação CANCELLED da API é exibida como Cancelada | ✅ passou | 28 ms | Web · Vitest |
| web/src/components/visitas/ListaVisitasAgendadas.test.tsx | RF12 — lista de agendamentos (T18.5) › RF12-LS02: situação DONE da API é exibida como Realizada | ✅ passou | 35 ms | Web · Vitest |
| web/src/components/visitas/ListaVisitasAgendadas.test.tsx | RF12 — lista de agendamentos (T18.5) › RF12-LS02: situação SCHEDULED da API é exibida como Agendada | ✅ passou | 204 ms | Web · Vitest |
| web/src/components/visitas/ListaVisitasAgendadas.test.tsx | RF12 — lista de agendamentos (T18.5) › RF12-LS03: instante UTC é apresentado no horário de Fortaleza | ✅ passou | 18 ms | Web · Vitest |
| web/src/components/visitas/ListaVisitasAgendadas.test.tsx | RF13 / RF14 — ações da lista (T19.4 / T20.5) › RF13-L01: somente SCHEDULED oferece desfecho (ABSENT) | ✅ passou | 34 ms | Web · Vitest |
| web/src/components/visitas/ListaVisitasAgendadas.test.tsx | RF13 / RF14 — ações da lista (T19.4 / T20.5) › RF13-L01: somente SCHEDULED oferece desfecho (CANCELLED) | ✅ passou | 28 ms | Web · Vitest |
| web/src/components/visitas/ListaVisitasAgendadas.test.tsx | RF13 / RF14 — ações da lista (T19.4 / T20.5) › RF13-L01: somente SCHEDULED oferece desfecho (DONE) | ✅ passou | 42 ms | Web · Vitest |
| web/src/components/visitas/ListaVisitasAgendadas.test.tsx | RF13 / RF14 — ações da lista (T19.4 / T20.5) › RF13-L01: somente SCHEDULED oferece desfecho (SCHEDULED) | ✅ passou | 58 ms | Web · Vitest |
| web/src/components/visitas/ListaVisitasAgendadas.test.tsx | RF13 / RF14 — ações da lista (T19.4 / T20.5) › RF13-L02: ação Ausente encaminha a visita e o desfecho corretos | ✅ passou | 34 ms | Web · Vitest |
| web/src/components/visitas/ListaVisitasAgendadas.test.tsx | RF13 / RF14 — ações da lista (T19.4 / T20.5) › RF13-L02: ação Cancelar encaminha a visita e o desfecho corretos | ✅ passou | 31 ms | Web · Vitest |
| web/src/components/visitas/ListaVisitasAgendadas.test.tsx | RF13 / RF14 — ações da lista (T19.4 / T20.5) › RF13-L02: ação Realizada encaminha a visita e o desfecho corretos | ✅ passou | 40 ms | Web · Vitest |
| web/src/components/visitas/ListaVisitasAgendadas.test.tsx | RF13 / RF14 — ações da lista (T19.4 / T20.5) › RF14-L01: somente DONE oferece acesso aos resultados (ABSENT) | ✅ passou | 21 ms | Web · Vitest |
| web/src/components/visitas/ListaVisitasAgendadas.test.tsx | RF13 / RF14 — ações da lista (T19.4 / T20.5) › RF14-L01: somente DONE oferece acesso aos resultados (CANCELLED) | ✅ passou | 23 ms | Web · Vitest |
| web/src/components/visitas/ListaVisitasAgendadas.test.tsx | RF13 / RF14 — ações da lista (T19.4 / T20.5) › RF14-L01: somente DONE oferece acesso aos resultados (DONE) | ✅ passou | 36 ms | Web · Vitest |
| web/src/components/visitas/ListaVisitasAgendadas.test.tsx | RF13 / RF14 — ações da lista (T19.4 / T20.5) › RF14-L01: somente DONE oferece acesso aos resultados (SCHEDULED) | ✅ passou | 19 ms | Web · Vitest |
| web/src/components/visitas/ListaVisitasAgendadas.test.tsx | RF13 / RF14 — ações da lista (T19.4 / T20.5) › RF14-L02: ação de resultados respeita modo de edição (false) | ✅ passou | 28 ms | Web · Vitest |
| web/src/components/visitas/ListaVisitasAgendadas.test.tsx | RF13 / RF14 — ações da lista (T19.4 / T20.5) › RF14-L02: ação de resultados respeita modo de edição (true) | ✅ passou | 26 ms | Web · Vitest |
| web/src/components/visitas/ModalAgendarVisita.test.tsx | RF12 — formulário de agendamento (T18.5) › RF12-AG01: campos obrigatórios impedem envio e recebem indicação de erro | ✅ passou | 313 ms | Web · Vitest |
| web/src/components/visitas/ModalAgendarVisita.test.tsx | RF12 — formulário de agendamento (T18.5) › RF12-AG02: envio válido usa o identificador da visita e o instante de Fortaleza em ISO | ✅ passou | 112 ms | Web · Vitest |
| web/src/components/visitas/ModalAgendarVisita.test.tsx | RF12 — formulário de agendamento (T18.5) › RF12-AG03: mensagem HTTP 400 é exibida literalmente | ✅ passou | 123 ms | Web · Vitest |
| web/src/components/visitas/ModalAgendarVisita.test.tsx | RF12 — formulário de agendamento (T18.5) › RF12-AG03: mensagem HTTP 409 é exibida literalmente | ✅ passou | 140 ms | Web · Vitest |
| web/src/components/visitas/ModalAgendarVisita.test.tsx | RF12 — formulário de agendamento (T18.5) › RF12-AG04: conflito mantém formulário aberto e preserva visita e data preenchidas | ✅ passou | 106 ms | Web · Vitest |
| web/src/components/visitas/ModalAgendarVisita.test.tsx | RF12 — formulário de agendamento (T18.5) › RF12-AG05: erros de campo da API ficam associados aos respectivos controles | ✅ passou | 101 ms | Web · Vitest |
| web/src/components/visitas/ModalAgendarVisita.test.tsx | RF12 — formulário de agendamento (T18.5) › RF12-AG06: nova tentativa consulta as visitas previstas após erro de carregamento | ✅ passou | 82 ms | Web · Vitest |
| web/src/components/visitas/ModalAgendarVisita.test.tsx | RF12 — formulário de agendamento (T18.5) › RF12-AG07: estudo sem visitas previstas mantém o envio bloqueado | ✅ passou | 54 ms | Web · Vitest |
| web/src/components/visitas/ModalAgendarVisita.test.tsx | RF12 — formulário de agendamento (T18.5) › RF12-AG08: condição de agendamento indisponível bloqueia os campos e o envio | ✅ passou | 88 ms | Web · Vitest |
| web/src/components/visitas/ModalAgendarVisita.test.tsx | RF12 — formulário de agendamento (T18.5) › RF12-AG09: confirmação pendente impede envio duplicado e fechamento | ✅ passou | 122 ms | Web · Vitest |
| web/src/components/visitas/ModalAgendarVisita.test.tsx | RF12 — formulário de agendamento (T18.5) › RF12-AG10: cancelar fecha o formulário sem enviar agendamento | ✅ passou | 68 ms | Web · Vitest |
| web/src/components/visitas/ModalAgendarVisita.test.tsx | RF12 — formulário de agendamento (T18.5) › RF12-AG11: falha sem resposta HTTP exibe orientação e permite tentar novamente | ✅ passou | 107 ms | Web · Vitest |
| web/src/components/visitas/ModalDecisaoReagendamento.test.tsx | RF19 / T28.7: aceite com observação em branco omite note do envio | ✅ passou | 62 ms | Web · Vitest |
| web/src/components/visitas/ModalDecisaoReagendamento.test.tsx | RF19 / T28.7: aceite converte horário de Fortaleza e normaliza observação opcional | ✅ passou | 74 ms | Web · Vitest |
| web/src/components/visitas/ModalDecisaoReagendamento.test.tsx | RF19 / T28.7: aceite exige data e destaca o campo antes de chamar a API | ✅ passou | 296 ms | Web · Vitest |
| web/src/components/visitas/ModalDecisaoReagendamento.test.tsx | RF19 / T28.7: consulta da agenda em andamento bloqueia confirmação até terminar | ✅ passou | 57 ms | Web · Vitest |
| web/src/components/visitas/ModalDecisaoReagendamento.test.tsx | RF19 / T28.7: data antes do início impede envio | ✅ passou | 49 ms | Web · Vitest |
| web/src/components/visitas/ModalDecisaoReagendamento.test.tsx | RF19 / T28.7: data após o fim impede envio | ✅ passou | 47 ms | Web · Vitest |
| web/src/components/visitas/ModalDecisaoReagendamento.test.tsx | RF19 / T28.7: data passada impede envio | ✅ passou | 80 ms | Web · Vitest |
| web/src/components/visitas/ModalDecisaoReagendamento.test.tsx | RF19 / T28.7: envio pendente impede duplicidade e fechamento | ✅ passou | 61 ms | Web · Vitest |
| web/src/components/visitas/ModalDecisaoReagendamento.test.tsx | RF19 / T28.7: erro 400 preserva mensagem, erro de campo e dados preenchidos | ✅ passou | 66 ms | Web · Vitest |
| web/src/components/visitas/ModalDecisaoReagendamento.test.tsx | RF19 / T28.7: erro 409 bloqueia confirmação até recuperar a consulta | ✅ passou | 107 ms | Web · Vitest |
| web/src/components/visitas/ModalDecisaoReagendamento.test.tsx | RF19 / T28.7: justificativa acima de 500 caracteres bloqueia recusa | ✅ passou | 94 ms | Web · Vitest |
| web/src/components/visitas/ModalDecisaoReagendamento.test.tsx | RF19 / T28.7: justificativa apenas espaços bloqueia recusa | ✅ passou | 87 ms | Web · Vitest |
| web/src/components/visitas/ModalDecisaoReagendamento.test.tsx | RF19 / T28.7: justificativa vazia bloqueia recusa | ✅ passou | 71 ms | Web · Vitest |
| web/src/components/visitas/ModalDecisaoReagendamento.test.tsx | RF19 / T28.7: perda de permissão impede nova decisão, inclusive submit direto | ✅ passou | 35 ms | Web · Vitest |
| web/src/components/visitas/ModalDecisaoReagendamento.test.tsx | RF19 / T28.7: recusa no limite de 500 caracteres envia justificativa sem nova data | ✅ passou | 45 ms | Web · Vitest |
| web/src/components/visitas/ModalDecisaoReagendamento.test.tsx | RF19 / T28.7: recusa normalizada envia justificativa sem nova data | ✅ passou | 47 ms | Web · Vitest |
| web/src/components/visitas/ModalDesfechoVisita.test.tsx | RF13 — confirmação do desfecho (T19.4) › RF13-D01: cancelar com justificativa vazia ( ) é bloqueado | ✅ passou | 83 ms | Web · Vitest |
| web/src/components/visitas/ModalDesfechoVisita.test.tsx | RF13 — confirmação do desfecho (T19.4) › RF13-D01: cancelar com justificativa vazia () é bloqueado | ✅ passou | 338 ms | Web · Vitest |
| web/src/components/visitas/ModalDesfechoVisita.test.tsx | RF13 — confirmação do desfecho (T19.4) › RF13-D02: justificativa acima de 500 caracteres não é enviada | ✅ passou | 71 ms | Web · Vitest |
| web/src/components/visitas/ModalDesfechoVisita.test.tsx | RF13 — confirmação do desfecho (T19.4) › RF13-D03: cancelar envia justificativa aparada com a versão da visita | ✅ passou | 103 ms | Web · Vitest |
| web/src/components/visitas/ModalDesfechoVisita.test.tsx | RF13 — confirmação do desfecho (T19.4) › RF13-D04: desfecho ABSENT só envia após confirmação explícita | ✅ passou | 60 ms | Web · Vitest |
| web/src/components/visitas/ModalDesfechoVisita.test.tsx | RF13 — confirmação do desfecho (T19.4) › RF13-D04: desfecho DONE só envia após confirmação explícita | ✅ passou | 68 ms | Web · Vitest |
| web/src/components/visitas/ModalDesfechoVisita.test.tsx | RF13 — confirmação do desfecho (T19.4) › RF13-D05: erro 400 e erro de campo são literais e mantêm o formulário | ✅ passou | 162 ms | Web · Vitest |
| web/src/components/visitas/ModalDesfechoVisita.test.tsx | RF13 — confirmação do desfecho (T19.4) › RF13-D06: conflito 409 exibe mensagem e consulta sem repetir a gravação | ✅ passou | 101 ms | Web · Vitest |
| web/src/components/visitas/ModalDesfechoVisita.test.tsx | RF13 — confirmação do desfecho (T19.4) › RF13-D07: falha ao atualizar mantém confirmação bloqueada até recuperação | ✅ passou | 136 ms | Web · Vitest |
| web/src/components/visitas/ModalDesfechoVisita.test.tsx | RF13 — confirmação do desfecho (T19.4) › RF13-D08: visita finalizada após atualização fica somente em consulta | ✅ passou | 34 ms | Web · Vitest |
| web/src/components/visitas/ModalDesfechoVisita.test.tsx | RF13 — confirmação do desfecho (T19.4) › RF13-D09: envio pendente não duplica gravação nem permite fechar | ✅ passou | 69 ms | Web · Vitest |
| web/src/components/visitas/ModalDesfechoVisita.test.tsx | RF13 — confirmação do desfecho (T19.4) › RF13-D10: voltar ou fechar abandona confirmação sem registrar desfecho | ✅ passou | 27 ms | Web · Vitest |
| web/src/components/visitas/ModalResultadosVisita.test.tsx | RF14 — resultados da visita (T20.5) › RF14-M01: apresenta um campo por atividade na ordem do protocolo | ✅ passou | 93 ms | Web · Vitest |
| web/src/components/visitas/ModalResultadosVisita.test.tsx | RF14 — resultados da visita (T20.5) › RF14-M02: criação 201 atualiza somente a atividade confirmada pela API | ✅ passou | 100 ms | Web · Vitest |
| web/src/components/visitas/ModalResultadosVisita.test.tsx | RF14 — resultados da visita (T20.5) › RF14-M03: edição 200 substitui resultado e remove observação omitida | ✅ passou | 62 ms | Web · Vitest |
| web/src/components/visitas/ModalResultadosVisita.test.tsx | RF14 — resultados da visita (T20.5) › RF14-M04: reabrir consulta novamente o resultado persistido | ✅ passou | 127 ms | Web · Vitest |
| web/src/components/visitas/ModalResultadosVisita.test.tsx | RF14 — resultados da visita (T20.5) › RF14-M05: situação atual ABSENT mantém resultados em consulta | ✅ passou | 76 ms | Web · Vitest |
| web/src/components/visitas/ModalResultadosVisita.test.tsx | RF14 — resultados da visita (T20.5) › RF14-M05: situação atual CANCELLED mantém resultados em consulta | ✅ passou | 51 ms | Web · Vitest |
| web/src/components/visitas/ModalResultadosVisita.test.tsx | RF14 — resultados da visita (T20.5) › RF14-M05: situação atual SCHEDULED mantém resultados em consulta | ✅ passou | 55 ms | Web · Vitest |
| web/src/components/visitas/ModalResultadosVisita.test.tsx | RF14 — resultados da visita (T20.5) › RF14-M06: perfil COORDINATOR e usuário 9 não autorizado consultam sem gravação | ✅ passou | 41 ms | Web · Vitest |
| web/src/components/visitas/ModalResultadosVisita.test.tsx | RF14 — resultados da visita (T20.5) › RF14-M06: perfil RESEARCHER e usuário 999 não autorizado consultam sem gravação | ✅ passou | 74 ms | Web · Vitest |
| web/src/components/visitas/ModalResultadosVisita.test.tsx | RF14 — resultados da visita (T20.5) › RF14-M07: estudo CANCELLED impede edição | ✅ passou | 100 ms | Web · Vitest |
| web/src/components/visitas/ModalResultadosVisita.test.tsx | RF14 — resultados da visita (T20.5) › RF14-M07: estudo CLOSED impede edição | ✅ passou | 45 ms | Web · Vitest |
| web/src/components/visitas/ModalResultadosVisita.test.tsx | RF14 — resultados da visita (T20.5) › RF14-M08: erro 400 é literal e mantém rascunho sem alterar a outra atividade | ✅ passou | 120 ms | Web · Vitest |
| web/src/components/visitas/ModalResultadosVisita.test.tsx | RF14 — resultados da visita (T20.5) › RF14-M09: erro 403 atualiza contexto e não repete o PUT | ✅ passou | 75 ms | Web · Vitest |
| web/src/components/visitas/ModalResultadosVisita.test.tsx | RF14 — resultados da visita (T20.5) › RF14-M09: erro 404 atualiza contexto e não repete o PUT | ✅ passou | 101 ms | Web · Vitest |
| web/src/components/visitas/ModalResultadosVisita.test.tsx | RF14 — resultados da visita (T20.5) › RF14-M09: erro 409 atualiza contexto e não repete o PUT | ✅ passou | 96 ms | Web · Vitest |
| web/src/components/visitas/ModalResultadosVisita.test.tsx | RF14 — resultados da visita (T20.5) › RF14-M10: falha na recuperação após conflito bloqueia salvar até Atualizar dados | ✅ passou | 124 ms | Web · Vitest |
| web/src/components/visitas/ModalResultadosVisita.test.tsx | RF14 — resultados da visita (T20.5) › RF14-M11: erro ao carregar é literal e Tentar novamente refaz a consulta | ✅ passou | 80 ms | Web · Vitest |
| web/src/components/visitas/ModalResultadosVisita.test.tsx | RF14 — resultados da visita (T20.5) › RF14-M12: visita sem atividades mostra orientação sem formulário fictício | ✅ passou | 41 ms | Web · Vitest |
| web/src/components/visitas/ModalResultadosVisita.test.tsx | RF14 — resultados da visita (T20.5) › RF14-M13: gravação pendente bloqueia outras atividades e fechamento | ✅ passou | 97 ms | Web · Vitest |
| web/src/components/visitas/ModalResultadosVisita.test.tsx | RF14 — resultados da visita (T20.5) › RF14-M14: atividade removida na recuperação preserva mensagem de erro no modal | ✅ passou | 98 ms | Web · Vitest |
| web/src/components/visitas/ModalResultadosVisita.test.tsx | RF14 — resultados da visita (T20.5) › RF14-M15: fechar consulta não grava nem modifica o estudo | ✅ passou | 45 ms | Web · Vitest |
| web/src/components/visitas/ModalResultadosVisita.test.tsx | RF14 — resultados da visita (T20.5) › RF14-M16: sessão rejeitada impede novas gravações sem repetir o PUT | ✅ passou | 376 ms | Web · Vitest |
| web/src/components/visitas/PresencaConfirmada.test.tsx | RF19 / T28.7: badge mostra confirmação com data e hora de Fortaleza | ✅ passou | 154 ms | Web · Vitest |
| web/src/components/visitas/PresencaConfirmada.test.tsx | RF19 / T28.7: não exibe badge nem horário sem confirmação retornada pela API | ✅ passou | 2 ms | Web · Vitest |
| web/src/components/visitas/PresencaConfirmada.test.tsx | RF19 / T28.7: nova resposta da API atualiza o badge sem manter confirmação anterior | ✅ passou | 14 ms | Web · Vitest |
| web/src/components/visitas/SolicitacoesReagendamento.test.tsx | RF19 / T28.7: consulta pendente mostra carregamento e só habilita atualizar após a resposta | ✅ passou | 23 ms | Web · Vitest |
| web/src/components/visitas/SolicitacoesReagendamento.test.tsx | RF19 / T28.7: estado vazio não cria lista ou ações fictícias | ✅ passou | 12 ms | Web · Vitest |
| web/src/components/visitas/SolicitacoesReagendamento.test.tsx | RF19 / T28.7: estudo CANCELLED respeita as permissões do contrato | ✅ passou | 26 ms | Web · Vitest |
| web/src/components/visitas/SolicitacoesReagendamento.test.tsx | RF19 / T28.7: estudo CLOSED respeita as permissões do contrato | ✅ passou | 19 ms | Web · Vitest |
| web/src/components/visitas/SolicitacoesReagendamento.test.tsx | RF19 / T28.7: estudo PLANNING respeita as permissões do contrato | ✅ passou | 22 ms | Web · Vitest |
| web/src/components/visitas/SolicitacoesReagendamento.test.tsx | RF19 / T28.7: falha da consulta é literal e permite recuperar sem perder o filtro | ✅ passou | 35 ms | Web · Vitest |
| web/src/components/visitas/SolicitacoesReagendamento.test.tsx | RF19 / T28.7: fechar o modal abandona a decisão sem gravar | ✅ passou | 173 ms | Web · Vitest |
| web/src/components/visitas/SolicitacoesReagendamento.test.tsx | RF19 / T28.7: lista pendências com participante, motivo, visita e sugestão da API | ✅ passou | 210 ms | Web · Vitest |
| web/src/components/visitas/SolicitacoesReagendamento.test.tsx | RF19 / T28.7: pedido finalizado durante conflito não permite outra decisão | ✅ passou | 135 ms | Web · Vitest |
| web/src/components/visitas/SolicitacoesReagendamento.test.tsx | RF19 / T28.7: perfil ADMINISTRATOR não consulta pedidos da equipe | ✅ passou | 2 ms | Web · Vitest |
| web/src/components/visitas/SolicitacoesReagendamento.test.tsx | RF19 / T28.7: perfil PARTICIPANT não consulta pedidos da equipe | ✅ passou | 1 ms | Web · Vitest |
| web/src/components/visitas/SolicitacoesReagendamento.test.tsx | RF19 / T28.7: pesquisador consulta histórico e decisões sem aceitar ou recusar | ✅ passou | 87 ms | Web · Vitest |
| web/src/components/visitas/SolicitacoesReagendamento.test.tsx | RF19 / T28.7: trocar participante aborta consulta e ignora resposta anterior | ✅ passou | 22 ms | Web · Vitest |
| web/src/components/visitas/VisitasParticipante.test.tsx | RF12 — agenda por participante (T18.5) › RF12-AP01: envio válido usa POST do estudo e participante corretos com JSON e token | ✅ passou | 501 ms | Web · Vitest |
| web/src/components/visitas/VisitasParticipante.test.tsx | RF12 — agenda por participante (T18.5) › RF12-AP02: criação aparece na lista existente em ordem cronológica sem nova consulta | ✅ passou | 249 ms | Web · Vitest |
| web/src/components/visitas/VisitasParticipante.test.tsx | RF12 — agenda por participante (T18.5) › RF12-AP03: filtro de situação apresenta somente os agendamentos correspondentes | ✅ passou | 103 ms | Web · Vitest |
| web/src/components/visitas/VisitasParticipante.test.tsx | RF12 — agenda por participante (T18.5) › RF12-AP04: novo agendamento fica visível mesmo se havia outro filtro selecionado | ✅ passou | 174 ms | Web · Vitest |
| web/src/components/visitas/VisitasParticipante.test.tsx | RF12 — agenda por participante (T18.5) › RF12-AP05: VISIT_ALREADY_SCHEDULED mantém mensagem literal, formulário e campos sem inserir registro | ✅ passou | 152 ms | Web · Vitest |
| web/src/components/visitas/VisitasParticipante.test.tsx | RF12 — agenda por participante (T18.5) › RF12-AP05: VISIT_DATE_NOT_FUTURE mantém mensagem literal, formulário e campos sem inserir registro | ✅ passou | 151 ms | Web · Vitest |
| web/src/components/visitas/VisitasParticipante.test.tsx | RF12 — agenda por participante (T18.5) › RF12-AP06: participante retirado permite consulta sem ação ou formulário de agendamento | ✅ passou | 44 ms | Web · Vitest |
| web/src/components/visitas/VisitasParticipante.test.tsx | RF12 — agenda por participante (T18.5) › RF12-AP07: pesquisador consulta a agenda sem ação de criar agendamento | ✅ passou | 39 ms | Web · Vitest |
| web/src/components/visitas/VisitasParticipante.test.tsx | RF12 — agenda por participante (T18.5) › RF12-AP08: estudo CANCELLED não oferece agendamento | ✅ passou | 23 ms | Web · Vitest |
| web/src/components/visitas/VisitasParticipante.test.tsx | RF12 — agenda por participante (T18.5) › RF12-AP08: estudo CLOSED não oferece agendamento | ✅ passou | 28 ms | Web · Vitest |
| web/src/components/visitas/VisitasParticipante.test.tsx | RF12 — agenda por participante (T18.5) › RF12-AP08: estudo PLANNING não oferece agendamento | ✅ passou | 27 ms | Web · Vitest |
| web/src/components/visitas/VisitasParticipante.test.tsx | RF12 — agenda por participante (T18.5) › RF12-AP09: estudo em execução também oferece agendamento ao coordenador | ✅ passou | 29 ms | Web · Vitest |
| web/src/components/visitas/VisitasParticipante.test.tsx | RF12 — agenda por participante (T18.5) › RF12-AP10: erro da consulta é exibido literalmente e a lista pode ser consultada de novo | ✅ passou | 62 ms | Web · Vitest |
| web/src/components/visitas/VisitasParticipante.test.tsx | RF12 — agenda por participante (T18.5) › RF12-AP11: atualizar visitas reflete a situação nova recebida pela API | ✅ passou | 80 ms | Web · Vitest |
| web/src/components/visitas/VisitasParticipante.test.tsx | RF12 — agenda por participante (T18.5) › RF12-AP12: durante o carregamento não é possível iniciar agendamento | ✅ passou | 28 ms | Web · Vitest |
| web/src/components/visitas/VisitasParticipante.test.tsx | RF12 — agenda por participante (T18.5) › RF12-AP13: voltar retorna ao painel de participantes | ✅ passou | 38 ms | Web · Vitest |
| web/src/context/PrototiposContext.test.tsx | T24.5 — Cores das telas acessíveis: Agendada segue a tabela semântica | ✅ passou | 2 ms | Web · Vitest |
| web/src/context/PrototiposContext.test.tsx | T24.5 — Cores das telas acessíveis: Ativo segue a tabela semântica | ✅ passou | 2 ms | Web · Vitest |
| web/src/context/PrototiposContext.test.tsx | T24.5 — Cores das telas acessíveis: Cancelado segue a tabela semântica | ✅ passou | 2 ms | Web · Vitest |
| web/src/context/PrototiposContext.test.tsx | T24.5 — Cores das telas acessíveis: Em execução segue a tabela semântica | ✅ passou | 1 ms | Web · Vitest |
| web/src/context/PrototiposContext.test.tsx | T24.5 — Cores das telas acessíveis: Encerrado segue a tabela semântica | ✅ passou | 1 ms | Web · Vitest |
| web/src/context/PrototiposContext.test.tsx | T24.5 — Cores das telas acessíveis: Estado novo segue a tabela semântica | ✅ passou | 3 ms | Web · Vitest |
| web/src/context/PrototiposContext.test.tsx | T24.5 — Cores das telas acessíveis: Inativo segue a tabela semântica | ✅ passou | 2 ms | Web · Vitest |
| web/src/context/PrototiposContext.test.tsx | T24.5 — Cores das telas acessíveis: Pendente segue a tabela semântica | ✅ passou | 1 ms | Web · Vitest |
| web/src/context/PrototiposContext.test.tsx | T24.5 — Cores das telas acessíveis: Planejamento segue a tabela semântica | ✅ passou | 29 ms | Web · Vitest |
| web/src/context/PrototiposContext.test.tsx | T24.5 — Cores das telas acessíveis: Realizada segue a tabela semântica | ✅ passou | 1 ms | Web · Vitest |
| web/src/context/PrototiposContext.test.tsx | T24.5 — Cores das telas acessíveis: Recrutamento segue a tabela semântica | ✅ passou | 2 ms | Web · Vitest |
| web/src/hooks/useSolicitacoesRetirada.test.tsx | RF20 / T29.7: não consulta solicitações sem estudo autorizado selecionado | ✅ passou | 18 ms | Web · Vitest |
| web/src/hooks/useSolicitacoesRetirada.test.tsx | RF20 / T29.7: nova consulta aguarda a API sem antecipar conclusão do pedido | ✅ passou | 57 ms | Web · Vitest |
| web/src/hooks/useSolicitacoesRetirada.test.tsx | RF20 / T29.7: sair da tela aborta a consulta pendente | ✅ passou | 2 ms | Web · Vitest |
| web/src/hooks/useSolicitacoesRetirada.test.tsx | RF20 / T29.7: troca de estudo cancela consulta e ignora resposta antiga | ✅ passou | 55 ms | Web · Vitest |
| web/src/hooks/useSolicitacoesRetirada.test.tsx | RF20 / T29.7: troca de sessão cancela consulta e ignora resposta antiga | ✅ passou | 54 ms | Web · Vitest |
| web/src/pages/dashboard/visao-geral.test.tsx | exibe erro e permite recuperar o painel | ✅ passou | 74 ms | Web · Vitest |
| web/src/pages/dashboard/visao-geral.test.tsx | filtra por estudo e dispara nova consulta à API | ✅ passou | 197 ms | Web · Vitest |
| web/src/pages/dashboard/visao-geral.test.tsx | mostra erro quando a consulta do estudo selecionado falha após carregar o painel | ✅ passou | 149 ms | Web · Vitest |
| web/src/pages/dashboard/visao-geral.test.tsx | mostra o atalho para visitas e o estado sem pendências | ✅ passou | 81 ms | Web · Vitest |
| web/src/pages/dashboard/visao-geral.test.tsx | orienta quando a API retorna lista vazia | ✅ passou | 26 ms | Web · Vitest |
| web/src/pages/dashboard/visao-geral.test.tsx | preserva a mensagem útil da API em erro HTTP 400 | ✅ passou | 30 ms | Web · Vitest |
| web/src/pages/dashboard/visao-geral.test.tsx | preserva a mensagem útil da API em erro HTTP 404 | ✅ passou | 27 ms | Web · Vitest |
| web/src/pages/dashboard/visao-geral.test.tsx | renderiza indicadores reais sem dados de protótipo | ✅ passou | 379 ms | Web · Vitest |
| web/src/pages/estudos/criterios.test.tsx | critérios de inclusão e exclusão — RF05 › bloqueia tipo ausente e descrição vazia ou composta de espaços | ✅ passou | 242 ms | Web · Vitest |
| web/src/pages/estudos/criterios.test.tsx | critérios de inclusão e exclusão — RF05 › cadastra exclusão em RECRUITMENT e recarrega a lista pela API | ✅ passou | 281 ms | Web · Vitest |
| web/src/pages/estudos/criterios.test.tsx | critérios de inclusão e exclusão — RF05 › cadastra inclusão em PLANNING e recarrega a lista pela API | ✅ passou | 734 ms | Web · Vitest |
| web/src/pages/estudos/criterios.test.tsx | critérios de inclusão e exclusão — RF05 › exibe o bloqueio HTTP 409 e exige atualizar antes de outra submissão | ✅ passou | 291 ms | Web · Vitest |
| web/src/pages/estudos/criterios.test.tsx | critérios de inclusão e exclusão — RF05 › exibe o erro HTTP 400 no campo e preserva os dados do formulário | ✅ passou | 256 ms | Web · Vitest |
| web/src/pages/estudos/criterios.test.tsx | critérios de inclusão e exclusão — RF05 › permite somente consulta para CANCELLED | ✅ passou | 20 ms | Web · Vitest |
| web/src/pages/estudos/criterios.test.tsx | critérios de inclusão e exclusão — RF05 › permite somente consulta para CLOSED | ✅ passou | 11 ms | Web · Vitest |
| web/src/pages/estudos/criterios.test.tsx | critérios de inclusão e exclusão — RF05 › permite somente consulta para coordenador | ✅ passou | 14 ms | Web · Vitest |
| web/src/pages/estudos/criterios.test.tsx | critérios de inclusão e exclusão — RF05 › permite somente consulta para estudo em execução | ✅ passou | 15 ms | Web · Vitest |
| web/src/pages/estudos/criterios.test.tsx | critérios de inclusão e exclusão — RF05 › permite somente consulta para outro pesquisador | ✅ passou | 14 ms | Web · Vitest |
| web/src/pages/estudos/criterios.test.tsx | critérios de inclusão e exclusão — RF05 › recupera falha de consulta e separa os critérios de inclusão e exclusão | ✅ passou | 43 ms | Web · Vitest |
| web/src/pages/estudos/listagem.test.tsx | estudos conectados à API › cadastra no backend com o pesquisador logado e usa a resposta do servidor | ✅ passou | 342 ms | Web · Vitest |
| web/src/pages/estudos/listagem.test.tsx | estudos conectados à API › descarta a edição cancelada sem alterar a tabela nem enviar requisição | ✅ passou | 231 ms | Web · Vitest |
| web/src/pages/estudos/listagem.test.tsx | estudos conectados à API › lista e busca os registros reais sem inventar status ou participantes | ✅ passou | 195 ms | Web · Vitest |
| web/src/pages/estudos/listagem.test.tsx | estudos conectados à API › mantém o modal e os dados digitados quando uma regra do backend rejeita a edição | ✅ passou | 229 ms | Web · Vitest |
| web/src/pages/estudos/listagem.test.tsx | estudos conectados à API › mostra carregamento e depois o estado vazio, liberando o cadastro | ✅ passou | 330 ms | Web · Vitest |
| web/src/pages/estudos/listagem.test.tsx | estudos conectados à API › não chama a API para o perfil ADMINISTRATOR | ✅ passou | 6 ms | Web · Vitest |
| web/src/pages/estudos/listagem.test.tsx | estudos conectados à API › não chama a API para o perfil PARTICIPANT | ✅ passou | 3 ms | Web · Vitest |
| web/src/pages/estudos/listagem.test.tsx | estudos conectados à API › não usa mocks quando a listagem falha e permite tentar novamente | ✅ passou | 68 ms | Web · Vitest |
| web/src/pages/estudos/listagem.test.tsx | estudos conectados à API › preserva o responsável na edição e bloqueia o formulário até o PUT terminar | ✅ passou | 220 ms | Web · Vitest |
| web/src/pages/estudos/listagem.test.tsx | estudos conectados à API › redireciona para login quando não há sessão | ✅ passou | 8 ms | Web · Vitest |
| web/src/pages/estudos/listagem.test.tsx | estudos conectados à API › trata a resposta HTTP 401 na listagem sem mostrar dados | ✅ passou | 55 ms | Web · Vitest |
| web/src/pages/estudos/listagem.test.tsx | estudos conectados à API › trata a resposta HTTP 403 na listagem sem mostrar dados | ✅ passou | 52 ms | Web · Vitest |
| web/src/pages/estudos/listagem.test.tsx | estudos conectados à API › valida objetivo, limite inteiro e datas antes de enviar | ✅ passou | 150 ms | Web · Vitest |
| web/src/pages/estudos/useRequisitosTransicao.test.tsx | bloqueia abrir recrutamento e explica os requisitos ausentes: [ 'critério de exclusão' ] | ✅ passou | 88 ms | Web · Vitest |
| web/src/pages/estudos/useRequisitosTransicao.test.tsx | bloqueia abrir recrutamento e explica os requisitos ausentes: [ 'critério de inclusão' ] | ✅ passou | 94 ms | Web · Vitest |
| web/src/pages/estudos/useRequisitosTransicao.test.tsx | bloqueia abrir recrutamento e explica os requisitos ausentes: [ 'critério de inclusão', …(2) ] | ✅ passou | 398 ms | Web · Vitest |
| web/src/pages/estudos/useRequisitosTransicao.test.tsx | bloqueia abrir recrutamento e explica os requisitos ausentes: [ 'visita prevista com atividade' ] | ✅ passou | 100 ms | Web · Vitest |
| web/src/pages/estudos/useRequisitosTransicao.test.tsx | bloqueia Encerrar estudo consultando somente os dados desse estado | ✅ passou | 74 ms | Web · Vitest |
| web/src/pages/estudos/useRequisitosTransicao.test.tsx | bloqueia Iniciar execução consultando somente os dados desse estado | ✅ passou | 97 ms | Web · Vitest |
| web/src/pages/estudos/useRequisitosTransicao.test.tsx | cancela consulta ao fechar e ignora resposta antiga após reabrir | ✅ passou | 55 ms | Web · Vitest |
| web/src/pages/estudos/useRequisitosTransicao.test.tsx | libera Abrir recrutamento quando os requisitos são atendidos | ✅ passou | 94 ms | Web · Vitest |
| web/src/pages/estudos/useRequisitosTransicao.test.tsx | libera Encerrar estudo quando os requisitos são atendidos | ✅ passou | 74 ms | Web · Vitest |
| web/src/pages/estudos/useRequisitosTransicao.test.tsx | libera Iniciar execução quando os requisitos são atendidos | ✅ passou | 107 ms | Web · Vitest |
| web/src/pages/estudos/useRequisitosTransicao.test.tsx | mantém cancelar e voltar disponíveis durante a consulta e após erro; permite tentar novamente | ✅ passou | 130 ms | Web · Vitest |
| web/src/pages/estudos/useRequisitosTransicao.test.tsx | não consulta requisitos em CANCELLED | ✅ passou | 1 ms | Web · Vitest |
| web/src/pages/estudos/useRequisitosTransicao.test.tsx | não consulta requisitos em CLOSED | ✅ passou | 2 ms | Web · Vitest |
| web/src/pages/estudos/useRequisitosTransicao.test.tsx | não consulta requisitos em SEM_PERMISSAO | ✅ passou | 1 ms | Web · Vitest |
| web/src/pages/estudos/useRequisitosTransicao.test.tsx | refaz a consulta ao reabrir o menu e após atualização do protocolo | ✅ passou | 217 ms | Web · Vitest |
| web/src/pages/estudos/visitas-previstas.test.tsx | visitas previstas e atividades — RF06 › apresenta o erro HTTP no campo e conserva os dados digitados | ✅ passou | 203 ms | Web · Vitest |
| web/src/pages/estudos/visitas-previstas.test.tsx | visitas previstas e atividades — RF06 › bloqueia visita sem data e atividade sem descrição antes de enviar | ✅ passou | 262 ms | Web · Vitest |
| web/src/pages/estudos/visitas-previstas.test.tsx | visitas previstas e atividades — RF06 › cadastra após adicionar e remover atividades e atualiza a lista pela API | ✅ passou | 652 ms | Web · Vitest |
| web/src/pages/estudos/visitas-previstas.test.tsx | visitas previstas e atividades — RF06 › exclui somente após confirmação e recarrega a lista | ✅ passou | 152 ms | Web · Vitest |
| web/src/pages/estudos/visitas-previstas.test.tsx | visitas previstas e atividades — RF06 › lista atividades e edita durante o recrutamento preservando o ID da atividade restante | ✅ passou | 282 ms | Web · Vitest |
| web/src/pages/estudos/visitas-previstas.test.tsx | visitas previstas e atividades — RF06 › permite apenas consulta para cancelado | ✅ passou | 41 ms | Web · Vitest |
| web/src/pages/estudos/visitas-previstas.test.tsx | visitas previstas e atividades — RF06 › permite apenas consulta para coordenador | ✅ passou | 62 ms | Web · Vitest |
| web/src/pages/estudos/visitas-previstas.test.tsx | visitas previstas e atividades — RF06 › permite apenas consulta para encerrado | ✅ passou | 52 ms | Web · Vitest |
| web/src/pages/estudos/visitas-previstas.test.tsx | visitas previstas e atividades — RF06 › permite apenas consulta para execução | ✅ passou | 58 ms | Web · Vitest |
| web/src/pages/estudos/visitas-previstas.test.tsx | visitas previstas e atividades — RF06 › permite apenas consulta para outro pesquisador | ✅ passou | 52 ms | Web · Vitest |
| web/src/pages/estudos/visualizar.test.tsx | carrega participantes apenas ao abrir a aba do estudo | ✅ passou | 103 ms | Web · Vitest |
| web/src/pages/estudos/visualizar.test.tsx | T24.1: coordenador abre o recrutamento com o estudo atual selecionado | ✅ passou | 209 ms | Web · Vitest |
| web/src/pages/estudos/visualizar.test.tsx | T24.1: não oferece Gerenciar candidatos para COORDINATOR em CANCELLED | ✅ passou | 42 ms | Web · Vitest |
| web/src/pages/estudos/visualizar.test.tsx | T24.1: não oferece Gerenciar candidatos para COORDINATOR em CLOSED | ✅ passou | 63 ms | Web · Vitest |
| web/src/pages/estudos/visualizar.test.tsx | T24.1: não oferece Gerenciar candidatos para COORDINATOR em EXECUTION | ✅ passou | 65 ms | Web · Vitest |
| web/src/pages/estudos/visualizar.test.tsx | T24.1: não oferece Gerenciar candidatos para COORDINATOR em PLANNING | ✅ passou | 53 ms | Web · Vitest |
| web/src/pages/estudos/visualizar.test.tsx | T24.1: não oferece Gerenciar candidatos para RESEARCHER em RECRUITMENT | ✅ passou | 57 ms | Web · Vitest |
| web/src/pages/estudos/visualizar.test.tsx | T24.5 — Confirmação de estado: Voltar preserva o estudo sem enviar alteração | ✅ passou | 233 ms | Web · Vitest |
| web/src/pages/estudos/visualizar.test.tsx | T24.5 — Hierarquia das ações: no máximo uma primária nas quatro abas em CANCELLED para coordenador | ✅ passou | 473 ms | Web · Vitest |
| web/src/pages/estudos/visualizar.test.tsx | T24.5 — Hierarquia das ações: no máximo uma primária nas quatro abas em CANCELLED para outro pesquisador | ✅ passou | 490 ms | Web · Vitest |
| web/src/pages/estudos/visualizar.test.tsx | T24.5 — Hierarquia das ações: no máximo uma primária nas quatro abas em CANCELLED para responsável | ✅ passou | 492 ms | Web · Vitest |
| web/src/pages/estudos/visualizar.test.tsx | T24.5 — Hierarquia das ações: no máximo uma primária nas quatro abas em CLOSED para coordenador | ✅ passou | 464 ms | Web · Vitest |
| web/src/pages/estudos/visualizar.test.tsx | T24.5 — Hierarquia das ações: no máximo uma primária nas quatro abas em CLOSED para outro pesquisador | ✅ passou | 501 ms | Web · Vitest |
| web/src/pages/estudos/visualizar.test.tsx | T24.5 — Hierarquia das ações: no máximo uma primária nas quatro abas em CLOSED para responsável | ✅ passou | 473 ms | Web · Vitest |
| web/src/pages/estudos/visualizar.test.tsx | T24.5 — Hierarquia das ações: no máximo uma primária nas quatro abas em EXECUTION para coordenador | ✅ passou | 515 ms | Web · Vitest |
| web/src/pages/estudos/visualizar.test.tsx | T24.5 — Hierarquia das ações: no máximo uma primária nas quatro abas em EXECUTION para outro pesquisador | ✅ passou | 426 ms | Web · Vitest |
| web/src/pages/estudos/visualizar.test.tsx | T24.5 — Hierarquia das ações: no máximo uma primária nas quatro abas em EXECUTION para responsável | ✅ passou | 513 ms | Web · Vitest |
| web/src/pages/estudos/visualizar.test.tsx | T24.5 — Hierarquia das ações: no máximo uma primária nas quatro abas em PLANNING para coordenador | ✅ passou | 416 ms | Web · Vitest |
| web/src/pages/estudos/visualizar.test.tsx | T24.5 — Hierarquia das ações: no máximo uma primária nas quatro abas em PLANNING para outro pesquisador | ✅ passou | 423 ms | Web · Vitest |
| web/src/pages/estudos/visualizar.test.tsx | T24.5 — Hierarquia das ações: no máximo uma primária nas quatro abas em PLANNING para responsável | ✅ passou | 526 ms | Web · Vitest |
| web/src/pages/estudos/visualizar.test.tsx | T24.5 — Hierarquia das ações: no máximo uma primária nas quatro abas em RECRUITMENT para coordenador | ✅ passou | 456 ms | Web · Vitest |
| web/src/pages/estudos/visualizar.test.tsx | T24.5 — Hierarquia das ações: no máximo uma primária nas quatro abas em RECRUITMENT para outro pesquisador | ✅ passou | 427 ms | Web · Vitest |
| web/src/pages/estudos/visualizar.test.tsx | T24.5 — Hierarquia das ações: no máximo uma primária nas quatro abas em RECRUITMENT para responsável | ✅ passou | 482 ms | Web · Vitest |
| web/src/pages/estudos/visualizar.test.tsx | visualização de estudos › abre pelo link do card e consulta o endpoint do estudo selecionado | ✅ passou | 299 ms | Web · Vitest |
| web/src/pages/estudos/visualizar.test.tsx | visualização de estudos › cancela a consulta pendente quando a página é desmontada | ✅ passou | 217 ms | Web · Vitest |
| web/src/pages/estudos/visualizar.test.tsx | visualização de estudos › carrega os detalhes em modo de consulta para COORDINATOR | ✅ passou | 215 ms | Web · Vitest |
| web/src/pages/estudos/visualizar.test.tsx | visualização de estudos › carrega os detalhes em modo de consulta para RESEARCHER | ✅ passou | 324 ms | Web · Vitest |
| web/src/pages/estudos/visualizar.test.tsx | visualização de estudos › confirma a transição do responsável e atualiza o estado pela resposta da API | ✅ passou | 377 ms | Web · Vitest |
| web/src/pages/estudos/visualizar.test.tsx | visualização de estudos › edita pelo modal existente, mantém o responsável e atualiza os detalhes após sucesso | ✅ passou | 356 ms | Web · Vitest |
| web/src/pages/estudos/visualizar.test.tsx | visualização de estudos › exige justificativa para cancelar e envia o texto sem espaços nas extremidades | ✅ passou | 385 ms | Web · Vitest |
| web/src/pages/estudos/visualizar.test.tsx | visualização de estudos › libera as ações do estudo após falha nas visitas e permite recuperar a aba | ✅ passou | 284 ms | Web · Vitest |
| web/src/pages/estudos/visualizar.test.tsx | visualização de estudos › mantém o estudo visível após falha do histórico e permite repetir somente essa consulta | ✅ passou | 220 ms | Web · Vitest |
| web/src/pages/estudos/visualizar.test.tsx | visualização de estudos › mostra a pré-condição do HTTP 409 sem exigir atualização de estado | ✅ passou | 234 ms | Web · Vitest |
| web/src/pages/estudos/visualizar.test.tsx | visualização de estudos › mostra estudo não encontrado quando a API devolve 404 | ✅ passou | 29 ms | Web · Vitest |
| web/src/pages/estudos/visualizar.test.tsx | visualização de estudos › mostra o motivo do conflito e permite atualizar antes de uma nova transição | ✅ passou | 361 ms | Web · Vitest |
| web/src/pages/estudos/visualizar.test.tsx | visualização de estudos › não chama a API para o identificador inválido -2 | ✅ passou | 28 ms | Web · Vitest |
| web/src/pages/estudos/visualizar.test.tsx | visualização de estudos › não chama a API para o identificador inválido 0 | ✅ passou | 22 ms | Web · Vitest |
| web/src/pages/estudos/visualizar.test.tsx | visualização de estudos › não chama a API para o identificador inválido 1.5 | ✅ passou | 12 ms | Web · Vitest |
| web/src/pages/estudos/visualizar.test.tsx | visualização de estudos › não chama a API para o identificador inválido 9007199254740992 | ✅ passou | 17 ms | Web · Vitest |
| web/src/pages/estudos/visualizar.test.tsx | visualização de estudos › não chama a API para o identificador inválido abc | ✅ passou | 17 ms | Web · Vitest |
| web/src/pages/estudos/visualizar.test.tsx | visualização de estudos › não consulta o estudo para o perfil ADMINISTRATOR | ✅ passou | 15 ms | Web · Vitest |
| web/src/pages/estudos/visualizar.test.tsx | visualização de estudos › não consulta o estudo para o perfil PARTICIPANT | ✅ passou | 12 ms | Web · Vitest |
| web/src/pages/estudos/visualizar.test.tsx | visualização de estudos › não restaura cancelamento originado de CLOSED | ✅ passou | 65 ms | Web · Vitest |
| web/src/pages/estudos/visualizar.test.tsx | visualização de estudos › não restaura cancelamento originado de EXECUTION | ✅ passou | 74 ms | Web · Vitest |
| web/src/pages/estudos/visualizar.test.tsx | visualização de estudos › permite tentar novamente após uma falha de conexão | ✅ passou | 75 ms | Web · Vitest |
| web/src/pages/estudos/visualizar.test.tsx | visualização de estudos › redireciona para login sem sessão | ✅ passou | 25 ms | Web · Vitest |
| web/src/pages/estudos/visualizar.test.tsx | visualização de estudos › restaura cancelamento para a origem PLANNING consultada no histórico | ✅ passou | 274 ms | Web · Vitest |
| web/src/pages/estudos/visualizar.test.tsx | visualização de estudos › restaura cancelamento para a origem RECRUITMENT consultada no histórico | ✅ passou | 189 ms | Web · Vitest |
| web/src/pages/estudos/visualizar.test.tsx | visualização de estudos › retorna do recrutamento ao planejamento após confirmação | ✅ passou | 347 ms | Web · Vitest |
| web/src/pages/estudos/visualizar.test.tsx | visualização de estudos › trata a resposta HTTP 401 sem exibir os detalhes | ✅ passou | 22 ms | Web · Vitest |
| web/src/pages/estudos/visualizar.test.tsx | visualização de estudos › trata a resposta HTTP 403 sem exibir os detalhes | ✅ passou | 29 ms | Web · Vitest |
| web/src/pages/login/login.test.tsx | Login e gestão de sessão (T4.2) › autentica usuário ativo, persiste a sessão, exibe perfil na Sidebar e encerra a sessão no logout | ✅ passou | 223 ms | Web · Vitest |
| web/src/pages/login/login.test.tsx | Login e gestão de sessão (T4.2) › descarta automaticamente sessão já expirada no armazenamento da aba | ✅ passou | 1 ms | Web · Vitest |
| web/src/pages/login/login.test.tsx | Login e gestão de sessão (T4.2) › exibe erro de conexão e não salva sessão quando a API está indisponível | ✅ passou | 47 ms | Web · Vitest |
| web/src/pages/login/login.test.tsx | Login e gestão de sessão (T4.2) › exibe erro quando as credenciais são inválidas ou a conta está inativa (401) | ✅ passou | 47 ms | Web · Vitest |
| web/src/pages/login/login.test.tsx | Login e gestão de sessão (T4.2) › valida campos obrigatórios antes de chamar a API | ✅ passou | 215 ms | Web · Vitest |
| web/src/pages/pacientes/listagem.test.tsx | T32.4 — Gestão de pacientes › 2.2: combina busca por nome/e-mail e situação no GET e limpa os filtros | ✅ passou | 81 ms | Web · Vitest |
| web/src/pages/pacientes/listagem.test.tsx | T32.4 — Gestão de pacientes › 2.2: ignora resposta antiga quando os filtros mudam durante a consulta | ✅ passou | 41 ms | Web · Vitest |
| web/src/pages/pacientes/listagem.test.tsx | T32.4 — Gestão de pacientes › 2.2: lista contas com os cinco estados canônicos e histórico de estudos, inclusive candidaturas canceladas | ✅ passou | 256 ms | Web · Vitest |
| web/src/pages/pacientes/listagem.test.tsx | T32.4 — Gestão de pacientes › 2.2: mostra carregamento e estado vazio sem ações | ✅ passou | 31 ms | Web · Vitest |
| web/src/pages/pacientes/listagem.test.tsx | T32.4 — Gestão de pacientes › 2.2: mostra erro da consulta e permite tentar novamente | ✅ passou | 28 ms | Web · Vitest |
| web/src/pages/pacientes/listagem.test.tsx | T32.4 — Gestão de pacientes › 2.3–2.4: Arquivar conta expirada mantém o modal e mostra literalmente o erro Confirmar arquivamento HTTP 409 (PATIENT_NOT_EXPIRED) | ✅ passou | 93 ms | Web · Vitest |
| web/src/pages/pacientes/listagem.test.tsx | T32.4 — Gestão de pacientes › 2.3–2.4: Desativar conta mantém o modal e mostra literalmente o erro Confirmar desativação HTTP 404 (NOT_FOUND) | ✅ passou | 78 ms | Web · Vitest |
| web/src/pages/pacientes/listagem.test.tsx | T32.4 — Gestão de pacientes › 2.3–2.4: Desativar conta mantém o modal e mostra literalmente o erro Confirmar desativação HTTP 409 (PATIENT_ALREADY_DEACTIVATED) | ✅ passou | 90 ms | Web · Vitest |
| web/src/pages/pacientes/listagem.test.tsx | T32.4 — Gestão de pacientes › 2.3–2.4: Desativar conta mantém o modal e mostra literalmente o erro Confirmar desativação HTTP 500 (INTERNAL_ERROR) | ✅ passou | 80 ms | Web · Vitest |
| web/src/pages/pacientes/listagem.test.tsx | T32.4 — Gestão de pacientes › 2.3: preserva erro de participação ativa e orienta retirada RF16 no estudo | ✅ passou | 75 ms | Web · Vitest |
| web/src/pages/pacientes/listagem.test.tsx | T32.4 — Gestão de pacientes › 2.3: só envia desativação após confirmar, impede envio duplo e recarrega preservando os filtros | ✅ passou | 168 ms | Web · Vitest |
| web/src/pages/pacientes/listagem.test.tsx | T32.4 — Gestão de pacientes › 2.3: voltar da confirmação não altera a conta | ✅ passou | 52 ms | Web · Vitest |
| web/src/pages/pacientes/listagem.test.tsx | T32.4 — Gestão de pacientes › 2.4: oferece arquivamento apenas para EXPIRED e atualiza a conta pela resposta da API | ✅ passou | 104 ms | Web · Vitest |
| web/src/pages/pacientes/listagem.test.tsx | T32.4 / T32.5 — Revisão dos cards e do feedback › abrir outro modal limpa o sucesso anterior e mantém apenas o erro da nova operação | ✅ passou | 120 ms | Web · Vitest |
| web/src/pages/pacientes/listagem.test.tsx | T32.4 / T32.5 — Revisão dos cards e do feedback › Aplicar filtros limpa o sucesso anterior imediatamente, mesmo com a consulta pendente | ✅ passou | 111 ms | Web · Vitest |
| web/src/pages/pacientes/listagem.test.tsx | T32.4 / T32.5 — Revisão dos cards e do feedback › Atualizar lista limpa o sucesso anterior imediatamente, mesmo com a consulta pendente | ✅ passou | 82 ms | Web · Vitest |
| web/src/pages/pacientes/listagem.test.tsx | T32.4 / T32.5 — Revisão dos cards e do feedback › Limpar filtros limpa o sucesso anterior imediatamente, mesmo com a consulta pendente | ✅ passou | 89 ms | Web · Vitest |
| web/src/pages/pacientes/listagem.test.tsx | T32.4 / T32.5 — Revisão dos cards e do feedback › omite o rodapé de conta desativada sem aviso e preserva o rodapé com ações | ✅ passou | 26 ms | Web · Vitest |
| web/src/pages/pacientes/listagem.test.tsx | T32.5 — Filtros e ciclo de vida da conta do paciente › 2.2: busca por e-mail envia o texto sem espaços externos e atualiza os resultados | ✅ passou | 77 ms | Web · Vitest |
| web/src/pages/pacientes/listagem.test.tsx | T32.5 — Filtros e ciclo de vida da conta do paciente › 2.2: busca por nome envia o texto sem espaços externos e atualiza os resultados | ✅ passou | 65 ms | Web · Vitest |
| web/src/pages/pacientes/listagem.test.tsx | T32.5 — Filtros e ciclo de vida da conta do paciente › 2.2: busca sem resultados remove os cards anteriores e mostra o estado vazio | ✅ passou | 59 ms | Web · Vitest |
| web/src/pages/pacientes/listagem.test.tsx | T32.5 — Filtros e ciclo de vida da conta do paciente › 2.2: filtro (Todas) consulta a API e mostra somente a lista retornada | ✅ passou | 92 ms | Web · Vitest |
| web/src/pages/pacientes/listagem.test.tsx | T32.5 — Filtros e ciclo de vida da conta do paciente › 2.2: filtro ACTIVE (Ativas) consulta a API e mostra somente a lista retornada | ✅ passou | 71 ms | Web · Vitest |
| web/src/pages/pacientes/listagem.test.tsx | T32.5 — Filtros e ciclo de vida da conta do paciente › 2.2: filtro ARCHIVED (Arquivadas) consulta a API e mostra somente a lista retornada | ✅ passou | 69 ms | Web · Vitest |
| web/src/pages/pacientes/listagem.test.tsx | T32.5 — Filtros e ciclo de vida da conta do paciente › 2.2: filtro DEACTIVATED (Desativadas) consulta a API e mostra somente a lista retornada | ✅ passou | 73 ms | Web · Vitest |
| web/src/pages/pacientes/listagem.test.tsx | T32.5 — Filtros e ciclo de vida da conta do paciente › 2.2: filtro EXPIRED (Expiradas) consulta a API e mostra somente a lista retornada | ✅ passou | 88 ms | Web · Vitest |
| web/src/pages/pacientes/listagem.test.tsx | T32.5 — Filtros e ciclo de vida da conta do paciente › 2.2: filtro PENDING_ACTIVATION (Aguardando ativação) consulta a API e mostra somente a lista retornada | ✅ passou | 88 ms | Web · Vitest |
| web/src/pages/pacientes/listagem.test.tsx | T32.5 — Filtros e ciclo de vida da conta do paciente › 2.3–2.4: estado ACTIVE (Ativas) oferece somente as ações aplicáveis | ✅ passou | 22 ms | Web · Vitest |
| web/src/pages/pacientes/listagem.test.tsx | T32.5 — Filtros e ciclo de vida da conta do paciente › 2.3–2.4: estado ARCHIVED (Arquivadas) oferece somente as ações aplicáveis | ✅ passou | 33 ms | Web · Vitest |
| web/src/pages/pacientes/listagem.test.tsx | T32.5 — Filtros e ciclo de vida da conta do paciente › 2.3–2.4: estado DEACTIVATED (Desativadas) oferece somente as ações aplicáveis | ✅ passou | 32 ms | Web · Vitest |
| web/src/pages/pacientes/listagem.test.tsx | T32.5 — Filtros e ciclo de vida da conta do paciente › 2.3–2.4: estado EXPIRED (Expiradas) oferece somente as ações aplicáveis | ✅ passou | 34 ms | Web · Vitest |
| web/src/pages/pacientes/listagem.test.tsx | T32.5 — Filtros e ciclo de vida da conta do paciente › 2.3–2.4: estado PENDING_ACTIVATION (Aguardando ativação) oferece somente as ações aplicáveis | ✅ passou | 32 ms | Web · Vitest |
| web/src/pages/pacientes/listagem.test.tsx | T32.5 — Filtros e ciclo de vida da conta do paciente › 2.3: desativação bem-sucedida atualiza o selo e preserva os vínculos sem nova ação de desativar | ✅ passou | 94 ms | Web · Vitest |
| web/src/pages/pacientes/listagem.test.tsx | T32.5 — Filtros e ciclo de vida da conta do paciente › 2.4: arquivar remove a conta da consulta de expiradas e mantém o filtro EXPIRED | ✅ passou | 113 ms | Web · Vitest |
| web/src/pages/prototipos.test.tsx | Relatórios de demonstração e visitas integradas (T7.2 / RF13) › renderiza indicadores, funil de recrutamento e resumo por estudo em Relatórios | ✅ passou | 45 ms | Web · Vitest |
| web/src/pages/prototipos.test.tsx | Relatórios de demonstração e visitas integradas (T7.2 / RF13) › RF13: consulta visitas reais e confirma desfecho usando a versão da visita | ✅ passou | 559 ms | Web · Vitest |
| web/src/pages/prototipos.test.tsx | T24.2: acompanhamento concluído usa a cor de sucesso | ✅ passou | 9 ms | Web · Vitest |
| web/src/pages/recrutamento/recrutamento.rf20.test.tsx | RF20 / T29.7: recrutamento destaca pedido do app e atualiza conclusão sem liberar vaga | ✅ passou | 620 ms | Web · Vitest |
| web/src/pages/recrutamento/recrutamento.test.tsx | Consentimento na lista e inclusão de participante (RF10 e RF11) › avisa quando a situação não pôde ser consultada e permite consultar de novo | ✅ passou | 86 ms | Web · Vitest |
| web/src/pages/recrutamento/recrutamento.test.tsx | Consentimento na lista e inclusão de participante (RF10 e RF11) › bloqueia clique duplo e dispara exatamente uma requisição durante a confirmação de inclusão | ✅ passou | 106 ms | Web · Vitest |
| web/src/pages/recrutamento/recrutamento.test.tsx | Consentimento na lista e inclusão de participante (RF10 e RF11) › exibe o motivo específico retornado pela API (HTTP 409) quando a última vaga esgota antes da resposta | ✅ passou | 80 ms | Web · Vitest |
| web/src/pages/recrutamento/recrutamento.test.tsx | Consentimento na lista e inclusão de participante (RF10 e RF11) › ignora a decisão antiga guardada no navegador quando a API diz que está pendente | ✅ passou | 47 ms | Web · Vitest |
| web/src/pages/recrutamento/recrutamento.test.tsx | Consentimento na lista e inclusão de participante (RF10 e RF11) › mantém o botão de inclusão desabilitado quando o estudo já atingiu o limite de vagas | ✅ passou | 78 ms | Web · Vitest |
| web/src/pages/recrutamento/recrutamento.test.tsx | Consentimento na lista e inclusão de participante (RF10 e RF11) › usa a decisão da API sem registro local e permite incluir o participante | ✅ passou | 133 ms | Web · Vitest |
| web/src/pages/recrutamento/recrutamento.test.tsx | RF08 — andamento e cancelamento (T17.8) › RF08-P01: concluir convite remove o código da tela e não o grava em nenhum storage | ✅ passou | 210 ms | Web · Vitest |
| web/src/pages/recrutamento/recrutamento.test.tsx | RF08 — andamento e cancelamento (T17.8) › RF08-P02: filtro de cancelados persiste ao atualizar e pode voltar à lista padrão | ✅ passou | 110 ms | Web · Vitest |
| web/src/pages/recrutamento/recrutamento.test.tsx | RF08 — andamento e cancelamento (T17.8) › RF08-P03: conflito CANDIDATE_ALREADY_CANCELLED consulta candidato e estudo e bloqueia novo cancelamento | ✅ passou | 148 ms | Web · Vitest |
| web/src/pages/recrutamento/recrutamento.test.tsx | RF08 — andamento e cancelamento (T17.8) › RF08-P03: conflito CANDIDATE_ALREADY_INCLUDED consulta candidato e estudo e bloqueia novo cancelamento | ✅ passou | 153 ms | Web · Vitest |
| web/src/pages/recrutamento/recrutamento.test.tsx | RF08 — andamento e cancelamento (T17.8) › RF08-P03: conflito STUDY_NOT_RECRUITING consulta candidato e estudo e bloqueia novo cancelamento | ✅ passou | 159 ms | Web · Vitest |
| web/src/pages/recrutamento/recrutamento.test.tsx | RF08 — andamento e cancelamento (T17.8) › RF08-P05: cancelamento mantém filtro ativo e mostra o histórico retornado pela API | ✅ passou | 154 ms | Web · Vitest |
| web/src/pages/recrutamento/recrutamento.test.tsx | RF08 — andamento e cancelamento (T17.8) › RF09-P04: avaliação elegível recarrega a candidatura e não antecipa o aceite | ✅ passou | 121 ms | Web · Vitest |
| web/src/pages/recrutamento/recrutamento.test.tsx | T22.3: mantém o participante ativo e mostra o erro da API no modal | ✅ passou | 165 ms | Web · Vitest |
| web/src/pages/recrutamento/recrutamento.test.tsx | T22.3: registra retirada, oculta Agendar e mantém histórico e vaga ocupada | ✅ passou | 178 ms | Web · Vitest |
| web/src/pages/recrutamento/recrutamento.test.tsx | T24.1: não consulta outro estudo silenciosamente para studyId=0 | ✅ passou | 48 ms | Web · Vitest |
| web/src/pages/recrutamento/recrutamento.test.tsx | T24.1: não consulta outro estudo silenciosamente para studyId=1e1 | ✅ passou | 58 ms | Web · Vitest |
| web/src/pages/recrutamento/recrutamento.test.tsx | T24.1: não consulta outro estudo silenciosamente para studyId=999 | ✅ passou | 34 ms | Web · Vitest |
| web/src/pages/recrutamento/recrutamento.test.tsx | T24.1: não consulta outro estudo silenciosamente para studyId=abc | ✅ passou | 48 ms | Web · Vitest |
| web/src/pages/recrutamento/recrutamento.test.tsx | T24.1: seleciona o estudo da URL mesmo quando não é o primeiro da lista | ✅ passou | 26 ms | Web · Vitest |
| web/src/pages/recrutamento/recrutamento.test.tsx | T24.3: preserva o cancelamento e a consulta de cancelados na lista de cards | ✅ passou | 219 ms | Web · Vitest |
| web/src/pages/recrutamento/recrutamento.test.tsx | Tela de candidatos com filtro por estudo (RF08 - T12.3 / T12.4) › bloqueia acesso e não consulta a API para o perfil ADMINISTRATOR | ✅ passou | 10 ms | Web · Vitest |
| web/src/pages/recrutamento/recrutamento.test.tsx | Tela de candidatos com filtro por estudo (RF08 - T12.3 / T12.4) › bloqueia acesso e não consulta a API para o perfil PARTICIPANT | ✅ passou | 4 ms | Web · Vitest |
| web/src/pages/recrutamento/recrutamento.test.tsx | Tela de candidatos com filtro por estudo (RF08 - T12.3 / T12.4) › cadastra candidato válido e atualiza a listagem com o retorno da API | ✅ passou | 258 ms | Web · Vitest |
| web/src/pages/recrutamento/recrutamento.test.tsx | Tela de candidatos com filtro por estudo (RF08 - T12.3 / T12.4) › desabilita o cadastro quando o estudo não está em recrutamento | ✅ passou | 50 ms | Web · Vitest |
| web/src/pages/recrutamento/recrutamento.test.tsx | Tela de candidatos com filtro por estudo (RF08 - T12.3 / T12.4) › exibe carregamento inicial e depois lista vazia quando não há registros | ✅ passou | 261 ms | Web · Vitest |
| web/src/pages/recrutamento/recrutamento.test.tsx | Tela de candidatos com filtro por estudo (RF08 - T12.3 / T12.4) › exibe erro claro no modal ao receber conflito de duplicidade (HTTP 409) | ✅ passou | 188 ms | Web · Vitest |
| web/src/pages/recrutamento/recrutamento.test.tsx | Tela de candidatos com filtro por estudo (RF08 - T12.3 / T12.4) › lista candidatos iniciais e consulta a API com o novo studyId ao filtrar | ✅ passou | 159 ms | Web · Vitest |
| web/src/pages/recrutamento/recrutamento.test.tsx | Tela de candidatos com filtro por estudo (RF08 - T12.3 / T12.4) › não consulta o consentimento quando o perfil é RESEARCHER | ✅ passou | 24 ms | Web · Vitest |
| web/src/pages/recrutamento/recrutamento.test.tsx | Tela de candidatos com filtro por estudo (RF08 - T12.3 / T12.4) › permite que RESEARCHER consulte candidatos sem botão de cadastro | ✅ passou | 35 ms | Web · Vitest |
| web/src/pages/recrutamento/recrutamento.test.tsx | Tela de candidatos com filtro por estudo (RF08 - T12.3 / T12.4) › redireciona para login quando não há sessão autenticada | ✅ passou | 5 ms | Web · Vitest |
| web/src/pages/recrutamento/recrutamento.test.tsx | Tela de candidatos com filtro por estudo (RF08 - T12.3 / T12.4) › trata falha na listagem de candidatos e permite tentar novamente | ✅ passou | 64 ms | Web · Vitest |
| web/src/pages/recrutamento/recrutamento.test.tsx | Tela de candidatos com filtro por estudo (RF08 - T12.3 / T12.4) › valida campos obrigatórios e idade antes da chamada HTTP de cadastro | ✅ passou | 288 ms | Web · Vitest |
| web/src/pages/usuarios/listagem.test.tsx | Gestão de usuários › ativa somente após salvar e confirmar | ✅ passou | 416 ms | Web · Vitest |
| web/src/pages/usuarios/listagem.test.tsx | Gestão de usuários › combina busca, perfil e situação e permite limpar os filtros sem novas requisições | ✅ passou | 958 ms | Web · Vitest |
| web/src/pages/usuarios/listagem.test.tsx | Gestão de usuários › descarta a mudança do interruptor quando o modal é cancelado | ✅ passou | 335 ms | Web · Vitest |
| web/src/pages/usuarios/listagem.test.tsx | Gestão de usuários › impede acesso do perfil COORDINATOR sem consultar a API | ✅ passou | 5 ms | Web · Vitest |
| web/src/pages/usuarios/listagem.test.tsx | Gestão de usuários › impede acesso do perfil PARTICIPANT sem consultar a API | ✅ passou | 4 ms | Web · Vitest |
| web/src/pages/usuarios/listagem.test.tsx | Gestão de usuários › impede acesso do perfil RESEARCHER sem consultar a API | ✅ passou | 5 ms | Web · Vitest |
| web/src/pages/usuarios/listagem.test.tsx | Gestão de usuários › informa salvamento parcial e repete somente a situação ao tentar novamente | ✅ passou | 457 ms | Web · Vitest |
| web/src/pages/usuarios/listagem.test.tsx | Gestão de usuários › lista, cadastra e edita usuários com JWT sem enviar senha na edição | ✅ passou | 517 ms | Web · Vitest |
| web/src/pages/usuarios/listagem.test.tsx | Gestão de usuários › mantém a situação original e o formulário se a alteração for recusada | ✅ passou | 365 ms | Web · Vitest |
| web/src/pages/usuarios/listagem.test.tsx | Gestão de usuários › mantém alerta geral e foco no resumo quando a API fica indisponível ao salvar | ✅ passou | 192 ms | Web · Vitest |
| web/src/pages/usuarios/listagem.test.tsx | Gestão de usuários › mantém o modal e os dados quando o backend rejeita e-mail duplicado | ✅ passou | 236 ms | Web · Vitest |
| web/src/pages/usuarios/listagem.test.tsx | Gestão de usuários › mostra a mensagem adequada quando a listagem retorna HTTP 401 | ✅ passou | 47 ms | Web · Vitest |
| web/src/pages/usuarios/listagem.test.tsx | Gestão de usuários › mostra a mensagem adequada quando a listagem retorna HTTP 403 | ✅ passou | 38 ms | Web · Vitest |
| web/src/pages/usuarios/listagem.test.tsx | Gestão de usuários › mostra carregamento até receber a lista da API | ✅ passou | 415 ms | Web · Vitest |
| web/src/pages/usuarios/listagem.test.tsx | Gestão de usuários › mostra erro de carregamento e permite tentar novamente | ✅ passou | 156 ms | Web · Vitest |
| web/src/pages/usuarios/listagem.test.tsx | Gestão de usuários › mostra estado vazio quando a API não retorna usuários | ✅ passou | 117 ms | Web · Vitest |
| web/src/pages/usuarios/listagem.test.tsx | Gestão de usuários › mostra validação da API apenas no campo correspondente | ✅ passou | 268 ms | Web · Vitest |
| web/src/pages/usuarios/listagem.test.tsx | Gestão de usuários › não altera a situação quando os dados de edição são rejeitados | ✅ passou | 363 ms | Web · Vitest |
| web/src/pages/usuarios/listagem.test.tsx | Gestão de usuários › redireciona para login quando não há sessão | ✅ passou | 3 ms | Web · Vitest |
| web/src/pages/usuarios/listagem.test.tsx | Gestão de usuários › rejeita e-mail sem domínio completo no cadastro e permite corrigir | ✅ passou | 365 ms | Web · Vitest |
| web/src/pages/usuarios/listagem.test.tsx | Gestão de usuários › rejeita e-mail sem domínio completo no edição e permite corrigir | ✅ passou | 295 ms | Web · Vitest |
| web/src/pages/usuarios/listagem.test.tsx | Gestão de usuários › só desativa ao salvar e confirmar, bloqueando a requisição pendente | ✅ passou | 536 ms | Web · Vitest |
| web/src/pages/visitas/visitas.rf19.test.tsx | RF19 / T28.6: aceite usa a versão do pedido e atualiza as duas visitas sem recarregar a página | ✅ passou | 627 ms | Web · Vitest |
| web/src/pages/visitas/visitas.rf19.test.tsx | RF19 / T28.6: erro 400 mantém o formulário preenchido e a mensagem literal da API | ✅ passou | 220 ms | Web · Vitest |
| web/src/pages/visitas/visitas.rf19.test.tsx | RF19 / T28.6: erro 409 atualiza o pedido e exige novo clique usando a versão atual | ✅ passou | 279 ms | Web · Vitest |
| web/src/pages/visitas/visitas.rf19.test.tsx | RF19 / T28.6: pesquisador consulta presença e pedidos sem ações de decisão | ✅ passou | 88 ms | Web · Vitest |
| web/src/pages/visitas/visitas.rf19.test.tsx | RF19 / T28.6: recusa exige justificativa, omite nova data e preserva a presença original | ✅ passou | 327 ms | Web · Vitest |
| web/src/pages/visitas/visitas.test.tsx | RF13 — desfechos e atualização da lista (T19.4) › RF13-P01: confirmar Ausente atualiza o selo sem recarregar a página | ✅ passou | 212 ms | Web · Vitest |
| web/src/pages/visitas/visitas.test.tsx | RF13 — desfechos e atualização da lista (T19.4) › RF13-P01: confirmar Cancelar atualiza o selo sem recarregar a página | ✅ passou | 304 ms | Web · Vitest |
| web/src/pages/visitas/visitas.test.tsx | RF13 — desfechos e atualização da lista (T19.4) › RF13-P01: confirmar Realizada atualiza o selo sem recarregar a página | ✅ passou | 269 ms | Web · Vitest |
| web/src/pages/visitas/visitas.test.tsx | RF13 — desfechos e atualização da lista (T19.4) › RF13-P02: conflito 409 consulta a visita atual e remove as ações quando já finalizada | ✅ passou | 248 ms | Web · Vitest |
| web/src/pages/visitas/visitas.test.tsx | RF13 — desfechos e atualização da lista (T19.4) › RF13-P03: filtros de situação e participante são enviados à API e mantidos após o desfecho | ✅ passou | 346 ms | Web · Vitest |
| web/src/pages/visitas/visitas.test.tsx | RF13 — desfechos e atualização da lista (T19.4) › RF13-P04: estudo CANCELLED mantém consulta sem ações de desfecho | ✅ passou | 60 ms | Web · Vitest |
| web/src/pages/visitas/visitas.test.tsx | RF13 — desfechos e atualização da lista (T19.4) › RF13-P04: estudo CLOSED mantém consulta sem ações de desfecho | ✅ passou | 48 ms | Web · Vitest |
| web/src/pages/visitas/visitas.test.tsx | RF13 — desfechos e atualização da lista (T19.4) › RF13-P05: pesquisador consulta visitas sem ações de desfecho | ✅ passou | 44 ms | Web · Vitest |
| web/src/pages/visitas/visitas.test.tsx | RF13 — desfechos e atualização da lista (T19.4) › RF13-P06: erro na listagem é literal e pode ser recuperado | ✅ passou | 70 ms | Web · Vitest |
| web/src/pages/visitas/visitas.test.tsx | RF13 — desfechos e atualização da lista (T19.4) › RF13-P07: conflito de versão exige nova confirmação e usa a versão atualizada da visita | ✅ passou | 638 ms | Web · Vitest |
| web/src/pages/visitas/visitas.test.tsx | RF13 — desfechos e atualização da lista (T19.4) › RF14-P01: COORDINATOR recebe a ação de resultados adequada | ✅ passou | 44 ms | Web · Vitest |
| web/src/pages/visitas/visitas.test.tsx | RF13 — desfechos e atualização da lista (T19.4) › RF14-P01: RESEARCHER recebe a ação de resultados adequada | ✅ passou | 69 ms | Web · Vitest |
| web/src/services/api/apiClient.test.ts | cliente HTTP compartilhado › aceita logout 204 e envia o JWT | ✅ passou | 1 ms | Web · Vitest |
| web/src/services/api/apiClient.test.ts | cliente HTTP compartilhado › envia login ao caminho correto com base '' | ✅ passou | 13 ms | Web · Vitest |
| web/src/services/api/apiClient.test.ts | cliente HTTP compartilhado › envia login ao caminho correto com base 'https://api.example.test/' | ✅ passou | 2 ms | Web · Vitest |
| web/src/services/api/apiClient.test.ts | cliente HTTP compartilhado › normaliza o erro do backend {"code":"INVALID_REQUEST","message":"Dados inválidos.","fieldErrors":[{"field":"email","message":"E-mail inválido."}]} | ✅ passou | 3 ms | Web · Vitest |
| web/src/services/api/apiClient.test.ts | cliente HTTP compartilhado › normaliza o erro do backend {"detail":"Estudo não encontrado."} | ✅ passou | 2 ms | Web · Vitest |
| web/src/services/auth.test.ts | descarta a sessão antiga compartilhada sem autenticar a aba com ela | ✅ passou | 0 ms | Web · Vitest |
| web/src/services/auth.test.ts | descarta sessão inválida sem quebrar o login | ✅ passou | 0 ms | Web · Vitest |
| web/src/services/auth.test.ts | descarta sessão inválida sem quebrar o login | ✅ passou | 0 ms | Web · Vitest |
| web/src/services/auth.test.ts | expiração remove apenas a sessão da aba | ✅ passou | 0 ms | Web · Vitest |
| web/src/services/auth.test.ts | limpa somente a chave de autenticação no logout | ✅ passou | 0 ms | Web · Vitest |
| web/src/services/auth.test.ts | localStorage bloqueado não impede carregar a sessão da aba | ✅ passou | 2 ms | Web · Vitest |
| web/src/services/auth.test.ts | persiste token e usuário apenas na sessão da aba e recupera a sessão após recarga | ✅ passou | 4 ms | Web · Vitest |
| web/src/services/auth.test.ts | remove a sessão legada ao salvar um novo login | ✅ passou | 0 ms | Web · Vitest |
| web/src/services/estudos.test.ts | integração HTTP de estudos › altera o estado pelo endpoint dedicado com JWT e usa a resposta da API | ✅ passou | 9 ms | Web · Vitest |
| web/src/services/estudos.test.ts | integração HTTP de estudos › consulta um estudo pelo ID com JWT e sinal de cancelamento | ✅ passou | 1 ms | Web · Vitest |
| web/src/services/estudos.test.ts | integração HTTP de estudos › envia somente o contrato implementado no cadastro | ✅ passou | 1 ms | Web · Vitest |
| web/src/services/estudos.test.ts | integração HTTP de estudos › envia somente o contrato implementado no edição | ✅ passou | 1 ms | Web · Vitest |
| web/src/services/estudos.test.ts | integração HTTP de estudos › lista os dados reais com JWT e sinal de cancelamento | ✅ passou | 1 ms | Web · Vitest |
| web/src/services/estudos.test.ts | integração HTTP de estudos › preserva a regra de negócio retornada pelo backend | ✅ passou | 1 ms | Web · Vitest |
| web/src/services/estudos.test.ts | integração HTTP de estudos › propaga a falta de permissão sem usar dados mock | ✅ passou | 1 ms | Web · Vitest |
| web/src/services/participantes.test.ts | preserva o erro de conflito retornado pelo backend | ✅ passou | 1 ms | Web · Vitest |
| web/src/services/participantes.test.ts | registra a retirada no participante e estudo corretos com motivo e JWT | ✅ passou | 6 ms | Web · Vitest |
| web/src/services/solicitacoes-retirada.test.ts | RF20 / T29.6: consulta solicitações do estudo com token e cancelamento da consulta | ✅ passou | 7 ms | Web · Vitest |
| web/src/services/solicitacoes-retirada.test.ts | RF20 / T29.6: preserva mensagem e status de erro da consulta | ✅ passou | 1 ms | Web · Vitest |
| web/e2e/auth/login.spec.ts | login › CA-02.1: pesquisador entra com credenciais válidas e vai para estudos | ✅ passou | 701 ms | Web E2E · Playwright |
| web/e2e/auth/login.spec.ts | login › CA-02.2: e-mail inexistente mostra a mesma mensagem genérica | ✅ passou | 303 ms | Web E2E · Playwright |
| web/e2e/auth/login.spec.ts | login › CA-02.2: senha errada mostra mensagem genérica e mantém na tela de login | ✅ passou | 561 ms | Web E2E · Playwright |
| web/e2e/auth/login.spec.ts | login › rota protegida sem sessão redireciona para o login | ✅ passou | 226 ms | Web E2E · Playwright |
| web/e2e/auth/tab-session.spec.ts | T24.5 — Expiração por aba: o redirecionamento preserva a outra sessão | ✅ passou | 3,66 s | Web E2E · Playwright |
| web/e2e/auth/tab-session.spec.ts | T24.5 — Perfis distintos: dois contextos continuam operando após logout em um deles | ✅ passou | 1,08 s | Web E2E · Playwright |
| web/e2e/auth/tab-session.spec.ts | T24.5 — Perfis por aba: login e logout não substituem a outra sessão no mesmo contexto | ✅ passou | 1,46 s | Web E2E · Playwright |
| web/e2e/flows/full-recruitment.spec.ts | fluxo completo de recrutamento › protocolo, candidato, elegibilidade, aceite do candidato e inclusão | ✅ passou | 7,68 s | Web E2E · Playwright |
| web/e2e/flows/full-recruitment.spec.ts | fluxo completo de recrutamento › recusa do candidato impede a inclusão | ✅ passou | 6,26 s | Web E2E · Playwright |
| web/e2e/flows/reference-flow.spec.ts | fluxo de referência: incluir, agendar e registrar desfecho › agendar a mesma visita duas vezes mostra o erro da API | ✅ passou | 2,48 s | Web E2E · Playwright |
| web/e2e/flows/reference-flow.spec.ts | fluxo de referência: incluir, agendar e registrar desfecho › coordenador inclui o participante, agenda a visita e registra que foi realizada | ✅ passou | 2,96 s | Web E2E · Playwright |
| web/e2e/layout/cards-layout.spec.ts | T24.3: aba de participantes adapta a listagem em 1366px | ✅ passou | 484 ms | Web E2E · Playwright |
| web/e2e/layout/cards-layout.spec.ts | T24.3: aba de participantes adapta a listagem em 375px | ✅ passou | 459 ms | Web E2E · Playwright |
| web/e2e/layout/cards-layout.spec.ts | T24.3: candidatos e participantes ficam alinhados em 1366px | ✅ passou | 436 ms | Web E2E · Playwright |
| web/e2e/layout/cards-layout.spec.ts | T24.3: candidatos e participantes ficam alinhados em 375px | ✅ passou | 640 ms | Web E2E · Playwright |
| web/e2e/layout/cards-layout.spec.ts | T24.3: estudos com nomes curtos e extensos ficam alinhados em 1366px | ✅ passou | 388 ms | Web E2E · Playwright |
| web/e2e/layout/cards-layout.spec.ts | T24.3: estudos com nomes curtos e extensos ficam alinhados em 375px | ✅ passou | 348 ms | Web E2E · Playwright |
| web/e2e/participants/withdrawal.spec.ts | T22.3: registra retirada em participantes do estudo sem liberar vaga (1366px) | ✅ passou | 810 ms | Web E2E · Playwright |
| web/e2e/participants/withdrawal.spec.ts | T22.3: registra retirada em participantes do estudo sem liberar vaga (375px) | ✅ passou | 740 ms | Web E2E · Playwright |
| web/e2e/participants/withdrawal.spec.ts | T22.3: registra retirada em recrutamento sem liberar vaga (1366px) | ✅ passou | 737 ms | Web E2E · Playwright |
| web/e2e/participants/withdrawal.spec.ts | T22.3: registra retirada em recrutamento sem liberar vaga (375px) | ✅ passou | 821 ms | Web E2E · Playwright |
| web/e2e/smoke.spec.ts | a aplicação carrega e leva o visitante à tela de login | ✅ passou | 213 ms | Web E2E · Playwright |
| web/e2e/studies/create-study.spec.ts | cadastro de estudo › CA-04.1: pesquisador cadastra um estudo e ele persiste na listagem | ✅ passou | 1,25 s | Web E2E · Playwright |
| web/e2e/studies/create-study.spec.ts | cadastro de estudo › valida campos obrigatórios antes de enviar | ✅ passou | 961 ms | Web E2E · Playwright |
| mobile/src/__tests__/activationForm.test.ts | validação do formulário de primeiro acesso › aceita e-mail com espaços nas extremidades e preserva o código | ✅ passou | 0 ms | Mobile · Jest |
| mobile/src/__tests__/activationForm.test.ts | validação do formulário de primeiro acesso › exige o e-mail e o código de ativação | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/activationForm.test.ts | validação do formulário de primeiro acesso › informa quando o formulário tem erros | ✅ passou | 0 ms | Mobile · Jest |
| mobile/src/__tests__/activationForm.test.ts | validação do formulário de primeiro acesso › recusa um código formado apenas por espaços | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/activationForm.test.ts | validação do formulário de primeiro acesso › recusa um e-mail sem formato válido | ✅ passou | 0 ms | Mobile · Jest |
| mobile/src/__tests__/apiClient.test.ts | apiRequest › keeps a 401 without a readable body as an ApiError | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/apiClient.test.ts | apiRequest › uses detail from application/problem+json error responses | ✅ passou | 18 ms | Mobile · Jest |
| mobile/src/__tests__/authApi.test.ts | authApi › accepts the 204 response from logout without reading a JSON body | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/authApi.test.ts | authApi › changes the password with Bearer [omitido] and omits an absent current password | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/authApi.test.ts | authApi › keeps a 401 without a JSON body as an ApiError | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/authApi.test.ts | authApi › posts login to auth/login without duplicating the /api prefix | ✅ passou | 21 ms | Mobile · Jest |
| mobile/src/__tests__/authApi.test.ts | authApi › preserves the activation expiry code from a problem+json response | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/authApi.test.ts | authApi › sends the activation code without changing its inner content or case | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/authApi.test.ts | authApi › sends the current password untouched when it is required | ✅ passou | 0 ms | Mobile · Jest |
| mobile/src/__tests__/authenticatedSession.test.ts | cálculo do tempo até o vencimento › devolve o tempo restante em milissegundos | ✅ passou | 0 ms | Mobile · Jest |
| mobile/src/__tests__/authenticatedSession.test.ts | cálculo do tempo até o vencimento › não devolve valores negativos nem instantes inválidos | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/authenticatedSession.test.ts | classificação de chamadas autenticadas › marca a restrição preservando token e vencimento | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/authenticatedSession.test.ts | classificação de chamadas autenticadas › não invalida a sessão por erros de validação, servidor ou rede | ✅ passou | 0 ms | Mobile · Jest |
| mobile/src/__tests__/authenticatedSession.test.ts | classificação de chamadas autenticadas › reaproveita a sessão já restrita | ✅ passou | 0 ms | Mobile · Jest |
| mobile/src/__tests__/authenticatedSession.test.ts | classificação de chamadas autenticadas › separa a restrição de senha do acesso negado | ✅ passou | 0 ms | Mobile · Jest |
| mobile/src/__tests__/authenticatedSession.test.ts | classificação de chamadas autenticadas › trata 401 como sessão inválida, com ou sem código | ✅ passou | 0 ms | Mobile · Jest |
| mobile/src/__tests__/authErrors.test.ts | mensagens de erro de autenticação › distinguishes an invalid activation from an expired one | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/authErrors.test.ts | mensagens de erro de autenticação › distinguishes an invalid login from an expired authenticated session | ✅ passou | 0 ms | Mobile · Jest |
| mobile/src/__tests__/authErrors.test.ts | mensagens de erro de autenticação › does not treat every 403 as an expired session | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/authErrors.test.ts | mensagens de erro de autenticação › explains the password policy and the invalid current password | ✅ passou | 0 ms | Mobile · Jest |
| mobile/src/__tests__/authErrors.test.ts | mensagens de erro de autenticação › explains when a response belongs to a replaced session | ✅ passou | 0 ms | Mobile · Jest |
| mobile/src/__tests__/authErrors.test.ts | mensagens de erro de autenticação › falls back to a safe message for unknown failures | ✅ passou | 0 ms | Mobile · Jest |
| mobile/src/__tests__/authErrors.test.ts | mensagens de erro de autenticação › keeps the safe message of an application flow error | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/authErrors.test.ts | mensagens de erro de autenticação › maps a network failure without discarding the session | ✅ passou | 0 ms | Mobile · Jest |
| mobile/src/__tests__/authErrors.test.ts | mensagens de erro de autenticação › maps a server failure to a recoverable message | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/authErrors.test.ts | mensagens de erro de autenticação › maps the password restriction without treating it as expiration | ✅ passou | 0 ms | Mobile · Jest |
| mobile/src/__tests__/authErrors.test.ts | mensagens de erro de autenticação › maps the UNAUTHORIZED code to an expired session | ✅ passou | 0 ms | Mobile · Jest |
| mobile/src/__tests__/authErrors.test.ts | mensagens de erro de autenticação › shows a generic credential message without echoing the API text | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/authProvider.test.tsx | RF02/RF03 — AuthProvider › ativa o primeiro acesso com o código e mantém a sessão restrita | ✅ passou | 4 ms | Mobile · Jest |
| mobile/src/__tests__/authProvider.test.tsx | RF02/RF03 — AuthProvider › avisa quando a sessão não pôde ser limpa do armazenamento | ✅ passou | 2 ms | Mobile · Jest |
| mobile/src/__tests__/authProvider.test.tsx | RF02/RF03 — AuthProvider › avisa quando o registro persistido está corrompido | ✅ passou | 4 ms | Mobile · Jest |
| mobile/src/__tests__/authProvider.test.tsx | RF02/RF03 — AuthProvider › continua negando a sessão vencida mesmo quando a limpeza falha | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/authProvider.test.tsx | RF02/RF03 — AuthProvider › converte uma resposta de autenticação inválida em erro seguro | ✅ passou | 2 ms | Mobile · Jest |
| mobile/src/__tests__/authProvider.test.tsx | RF02/RF03 — AuthProvider › converte uma resposta inválida de ativação em erro seguro | ✅ passou | 4 ms | Mobile · Jest |
| mobile/src/__tests__/authProvider.test.tsx | RF02/RF03 — AuthProvider › descarta uma sessão vencida e avisa no login | ✅ passou | 5 ms | Mobile · Jest |
| mobile/src/__tests__/authProvider.test.tsx | RF02/RF03 — AuthProvider › encerra a sessão que venceu antes da troca de senha | ✅ passou | 2 ms | Mobile · Jest |
| mobile/src/__tests__/authProvider.test.tsx | RF02/RF03 — AuthProvider › limpa o aviso depois que ele foi lido | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/authProvider.test.tsx | RF02/RF03 — AuthProvider › mantém a sessão atualizada em memória quando a persistência falha após a troca de senha | ✅ passou | 2 ms | Mobile · Jest |
| mobile/src/__tests__/authProvider.test.tsx | RF02/RF03 — AuthProvider › mantém em memória uma sessão de primeiro acesso e a persiste | ✅ passou | 4 ms | Mobile · Jest |
| mobile/src/__tests__/authProvider.test.tsx | RF02/RF03 — AuthProvider › mantém o novo acesso em memória quando a persistência falha | ✅ passou | 2 ms | Mobile · Jest |
| mobile/src/__tests__/authProvider.test.tsx | RF02/RF03 — AuthProvider › não avisa falha de limpeza quando a sessão existia apenas em memória | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/authProvider.test.tsx | RF02/RF03 — AuthProvider › não libera outro perfil nem quando a limpeza do registro falha | ✅ passou | 3 ms | Mobile · Jest |
| mobile/src/__tests__/authProvider.test.tsx | RF02/RF03 — AuthProvider › não mantém a sessão quando a ativação devolve outro perfil | ✅ passou | 4 ms | Mobile · Jest |
| mobile/src/__tests__/authProvider.test.tsx | RF02/RF03 — AuthProvider › não mantém sessão de um perfil que não é participante | ✅ passou | 11 ms | Mobile · Jest |
| mobile/src/__tests__/authProvider.test.tsx | RF02/RF03 — AuthProvider › não trata armazenamento indisponível na web como falha de sessão | ✅ passou | 4 ms | Mobile · Jest |
| mobile/src/__tests__/authProvider.test.tsx | RF02/RF03 — AuthProvider › recusa a troca de senha sem sessão ativa | ✅ passou | 2 ms | Mobile · Jest |
| mobile/src/__tests__/authProvider.test.tsx | RF02/RF03 — AuthProvider › recusa uma sessão persistida de outro perfil e a remove | ✅ passou | 4 ms | Mobile · Jest |
| mobile/src/__tests__/authProvider.test.tsx | RF02/RF03 — AuthProvider › restaura uma sessão de participante válida antes de liberar a área privada | ✅ passou | 55 ms | Mobile · Jest |
| mobile/src/__tests__/authProvider.test.tsx | RF02/RF03 — AuthProvider › RF02 — expiração por tempo › cancela o timer ao sair e não invalida duas vezes | ✅ passou | 2 ms | Mobile · Jest |
| mobile/src/__tests__/authProvider.test.tsx | RF02/RF03 — AuthProvider › RF02 — expiração por tempo › encerra a sessão ao voltar ao primeiro plano depois do vencimento | ✅ passou | 2 ms | Mobile · Jest |
| mobile/src/__tests__/authProvider.test.tsx | RF02/RF03 — AuthProvider › RF02 — expiração por tempo › encerra a sessão quando o timer alcança o vencimento | ✅ passou | 4 ms | Mobile · Jest |
| mobile/src/__tests__/authProvider.test.tsx | RF02/RF03 — AuthProvider › RF02 — expiração por tempo › mantém a sessão ao voltar ao primeiro plano antes do vencimento | ✅ passou | 2 ms | Mobile · Jest |
| mobile/src/__tests__/authProvider.test.tsx | RF02/RF03 — AuthProvider › RF02 — respostas tardias de autenticação › não autentica quando a ativação responde depois do logout | ✅ passou | 2 ms | Mobile · Jest |
| mobile/src/__tests__/authProvider.test.tsx | RF02/RF03 — AuthProvider › RF02 — respostas tardias de autenticação › não autentica quando o login responde depois do logout | ✅ passou | 2 ms | Mobile · Jest |
| mobile/src/__tests__/authProvider.test.tsx | RF02/RF03 — AuthProvider › RF02/RF03 — chamadas autenticadas › acesso negado por perfil não invalida a sessão | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/authProvider.test.tsx | RF02/RF03 — AuthProvider › RF02/RF03 — chamadas autenticadas › confere a expiração antes de iniciar a chamada | ✅ passou | 2 ms | Mobile · Jest |
| mobile/src/__tests__/authProvider.test.tsx | RF02/RF03 — AuthProvider › RF02/RF03 — chamadas autenticadas › descarta uma resposta que chega depois do logout | ✅ passou | 2 ms | Mobile · Jest |
| mobile/src/__tests__/authProvider.test.tsx | RF02/RF03 — AuthProvider › RF02/RF03 — chamadas autenticadas › executa a operação com o token da sessão atual | ✅ passou | 2 ms | Mobile · Jest |
| mobile/src/__tests__/authProvider.test.tsx | RF02/RF03 — AuthProvider › RF02/RF03 — chamadas autenticadas › falha de rede não invalida a sessão | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/authProvider.test.tsx | RF02/RF03 — AuthProvider › RF02/RF03 — chamadas autenticadas › falha de servidor não invalida a sessão | ✅ passou | 2 ms | Mobile · Jest |
| mobile/src/__tests__/authProvider.test.tsx | RF02/RF03 — AuthProvider › RF02/RF03 — chamadas autenticadas › invalida a sessão uma única vez em um 401 autenticado | ✅ passou | 2 ms | Mobile · Jest |
| mobile/src/__tests__/authProvider.test.tsx | RF02/RF03 — AuthProvider › RF02/RF03 — chamadas autenticadas › invalida uma única vez diante de dois 401 simultâneos | ✅ passou | 3 ms | Mobile · Jest |
| mobile/src/__tests__/authProvider.test.tsx | RF02/RF03 — AuthProvider › RF02/RF03 — chamadas autenticadas › não apaga o token novo quando um 401 atrasado chega após a troca de senha | ✅ passou | 4 ms | Mobile · Jest |
| mobile/src/__tests__/authProvider.test.tsx | RF02/RF03 — AuthProvider › RF02/RF03 — chamadas autenticadas › não apaga o token novo quando um 401 atrasado chega após outro login | ✅ passou | 3 ms | Mobile · Jest |
| mobile/src/__tests__/authProvider.test.tsx | RF02/RF03 — AuthProvider › RF02/RF03 — chamadas autenticadas › não executa chamada autenticada sem sessão | ✅ passou | 2 ms | Mobile · Jest |
| mobile/src/__tests__/authProvider.test.tsx | RF02/RF03 — AuthProvider › RF02/RF03 — chamadas autenticadas › não mantém a sessão quando a limpeza após o 401 falha | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/authProvider.test.tsx | RF02/RF03 — AuthProvider › RF02/RF03 — chamadas autenticadas › restrição de senha não invalida a sessão | ✅ passou | 2 ms | Mobile · Jest |
| mobile/src/__tests__/authProvider.test.tsx | RF02/RF03 — AuthProvider › RF02/RF03 — chamadas autenticadas › trata um 401 sem código e sem corpo legível como expiração | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/authProvider.test.tsx | RF02/RF03 — AuthProvider › sai localmente mesmo quando a API de logout falha | ✅ passou | 2 ms | Mobile · Jest |
| mobile/src/__tests__/authProvider.test.tsx | RF02/RF03 — AuthProvider › substitui a sessão restrita ao definir a senha inicial | ✅ passou | 3 ms | Mobile · Jest |
| mobile/src/__tests__/authScreens.test.tsx | RF02/RF03 — telas de autenticação, troca de senha e sessão expirada (HTTP simulado) › RF02: ativa conta por código via POST /api/auth/activation simulado e encaminha para definição de senha | ✅ passou | 74 ms | Mobile · Jest |
| mobile/src/__tests__/authScreens.test.tsx | RF02/RF03 — telas de autenticação, troca de senha e sessão expirada (HTTP simulado) › RF02: autentica participante via POST /api/auth/login simulado e persiste sessão sem vazar senha | ✅ passou | 312 ms | Mobile · Jest |
| mobile/src/__tests__/authScreens.test.tsx | RF02/RF03 — telas de autenticação, troca de senha e sessão expirada (HTTP simulado) › RF02: descarta sessão expirada no armazenamento ao iniciar e volta ao login sem chamadas HTTP | ✅ passou | 39 ms | Mobile · Jest |
| mobile/src/__tests__/authScreens.test.tsx | RF02/RF03 — telas de autenticação, troca de senha e sessão expirada (HTTP simulado) › RF02: encerra sessão com aviso no login quando GET /api/me/studies retorna 401 e limpa aviso ao digitar | ✅ passou | 103 ms | Mobile · Jest |
| mobile/src/__tests__/authScreens.test.tsx | RF02/RF03 — telas de autenticação, troca de senha e sessão expirada (HTTP simulado) › RF02: exibe erro seguro para 401 no login sem vazar texto da API e limpa erro ao alterar campos | ✅ passou | 93 ms | Mobile · Jest |
| mobile/src/__tests__/authScreens.test.tsx | RF02/RF03 — telas de autenticação, troca de senha e sessão expirada (HTTP simulado) › RF02: trata 503 e falha de rede (TypeError) no login sem criar sessão | ✅ passou | 59 ms | Mobile · Jest |
| mobile/src/__tests__/authScreens.test.tsx | RF02/RF03 — telas de autenticação, troca de senha e sessão expirada (HTTP simulado) › RF02: trata 503 e falha de rede na ativação, limpa erro de validação ao digitar e volta ao login | ✅ passou | 76 ms | Mobile · Jest |
| mobile/src/__tests__/authScreens.test.tsx | RF02/RF03 — telas de autenticação, troca de senha e sessão expirada (HTTP simulado) › RF02: valida formulário e trata erros de API na troca de senha de conta ativa (CURRENT_PASSWORD_INVALID, PASSWORD_POLICY, 401) e permite voltar | ✅ passou | 140 ms | Mobile · Jest |
| mobile/src/__tests__/authScreens.test.tsx | RF02/RF03 — telas de autenticação, troca de senha e sessão expirada (HTTP simulado) › RF02/RF03 (CA): bloqueia todo o fluxo privado antes da troca de senha obrigatória e só libera após PUT /api/auth/password | ✅ passou | 509 ms | Mobile · Jest |
| mobile/src/__tests__/authScreens.test.tsx | RF02/RF03 — telas de autenticação, troca de senha e sessão expirada (HTTP simulado) › RF02/RF03: trata erros de API (503 e rede) na definição de senha inicial mantendo bloqueio e permite sair com confirmação | ✅ passou | 93 ms | Mobile · Jest |
| mobile/src/__tests__/authScreens.test.tsx | RF02/RF03 — telas de autenticação, troca de senha e sessão expirada (HTTP simulado) › RF03: recusa login de perfil não participante (COORDINATOR) na tela de login sem salvar sessão | ✅ passou | 64 ms | Mobile · Jest |
| mobile/src/__tests__/invitationApi.test.ts | invitationApi › consulta o detalhe pelo candidateId e encaminha o sinal de cancelamento | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/invitationApi.test.ts | invitationApi › envia GRANTED e DECLINED no corpo da decisão | ✅ passou | 0 ms | Mobile · Jest |
| mobile/src/__tests__/invitationApi.test.ts | invitationApi › filtra pendentes no servidor sem montar o caminho à mão | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/invitationApi.test.ts | invitationApi › lista os convites em me/invitations com Bearer [omitido] sem duplicar /api | ✅ passou | 25 ms | Mobile · Jest |
| mobile/src/__tests__/invitationApi.test.ts | invitationApi › não faz requisição sem token | ✅ passou | 0 ms | Mobile · Jest |
| mobile/src/__tests__/invitationApi.test.ts | invitationApi › preserva o código de conflito de um problem+json | ✅ passou | 2 ms | Mobile · Jest |
| mobile/src/__tests__/invitationApi.test.ts | invitationApi › recusa identificadores inválidos antes de chamar a API | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/invitationErrors.test.ts | invitationErrors › classifica conflitos que bloqueiam nova decisão e exigem atualização | ✅ passou | 0 ms | Mobile · Jest |
| mobile/src/__tests__/invitationErrors.test.ts | invitationErrors › distingue convite indisponível na lista e no detalhe | ✅ passou | 0 ms | Mobile · Jest |
| mobile/src/__tests__/invitationErrors.test.ts | invitationErrors › identifica apenas 404 e 403 como convite indisponível ou sem acesso | ✅ passou | 0 ms | Mobile · Jest |
| mobile/src/__tests__/invitationErrors.test.ts | invitationErrors › ignora erros de sessão já tratados pelo provider | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/invitationErrors.test.ts | invitationErrors › mantém mensagem genérica para acesso negado | ✅ passou | 0 ms | Mobile · Jest |
| mobile/src/__tests__/invitationErrors.test.ts | invitationErrors › não expõe detalhes internos de falhas do servidor | ✅ passou | 0 ms | Mobile · Jest |
| mobile/src/__tests__/invitationErrors.test.ts | invitationErrors › reconsulta apenas quando o estado remoto pode ter mudado | ✅ passou | 0 ms | Mobile · Jest |
| mobile/src/__tests__/invitationErrors.test.ts | invitationErrors › trata falha de rede como erro recuperável | ✅ passou | 4 ms | Mobile · Jest |
| mobile/src/__tests__/invitationErrors.test.ts | invitationErrors › trata falha incerta da decisão como possível gravação | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/invitationErrors.test.ts | invitationErrors › trata rejeição conhecida da decisão sem sugerir sucesso | ✅ passou | 0 ms | Mobile · Jest |
| mobile/src/__tests__/invitationPresentation.test.ts | invitationPresentation › formata data civil sem deslocar o dia pelo fuso | ✅ passou | 0 ms | Mobile · Jest |
| mobile/src/__tests__/invitationPresentation.test.ts | invitationPresentation › formata o instante da decisão no fuso local | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/invitationPresentation.test.ts | invitationPresentation › mantém pendência apenas para o valor exato do contrato | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/invitationPresentation.test.ts | invitationPresentation › traduz as três situações visíveis | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/invitationPresentation.test.ts | invitationPresentation › trata situação desconhecida sem assumir pendência | ✅ passou | 0 ms | Mobile · Jest |
| mobile/src/__tests__/invitationPresentation.test.ts | invitationPresentation › valida o identificador da rota antes de consultar | ✅ passou | 0 ms | Mobile · Jest |
| mobile/src/__tests__/invitations.test.tsx | RF10 — convites e decisão do candidato › RF02/RF10: leva ao login sem erro adicional quando /me/invitations retorna 401 | ✅ passou | 73 ms | Mobile · Jest |
| mobile/src/__tests__/invitations.test.tsx | RF10 — convites e decisão do candidato › RF03/RF10: bloqueia acesso a /invitations e /invitations/31 quando mustChangePassword está ativo | ✅ passou | 74 ms | Mobile · Jest |
| mobile/src/__tests__/invitations.test.tsx | RF10 — convites e decisão do candidato › RF03/RF10: bloqueia convites sem sessão e mantém o login | ✅ passou | 35 ms | Mobile · Jest |
| mobile/src/__tests__/invitations.test.tsx | RF10 — convites e decisão do candidato › RF03/RF10: restringe a sessão ao receber 403 PASSWORD_CHANGE_REQUIRED em convites | ✅ passou | 72 ms | Mobile · Jest |
| mobile/src/__tests__/invitations.test.tsx | RF10 — convites e decisão do candidato › RF10: abre a lista de convites pelo acesso da home | ✅ passou | 468 ms | Mobile · Jest |
| mobile/src/__tests__/invitations.test.tsx | RF10 — convites e decisão do candidato › RF10: abre o detalhe pelo candidateId e exibe protocolo e termo | ✅ passou | 158 ms | Mobile · Jest |
| mobile/src/__tests__/invitations.test.tsx | RF10 — convites e decisão do candidato › RF10: atualiza a lista ao voltar depois de registrar a decisão | ✅ passou | 103 ms | Mobile · Jest |
| mobile/src/__tests__/invitations.test.tsx | RF10 — convites e decisão do candidato › RF10: bloqueia novas decisões em estudo que não está recrutando | ✅ passou | 134 ms | Mobile · Jest |
| mobile/src/__tests__/invitations.test.tsx | RF10 — convites e decisão do candidato › RF10: cancelar a confirmação não envia a decisão | ✅ passou | 87 ms | Mobile · Jest |
| mobile/src/__tests__/invitations.test.tsx | RF10 — convites e decisão do candidato › RF10: confirma a recusa e exibe o resultado neutro | ✅ passou | 99 ms | Mobile · Jest |
| mobile/src/__tests__/invitations.test.tsx | RF10 — convites e decisão do candidato › RF10: confirma o aceite e exibe o resultado devolvido pela API | ✅ passou | 128 ms | Mobile · Jest |
| mobile/src/__tests__/invitations.test.tsx | RF10 — convites e decisão do candidato › RF10: consulta a decisão persistida após conflito de decisão única | ✅ passou | 65 ms | Mobile · Jest |
| mobile/src/__tests__/invitations.test.tsx | RF10 — convites e decisão do candidato › RF10: descarta a resposta de decisão de outro convite aberto depois | ✅ passou | 106 ms | Mobile · Jest |
| mobile/src/__tests__/invitations.test.tsx | RF10 — convites e decisão do candidato › RF10: evita banner duplicado quando Atualizar convite falha de forma transitória | ✅ passou | 97 ms | Mobile · Jest |
| mobile/src/__tests__/invitations.test.tsx | RF10 — convites e decisão do candidato › RF10: exibe aceite já registrado em modo somente leitura, mesmo sem decidedAt | ✅ passou | 132 ms | Mobile · Jest |
| mobile/src/__tests__/invitations.test.tsx | RF10 — convites e decisão do candidato › RF10: exibe aviso de dados anteriores quando falha atualização com convites já listados | ✅ passou | 81 ms | Mobile · Jest |
| mobile/src/__tests__/invitations.test.tsx | RF10 — convites e decisão do candidato › RF10: exibe recusa registrada com tratamento neutro | ✅ passou | 88 ms | Mobile · Jest |
| mobile/src/__tests__/invitations.test.tsx | RF10 — convites e decisão do candidato › RF10: libera nova tentativa ao clicar em Atualizar convite após STUDY_NOT_RECRUITING | ✅ passou | 87 ms | Mobile · Jest |
| mobile/src/__tests__/invitations.test.tsx | RF10 — convites e decisão do candidato › RF10: limpa dados antigos e evita banners duplicados após CANDIDATE_CANCELLED seguido de 404 | ✅ passou | 92 ms | Mobile · Jest |
| mobile/src/__tests__/invitations.test.tsx | RF10 — convites e decisão do candidato › RF10: mantém a decisão bloqueada quando a recuperação não confirma o resultado | ✅ passou | 96 ms | Mobile · Jest |
| mobile/src/__tests__/invitations.test.tsx | RF10 — convites e decisão do candidato › RF10: mantém um único envio enquanto a decisão está em andamento | ✅ passou | 131 ms | Mobile · Jest |
| mobile/src/__tests__/invitations.test.tsx | RF10 — convites e decisão do candidato › RF10: mostra carregamento e separa pendentes de decisões registradas | ✅ passou | 126 ms | Mobile · Jest |
| mobile/src/__tests__/invitations.test.tsx | RF10 — convites e decisão do candidato › RF10: mostra mensagem genérica quando o detalhe não está disponível | ✅ passou | 54 ms | Mobile · Jest |
| mobile/src/__tests__/invitations.test.tsx | RF10 — convites e decisão do candidato › RF10: mostra o erro da lista e recupera ao tentar novamente | ✅ passou | 79 ms | Mobile · Jest |
| mobile/src/__tests__/invitations.test.tsx | RF10 — convites e decisão do candidato › RF10: não anuncia sucesso após resposta perdida e relê o resultado persistido | ✅ passou | 118 ms | Mobile · Jest |
| mobile/src/__tests__/invitations.test.tsx | RF10 — convites e decisão do candidato › RF10: não consulta a API quando o identificador da rota é inválido | ✅ passou | 48 ms | Mobile · Jest |
| mobile/src/__tests__/invitations.test.tsx | RF10 — convites e decisão do candidato › RF10: não exibe aviso de dados anteriores quando falha atualização após lista vazia | ✅ passou | 77 ms | Mobile · Jest |
| mobile/src/__tests__/invitations.test.tsx | RF10 — convites e decisão do candidato › RF10: trata lista vazia sem exibir conteúdo falso | ✅ passou | 75 ms | Mobile · Jest |
| mobile/src/__tests__/invitations.test.tsx | RF10 — convites e decisão do candidato › RF10: trata situação desconhecida como não pendente | ✅ passou | 67 ms | Mobile · Jest |
| mobile/src/__tests__/loginForm.test.ts | validação do formulário de login › aceita e-mail com espaços nas extremidades sem alterar a senha | ✅ passou | 0 ms | Mobile · Jest |
| mobile/src/__tests__/loginForm.test.ts | validação do formulário de login › exige e-mail e senha | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/loginForm.test.ts | validação do formulário de login › informa quando o formulário tem erros | ✅ passou | 0 ms | Mobile · Jest |
| mobile/src/__tests__/loginForm.test.ts | validação do formulário de login › recusa um e-mail sem formato válido | ✅ passou | 0 ms | Mobile · Jest |
| mobile/src/__tests__/navigation.test.tsx | RF02/RF03 — navegação autenticada do participante › RF02: abre o primeiro acesso a partir do login | ✅ passou | 61 ms | Mobile · Jest |
| mobile/src/__tests__/navigation.test.tsx | RF02/RF03 — navegação autenticada do participante › RF02: descarta a sessão vencida e volta ao login | ✅ passou | 33 ms | Mobile · Jest |
| mobile/src/__tests__/navigation.test.tsx | RF02/RF03 — navegação autenticada do participante › RF02: explica quando o código de ativação expirou | ✅ passou | 31 ms | Mobile · Jest |
| mobile/src/__tests__/navigation.test.tsx | RF02/RF03 — navegação autenticada do participante › RF02: mostra a mensagem genérica para um código inválido | ✅ passou | 43 ms | Mobile · Jest |
| mobile/src/__tests__/navigation.test.tsx | RF02/RF03 — navegação autenticada do participante › RF02: permite trocar a senha de uma conta já ativa | ✅ passou | 75 ms | Mobile · Jest |
| mobile/src/__tests__/navigation.test.tsx | RF02/RF03 — navegação autenticada do participante › RF02: sai da conta mesmo com falha na API de logout | ✅ passou | 60 ms | Mobile · Jest |
| mobile/src/__tests__/navigation.test.tsx | RF02/RF03 — navegação autenticada do participante › RF02: valida o formulário de ativação antes de chamar a API | ✅ passou | 52 ms | Mobile · Jest |
| mobile/src/__tests__/navigation.test.tsx | RF02/RF03 — navegação autenticada do participante › RF02: valida os campos antes de chamar a API | ✅ passou | 52 ms | Mobile · Jest |
| mobile/src/__tests__/navigation.test.tsx | RF02/RF03 — navegação autenticada do participante › RF02/RF03: ativa a conta e encaminha para a definição da senha inicial | ✅ passou | 75 ms | Mobile · Jest |
| mobile/src/__tests__/navigation.test.tsx | RF02/RF03 — navegação autenticada do participante › RF02/RF03: conclui o primeiro acesso e chega ao início autenticado | ✅ passou | 57 ms | Mobile · Jest |
| mobile/src/__tests__/navigation.test.tsx | RF02/RF03 — navegação autenticada do participante › RF02/RF03: leva o primeiro acesso direto para a definição de senha | ✅ passou | 81 ms | Mobile · Jest |
| mobile/src/__tests__/navigation.test.tsx | RF02/RF03 — navegação autenticada do participante › RF02/RF03: restaura uma sessão restrita somente na definição de senha | ✅ passou | 33 ms | Mobile · Jest |
| mobile/src/__tests__/navigation.test.tsx | RF02/RF03 — navegação autenticada do participante › RF02/RF17: entra como participante e acessa os estudos | ✅ passou | 72 ms | Mobile · Jest |
| mobile/src/__tests__/navigation.test.tsx | RF02/RF03 — navegação autenticada do participante › RF02/RF18: acessa as visitas pelo início quando autenticado | ✅ passou | 55 ms | Mobile · Jest |
| mobile/src/__tests__/navigation.test.tsx | RF02/RF03 — navegação autenticada do participante › RF03: abre o login e bloqueia rotas privadas sem sessão | ✅ passou | 264 ms | Mobile · Jest |
| mobile/src/__tests__/navigation.test.tsx | RF02/RF03 — navegação autenticada do participante › RF03: bloqueia a ativação quando já existe sessão ativa | ✅ passou | 29 ms | Mobile · Jest |
| mobile/src/__tests__/navigation.test.tsx | RF02/RF03 — navegação autenticada do participante › RF03: não mantém a sessão quando a ativação devolve outro perfil | ✅ passou | 50 ms | Mobile · Jest |
| mobile/src/__tests__/navigation.test.tsx | RF02/RF03 — navegação autenticada do participante › RF03: recusa uma sessão persistida de outro perfil | ✅ passou | 33 ms | Mobile · Jest |
| mobile/src/__tests__/passwordPolicy.test.ts | política de senha do aplicativo › aceita uma senha que atende à regra | ✅ passou | 0 ms | Mobile · Jest |
| mobile/src/__tests__/passwordPolicy.test.ts | política de senha do aplicativo › aplica a regra de letra, número e tamanho | ✅ passou | 0 ms | Mobile · Jest |
| mobile/src/__tests__/passwordPolicy.test.ts | política de senha do aplicativo › envia a senha atual somente no modo de troca | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/passwordPolicy.test.ts | política de senha do aplicativo › exige a senha atual apenas no modo de troca | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/passwordPolicy.test.ts | política de senha do aplicativo › exige nova senha e confirmação preenchidas | ✅ passou | 0 ms | Mobile · Jest |
| mobile/src/__tests__/passwordPolicy.test.ts | política de senha do aplicativo › informa quando o formulário tem erros | ✅ passou | 0 ms | Mobile · Jest |
| mobile/src/__tests__/passwordPolicy.test.ts | política de senha do aplicativo › não apara nem altera a senha digitada | ✅ passou | 0 ms | Mobile · Jest |
| mobile/src/__tests__/passwordPolicy.test.ts | política de senha do aplicativo › recusa a confirmação diferente da nova senha | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/plannedVisitCard.test.tsx | RF10/RF17 — PlannedVisitCard › RF10/RF17: exibe nome, data civil sem deslocamento e atividades com e sem descrição | ✅ passou | 16 ms | Mobile · Jest |
| mobile/src/__tests__/plannedVisitCard.test.tsx | RF10/RF17 — PlannedVisitCard › RF10/RF17: exibe prefixo explícito para diferenciar data prevista de agendamento | ✅ passou | 2 ms | Mobile · Jest |
| mobile/src/__tests__/plannedVisitCard.test.tsx | RF10/RF17 — PlannedVisitCard › RF10/RF17: trata visita sem atividades e data civil ausente ou inválida | ✅ passou | 2 ms | Mobile · Jest |
| mobile/src/__tests__/secureSessionStorage.test.ts | armazenamento seguro da sessão › discards a record from an unsupported version | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/secureSessionStorage.test.ts | armazenamento seguro da sessão › discards a record with an invalid expiration | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/secureSessionStorage.test.ts | armazenamento seguro da sessão › discards a record with invalid user metadata | ✅ passou | 4 ms | Mobile · Jest |
| mobile/src/__tests__/secureSessionStorage.test.ts | armazenamento seguro da sessão › discards corrupted JSON and continues safely | ✅ passou | 0 ms | Mobile · Jest |
| mobile/src/__tests__/secureSessionStorage.test.ts | armazenamento seguro da sessão › discards records with a non-numeric version | ✅ passou | 0 ms | Mobile · Jest |
| mobile/src/__tests__/secureSessionStorage.test.ts | armazenamento seguro da sessão › falha na limpeza somente quando remoção e revogação falham | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/secureSessionStorage.test.ts | armazenamento seguro da sessão › removes the stored session | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/secureSessionStorage.test.ts | armazenamento seguro da sessão › repete uma gravação que falha de forma transitória | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/secureSessionStorage.test.ts | armazenamento seguro da sessão › repete uma leitura que falha de forma transitória | ✅ passou | 0 ms | Mobile · Jest |
| mobile/src/__tests__/secureSessionStorage.test.ts | armazenamento seguro da sessão › repete uma remoção que falha de forma transitória | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/secureSessionStorage.test.ts | armazenamento seguro da sessão › reports a native availability failure as unavailable | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/secureSessionStorage.test.ts | armazenamento seguro da sessão › reports a read failure without trying to clear the entry | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/secureSessionStorage.test.ts | armazenamento seguro da sessão › reports an empty storage without failing | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/secureSessionStorage.test.ts | armazenamento seguro da sessão › reports unavailable storage without trying to read a value | ✅ passou | 0 ms | Mobile · Jest |
| mobile/src/__tests__/secureSessionStorage.test.ts | armazenamento seguro da sessão › revoga o registro quando a remoção falha de forma persistente | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/secureSessionStorage.test.ts | armazenamento seguro da sessão › saves and restores the session with a versioned record | ✅ passou | 2 ms | Mobile · Jest |
| mobile/src/__tests__/secureSessionStorage.test.ts | armazenamento seguro da sessão › throws a typed error when the session cannot be saved | ✅ passou | 0 ms | Mobile · Jest |
| mobile/src/__tests__/secureSessionStorage.test.ts | armazenamento seguro da sessão › trata um registro revogado como armazenamento vazio | ✅ passou | 0 ms | Mobile · Jest |
| mobile/src/__tests__/session.test.ts | sessão autenticada › derives the absolute expiration once from expiresIn | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/session.test.ts | sessão autenticada › normalizes an omitted mustChangePassword to false | ✅ passou | 0 ms | Mobile · Jest |
| mobile/src/__tests__/session.test.ts | sessão autenticada › rejects a user without a valid identifier | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/session.test.ts | sessão autenticada › rejects an unknown role instead of creating a usable session | ✅ passou | 0 ms | Mobile · Jest |
| mobile/src/__tests__/session.test.ts | sessão autenticada › rejects invalid token and expiry metadata | ✅ passou | 4 ms | Mobile · Jest |
| mobile/src/__tests__/session.test.ts | sessão autenticada › treats an invalid stored expiration as expired | ✅ passou | 0 ms | Mobile · Jest |
| mobile/src/__tests__/session.test.ts | sessão autenticada › treats the exact expiration instant as expired | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/studies.test.tsx | RF17 — estudos do participante › RF02/RF17: descarta resposta tardia quando a sessão é encerrada durante a consulta | ✅ passou | 114 ms | Mobile · Jest |
| mobile/src/__tests__/studies.test.tsx | RF17 — estudos do participante › RF02/RF17: leva ao login quando a sessão expira com 401 no detalhe sem erro adicional | ✅ passou | 87 ms | Mobile · Jest |
| mobile/src/__tests__/studies.test.tsx | RF17 — estudos do participante › RF02/RF17: leva ao login quando a sessão expira com 401 sem erro genérico adicional | ✅ passou | 106 ms | Mobile · Jest |
| mobile/src/__tests__/studies.test.tsx | RF17 — estudos do participante › RF03/RF17: bloqueia acesso à lista e ao detalhe quando mustChangePassword está ativo | ✅ passou | 73 ms | Mobile · Jest |
| mobile/src/__tests__/studies.test.tsx | RF17 — estudos do participante › RF03/RF17: bloqueia acesso direto à lista sem sessão autenticada | ✅ passou | 36 ms | Mobile · Jest |
| mobile/src/__tests__/studies.test.tsx | RF17 — estudos do participante › RF03/RF17: bloqueia acesso direto ao detalhe sem sessão autenticada | ✅ passou | 48 ms | Mobile · Jest |
| mobile/src/__tests__/studies.test.tsx | RF17 — estudos do participante › RF03/RF17: não conserva estudos da conta anterior após logout e entrada em outra conta | ✅ passou | 145 ms | Mobile · Jest |
| mobile/src/__tests__/studies.test.tsx | RF17 — estudos do participante › RF03/RF17: restringe a sessão ao receber 403 PASSWORD_CHANGE_REQUIRED na lista | ✅ passou | 74 ms | Mobile · Jest |
| mobile/src/__tests__/studies.test.tsx | RF17 — estudos do participante › RF03/RF17: restringe a sessão ao receber 403 PASSWORD_CHANGE_REQUIRED no detalhe | ✅ passou | 86 ms | Mobile · Jest |
| mobile/src/__tests__/studies.test.tsx | RF17 — estudos do participante › RF17: aborta a consulta anterior e descarta resposta tardia ao trocar o detalhe | ✅ passou | 58 ms | Mobile · Jest |
| mobile/src/__tests__/studies.test.tsx | RF17 — estudos do participante › RF17: cancela e descarta resposta tardia ao sair da tela | ✅ passou | 96 ms | Mobile · Jest |
| mobile/src/__tests__/studies.test.tsx | RF17 — estudos do participante › RF17: exibe carregamento e lista dois estudos na ordem da API com estados distintos | ✅ passou | 142 ms | Mobile · Jest |
| mobile/src/__tests__/studies.test.tsx | RF17 — estudos do participante › RF17: exibe indisponibilidade quando a participação não pertence à conta autenticada | ✅ passou | 99 ms | Mobile · Jest |
| mobile/src/__tests__/studies.test.tsx | RF17 — estudos do participante › RF17: exibe orientação na lista vazia e permite abrir convites | ✅ passou | 60 ms | Mobile · Jest |
| mobile/src/__tests__/studies.test.tsx | RF17 — estudos do participante › RF17: exibe protocolo vazio e orientação para participação retirada no detalhe | ✅ passou | 119 ms | Mobile · Jest |
| mobile/src/__tests__/studies.test.tsx | RF17 — estudos do participante › RF17: mostra erro na falha inicial e recupera ao tentar novamente | ✅ passou | 57 ms | Mobile · Jest |
| mobile/src/__tests__/studies.test.tsx | RF17 — estudos do participante › RF17: não mascara resposta inválida ou acesso negado como lista vazia | ✅ passou | 81 ms | Mobile · Jest |
| mobile/src/__tests__/studies.test.tsx | RF17 — estudos do participante › RF17: navega da lista para o detalhe com objetivo e visitas previstas e volta à lista | ✅ passou | 144 ms | Mobile · Jest |
| mobile/src/__tests__/studies.test.tsx | RF17 — estudos do participante › RF17: reconsulta ao voltar ao foco e indica dados anteriores em caso de erro | ✅ passou | 125 ms | Mobile · Jest |
| mobile/src/__tests__/studies.test.tsx | RF17 — estudos do participante › RF17: reconsulta o detalhe ao voltar ao foco e indica dados anteriores em caso de erro | ✅ passou | 103 ms | Mobile · Jest |
| mobile/src/__tests__/studies.test.tsx | RF17 — estudos do participante › RF17: recusa identificador inválido no detalhe sem consultar a API e volta à lista | ✅ passou | 124 ms | Mobile · Jest |
| mobile/src/__tests__/studies.test.tsx | RF17 — estudos do participante › RF17: resolve o detalhe ao abrir diretamente a rota sem depender de parâmetros da lista | ✅ passou | 79 ms | Mobile · Jest |
| mobile/src/__tests__/studies.test.tsx | RF17 — estudos do participante › RF17: trata erro no detalhe com retry sem confundir falha com protocolo vazio | ✅ passou | 73 ms | Mobile · Jest |
| mobile/src/__tests__/studies.test.tsx | RF17 — estudos do participante › RF17: trata estado desconhecido no detalhe com rótulo neutro | ✅ passou | 47 ms | Mobile · Jest |
| mobile/src/__tests__/studyApi.test.ts | studyApi › aceita lista vazia como array direto | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/studyApi.test.ts | studyApi › consulta me/studies com Bearer, sinal de cancelamento e sem parâmetros de conta | ✅ passou | 15 ms | Mobile · Jest |
| mobile/src/__tests__/studyApi.test.ts | studyApi › não faz requisição quando o token está em branco | ✅ passou | 11 ms | Mobile · Jest |
| mobile/src/__tests__/studyApi.test.ts | studyApi › propaga erros HTTP sem convertê-los em lista vazia | ✅ passou | 0 ms | Mobile · Jest |
| mobile/src/__tests__/studyApi.test.ts | studyApi › rejeita payload que não seja array de estudos válidos | ✅ passou | 2 ms | Mobile · Jest |
| mobile/src/__tests__/studyApi.test.ts | studyApi › RF20: aceita withdrawalRequest pendente, concluído, nulo ou ausente na lista | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/studyApi.test.ts | studyApi › RF20: envia corpo vazio quando o motivo está ausente ou em branco | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/studyApi.test.ts | studyApi › RF20: não solicita a retirada quando o token está em branco | ✅ passou | 0 ms | Mobile · Jest |
| mobile/src/__tests__/studyApi.test.ts | studyApi › RF20: propaga status e código dos erros da API (401, 403, 404, 409, 400) | ✅ passou | 2 ms | Mobile · Jest |
| mobile/src/__tests__/studyApi.test.ts | studyApi › RF20: rejeita a lista quando withdrawalRequest está fora do contrato | ✅ passou | 5 ms | Mobile · Jest |
| mobile/src/__tests__/studyApi.test.ts | studyApi › RF20: rejeita confirmação fora do contrato sem tratá-la como sucesso | ✅ passou | 2 ms | Mobile · Jest |
| mobile/src/__tests__/studyApi.test.ts | studyApi › RF20: solicita a retirada em POST me/studies/{participantId}/withdrawal-request com o motivo sem espaços nas pontas | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/studyPresentation.test.ts | studyPresentation › formata data civil sem deslocamento por fuso e instante no fuso local | ✅ passou | 0 ms | Mobile · Jest |
| mobile/src/__tests__/studyPresentation.test.ts | studyPresentation › mantém a situação da participação separada do estado do estudo | ✅ passou | 2 ms | Mobile · Jest |
| mobile/src/__tests__/studyPresentation.test.ts | studyPresentation › mapeia estados conhecidos e desconhecidos conforme a tabela do PBI-24 | ✅ passou | 7 ms | Mobile · Jest |
| mobile/src/__tests__/studyPresentation.test.ts | studyPresentation › RF20: explica na confirmação o efeito da solicitação de retirada | ✅ passou | 0 ms | Mobile · Jest |
| mobile/src/__tests__/studyPresentation.test.ts | studyPresentation › RF20: normaliza a situação da solicitação de retirada e identifica o pedido pendente | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/studyPresentation.test.ts | studyPresentation › RF20: oferece a retirada só para participação ativa em estudo aberto e sem pedido pendente | ✅ passou | 0 ms | Mobile · Jest |
| mobile/src/__tests__/studyPresentation.test.ts | studyPresentation › RF20: relê o estudo só quando o estado remoto pode ter mudado | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/studyPresentation.test.ts | studyPresentation › RF20: traduz falhas da solicitação de retirada pelo status e código, sem expor a API | ✅ passou | 2 ms | Mobile · Jest |
| mobile/src/__tests__/studyPresentation.test.ts | studyPresentation › traduz falhas de consulta sem expor mensagens internas da API | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/studyPresentation.test.ts | studyPresentation › valida identificador de participação e formata período civil | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/studyWithdrawal.test.tsx | RF20 — solicitação de retirada voluntária no aplicativo › RF02/RF20: leva ao login quando a sessão expira com 401 no envio, sem erro adicional | ✅ passou | 96 ms | Mobile · Jest |
| mobile/src/__tests__/studyWithdrawal.test.tsx | RF20 — solicitação de retirada voluntária no aplicativo › RF20: descarta a resposta tardia quando o usuário troca de estudo durante o envio | ✅ passou | 88 ms | Mobile · Jest |
| mobile/src/__tests__/studyWithdrawal.test.tsx | RF20 — solicitação de retirada voluntária no aplicativo › RF20: envia a solicitação sem motivo após a confirmação e exibe o pedido pendente | ✅ passou | 175 ms | Mobile · Jest |
| mobile/src/__tests__/studyWithdrawal.test.tsx | RF20 — solicitação de retirada voluntária no aplicativo › RF20: envia o motivo informado e o exibe no aviso de pedido pendente | ✅ passou | 132 ms | Mobile · Jest |
| mobile/src/__tests__/studyWithdrawal.test.tsx | RF20 — solicitação de retirada voluntária no aplicativo › RF20: erro 5xx relê o estudo e permite novo pedido quando nada foi gravado | ✅ passou | 88 ms | Mobile · Jest |
| mobile/src/__tests__/studyWithdrawal.test.tsx | RF20 — solicitação de retirada voluntária no aplicativo › RF20: exibe o pedido pendente no detalhe e na lista sem oferecer novo pedido | ✅ passou | 80 ms | Mobile · Jest |
| mobile/src/__tests__/studyWithdrawal.test.tsx | RF20 — solicitação de retirada voluntária no aplicativo › RF20: falha de rede não anuncia sucesso, relê o estudo e não reenvia | ✅ passou | 62 ms | Mobile · Jest |
| mobile/src/__tests__/studyWithdrawal.test.tsx | RF20 — solicitação de retirada voluntária no aplicativo › RF20: limita o motivo a 500 caracteres no campo | ✅ passou | 117 ms | Mobile · Jest |
| mobile/src/__tests__/studyWithdrawal.test.tsx | RF20 — solicitação de retirada voluntária no aplicativo › RF20: mantém um único envio enquanto a solicitação está em andamento | ✅ passou | 136 ms | Mobile · Jest |
| mobile/src/__tests__/studyWithdrawal.test.tsx | RF20 — solicitação de retirada voluntária no aplicativo › RF20: não exibe o botão nem o aviso pendente em participação retirada | ✅ passou | 90 ms | Mobile · Jest |
| mobile/src/__tests__/studyWithdrawal.test.tsx | RF20 — solicitação de retirada voluntária no aplicativo › RF20: não oferece a retirada em estudo encerrado, cancelado ou com estado desconhecido | ✅ passou | 145 ms | Mobile · Jest |
| mobile/src/__tests__/studyWithdrawal.test.tsx | RF20 — solicitação de retirada voluntária no aplicativo › RF20: trata 400 mantendo o formulário aberto e sem reler o estudo | ✅ passou | 96 ms | Mobile · Jest |
| mobile/src/__tests__/studyWithdrawal.test.tsx | RF20 — solicitação de retirada voluntária no aplicativo › RF20: trata 403 mantendo o formulário aberto e sem reler o estudo | ✅ passou | 77 ms | Mobile · Jest |
| mobile/src/__tests__/studyWithdrawal.test.tsx | RF20 — solicitação de retirada voluntária no aplicativo › RF20: trata 404 relendo o estudo e mostrando que a participação não está disponível | ✅ passou | 97 ms | Mobile · Jest |
| mobile/src/__tests__/studyWithdrawal.test.tsx | RF20 — solicitação de retirada voluntária no aplicativo › RF20: trata 409 PARTICIPANT_ALREADY_WITHDRAWN exibindo a participação retirada | ✅ passou | 101 ms | Mobile · Jest |
| mobile/src/__tests__/studyWithdrawal.test.tsx | RF20 — solicitação de retirada voluntária no aplicativo › RF20: trata 409 STUDY_READ_ONLY e deixa de oferecer o pedido após reler o estudo | ✅ passou | 135 ms | Mobile · Jest |
| mobile/src/__tests__/studyWithdrawal.test.tsx | RF20 — solicitação de retirada voluntária no aplicativo › RF20: trata 409 WITHDRAWAL_REQUEST_ALREADY_PENDING relendo o estudo sem reenviar | ✅ passou | 100 ms | Mobile · Jest |
| mobile/src/__tests__/studyWithdrawal.test.tsx | RF20 — solicitação de retirada voluntária no aplicativo › RF20: voltar da confirmação ou cancelar o formulário não chama a API | ✅ passou | 105 ms | Mobile · Jest |
| mobile/src/__tests__/suggestedDateTimeField.test.tsx | RF19 — campo de data e hora sugeridas › Android: calendário e relógio do sistema › RF19: abre o calendário, depois o relógio de 24 h, e junta data e hora sem segundos | ✅ passou | 14 ms | Mobile · Jest |
| mobile/src/__tests__/suggestedDateTimeField.test.tsx | RF19 — campo de data e hora sugeridas › Android: calendário e relógio do sistema › RF19: parte da data já escolhida e não muda nada se o calendário for fechado | ✅ passou | 3 ms | Mobile · Jest |
| mobile/src/__tests__/suggestedDateTimeField.test.tsx | RF19 — campo de data e hora sugeridas › iOS: roletas na própria tela › RF19: exibe a data escolhida e permite removê-la | ✅ passou | 7 ms | Mobile · Jest |
| mobile/src/__tests__/suggestedDateTimeField.test.tsx | RF19 — campo de data e hora sugeridas › iOS: roletas na própria tela › RF19: fecha o seletor sem alterar a data | ✅ passou | 5 ms | Mobile · Jest |
| mobile/src/__tests__/suggestedDateTimeField.test.tsx | RF19 — campo de data e hora sugeridas › iOS: roletas na própria tela › RF19: mostra o campo vazio e usa o dia seguinte às 9h como sugestão inicial | ✅ passou | 15 ms | Mobile · Jest |
| mobile/src/__tests__/suggestedDateTimeField.test.tsx | RF19 — campo de data e hora sugeridas › iOS: roletas na própria tela › RF19: mostra o erro no lugar da dica | ✅ passou | 4 ms | Mobile · Jest |
| mobile/src/__tests__/suggestedDateTimeField.test.tsx | RF19 — campo de data e hora sugeridas › iOS: roletas na própria tela › RF19: não abre o seletor quando o campo está desabilitado | ✅ passou | 3 ms | Mobile · Jest |
| mobile/src/__tests__/visitApi.test.ts | visitApi › aceita listas vazias quando upcoming e history são arrays | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/visitApi.test.ts | visitApi › consulta me/visits com Bearer, sinal de cancelamento e sem parâmetros de conta | ✅ passou | 25 ms | Mobile · Jest |
| mobile/src/__tests__/visitApi.test.ts | visitApi › não faz requisição quando o token está em branco | ✅ passou | 2 ms | Mobile · Jest |
| mobile/src/__tests__/visitApi.test.ts | visitApi › propaga erros HTTP sem convertê-los em listas vazias | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/visitApi.test.ts | visitApi › rejeita payloads fora do contrato de me/visits | ✅ passou | 3 ms | Mobile · Jest |
| mobile/src/__tests__/visitApi.test.ts | visitApi › RF19: aceita presença confirmada e pedido de reagendamento pendente, aceito, nulo ou ausente | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/visitApi.test.ts | visitApi › RF19: confirma a presença em POST me/visits/{visitId}/confirmation sem corpo | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/visitApi.test.ts | visitApi › RF19: não envia confirmação nem pedido quando o token está em branco | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/visitApi.test.ts | visitApi › RF19: omite a data sugerida do corpo quando ela não é informada | ✅ passou | 2 ms | Mobile · Jest |
| mobile/src/__tests__/visitApi.test.ts | visitApi › RF19: propaga status e código dos erros da confirmação de presença (401, 403, 404, 409) | ✅ passou | 3 ms | Mobile · Jest |
| mobile/src/__tests__/visitApi.test.ts | visitApi › RF19: propaga status e código dos erros do pedido de reagendamento (400, 401, 403, 404, 409) | ✅ passou | 2 ms | Mobile · Jest |
| mobile/src/__tests__/visitApi.test.ts | visitApi › RF19: rejeita a lista quando a presença ou o pedido de reagendamento estão fora do contrato | ✅ passou | 3 ms | Mobile · Jest |
| mobile/src/__tests__/visitApi.test.ts | visitApi › RF19: rejeita confirmação de presença fora do contrato sem tratá-la como sucesso | ✅ passou | 11 ms | Mobile · Jest |
| mobile/src/__tests__/visitApi.test.ts | visitApi › RF19: rejeita pedido de reagendamento fora do contrato sem tratá-lo como sucesso | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/visitApi.test.ts | visitApi › RF19: solicita o reagendamento em POST me/visits/{visitId}/reschedule-request com motivo sem espaços nas pontas e data sugerida | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/visitPresenceReschedule.test.tsx | RF19 — confirmação de presença no detalhe da visita › RF02/RF19: leva ao login quando a sessão expira com 401 na confirmação, sem erro adicional | ✅ passou | 110 ms | Mobile · Jest |
| mobile/src/__tests__/visitPresenceReschedule.test.tsx | RF19 — confirmação de presença no detalhe da visita › RF19: confirma a presença, exibe a data da confirmação e mantém o reagendamento disponível | ✅ passou | 604 ms | Mobile · Jest |
| mobile/src/__tests__/visitPresenceReschedule.test.tsx | RF19 — confirmação de presença no detalhe da visita › RF19: descarta a confirmação tardia quando o usuário troca de visita durante o envio | ✅ passou | 132 ms | Mobile · Jest |
| mobile/src/__tests__/visitPresenceReschedule.test.tsx | RF19 — confirmação de presença no detalhe da visita › RF19: erro 5xx na confirmação não anuncia sucesso, relê a visita e não reenvia | ✅ passou | 94 ms | Mobile · Jest |
| mobile/src/__tests__/visitPresenceReschedule.test.tsx | RF19 — confirmação de presença no detalhe da visita › RF19: falha de rede na confirmação não anuncia sucesso, relê a visita e não reenvia | ✅ passou | 206 ms | Mobile · Jest |
| mobile/src/__tests__/visitPresenceReschedule.test.tsx | RF19 — confirmação de presença no detalhe da visita › RF19: mantém uma única confirmação enquanto o envio está em andamento | ✅ passou | 95 ms | Mobile · Jest |
| mobile/src/__tests__/visitPresenceReschedule.test.tsx | RF19 — confirmação de presença no detalhe da visita › RF19: mostra a presença já confirmada na lista e no detalhe sem oferecer nova confirmação | ✅ passou | 142 ms | Mobile · Jest |
| mobile/src/__tests__/visitPresenceReschedule.test.tsx | RF19 — confirmação de presença no detalhe da visita › RF19: resposta fora do contrato na confirmação não anuncia sucesso, relê a visita e não reenvia | ✅ passou | 93 ms | Mobile · Jest |
| mobile/src/__tests__/visitPresenceReschedule.test.tsx | RF19 — confirmação de presença no detalhe da visita › RF19: trata 400 na confirmação sem reler e permite tentar de novo | ✅ passou | 82 ms | Mobile · Jest |
| mobile/src/__tests__/visitPresenceReschedule.test.tsx | RF19 — confirmação de presença no detalhe da visita › RF19: trata 403 na confirmação sem reler e permite tentar de novo | ✅ passou | 62 ms | Mobile · Jest |
| mobile/src/__tests__/visitPresenceReschedule.test.tsx | RF19 — confirmação de presença no detalhe da visita › RF19: trata 404 na confirmação relendo e mostrando que a visita não está disponível | ✅ passou | 85 ms | Mobile · Jest |
| mobile/src/__tests__/visitPresenceReschedule.test.tsx | RF19 — confirmação de presença no detalhe da visita › RF19: trata 409 OUTRO_CONFLITO na confirmação relendo a visita sem reenviar | ✅ passou | 86 ms | Mobile · Jest |
| mobile/src/__tests__/visitPresenceReschedule.test.tsx | RF19 — confirmação de presença no detalhe da visita › RF19: trata 409 PARTICIPANT_WITHDRAWN na confirmação relendo a visita sem reenviar | ✅ passou | 105 ms | Mobile · Jest |
| mobile/src/__tests__/visitPresenceReschedule.test.tsx | RF19 — confirmação de presença no detalhe da visita › RF19: trata 409 STUDY_READ_ONLY na confirmação relendo a visita sem reenviar | ✅ passou | 130 ms | Mobile · Jest |
| mobile/src/__tests__/visitPresenceReschedule.test.tsx | RF19 — confirmação de presença no detalhe da visita › RF19: trata 409 VISIT_NOT_FUTURE na confirmação relendo a visita sem reenviar | ✅ passou | 93 ms | Mobile · Jest |
| mobile/src/__tests__/visitPresenceReschedule.test.tsx | RF19 — confirmação de presença no detalhe da visita › RF19: trata 409 VISIT_OUTCOME_FINAL mostrando a visita já finalizada após reler | ✅ passou | 89 ms | Mobile · Jest |
| mobile/src/__tests__/visitPresenceReschedule.test.tsx | RF19 — confirmação de presença no detalhe da visita › RF19: visita agendada com data já passada avisa que as ações não estão mais disponíveis | ✅ passou | 111 ms | Mobile · Jest |
| mobile/src/__tests__/visitPresenceReschedule.test.tsx | RF19 — pedido de reagendamento no detalhe da visita › RF02/RF19: leva ao login quando a sessão expira com 401 no pedido, sem erro adicional | ✅ passou | 63 ms | Mobile · Jest |
| mobile/src/__tests__/visitPresenceReschedule.test.tsx | RF19 — pedido de reagendamento no detalhe da visita › RF19: bloqueia o pedido sem motivo ou com data já passada, sem chamar a API | ✅ passou | 93 ms | Mobile · Jest |
| mobile/src/__tests__/visitPresenceReschedule.test.tsx | RF19 — pedido de reagendamento no detalhe da visita › RF19: envia a data sugerida escolhida no seletor, sem segundos e com o fuso do aparelho | ✅ passou | 122 ms | Mobile · Jest |
| mobile/src/__tests__/visitPresenceReschedule.test.tsx | RF19 — pedido de reagendamento no detalhe da visita › RF19: envia o pedido sem data sugerida após a confirmação e mostra o pedido pendente | ✅ passou | 102 ms | Mobile · Jest |
| mobile/src/__tests__/visitPresenceReschedule.test.tsx | RF19 — pedido de reagendamento no detalhe da visita › RF19: erro 5xx no pedido relê a visita e permite novo pedido quando nada foi gravado | ✅ passou | 80 ms | Mobile · Jest |
| mobile/src/__tests__/visitPresenceReschedule.test.tsx | RF19 — pedido de reagendamento no detalhe da visita › RF19: falha de rede no pedido não anuncia sucesso, relê a visita e não reenvia | ✅ passou | 92 ms | Mobile · Jest |
| mobile/src/__tests__/visitPresenceReschedule.test.tsx | RF19 — pedido de reagendamento no detalhe da visita › RF19: mantém um único pedido enquanto o envio está em andamento | ✅ passou | 69 ms | Mobile · Jest |
| mobile/src/__tests__/visitPresenceReschedule.test.tsx | RF19 — pedido de reagendamento no detalhe da visita › RF19: trata 400 RESCHEDULE_REASON_REQUIRED mantendo o formulário preenchido e sem reler a visita | ✅ passou | 111 ms | Mobile · Jest |
| mobile/src/__tests__/visitPresenceReschedule.test.tsx | RF19 — pedido de reagendamento no detalhe da visita › RF19: trata 400 VALIDATION_ERROR mantendo o formulário preenchido e sem reler a visita | ✅ passou | 110 ms | Mobile · Jest |
| mobile/src/__tests__/visitPresenceReschedule.test.tsx | RF19 — pedido de reagendamento no detalhe da visita › RF19: trata 400 VISIT_DATE_NOT_FUTURE mantendo o formulário preenchido e sem reler a visita | ✅ passou | 98 ms | Mobile · Jest |
| mobile/src/__tests__/visitPresenceReschedule.test.tsx | RF19 — pedido de reagendamento no detalhe da visita › RF19: trata 400 VISIT_DATE_OUTSIDE_STUDY_PERIOD e envia de novo sem a data | ✅ passou | 128 ms | Mobile · Jest |
| mobile/src/__tests__/visitPresenceReschedule.test.tsx | RF19 — pedido de reagendamento no detalhe da visita › RF19: trata 403 mantendo o formulário preenchido e sem reler a visita | ✅ passou | 105 ms | Mobile · Jest |
| mobile/src/__tests__/visitPresenceReschedule.test.tsx | RF19 — pedido de reagendamento no detalhe da visita › RF19: trata 404 no pedido relendo e mostrando que a visita não está disponível | ✅ passou | 69 ms | Mobile · Jest |
| mobile/src/__tests__/visitPresenceReschedule.test.tsx | RF19 — pedido de reagendamento no detalhe da visita › RF19: trata 409 RESCHEDULE_REQUEST_ALREADY_PENDING relendo a visita sem reenviar | ✅ passou | 85 ms | Mobile · Jest |
| mobile/src/__tests__/visitPresenceReschedule.test.tsx | RF19 — pedido de reagendamento no detalhe da visita › RF19: trata 409 VISIT_NOT_FUTURE no pedido relendo a visita e deixando de oferecer as ações | ✅ passou | 69 ms | Mobile · Jest |
| mobile/src/__tests__/visitPresenceReschedule.test.tsx | RF19 — pedido de reagendamento no detalhe da visita › RF19: voltar da confirmação ou cancelar o formulário não envia o pedido | ✅ passou | 75 ms | Mobile · Jest |
| mobile/src/__tests__/visitPresenceReschedule.test.tsx | RF19 — situação do pedido de reagendamento › RF19: exibe o aceite na visita cancelada do histórico e abre a nova visita | ✅ passou | 90 ms | Mobile · Jest |
| mobile/src/__tests__/visitPresenceReschedule.test.tsx | RF19 — situação do pedido de reagendamento › RF19: exibe o pedido CANCELLED em visita finalizada sem oferecer as ações | ✅ passou | 113 ms | Mobile · Jest |
| mobile/src/__tests__/visitPresenceReschedule.test.tsx | RF19 — situação do pedido de reagendamento › RF19: exibe o pedido EXPIRED em visita finalizada sem oferecer as ações | ✅ passou | 124 ms | Mobile · Jest |
| mobile/src/__tests__/visitPresenceReschedule.test.tsx | RF19 — situação do pedido de reagendamento › RF19: exibe o pedido pendente na lista e no detalhe sem oferecer as ações | ✅ passou | 68 ms | Mobile · Jest |
| mobile/src/__tests__/visitPresenceReschedule.test.tsx | RF19 — situação do pedido de reagendamento › RF19: exibe o pedido recusado com a justificativa e volta a oferecer as ações | ✅ passou | 84 ms | Mobile · Jest |
| mobile/src/__tests__/visitPresentation.test.ts | visitPresentation › localiza visita por identificador entre próximas e histórico ou retorna null | ✅ passou | 0 ms | Mobile · Jest |
| mobile/src/__tests__/visitPresentation.test.ts | visitPresentation › mapeia estados conhecidos e desconhecidos com rótulos e cores semânticas | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/visitPresentation.test.ts | visitPresentation › RF19: converte a data sugerida para ISO 8601 com o fuso do aparelho | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/visitPresentation.test.ts | visitPresentation › RF19: distingue visita futura, visita agendada com data passada e data inválida | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/visitPresentation.test.ts | visitPresentation › RF19: explica na confirmação o pedido com e sem data sugerida | ✅ passou | 0 ms | Mobile · Jest |
| mobile/src/__tests__/visitPresentation.test.ts | visitPresentation › RF19: mapeia a situação do pedido de reagendamento com rótulos e cores semânticas | ✅ passou | 2 ms | Mobile · Jest |
| mobile/src/__tests__/visitPresentation.test.ts | visitPresentation › RF19: monta os destaques do card com a presença e a situação do pedido | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/visitPresentation.test.ts | visitPresentation › RF19: oferece confirmar presença e pedir reagendamento só em visita agendada futura sem pedido pendente | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/visitPresentation.test.ts | visitPresentation › RF19: relê a visita só quando o estado remoto pode ter mudado | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/visitPresentation.test.ts | visitPresentation › RF19: traduz falhas da confirmação de presença pelo status e código, sem expor a API | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/visitPresentation.test.ts | visitPresentation › RF19: traduz falhas do pedido de reagendamento pelo status e código, sem expor a API | ✅ passou | 11 ms | Mobile · Jest |
| mobile/src/__tests__/visitPresentation.test.ts | visitPresentation › traduz erros ao carregar visitas sem vazar detalhes internos | ✅ passou | 1 ms | Mobile · Jest |
| mobile/src/__tests__/visitPresentation.test.ts | visitPresentation › valida o identificador de visita vindo da rota sem aceitar texto arbitrário | ✅ passou | 0 ms | Mobile · Jest |
| mobile/src/__tests__/visits.test.tsx | RF18 — visitas do participante › RF02/RF18: descarta resposta tardia quando a sessão é encerrada durante a consulta | ✅ passou | 77 ms | Mobile · Jest |
| mobile/src/__tests__/visits.test.tsx | RF18 — visitas do participante › RF02/RF18: leva ao login sem erro adicional quando a API retorna 401 no detalhe | ✅ passou | 93 ms | Mobile · Jest |
| mobile/src/__tests__/visits.test.tsx | RF18 — visitas do participante › RF02/RF18: leva ao login sem exibir erro adicional quando a sessão expira com 401 | ✅ passou | 116 ms | Mobile · Jest |
| mobile/src/__tests__/visits.test.tsx | RF18 — visitas do participante › RF03/RF18: bloqueia acesso a /visits quando mustChangePassword está ativo | ✅ passou | 76 ms | Mobile · Jest |
| mobile/src/__tests__/visits.test.tsx | RF18 — visitas do participante › RF03/RF18: bloqueia acesso direto a /visits sem sessão | ✅ passou | 59 ms | Mobile · Jest |
| mobile/src/__tests__/visits.test.tsx | RF18 — visitas do participante › RF03/RF18: bloqueia acesso direto a /visits/15 quando mustChangePassword está ativo | ✅ passou | 61 ms | Mobile · Jest |
| mobile/src/__tests__/visits.test.tsx | RF18 — visitas do participante › RF03/RF18: restringe a sessão ao receber 403 PASSWORD_CHANGE_REQUIRED na lista | ✅ passou | 105 ms | Mobile · Jest |
| mobile/src/__tests__/visits.test.tsx | RF18 — visitas do participante › RF03/RF18: restringe a sessão ao receber 403 PASSWORD_CHANGE_REQUIRED no detalhe | ✅ passou | 97 ms | Mobile · Jest |
| mobile/src/__tests__/visits.test.tsx | RF18 — visitas do participante › RF18: abre pela Home, mostra carregamento, lista Próximas e alterna para Histórico com desfechos e motivo só em cancelada | ✅ passou | 586 ms | Mobile · Jest |
| mobile/src/__tests__/visits.test.tsx | RF18 — visitas do participante › RF18: exibe detalhe do Histórico para visita cancelada sem atividades e para visita realizada | ✅ passou | 121 ms | Mobile · Jest |
| mobile/src/__tests__/visits.test.tsx | RF18 — visitas do participante › RF18: exibe estados vazios distintos para Próximas e Histórico | ✅ passou | 125 ms | Mobile · Jest |
| mobile/src/__tests__/visits.test.tsx | RF18 — visitas do participante › RF18: exibe indisponibilidade para visita ausente no detalhe e permite voltar às visitas | ✅ passou | 86 ms | Mobile · Jest |
| mobile/src/__tests__/visits.test.tsx | RF18 — visitas do participante › RF18: mantém dados anteriores no detalhe ao falhar no retorno ao foco e reflete migração ao tentar novamente | ✅ passou | 131 ms | Mobile · Jest |
| mobile/src/__tests__/visits.test.tsx | RF18 — visitas do participante › RF18: mantém visitas anteriores e indica consulta anterior se falhar ao voltar ao foco | ✅ passou | 143 ms | Mobile · Jest |
| mobile/src/__tests__/visits.test.tsx | RF18 — visitas do participante › RF18: migra visita de Próximas para Histórico após o desfecho registrado (CA1) | ✅ passou | 250 ms | Mobile · Jest |
| mobile/src/__tests__/visits.test.tsx | RF18 — visitas do participante › RF18: mostra erro na falha inicial sem exibir estado vazio e permite tentar novamente | ✅ passou | 100 ms | Mobile · Jest |
| mobile/src/__tests__/visits.test.tsx | RF18 — visitas do participante › RF18: recusa identificador de texto no detalhe sem chamar API e volta às visitas | ✅ passou | 71 ms | Mobile · Jest |
| mobile/src/__tests__/visits.test.tsx | RF18 — visitas do participante › RF18: recusa identificador zero no detalhe sem chamar API | ✅ passou | 50 ms | Mobile · Jest |
| mobile/src/__tests__/visits.test.tsx | RF18 — visitas do participante › RF18: resolve o detalhe diretamente pela rota /visits/15 sem depender da lista | ✅ passou | 82 ms | Mobile · Jest |
| mobile/src/__tests__/visits.test.tsx | RF18 — visitas do participante › RF18: traduz payload inválido e 403 sem vazar detalhes internos | ✅ passou | 109 ms | Mobile · Jest |
| mobile/src/__tests__/visits.test.tsx | RF18 — visitas do participante › RF18/RF19: abre o detalhe de Próximas com atividades e as ações de presença e reagendamento | ✅ passou | 139 ms | Mobile · Jest |
