<?php

use App\Http\Controllers\ActivityLogController;
use App\Http\Controllers\AdmissionResultController;
use App\Http\Controllers\AmendSocialCaseController;
use App\Http\Controllers\ApproveAssistanceController;
use App\Http\Controllers\ApproveGuaranteeController;
use App\Http\Controllers\AssessmentController;
use App\Http\Controllers\AssessmentExpenseController;
use App\Http\Controllers\AssessmentUisController;
use App\Http\Controllers\AssessPatientTransactionController;
use App\Http\Controllers\AssignCaseController;
use App\Http\Controllers\AssistanceHistoryController;
use App\Http\Controllers\AssistantTypeController;
use App\Http\Controllers\CancelAssistanceController;
use App\Http\Controllers\CaseActivitiesController;
use App\Http\Controllers\CaseDocumentController;
use App\Http\Controllers\CaseHistoryController;
use App\Http\Controllers\CaseHospitalTransactionController;
use App\Http\Controllers\CaseIntakeSheetPdfController;
use App\Http\Controllers\CaseModelController;
use App\Http\Controllers\CaseProfileController;
use App\Http\Controllers\CaseProgressNoteController;
use App\Http\Controllers\CaseSummaryPdfController;
use App\Http\Controllers\CaseUisPrintHistoryController;
use App\Http\Controllers\CaseUisReadinessController;
use App\Http\Controllers\CaseWatcherController;
use App\Http\Controllers\CaseWatcherStatusController;
use App\Http\Controllers\CityMayorSlipPdfController;
use App\Http\Controllers\CloseCaseController;
use App\Http\Controllers\CompleteFollowUpController;
use App\Http\Controllers\DarEntryController;
use App\Http\Controllers\DarExportController;
use App\Http\Controllers\DestroyWatcherWaiverController;
use App\Http\Controllers\DiagnosticController;
use App\Http\Controllers\DiagnosticReportController;
use App\Http\Controllers\DiscountController;
use App\Http\Controllers\DocumentController;
use App\Http\Controllers\DocumentFileController;
use App\Http\Controllers\DocumentTypeController;
use App\Http\Controllers\EncounterAcknowledgementSlipPdfController;
use App\Http\Controllers\FinalizeSocialCaseController;
use App\Http\Controllers\FindHospitalPatientController;
use App\Http\Controllers\FindPatientTransactionController;
use App\Http\Controllers\FundSourceController;
use App\Http\Controllers\GuaranteeAcknowledgementSlipPdfController;
use App\Http\Controllers\GuaranteeTotalsController;
use App\Http\Controllers\GuarantorController;
use App\Http\Controllers\HospitalCaseTypeController;
use App\Http\Controllers\HospitalPatientController;
use App\Http\Controllers\HospitalPlanController;
use App\Http\Controllers\ImportHospitalPatientController;
use App\Http\Controllers\IndigencyCertificatePdfController;
use App\Http\Controllers\IntakeAssessmentController;
use App\Http\Controllers\InterventionController;
use App\Http\Controllers\InterventionTypeController;
use App\Http\Controllers\IssueWatcherPassController;
use App\Http\Controllers\LoginController;
use App\Http\Controllers\LogoutController;
use App\Http\Controllers\MeController;
use App\Http\Controllers\MembershipController;
use App\Http\Controllers\MergePatientController;
use App\Http\Controllers\ModeOfAssistanceController;
use App\Http\Controllers\MswdClassificationMatrixController;
use App\Http\Controllers\MyCaseloadController;
use App\Http\Controllers\MyFollowUpsController;
use App\Http\Controllers\PatientAssistanceController;
use App\Http\Controllers\PatientAssistanceLogController;
use App\Http\Controllers\PatientAssistanceReportController;
use App\Http\Controllers\PatientController;
use App\Http\Controllers\PatientDuplicatesController;
use App\Http\Controllers\PatientFamilyMemberController;
use App\Http\Controllers\PatientGuaranteeController;
use App\Http\Controllers\PatientGuarantorController;
use App\Http\Controllers\PatientHistoryController;
use App\Http\Controllers\PatientIdController;
use App\Http\Controllers\PatientMergesController;
use App\Http\Controllers\PatientProfileController;
use App\Http\Controllers\PatientSocioeconomicController;
use App\Http\Controllers\PatientTransactionController;
use App\Http\Controllers\PatientUisController;
use App\Http\Controllers\PatientWatcherController;
use App\Http\Controllers\PendingGuaranteesController;
use App\Http\Controllers\PermissionController;
use App\Http\Controllers\PromoteAssessmentToSocialCaseController;
use App\Http\Controllers\PromoteCaseWatcherController;
use App\Http\Controllers\Psgc\CityBarangaysController;
use App\Http\Controllers\Psgc\CitySearchController;
use App\Http\Controllers\ReassessCaseController;
use App\Http\Controllers\ReferCaseController;
use App\Http\Controllers\RefreshUisSnapshotController;
use App\Http\Controllers\ReleaseAssistanceController;
use App\Http\Controllers\ReopenCaseController;
use App\Http\Controllers\RestoreCaseController;
use App\Http\Controllers\RestorePatientController;
use App\Http\Controllers\RevokeWatcherPassController;
use App\Http\Controllers\RoleController;
use App\Http\Controllers\SectorController;
use App\Http\Controllers\ServiceTypeController;
use App\Http\Controllers\ServiceVisitController;
use App\Http\Controllers\ShowHospitalPatientImportBatchController;
use App\Http\Controllers\SignatoryController;
use App\Http\Controllers\SocialCaseController;
use App\Http\Controllers\SocialCasePdfController;
use App\Http\Controllers\SocialCaseReportController;
use App\Http\Controllers\SocialCaseReportExportController;
use App\Http\Controllers\SocioeconomicProfileController;
use App\Http\Controllers\StoreHospitalPatientImportBatchController;
use App\Http\Controllers\StoreWatcherWaiverController;
use App\Http\Controllers\SubmitSocialCaseController;
use App\Http\Controllers\SyncUserRolesController;
use App\Http\Controllers\TransactionTypeController;
use App\Http\Controllers\TurnaroundReportController;
use App\Http\Controllers\TurnaroundReportExportController;
use App\Http\Controllers\TurnaroundTargetController;
use App\Http\Controllers\UnmergePatientController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\WatcherRelationshipTypeController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

// Authentication — token issue is public (rate-limited); the rest need a token.
Route::post('login', LoginController::class)->middleware('throttle:6,1');

Route::get('/user', fn (Request $request) => $request->user())->middleware('auth:sanctum');

Route::middleware('auth:sanctum')->group(function () {
    Route::get('me', MeController::class);
    Route::post('logout', LogoutController::class);

    // Reference lookups backing the client's select inputs (read-only).
    Route::apiResource('sectors', SectorController::class)->only(['index', 'show']);
    // Types of Assistance: read by everyone; written by library.manage (set in the controller).
    Route::apiResource('assistant-types', AssistantTypeController::class)->except(['create', 'edit'])->parameters(['assistant-types' => 'assistantType']);
    Route::apiResource('intervention-types', InterventionTypeController::class)->only(['index', 'show'])->parameters(['intervention-types' => 'interventionType']);
    // Guarantors: read by everyone; written by guarantee.create (set in the controller).
    Route::apiResource('guarantors', GuarantorController::class)->except(['create', 'edit']);
    // Library: UIS modes of assistance and fund sources; read by everyone, written by library.manage.
    Route::apiResource('mode-of-assistances', ModeOfAssistanceController::class)->except(['create', 'edit'])->parameters(['mode-of-assistances' => 'modeOfAssistance']);
    Route::apiResource('fund-sources', FundSourceController::class)->except(['create', 'edit'])->parameters(['fund-sources' => 'fundSource']);
    // Library: kinds of patient document; read by everyone, written by library.manage.
    Route::apiResource('document-types', DocumentTypeController::class)->except(['create', 'edit'])->parameters(['document-types' => 'documentType']);
    // Library: officers printed on MSWD forms; read by everyone, written by library.manage.
    Route::apiResource('signatories', SignatoryController::class)->except(['create', 'edit']);
    // Library: turnaround time targets; read by everyone, written by library.manage.
    Route::apiResource('turnaround-targets', TurnaroundTargetController::class)->only(['index', 'show', 'update'])->parameters(['turnaround-targets' => 'turnaroundTarget']);
    Route::apiResource('watcher-relationship-types', WatcherRelationshipTypeController::class)->only(['index', 'show'])->parameters(['watcher-relationship-types' => 'watcherRelationshipType']);
    // PSGC address pickers: find a city or municipality, then its barangays.
    Route::get('psgc/cities', CitySearchController::class)->name('psgc.cities');
    Route::get('psgc/cities/{city}/barangays', CityBarangaysController::class)
        ->where('city', '[0-9]{10}')
        ->name('psgc.cities.barangays');

    // Users (read-only) + role assignment
    Route::apiResource('users', UserController::class)->only(['index', 'show']);
    Route::put('users/{user}/roles', SyncUserRolesController::class)->middleware('permission:users.manage');

    // Roles & permissions
    Route::middleware('permission:roles.manage')->group(function () {
        Route::apiResource('roles', RoleController::class);
        Route::apiResource('permissions', PermissionController::class);
    });

    // Patients (per-action permissions declared on the controller)
    Route::apiResource('patients', PatientController::class)->names('api.patients');
    Route::post('patients/{id}/restore', RestorePatientController::class)->middleware('permission:patients.delete');

    // Import a hospital (HIS) patient into the local patients table (create/refresh by hospital_id).
    Route::post('hospital-patients/{id}/import', ImportHospitalPatientController::class)
        ->middleware('permission:patients.import');

    // Bulk import: queue many HIS patients, then poll the batch for per-row outcomes.
    Route::post('hospital-patients/import-batch', StoreHospitalPatientImportBatchController::class)
        ->middleware('permission:patients.import');
    Route::get('hospital-patients/import-batches/{importBatch}', ShowHospitalPatientImportBatchController::class)
        ->middleware('permission:patients.view');

    Route::middleware('permission:patients.merge')->group(function () {
        Route::post('patients/{patient}/merge', MergePatientController::class);
        Route::post('patients/{patient}/unmerge', UnmergePatientController::class);
    });

    Route::middleware('permission:patients.view')->group(function () {
        Route::get('patients/{patient}/profile', PatientProfileController::class);
        Route::get('patients/{patient}/uis', PatientUisController::class);
        Route::get('patients/{patient}/history', PatientHistoryController::class);
        Route::get('patients/{patient}/duplicates', PatientDuplicatesController::class);
        Route::get('patients/{patient}/merges', PatientMergesController::class);
        Route::get('patients/{patient}/ids', [PatientIdController::class, 'index']);
        Route::get('patients/{patient}/family-members', [PatientFamilyMemberController::class, 'index']);
        Route::get('patients/{patient}/watchers', [PatientWatcherController::class, 'index']);
        Route::get('patients/{patient}/documents', [DocumentController::class, 'index']);
        Route::get('patients/{patient}/documents/{document}/file', DocumentFileController::class)->name('patients.documents.file');

        // Hospital (SQL Server) lookups — read-only. `find` before `{id}` so it is not shadowed.
        Route::get('hospital-patients', [HospitalPatientController::class, 'index']);
        Route::get('hospital-patients/find', FindHospitalPatientController::class);
        Route::get('hospital-patients/{id}', [HospitalPatientController::class, 'show']);
        Route::get('patient-transactions', [PatientTransactionController::class, 'index']);
        Route::get('patient-transactions/find', FindPatientTransactionController::class);
        Route::get('patient-transactions/{id}', [PatientTransactionController::class, 'show']);
        Route::get('patient-transactions/{id}/guarantors', [PatientGuarantorController::class, 'index']);

        // Hospital (SQL Server) lookup vocabularies — read-only.
        Route::get('hospital-admission-results', [AdmissionResultController::class, 'index']);
        Route::get('hospital-discounts', [DiscountController::class, 'index']);
        Route::get('hospital-case-types', [HospitalCaseTypeController::class, 'index']);
        Route::get('hospital-plans', [HospitalPlanController::class, 'index']);
        Route::get('hospital-memberships', [MembershipController::class, 'index']);
        Route::get('hospital-service-types', [ServiceTypeController::class, 'index']);
        Route::get('hospital-transaction-types', [TransactionTypeController::class, 'index']);
    });

    // Socio-Economic module: patient-level, independent of cases and the UIS. Gated by its own
    // socioeconomic.* permissions (set in the controllers), not by patients.*.
    Route::get('patients/{patient}/socioeconomic', PatientSocioeconomicController::class);
    Route::post('patients/{patient}/socioeconomic-profiles', [SocioeconomicProfileController::class, 'store']);
    Route::get('socioeconomic-profiles/{profile}', [SocioeconomicProfileController::class, 'show']);
    Route::put('socioeconomic-profiles/{profile}', [SocioeconomicProfileController::class, 'update']);
    Route::delete('socioeconomic-profiles/{profile}', [SocioeconomicProfileController::class, 'destroy']);

    // Patient guarantors per hospital encounter, with their assistance breakdown. Gated by
    // guarantee.* permissions (set in the controller). Not the HIS ledger at
    // patient-transactions/{id}/guarantors.
    Route::get('patients/{patient}/guarantees', [PatientGuaranteeController::class, 'index']);
    Route::post('patients/{patient}/guarantees', [PatientGuaranteeController::class, 'store']);
    // Guarantees at or above the approval threshold wait for a guarantee.approve sign-off.
    Route::get('guarantees/pending-approval', PendingGuaranteesController::class);
    // Dashboard: guarantee amounts per day and guarantor (guarantee.view).
    Route::get('dashboard/guarantee-totals', GuaranteeTotalsController::class);
    Route::post('guarantees/{guarantee}/approve', ApproveGuaranteeController::class);
    Route::get('guarantees/{guarantee}', [PatientGuaranteeController::class, 'show']);
    Route::put('guarantees/{guarantee}', [PatientGuaranteeController::class, 'update']);
    Route::delete('guarantees/{guarantee}', [PatientGuaranteeController::class, 'destroy']);
    // DOH-MAIFIP Acknowledgement Slip (ZCMC-F-MSWD-46) for a MAIFIP guarantee (guarantee.view).
    Route::get('guarantees/{guarantee}/acknowledgement-slip/pdf', GuaranteeAcknowledgementSlipPdfController::class);
    // ... or straight from a HIS encounter's MAIFIP guarantor ledger entry (guarantee.view).
    Route::get('patient-transactions/{id}/acknowledgement-slip/pdf', EncounterAcknowledgementSlipPdfController::class);
    // City Mayor Acknowledgement Slip (ZCMC-F-MSS-04) for a HIS encounter (guarantee.view).
    Route::get('patient-transactions/{id}/city-mayor-slip/pdf', CityMayorSlipPdfController::class);
    // Certificate of Eligibility (Indigency), Annex A, for a HIS encounter (guarantee.view).
    Route::get('patient-transactions/{id}/indigency-certificate/pdf', IndigencyCertificatePdfController::class);

    // Patient records
    Route::middleware('permission:patients.update')->group(function () {
        Route::post('patients/{patient}/ids', [PatientIdController::class, 'store']);
        Route::put('patient-ids/{patientId}', [PatientIdController::class, 'update']);
        Route::delete('patient-ids/{patientId}', [PatientIdController::class, 'destroy']);

        Route::post('patients/{patient}/family-members', [PatientFamilyMemberController::class, 'store']);
        Route::put('family-members/{familyMember}', [PatientFamilyMemberController::class, 'update']);
        Route::delete('family-members/{familyMember}', [PatientFamilyMemberController::class, 'destroy']);

        Route::post('patients/{patient}/watchers', [PatientWatcherController::class, 'store']);
        Route::put('watchers/{watcher}', [PatientWatcherController::class, 'update']);
        Route::delete('watchers/{watcher}', [PatientWatcherController::class, 'destroy']);

        Route::post('patients/{patient}/documents', [DocumentController::class, 'store']);
        Route::delete('patients/{patient}/documents/{document}', [DocumentController::class, 'destroy']);
    });

    // The audit trail as a first-class read surface: the global log, and the
    // inline per-record drill-down on the same endpoint with a narrower filter.
    Route::middleware('permission:audit.view')->group(function () {
        Route::get('activity-log', [ActivityLogController::class, 'index']);
    });

    // The case manager's own worklist — see MyCaseloadController on why this
    // is a route of its own rather than a filter on GET /cases.
    Route::get('my-caseload', MyCaseloadController::class)->middleware('permission:cases.view');
    Route::get('my-follow-ups', MyFollowUpsController::class)->middleware('permission:cases.view');

    // Case management (per-action permissions declared on the controller)
    Route::apiResource('cases', CaseModelController::class)->names('api.cases');
    Route::post('cases/{id}/restore', RestoreCaseController::class)->middleware('permission:cases.delete');

    // Hospital (HIS) encounters attached to a case (per-action permissions on the controller).
    Route::get('cases/{case}/hospital-transactions', [CaseHospitalTransactionController::class, 'index']);
    Route::post('cases/{case}/hospital-transactions', [CaseHospitalTransactionController::class, 'store']);
    Route::get('case-hospital-transactions/{caseHospitalTransaction}', [CaseHospitalTransactionController::class, 'show']);
    Route::delete('case-hospital-transactions/{caseHospitalTransaction}', [CaseHospitalTransactionController::class, 'destroy']);

    // Assess a HIS encounter from the transaction side (per-action permissions on the controller).
    Route::get('patient-transactions/{id}/cases', [AssessPatientTransactionController::class, 'cases']);
    Route::post('patient-transactions/{id}/assess', [AssessPatientTransactionController::class, 'assess']);

    Route::middleware('permission:cases.view')->group(function () {
        Route::get('cases/{case}/profile', CaseProfileController::class);
        Route::get('cases/{case}/history', CaseHistoryController::class);
        Route::get('cases/{case}/activities', CaseActivitiesController::class);
        Route::get('cases/{case}/watchers', [CaseWatcherController::class, 'index']);
        Route::get('cases/{case}/watcher-status', CaseWatcherStatusController::class);
        // A case document, not a bulk extract — hence cases.view, the same
        // reasoning that puts the intake PDF on intake.view.
        Route::get('cases/{case}/summary-pdf', CaseSummaryPdfController::class);
    });

    // Unified Intake Sheet (ANNEX B) as a printable of the case's data — no intake
    // record. The pdf route logs each print; permission (intake.view) is declared
    // on the controllers.
    Route::get('cases/{case}/uis', CaseUisReadinessController::class);
    Route::get('cases/{case}/uis/pdf', CaseIntakeSheetPdfController::class);
    Route::get('cases/{case}/uis/prints', CaseUisPrintHistoryController::class);

    // Intake Assessment (UIS) for a patient's HIS encounter, with or without a case
    // (docs/INTAKE_ASSESSMENT_PLAN.md). Written under intake.create (set on
    // the controller), so a Processor can take one; its sheet routes need intake.view (on the controller).
    Route::post('patients/{patient}/intake-assessments', [IntakeAssessmentController::class, 'store']);
    Route::get('assessments/{assessment}/uis', [AssessmentUisController::class, 'readiness']);
    Route::get('assessments/{assessment}/uis/pdf', [AssessmentUisController::class, 'pdf']);
    Route::get('assessments/{assessment}/uis/prints', [AssessmentUisController::class, 'prints']);
    // Pulls the patient's current identity and family onto the sheet, replacing
    // the copy frozen at intake (cases.update, set in the controller).
    Route::post('assessments/{assessment}/uis-snapshot/refresh', RefreshUisSnapshotController::class);

    Route::middleware('permission:cases.update')->group(function () {
        Route::post('cases/{case}/assign', AssignCaseController::class);
        Route::post('cases/{case}/close', CloseCaseController::class);
        Route::post('cases/{case}/refer', ReferCaseController::class);
        Route::post('cases/{case}/reopen', ReopenCaseController::class);
        Route::post('cases/{case}/watchers', [CaseWatcherController::class, 'store']);
        Route::put('case-watchers/{caseWatcher}', [CaseWatcherController::class, 'update']);
        Route::delete('case-watchers/{caseWatcher}', [CaseWatcherController::class, 'destroy']);
        Route::post('case-watchers/{caseWatcher}/promote', PromoteCaseWatcherController::class);
        Route::post('case-watchers/{caseWatcher}/issue-pass', IssueWatcherPassController::class);
        Route::post('case-watchers/{caseWatcher}/revoke-pass', RevokeWatcherPassController::class);
    });

    // Waiver is section-head level — its own permission, not cases.update.
    Route::middleware('permission:cases.waive_watcher')->group(function () {
        Route::post('cases/{case}/watcher-waiver', StoreWatcherWaiverController::class);
        Route::delete('cases/{case}/watcher-waiver', DestroyWatcherWaiverController::class);
    });

    // MSWD Classification Matrix
    Route::get('mswd-classification-matrix', [MswdClassificationMatrixController::class, 'index'])->middleware('permission:cases.view|intake.create');

    // Case clinical records (per-action permissions declared on the controllers)
    Route::get('cases/{case}/assessments', [AssessmentController::class, 'index']);
    Route::post('cases/{case}/assessments', [AssessmentController::class, 'store']);
    Route::put('assessments/{assessment}', [AssessmentController::class, 'update']);
    Route::delete('assessments/{assessment}', [AssessmentController::class, 'destroy']);
    Route::post('cases/{case}/reassess', ReassessCaseController::class)->middleware('permission:cases.create');
    Route::post('assessments/{assessment}/promote-to-social-case', PromoteAssessmentToSocialCaseController::class)->middleware('permission:cases.update');

    // Household expense lines under an assessment — the SCSR's economic section
    // prints these against total_family_income.
    Route::get('assessments/{assessment}/expenses', [AssessmentExpenseController::class, 'index']);
    Route::post('assessments/{assessment}/expenses', [AssessmentExpenseController::class, 'store']);
    Route::put('assessment-expenses/{expense}', [AssessmentExpenseController::class, 'update']);
    Route::delete('assessment-expenses/{expense}', [AssessmentExpenseController::class, 'destroy']);

    // Social Case Study Report — one per case episode, hence the singular path.
    Route::middleware('permission:cases.view')->group(function () {
        Route::get('cases/{case}/social-case', [SocialCaseController::class, 'show']);
        Route::get('cases/{case}/social-case/pdf', SocialCasePdfController::class);
    });
    Route::post('cases/{case}/social-case', [SocialCaseController::class, 'store'])
        ->middleware('permission:cases.create');
    Route::middleware('permission:cases.update')->group(function () {
        Route::put('cases/{case}/social-case', [SocialCaseController::class, 'update']);
        Route::post('cases/{case}/social-case/submit', SubmitSocialCaseController::class);
    });

    // Noting the report is section-head level — its own permission, like cases.waive_watcher.
    Route::middleware('permission:cases.finalize_social_case')->group(function () {
        Route::post('cases/{case}/social-case/finalize', FinalizeSocialCaseController::class);
        Route::post('cases/{case}/social-case/amend', AmendSocialCaseController::class);
    });

    Route::get('cases/{case}/diagnostics', [DiagnosticController::class, 'index']);
    Route::post('cases/{case}/diagnostics', [DiagnosticController::class, 'store']);
    Route::put('diagnostics/{diagnostic}', [DiagnosticController::class, 'update']);
    Route::delete('diagnostics/{diagnostic}', [DiagnosticController::class, 'destroy']);
    Route::get('diagnostics/{diagnostic}/reports', [DiagnosticReportController::class, 'index']);
    Route::post('diagnostics/{diagnostic}/reports', [DiagnosticReportController::class, 'store']);
    Route::delete('diagnostic-reports/{diagnosticReport}', [DiagnosticReportController::class, 'destroy']);

    Route::get('cases/{case}/interventions', [InterventionController::class, 'index']);
    Route::post('cases/{case}/interventions', [InterventionController::class, 'store']);
    Route::put('interventions/{intervention}', [InterventionController::class, 'update']);
    Route::delete('interventions/{intervention}', [InterventionController::class, 'destroy']);

    // Progress notes — the worker's running record of case progress. No new
    // permission: this is ordinary case work.
    Route::get('cases/{case}/progress-notes', [CaseProgressNoteController::class, 'index']);
    Route::post('cases/{case}/progress-notes', [CaseProgressNoteController::class, 'store']);
    Route::put('progress-notes/{progressNote}', [CaseProgressNoteController::class, 'update']);
    Route::delete('progress-notes/{progressNote}', [CaseProgressNoteController::class, 'destroy']);
    Route::post('progress-notes/{progressNote}/complete-follow-up', CompleteFollowUpController::class)
        ->middleware('permission:cases.update');

    Route::get('cases/{case}/documents', [CaseDocumentController::class, 'index']);
    Route::post('cases/{case}/documents', [CaseDocumentController::class, 'store']);
    Route::delete('cases/{case}/documents/{document}', [CaseDocumentController::class, 'destroy']);

    // Patient assistance (case-scoped financial aid; per-action permissions on controllers)
    Route::get('cases/{case}/assistances', [PatientAssistanceController::class, 'index']);
    Route::post('cases/{case}/assistances', [PatientAssistanceController::class, 'store']);
    Route::get('assistances/{assistance}', [PatientAssistanceController::class, 'show']);
    Route::put('assistances/{assistance}', [PatientAssistanceController::class, 'update']);
    Route::delete('assistances/{assistance}', [PatientAssistanceController::class, 'destroy']);

    Route::get('assistances/{assistance}/history', AssistanceHistoryController::class)->middleware('permission:assistance.view');
    Route::get('assistances/{assistance}/logs', [PatientAssistanceLogController::class, 'index']);

    // Lifecycle transitions (each writes a log entry)
    Route::post('assistances/{assistance}/approve', ApproveAssistanceController::class)->middleware('permission:assistance.approve');
    Route::post('assistances/{assistance}/release', ReleaseAssistanceController::class)->middleware('permission:assistance.approve');
    Route::post('assistances/{assistance}/cancel', CancelAssistanceController::class)->middleware('permission:assistance.update');

    // Social case reporting. The dashboard sits on reports.view; producing an
    // extract takes reports.generate, which Case Manager does not hold.
    Route::get('reports/social-cases', SocialCaseReportController::class)->middleware('permission:reports.view');
    Route::get('reports/social-cases/export', SocialCaseReportExportController::class)->middleware('permission:reports.generate');
    // Turnaround time: same split, dashboard on reports.view, extract on reports.generate.
    Route::get('reports/turnaround', TurnaroundReportController::class)->middleware('permission:reports.view');
    Route::get('reports/turnaround/export', TurnaroundReportExportController::class)->middleware('permission:reports.generate');

    // Daily Accomplishment Report: the caller's own lines only (dar.manage, set in the controllers).
    Route::get('dar', [DarEntryController::class, 'index']);
    Route::get('dar/export', DarExportController::class);
    Route::post('dar-entries', [DarEntryController::class, 'store']);
    Route::patch('dar-entries/{entry}', [DarEntryController::class, 'update']);
    Route::delete('dar-entries/{entry}', [DarEntryController::class, 'destroy']);

    // Turnaround time: timed MSWD visits per HIS encounter (queue.manage, set in the controller).
    Route::get('service-visits/queue', [ServiceVisitController::class, 'queue']);
    Route::get('patients/{patient}/service-visits', [ServiceVisitController::class, 'index']);
    Route::post('patients/{patient}/service-visits', [ServiceVisitController::class, 'store']);
    Route::post('service-visits/{visit}/start', [ServiceVisitController::class, 'start']);
    Route::post('service-visits/{visit}/complete', [ServiceVisitController::class, 'complete']);
    Route::post('service-visits/{visit}/cancel', [ServiceVisitController::class, 'cancel']);
    Route::post('service-visits/{visit}/take-over', [ServiceVisitController::class, 'takeOver']);
    Route::post('service-visits/{visit}/details-checked', [ServiceVisitController::class, 'detailsChecked']);

    // Released-aid report snapshots
    Route::get('assistances/{assistance}/reports', [PatientAssistanceReportController::class, 'forAssistance']);
    Route::get('assistance-reports', [PatientAssistanceReportController::class, 'index']);
    Route::get('assistance-reports/{report}', [PatientAssistanceReportController::class, 'show']);
    Route::post('assistance-reports/{report}/void', [PatientAssistanceReportController::class, 'void']);
});
