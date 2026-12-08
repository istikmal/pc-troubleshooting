(function (global) {
  "use strict";

  const { ACTION_META, getTargetActions, CASES } = global.PCSim;
  const {
    REPAIR_DIAGNOSIS_BY_CASE,
    CHALLENGES,
    WINDOWS_INSTALL_SCENARIOS,
    CHALLENGE_BY_ID,
    CHALLENGES_REQUIRING_REPLAY,
    getInitialChallengeId
  } = global.PCSim.Challenges;
  const Engine = global.PCSim.Engine;
  const Scenes = global.PCSim.Scenes;

  const QUICK_CONTROL_IDS = new Set([
    "power_on",
    "power_off",
    "connect_ac",
    "disconnect_ac",
    "open_case",
    "close_case",
    "verify_boot"
  ]);
  const SCORE_PENALTIES = Object.freeze({
    outOfOrder: 10,
    incorrectDiagnosis: 10,
    incorrectAction: 10,
    unsafeAction: 25
  });
  const COMPLETED_CHALLENGES_KEY = "pcTroubleshootingSimulator.completedChallenges.v4";
  const PREVIOUS_COMPLETED_CHALLENGES_KEY = "pcTroubleshootingSimulator.completedChallenges.v3";

  function initSimulator() {
    const page = document.querySelector(".pcs-page");
    if (!page) return;

    Scenes.bindSceneInfoPanels();

    const q = (selector) => {
      const el = page.querySelector(selector);
      if (!el) throw new Error(`Komponen UI tidak lengkap: ${selector}`);
      return el;
    };

    const viewStage = q("[data-pcs-view-stage]");
    const actionPanel = q("[data-pcs-action-panel]");
    const actionSelect = q("[data-pcs-action-select]");
    const runActionBtn = q("[data-pcs-demo-action]");
    const selectedLabel = q("[data-pcs-selected-label]");
    const actionStatus = q("[data-pcs-action-status]");
    const diagnosisSelect = q("[data-pcs-diagnosis-select]");
    const submitDiagnosisBtn = q("[data-pcs-submit-diagnosis]");
    const diagnosisStatus = q("[data-pcs-diagnosis-status]");
    const startBtn = q("[data-pcs-practice-start]");
    const hintBtn = q("[data-pcs-practice-hint]");
    const finishBtn = q("[data-pcs-practice-finish]");
    const restartBtn = q("[data-pcs-practice-restart]");
    const practiceStatus = q("[data-pcs-practice-status]");
    const scoreEl = q("[data-pcs-score]");
    const installerPanel = q("[data-pcs-windows-installer]");
    const installerStepLabel = q("[data-pcs-installer-step]");
    const installerContext = q("[data-pcs-installer-context]");
    const installerSelect = q("[data-pcs-installer-select]");
    const installerNextBtn = q("[data-pcs-installer-next]");
    const installerStatus = q("[data-pcs-installer-status]");
    const investigationStatus = q("[data-pcs-investigation-status]");
    const practiceNote = q("[data-pcs-practice-note]");
    const hintPanel = q("[data-pcs-practice-hint-panel]");
    const hintList = q("[data-pcs-practice-hints]");
    const learningDiagnosisEl = q("[data-pcs-learning-diagnosis]");
    const practiceResultEl = q("[data-pcs-practice-result]");
    const accessMessageEl = q("[data-pcs-access-message]");
    const logEntriesEl = q("[data-pcs-log-entries]");
    const logEmptyEl = q("[data-pcs-log-empty]");
    const caseTitleEl = q("[data-pcs-case-title]");
    const challengeObjectiveEl = q("[data-pcs-challenge-objective]");
    const displayIdEl = q("[data-pcs-practice-display-id]");
    const challengeProgressEl = q("[data-pcs-challenge-progress]");
    const eventCountEl = q("[data-pcs-event-count]");
    const stateBadgeEl = q("[data-pcs-troubleshooting-state]");
    const stateTextEl = q("[data-pcs-troubleshooting-text]");

    let activeChallengeId = getInitialChallengeId();
    let activeChallenge = CHALLENGE_BY_ID[activeChallengeId];
    let activeCaseId = activeChallenge.caseId;
    let caseDef = CASES[activeCaseId];
    let session = Engine.createSession(caseDef);
    let phase = "ready"; // ready | active | finished
    let currentView = "exterior";
    let selectedTarget = null;
    let windowsOpenAdapter = null; // null | "ethernet" | "host_only"
    let windowsWasOpened = false;
    let revealedHintCount = 0;
    let score = 100;
    let diagnosisSubmitted = false;
    let submittedDiagnosisId = null;
    let repairStarted = false;
    let verificationAttempted = false;
    let orderViolations = 0;
    let visitedBiosTabs = new Set();
    let visitedNetworkConnections = false;
    let visitedEthernetDetails = false;
    let networkVerificationPassed = false;
    let visitedTaskManager = false;
    let visitedDeviceManager = false;
    let visitedDevicesPrinters = false;
    let lastPrinterMessage = "Periksa status Print Spooler, printer default, dan antrean cetak.";
    let taskManagerTab = "processes";
    let installerStep = 0;
    let installerFeedback = "";
    let diagnosisAttempts = 0;
    let lastDiagnosisFeedback = null;
    let displayLog = [];
    let completedChallenges = new Set();
    try {
      const currentSaved = window.localStorage.getItem(COMPLETED_CHALLENGES_KEY);
      const isMigratingProgress = currentSaved === null;
      const saved = JSON.parse(
        currentSaved ?? window.localStorage.getItem(PREVIOUS_COMPLETED_CHALLENGES_KEY) ?? "[]"
      );
      if (Array.isArray(saved)) {
        const validSaved = saved.filter(
          (id) => CHALLENGE_BY_ID[id] && (!isMigratingProgress || !CHALLENGES_REQUIRING_REPLAY.has(id))
        );
        completedChallenges = new Set(validSaved);
        if (isMigratingProgress || validSaved.length !== saved.length) {
          window.localStorage.setItem(COMPLETED_CHALLENGES_KEY, JSON.stringify(validSaved));
        }
      }
    } catch (error) {
      console.error("Progres challenge tersimpan tidak dapat dibaca.", error);
    }

    function appendLog(kind, message) {
      displayLog.push({ kind, message });
    }

    function renderScore() {
      scoreEl.textContent = `${score}/100 poin`;
    }

    function applyPenalty(points, reason) {
      score = Math.max(0, score - points);
      appendLog("penalti", `${reason} (-${points} poin). Skor saat ini: ${score}/100.`);
      renderScore();
    }

    function applyOrderPenalty(reason) {
      orderViolations += 1;
      applyPenalty(SCORE_PENALTIES.outOfOrder, reason);
    }

    function recordUnsafeAction(status, label) {
      if (status === "blocked_unsafe") {
        applyPenalty(SCORE_PENALTIES.unsafeAction, `Pelanggaran SOP keselamatan saat "${label}"`);
      }
    }

    function getInstallSteps() {
      return WINDOWS_INSTALL_SCENARIOS[activeChallengeId] || WINDOWS_INSTALL_SCENARIOS["CH-10"];
    }

    function isRepairAction(actionId) {
      return (
        /^(remove|install)_(psu|gpu|ssd|cpu_cooler|rear_fan|ram)$/.test(actionId) ||
        actionId === "replace_thermal_paste" ||
        ["open_dimm_latch", "close_dimm_latch", "connect_video", "disconnect_video", "move_usb_device"].includes(actionId) ||
        actionId.startsWith("bios_set_") ||
        [
          "windows_set_network_adapter",
          "windows_configure_ipv4",
          "windows_restart_spooler",
          "windows_clear_print_queue",
          "windows_set_default_printer",
          "windows_print_test_page",
          "windows_end_task",
          "windows_toggle_startup_app",
          "windows_update_driver"
        ].includes(actionId)
      );
    }

    function isChallengeActionAllowed() {
      return true;
    }

    const EXPECTED_REPAIR_CHECKS = {
      bios_set_boot_option: (p) => p?.target === "windows_boot_manager",
      bios_set_virtualization: (p) => p?.enabled === true,
      bios_set_usb_controller: (p) => p?.enabled === true,
      bios_set_active_cores: (p) => p?.cores === "all",
      bios_set_turbo_boost: (p) => p?.enabled === true,
      bios_set_xmp_profile: (p) => p?.profile === "profile1",
      bios_set_sata_mode: (p) => p?.mode === "ahci",
      bios_set_boot_mode: (p) => p?.mode === "uefi",
      windows_set_network_adapter: (p) => p?.enabled === true,
      windows_set_default_printer: (p) => p?.printerId === "hp_laserjet"
    };

    function isRepairAlignedWithDiagnosis(actionId, payload) {
      const diagnosisId = REPAIR_DIAGNOSIS_BY_CASE[caseDef.caseId]?.[actionId];
      if (!diagnosisId || submittedDiagnosisId !== diagnosisId) return false;
      const check = EXPECTED_REPAIR_CHECKS[actionId];
      return check ? check(payload) : true;
    }

    function recordRepairAction(actionId, status, label, payload) {
      recordUnsafeAction(status, label);
      if (status !== "applied" && status !== "warning") return;
      if (!diagnosisSubmitted) {
        applyOrderPenalty(`Tindakan "${label}" dilakukan sebelum diagnosis`);
      } else if (!isRepairAlignedWithDiagnosis(actionId, payload)) {
        applyPenalty(SCORE_PENALTIES.incorrectAction, `Tindakan "${label}" tidak sesuai dengan diagnosis yang diajukan`);
      }
      if (verificationAttempted) {
        applyOrderPenalty(`Tindakan "${label}" dilakukan setelah verifikasi`);
      }
      repairStarted = true;
    }

    function recordVerification(status, label) {
      recordUnsafeAction(status, label);
      if (!diagnosisSubmitted || !repairStarted) {
        applyOrderPenalty(`Verifikasi "${label}" dilakukan sebelum diagnosis dan tindakan/perbaikan`);
      }
      verificationAttempted = true;
    }

    function rejectChallengeAction(label) {
      const message = "Tindakan ditolak oleh engine. Periksa prasyarat, tampilan, dan urutan operasi.";
      accessMessageEl.textContent = message;
      actionStatus.textContent = message;
      appendLog("ditolak", `${label}: ${message}`);
      render();
    }

    function renderLog() {
      logEntriesEl.replaceChildren();
      for (const [idx, entry] of displayLog.entries()) {
        const li = document.createElement("li");
        const strong = document.createElement("strong");
        strong.textContent = `#${idx + 1} · ${entry.kind}`;
        const p = document.createElement("p");
        p.textContent = entry.message;
        li.append(strong, p);
        logEntriesEl.append(li);
      }
      logEmptyEl.hidden = displayLog.length > 0;
      eventCountEl.textContent = `${displayLog.length} Events`;
    }

    function getAvailableActionsForTarget() {
      if (!selectedTarget || session.state.ui.subView !== "none") return [];
      const state = session.state;
      const canOpenWindows =
        state.ui.baseView === "exterior" &&
        state.operational.power === "on" &&
        state.operational.boot === "success" &&
        state.operational.display === "desktop" &&
        state.physical.videoCableConnected;
      const base = getTargetActions(selectedTarget.id).filter(
        (id) =>
          ACTION_META[id] &&
          ACTION_META[id].targetId === selectedTarget.id &&
          ACTION_META[id].viewId === currentView &&
          (id !== "open_windows" || canOpenWindows) &&
          (id !== "replace_thermal_paste" || caseDef.caseId === "CASE-020")
      );
      return base;
    }

    function updateActionReadiness() {
      const available = getAvailableActionsForTarget();
      const chosen = actionSelect.value;
      if (!selectedTarget) {
        runActionBtn.disabled = true;
        actionStatus.textContent = "Pilih komponen pada gambar atau daftar untuk memuat tindakannya.";
        return;
      }
      if (!available.length) {
        runActionBtn.disabled = true;
        actionStatus.textContent = "Tidak ada tindakan untuk komponen ini pada challenge yang sedang dipilih.";
        return;
      }
      if (!chosen || !available.includes(chosen)) {
        runActionBtn.disabled = true;
        actionStatus.textContent =
          selectedTarget.id === "monitor" &&
          session.state.operational.boot !== "success"
            ? "Windows belum dapat dibuka. Pulihkan masalah dan pastikan boot berhasil terlebih dahulu."
            : "Belum ada tindakan dipilih.";
        return;
      }
      runActionBtn.disabled = phase !== "active";
      if (caseDef.displayId === "PRAC-01") {
        const guard = Engine.evaluateHardwareGuard(caseDef, session.state, chosen);
        actionStatus.textContent =
          guard.status === "allowed"
            ? "Prasyarat terpenuhi. Tindakan dapat dilakukan."
            : guard.status === "blocked_unsafe"
              ? "Tindakan tidak aman dan akan diblokir jika diajukan."
              : "Prasyarat belum terpenuhi. Tindakan tidak dapat dilakukan.";
      } else {
        actionStatus.textContent = "Tindakan akan diperiksa prasyaratnya oleh engine saat dijalankan.";
      }
    }

    function populateActionSelect() {
      actionSelect.replaceChildren();
      const available = getAvailableActionsForTarget();
      const defaultOpt = document.createElement("option");
      defaultOpt.value = "";
      defaultOpt.textContent = selectedTarget
        ? available.length
          ? "-- Pilih tindakan --"
          : "Tidak ada tindakan tersedia untuk komponen ini"
        : "Pilih komponen pada gambar atau daftar terlebih dahulu";
      actionSelect.append(defaultOpt);

      for (const actionId of available) {
        const opt = document.createElement("option");
        opt.value = actionId;
        opt.textContent = ACTION_META[actionId]?.label || actionId;
        actionSelect.append(opt);
      }

      actionSelect.disabled = phase !== "active" || available.length === 0;
      selectedLabel.textContent = selectedTarget?.label ?? "Belum ada komponen yang dipilih.";
      selectedLabel.classList.toggle("is-empty", !selectedTarget);
      updateActionReadiness();
    }

    function populateDiagnosisSelect() {
      diagnosisSelect.replaceChildren();
      const blank = document.createElement("option");
      blank.value = "";
      blank.textContent = "-- Pilih diagnosis --";
      diagnosisSelect.append(blank);
      for (const opt of caseDef.learning.diagnosisOptions) {
        const el = document.createElement("option");
        el.value = opt.id;
        el.textContent = opt.label;
        diagnosisSelect.append(el);
      }
      diagnosisSelect.value = "";
      submitDiagnosisBtn.disabled = true;
    }

    function getInvestigationBlockers() {
      const blockers = (activeChallenge.requiredEvidence || [])
        .filter((actionId) => !session.evidence.some((evidence) => evidence.actionId === actionId))
        .map((actionId) => ACTION_META[actionId]?.label || actionId);
      const biosTabNames = {
        main: "BIOS Main",
        boot: "BIOS Boot",
        cpu_configuration: "BIOS CPU Configuration",
        advanced: "BIOS Advanced"
      };
      for (const tab of activeChallenge.requiredBiosTabs || []) {
        if (!visitedBiosTabs.has(tab)) blockers.push(biosTabNames[tab] || `BIOS ${tab}`);
      }
      if (activeChallenge.requiresNetworkConnections && !visitedNetworkConnections) {
        blockers.push("Network Connections");
      }
      if (activeChallenge.requiresEthernetDetails && !visitedEthernetDetails) {
        blockers.push("detail status adapter Ethernet");
      }
      if (activeChallenge.requiresTaskManager && !visitedTaskManager) {
        blockers.push("Task Manager");
      }
      if (activeChallenge.requiresDeviceManager && !visitedDeviceManager) {
        blockers.push("Device Manager");
      }
      if (activeChallenge.requiresDevicesPrinters && !visitedDevicesPrinters) {
        blockers.push("Devices and Printers");
      }
      return blockers;
    }

    function areChallengeInvestigationsComplete() {
      return getInvestigationBlockers().length === 0;
    }

    function updateDiagnosisReadiness() {
      const blockers = getInvestigationBlockers();
      submitDiagnosisBtn.disabled = phase !== "active" || !diagnosisSelect.value;
      investigationStatus.textContent = blockers.length
        ? `Bukti/aktivitas challenge belum lengkap (${blockers.length} item tersisa). Diagnosis tetap dapat diajukan; kumpulkan bukti untuk menuntaskan challenge.`
        : "Bukti investigasi minimum lengkap. Diagnosis dapat diajukan.";
      if (!diagnosisSubmitted) {
        diagnosisStatus.textContent = blockers.length
          ? "Diagnosis dapat diajukan sekarang; kumpulkan bukti challenge untuk menuntaskannya."
          : "Pilih diagnosis yang sesuai.";
      }
    }

    function isChallengeComplete() {
      if (!areChallengeInvestigationsComplete()) return false;
      if (activeChallenge.requiresNetworkVerification && !networkVerificationPassed) return false;
      if (activeChallenge.completion === "windows-install") {
        return (
          repairStarted &&
          lastDiagnosisFeedback?.correct === true &&
          installerStep === getInstallSteps().length &&
          Engine.checkSuccessCriteria(caseDef, session) &&
          Engine.isVerificationValid(caseDef, session)
        );
      }
      return (
        repairStarted &&
        Engine.checkSuccessCriteria(caseDef, session) &&
        Engine.isVerificationValid(caseDef, session) &&
        lastDiagnosisFeedback?.correct === true
      );
    }

    function saveCompletedChallenges() {
      try {
        window.localStorage.setItem(COMPLETED_CHALLENGES_KEY, JSON.stringify([...completedChallenges]));
      } catch (error) {
        console.error("Progres challenge tidak dapat disimpan.", error);
      }
    }

    function renderChallengePicker() {
      if (isChallengeComplete() && !completedChallenges.has(activeChallengeId)) {
        completedChallenges.add(activeChallengeId);
        saveCompletedChallenges();
      }
      challengeProgressEl.textContent = `${completedChallenges.size}/${CHALLENGES.length} challenge selesai`;
      for (const button of page.querySelectorAll("[data-pcs-select-challenge]")) {
        const selected = button.dataset.pcsSelectChallenge === activeChallengeId;
        const completed = completedChallenges.has(button.dataset.pcsSelectChallenge);
        const status = button.querySelector("[data-challenge-status]");
        button.classList.toggle("is-active", selected);
        button.classList.toggle("is-complete", completed);
        button.setAttribute("aria-pressed", String(selected));
        if (status) status.textContent = completed ? "Selesai" : selected ? "Sedang dipilih" : "Belum selesai";
      }
    }

    function renderWindowsInstaller() {
      installerPanel.hidden = activeChallenge.completion !== "windows-install" || phase !== "active";
      installerSelect.replaceChildren();
      const steps = getInstallSteps();
      const missingEvidence = (activeChallenge.requiredEvidence || []).filter(
        (actionId) => !session.evidence.some((evidence) => evidence.actionId === actionId)
      );
      if (installerStep >= steps.length) {
        installerStepLabel.textContent = "Instalasi / Konfigurasi selesai — verifikasi boot";
        installerContext.textContent = "Langkah selesai. Jalankan restart/verifikasi boot untuk memastikan sistem berakhir di desktop Windows.";
        installerStatus.textContent = "Konfigurasi Windows selesai diterapkan. Lakukan verifikasi boot pada Panel Kontrol.";
        installerSelect.disabled = true;
        installerNextBtn.disabled = true;
        return;
      }
      const step = steps[installerStep];
      installerStepLabel.textContent = `Langkah ${installerStep + 1} dari ${steps.length}: ${step.label}`;
      installerContext.textContent = step.context;
      const placeholder = document.createElement("option");
      placeholder.value = "";
      placeholder.textContent = "-- Pilih tindakan --";
      installerSelect.append(placeholder);
      for (const [value, label] of step.options) {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = label;
        installerSelect.append(option);
      }
      installerSelect.disabled = false;
      installerSelect.value = "";
      installerNextBtn.disabled = true;
      installerStatus.textContent = missingEvidence.length
        ? `Sebelum Setup, periksa: ${missingEvidence.map((id) => ACTION_META[id]?.label || id).join(", ")}.`
        : installerFeedback || "Ikuti langkah Setup berurutan; setiap pilihan yang salah akan mengurangi poin.";
    }

    function syncCaseMetadata() {
      for (const desc of page.querySelectorAll("[data-pcs-case-description]")) {
        desc.hidden = desc.dataset.pcsCaseDescription !== activeCaseId;
      }
      caseTitleEl.textContent = caseDef.summaryTitle;
      challengeObjectiveEl.textContent = activeChallenge.objective;
      displayIdEl.textContent = `${activeChallenge.id} · ${caseDef.displayId}`;
      renderChallengePicker();
      renderWindowsInstaller();
    }

    function renderFinishSummary() {
      const recovered = Engine.checkSuccessCriteria(caseDef, session);
      const verified = Engine.isVerificationValid(caseDef, session);
      const diagOk = lastDiagnosisFeedback?.correct === true;
      const tuntas = isChallengeComplete();
      const partial = recovered || verified || lastDiagnosisFeedback !== null || session.evidence.length > 0 ||
        visitedBiosTabs.size > 0 || visitedNetworkConnections || visitedEthernetDetails;

      practiceResultEl.replaceChildren();
      const h2 = document.createElement("h2");
      h2.textContent = "Feedback dan Pembahasan Akhir";
      practiceResultEl.append(h2);

      const addField = (label, text) => {
        const p = document.createElement("p");
        const strong = document.createElement("strong");
        strong.textContent = `${label}: `;
        p.append(strong, document.createTextNode(text));
        practiceResultEl.append(p);
      };

      addField("Challenge", `${activeChallenge.id} — ${activeChallenge.title}`);
      addField("Tujuan", tuntas ? "Tercapai." : "Belum tercapai; periksa tujuan challenge dan log aktivitas.");
      addField("Skor akhir", `${score}/100 poin`);
      if (activeChallenge.completion === "windows-install") {
        addField(
          "Simulasi instalasi",
          tuntas
            ? "Windows berhasil diinstal dan boot telah diverifikasi."
            : `Selesai ${installerStep} dari ${getInstallSteps().length} langkah instalasi; restart dan verifikasi boot juga diperlukan.`
        );
        addField("Catatan", "Ini adalah simulasi pembelajaran Windows Setup; tidak mengubah sistem operasi perangkat.");
        practiceResultEl.hidden = false;
        return;
      }

      addField(
        "Urutan troubleshooting",
        diagnosisSubmitted &&
        repairStarted &&
        orderViolations === 0 &&
        Engine.isVerificationValid(caseDef, session)
          ? "Diagnosis → tindakan/perbaikan → verifikasi telah dilakukan berurutan."
          : "Urutan belum lengkap atau belum sesuai; periksa Diagnostic Log untuk penalti."
      );

      if (caseDef.displayId === "PRAC-01") {
        addField(
          "Hasil latihan",
          tuntas
            ? "Tuntas: diagnosis, pemulihan PC, dan verifikasi terpenuhi."
            : partial
              ? "Sebagian tujuan latihan telah dikerjakan; tinjau bagian yang belum lengkap."
              : "Latihan berakhir sebelum tujuan troubleshooting terpenuhi."
        );
        addField(
          "Kondisi PC",
          recovered ? "PC telah pulih saat latihan diakhiri." : "PC belum pulih saat latihan diakhiri."
        );
        addField(
          "Diagnosis terakhir",
          lastDiagnosisFeedback
            ? lastDiagnosisFeedback.correct
              ? "Sesuai dengan kasus latihan."
              : "Belum sesuai dengan kasus latihan."
            : "Belum diajukan."
        );
        addField(
          "Verifikasi",
          verified
            ? "Verifikasi boot eksplisit berhasil dan masih valid."
            : "Belum berhasil atau tidak lagi valid pada keadaan akhir."
        );
        addField(
          "Keselamatan",
          session.unsafeAttempts
            ? `${session.unsafeAttempts} upaya tidak aman terblokir. Matikan PC dan cabut AC sebelum menangani komponen internal.`
            : "Tidak ada upaya tindakan tidak aman yang tercatat."
        );

        const h3 = document.createElement("h3");
        h3.textContent = "Bukti penting yang ditemukan";
        practiceResultEl.append(h3);

        const seenCodes = new Set(session.evidence.map((e) => e.observationCode));
        const keyCodes = caseDef.behavior.keyEvidenceCodes || [];
        const foundList = keyCodes
          .filter((code) => seenCodes.has(code))
          .map((code) => session.evidence.find((e) => e.observationCode === code)?.message ?? code);

        if (foundList.length) {
          const ul = document.createElement("ul");
          for (const msg of foundList) {
            const li = document.createElement("li");
            li.textContent = msg;
            ul.append(li);
          }
          practiceResultEl.append(ul);
        } else {
          addField("Evidence", "Belum ada observasi utama yang diperoleh melalui tindakan pemeriksaan.");
        }

        addField("Akar masalah", caseDef.learning.rootCause);
        addField("Contoh langkah aman", caseDef.learning.safeRepair);
        addField("Catatan", "Skor ini hanya untuk latihan Practice, bukan skor atau jawaban Class Quiz resmi.");
      } else {
        addField("Hasil latihan", tuntas ? "Tuntas" : partial ? "Parsial" : "Belum");
        addField("Kondisi PC", recovered ? "PC telah pulih." : "PC belum pulih.");
        addField(
          "Diagnosis terakhir",
          lastDiagnosisFeedback ? (diagOk ? "Sesuai dengan kasus." : "Belum sesuai.") : "Belum diajukan."
        );
        addField(
          "Verifikasi",
          verified ? "Berhasil dan masih valid." : "Belum berhasil atau sudah tidak valid."
        );
        addField("Keselamatan", `${session.unsafeAttempts} upaya tidak aman terblokir.`);
        addField("Akar masalah", caseDef.learning.rootCause);
        addField("Contoh langkah aman", caseDef.learning.safeRepair);
        addField("Catatan", "Skor ini hanya untuk latihan Practice, bukan skor atau jawaban Class Quiz resmi.");

        if (session.evidence.length) {
          const h3 = document.createElement("h3");
          h3.textContent = "Bukti penting yang ditemukan";
          const ul = document.createElement("ul");
          for (const ev of session.evidence) {
            const li = document.createElement("li");
            li.textContent = ev.message;
            ul.append(li);
          }
          practiceResultEl.append(h3, ul);
        }
      }

      practiceResultEl.hidden = false;
    }

    function render() {
      const s = session.state;
      const recovered = Engine.checkSuccessCriteria(caseDef, session);

      const challengeComplete = isChallengeComplete();
      stateBadgeEl.classList.toggle("is-recovered", challengeComplete);
      stateTextEl.textContent = challengeComplete
        ? "Status: Selesai!! Diagnosis, tindakan, dan verifikasi boot terpenuhi."
        : recovered
          ? "Status: Perbaikan memenuhi kriteria; diagnosis dan verifikasi boot tetap wajib."
          : "Status: Belum terselesaikan";

      if (!Engine.canAccessView(currentView, s)) {
        currentView = "exterior";
        s.ui.baseView = "exterior";
        selectedTarget = null;
        populateActionSelect();
      }

      for (const tabBtn of viewStage.querySelectorAll("[data-pcs-view-target]")) {
        const isCurrent = tabBtn.dataset.pcsViewTarget === currentView;
        tabBtn.classList.toggle("is-active", isCurrent);
        tabBtn.setAttribute("aria-pressed", String(isCurrent));
        if (tabBtn.dataset.pcsViewTarget === "interior") {
          tabBtn.classList.toggle("is-locked", !s.physical.caseOpen);
          tabBtn.setAttribute(
            "aria-label",
            s.physical.caseOpen ? "Interior, casing terbuka" : "Interior terkunci, casing tertutup"
          );
        }
      }

      const lockIcon = page.querySelector("[data-pcs-lock-icon]");
      if (lockIcon) lockIcon.hidden = s.physical.caseOpen;

      for (const panel of viewStage.querySelectorAll("[data-pcs-scene-panel]")) {
        panel.hidden = panel.dataset.pcsScenePanel !== currentView;
      }

      const disp = s.operational.display;
      const inBios = s.ui.subView === "bios";
      const inWindows = s.ui.subView === "windows";
      const hasMonitorInspection = session.evidence.some((evidence) => evidence.actionId === "inspect_monitor");
      const showStartupPreview =
        s.operational.power === "on" &&
        s.physical.videoCableConnected &&
        disp === "no_signal" &&
        !hasMonitorInspection;
      const desktopScreen = viewStage.querySelector('[data-pcs-exterior-screen="desktop"]');
      if (desktopScreen) {
        if (windowsWasOpened) desktopScreen.removeAttribute("filter");
        else desktopScreen.setAttribute("filter", "url(#pc-startup-blur)");
      }
      const noSignalDetail = viewStage.querySelector("[data-pcs-no-signal-detail]");
      if (noSignalDetail) {
        noSignalDetail.textContent = s.physical.videoCableConnected
          ? "PC menyala · sinyal belum ada"
          : "Periksa kabel video";
      }

      q("[data-pcs-bios-view]").hidden = !inBios;
      q("[data-pcs-windows-view]").hidden = !inWindows;
      q("[data-pcs-exterior-physical]").hidden = inBios || inWindows;

      if (inWindows) {
        const adapterOn = s.os.networkAdapterEnabled;
        const networkAudit = false;
        q("[data-pcs-windows-adapter-status]").textContent = adapterOn ? "Enabled" : "Disabled";
        q("[data-pcs-windows-adapter-toggle]").textContent = adapterOn ? "Disable" : "Enable";
        const isHostOnly = windowsOpenAdapter === "host_only";
        const ipv4Valid = s.os.ipv4Valid !== false;
        const ipv4Mode = s.os.ipv4Mode || "dhcp";
        q("[data-pcs-windows-ipv4]").textContent = isHostOnly
          ? "Local network only"
          : !adapterOn
            ? "No network access"
            : ipv4Valid
              ? `Internet (${ipv4Mode === "dhcp" ? "192.168.1.50 DHCP" : s.os.ipv4Address})`
              : `No Internet (${s.os.ipv4Address || "IPv4 salah"})`;
        q("[data-pcs-windows-ipv6]").textContent = "No network access";
        q("[data-pcs-windows-media-state]").textContent = isHostOnly || adapterOn ? "Enabled" : "Disabled";
        q("[data-pcs-windows-speed]").textContent = isHostOnly || adapterOn ? "100.0 Mbps (ilustrasi)" : "—";
        q("[data-pcs-windows-status-title]").textContent = isHostOnly ? "Ethernet 2 Status" : "Ethernet Status";
        q("[data-pcs-windows-primary-actions]").hidden = isHostOnly;

        const ipv4ConfigBox = q("[data-pcs-windows-ipv4-config]");
        ipv4ConfigBox.hidden = isHostOnly;
        if (!ipv4ConfigBox.hidden) {
          const modeSelect = q("[data-pcs-win-ipv4-mode]");
          if (document.activeElement !== modeSelect) modeSelect.value = ipv4Mode;
          const isStatic = modeSelect.value === "static";
          const addrInput = q("[data-pcs-win-ipv4-address]");
          const subInput = q("[data-pcs-win-ipv4-subnet]");
          const gwInput = q("[data-pcs-win-ipv4-gateway]");
          const dnsInput = q("[data-pcs-win-ipv4-dns]");
          if (document.activeElement !== addrInput) addrInput.value = s.os.ipv4Address || "192.168.1.50";
          if (document.activeElement !== subInput) subInput.value = s.os.ipv4Subnet || "255.255.255.0";
          if (document.activeElement !== gwInput) gwInput.value = s.os.ipv4Gateway || "192.168.1.1";
          if (document.activeElement !== dnsInput) dnsInput.value = s.os.ipv4Dns || "8.8.8.8";
          addrInput.disabled = !isStatic;
          subInput.disabled = !isStatic;
          gwInput.disabled = !isStatic;
          dnsInput.disabled = !isStatic;
        }

        // Devices and Printers rendering
        const spoolerRunning = s.os.printSpoolerRunning !== false;
        const printerOnline = s.os.printerOnline !== false;
        const queueCount = s.os.printerQueueCount ?? 0;
        const defaultPrinter = s.os.defaultPrinterId || "hp_laserjet";
        const spoolerStatusEl = q("[data-pcs-win-spooler-status]");
        spoolerStatusEl.textContent = spoolerRunning ? "Status: Running" : "Status: Stopped (Layanan berhenti)";
        spoolerStatusEl.classList.toggle("is-warning", !spoolerRunning);
        q("[data-pcs-win-hp-default]").hidden = defaultPrinter !== "hp_laserjet";
        q("[data-pcs-win-pdf-default]").hidden = defaultPrinter !== "microsoft_pdf";
        const hpStatusEl = q("[data-pcs-win-hp-status]");
        hpStatusEl.textContent = `${printerOnline ? "Ready" : "Offline / Paused"} · ${queueCount} document(s) in queue`;
        q("[data-pcs-win-hp-status]").classList.toggle("is-warning", !printerOnline || queueCount > 0);
        q("[data-pcs-win-toggle-printer-online]").textContent = printerOnline ? "Use Offline" : "Use Online";
        const queueListEl = q("[data-pcs-win-print-queue-list]");
        queueListEl.replaceChildren();
        if (queueCount === 0) {
          const emptyRow = document.createElement("div");
          emptyRow.className = "pcs-win-row";
          emptyRow.innerHTML = "<div><strong>Antrean cetak kosong</strong><small>Tidak ada dokumen yang menunggu.</small></div>";
          queueListEl.append(emptyRow);
        } else {
          const sampleJobs = [
            { name: "Laporan_Jaringan.pdf", state: printerOnline ? "Spooling" : "Error - Printer Offline" },
            { name: "Jadwal_Lab_Komputer.docx", state: s.os.printerQueuePaused ? "Paused" : "Waiting" },
            { name: "Topologi_LAN.png", state: "Pending" }
          ].slice(0, queueCount);
          for (const job of sampleJobs) {
            const row = document.createElement("div");
            row.className = "pcs-win-row";
            const info = document.createElement("div");
            const title = document.createElement("strong");
            title.textContent = job.name;
            const sub = document.createElement("small");
            sub.textContent = job.state;
            info.append(title, sub);
            const actions = document.createElement("div");
            actions.className = "pcs-win-row-actions";
            const cancelBtn = document.createElement("button");
            cancelBtn.type = "button";
            cancelBtn.className = "pcs-win-action-btn";
            cancelBtn.dataset.pcsWinCancelJob = job.name;
            cancelBtn.textContent = "Cancel";
            actions.append(cancelBtn);
            row.append(info, actions);
            queueListEl.append(row);
          }
        }
        q("[data-pcs-win-printer-message]").textContent = lastPrinterMessage;

        // VM Manager rendering
        const vtxEnabled = s.firmware.savedSettings.virtualizationEnabled !== false;
        const vmRunning = !!s.os.vmRunning && vtxEnabled;
        q("[data-pcs-win-vm-status]").textContent = vmRunning
          ? "Running · 2 vCPU · 2048 MB RAM"
          : "Powered Off · 2 vCPU · 2048 MB RAM";
        const vtxEl = q("[data-pcs-win-vtx-status]");
        vtxEl.textContent = vtxEnabled
          ? "Enabled in BIOS (VT-x / AMD-V Ready)"
          : "⚠ Disabled in BIOS (VT-x / AMD-V Unavailable)";
        vtxEl.classList.toggle("is-warning", !vtxEnabled);
        q("[data-pcs-win-start-vm]").disabled = vmRunning;
        q("[data-pcs-win-stop-vm]").disabled = !vmRunning;
        const windowsNote = q("[data-pcs-windows-host-note]");
        windowsNote.hidden = !isHostOnly && !networkAudit;
        windowsNote.textContent = networkAudit
          ? "Challenge ini hanya untuk audit status adapter; perubahan konfigurasi dan verifikasi koneksi tidak tersedia."
          : "Adapter VirtualBox Host-Only digunakan untuk jaringan virtual lokal. Pengaturannya tidak diperlukan untuk kasus ini.";
        q("[data-pcs-windows-verification-status]").textContent = isHostOnly
          ? "Adapter Host-Only digunakan untuk jaringan virtual lokal."
          : Engine.isVerificationValid(caseDef, session, "verify_network")
            ? "Koneksi berhasil diverifikasi."
            : "Koneksi belum diverifikasi.";
        for (const wp of page.querySelectorAll("[data-pcs-windows-page]")) {
          wp.hidden = wp.dataset.pcsWindowsPage !== s.ui.windowsPage;
        }
        q("[data-pcs-windows-status-window]").hidden =
          s.ui.windowsPage !== "network_connections" || windowsOpenAdapter === null;

        // Task Manager rendering
        const heavyRunning = !!s.os.problemAppRunning;
        const startupDisabled = !!s.os.problemStartupDisabled;
        const cpuLimit = s.firmware.savedSettings.activeProcessorCores === 1 ? "1 Core (Terbatas)" : `${s.physical.processorAvailableCores} Cores`;
        for (const tabBtn of page.querySelectorAll("[data-pcs-win-taskmgr-tab]")) {
          const active = tabBtn.dataset.pcsWinTaskmgrTab === taskManagerTab;
          tabBtn.classList.toggle("is-current", active);
          tabBtn.setAttribute("aria-pressed", String(active));
        }
        for (const panel of page.querySelectorAll("[data-pcs-win-taskmgr-panel]")) {
          panel.hidden = panel.dataset.pcsWinTaskmgrPanel !== taskManagerTab;
        }
        const heavyRow = q("[data-pcs-win-heavy-process-row]");
        heavyRow.hidden = !heavyRunning;
        q("[data-pcs-win-heavy-process-status]").textContent = heavyRunning ? "Not Responding · High CPU" : "Stopped";
        q("[data-pcs-win-heavy-process-cpu]").textContent = heavyRunning ? "CPU 94% · 2.4 GB" : "0%";
        q("[data-pcs-win-perf-cpu]").textContent = heavyRunning ? "99%" : "6%";
        q("[data-pcs-win-perf-cores]").textContent = cpuLimit;
        q("[data-pcs-win-perf-mem]").textContent = heavyRunning ? "6.8 / 8.0 GB" : "2.4 / 8.0 GB";
        q("[data-pcs-win-startup-status]").textContent = startupDisabled ? "Disabled" : "Enabled";
        q("[data-pcs-win-toggle-startup]").textContent = startupDisabled ? "Enable" : "Disable";

        // Device Manager rendering
        const gpuErr = s.os.displayDriverStatus === "error";
        q("[data-pcs-win-gpu-driver-name]").textContent = gpuErr
          ? "⚠ Microsoft Basic Display Adapter"
          : "NVIDIA GeForce Graphics";
        const gpuStatusEl = q("[data-pcs-win-gpu-driver-status]");
        gpuStatusEl.textContent = gpuErr
          ? "Driver bermasalah / generik (Code 43). Resolusi layar terbatas."
          : "This device is working properly.";
        gpuStatusEl.classList.toggle("is-warning", gpuErr);
        q("[data-pcs-win-update-driver]").disabled = !gpuErr;

        const netStatusEl = q("[data-pcs-win-net-driver-status]");
        netStatusEl.textContent = adapterOn ? "This device is working properly." : "⚠ Disabled by user.";
        netStatusEl.classList.toggle("is-warning", !adapterOn);

        const usbEnabled = s.firmware.savedSettings.usbControllerEnabled !== false;
        const usbStatusEl = q("[data-pcs-win-usb-driver-status]");
        usbStatusEl.textContent = usbEnabled ? "This device is working properly." : "⚠ USB Controller disabled in BIOS.";
        usbStatusEl.classList.toggle("is-warning", !usbEnabled);
      }

      if (inBios) {
        const draft = s.firmware.draftSettings;
        if (draft) {
          q("[data-pcs-bios-cores]").value = String(draft.activeProcessorCores);
          q("[data-pcs-bios-virtualization]").value = draft.virtualizationEnabled ? "enabled" : "disabled";
          q("[data-pcs-bios-turbo]").value = draft.turboBoostEnabled !== false ? "enabled" : "disabled";
          q("[data-pcs-bios-xmp]").value = draft.xmpProfile || "profile1";
          q("[data-pcs-bios-usb-controller]").value = draft.usbControllerEnabled !== false ? "enabled" : "disabled";
          q("[data-pcs-bios-legacy-usb]").value = draft.legacyUsbSupport !== false ? "enabled" : "disabled";
          q("[data-pcs-bios-sata-mode]").value = draft.sataMode || "ahci";
          q("[data-pcs-bios-fan-profile]").value = draft.fanProfile || "standard";
          q("[data-pcs-bios-boot]").value = draft.bootOption1;
          q("[data-pcs-bios-boot-mode]").value = draft.bootMode || "uefi";
          q("[data-pcs-bios-secure-boot]").value = draft.secureBootEnabled !== false ? "enabled" : "disabled";
          q("[data-pcs-bios-fast-boot]").value = draft.fastBootEnabled !== false ? "enabled" : "disabled";
          q("[data-pcs-bios-mode]").textContent = draft.bootMode === "legacy_csm" ? "Legacy / CSM" : "UEFI";
          q("[data-pcs-bios-memory-speed]").textContent =
            (draft.xmpProfile || "profile1") === "profile1" ? "DDR4-3200 (XMP)" : "DDR4-2133 (Default)";
          q("[data-pcs-bios-usb-summary]").textContent =
            draft.usbControllerEnabled !== false ? "Enabled" : "Disabled";
        }
        q('[data-pcs-bios-exit="save"]').disabled = false;
        q("[data-pcs-bios-readonly-note]").hidden = true;
        q("[data-pcs-bios-processor]").textContent = `${s.physical.processorAvailableCores} Cores`;
        q("[data-pcs-bios-storage]").textContent = s.physical.ssdInstalled ? "SSD Detected" : "SSD Not Detected";
        const cpuCoolerOk = s.physical.cpuCoolerInstalled !== false && s.physical.cpuCoolerSeated !== false;
        q("[data-pcs-bios-cpu-temp]").textContent = cpuCoolerOk ? "42°C (Normal)" : "94°C (Overheating)";
        for (const bt of page.querySelectorAll("[data-pcs-bios-tab-target]")) {
          const cur = bt.dataset.pcsBiosTabTarget === s.ui.biosTab;
          bt.classList.toggle("is-current", cur);
          bt.setAttribute("aria-pressed", String(cur));
        }
        for (const bp of page.querySelectorAll("[data-pcs-bios-page]")) {
          bp.hidden = bp.dataset.pcsBiosPage !== s.ui.biosTab;
        }
      }

      const screenKey = disp === "bios" ? "inactive" : showStartupPreview ? "desktop" : disp;
      for (const screenLayer of viewStage.querySelectorAll("[data-pcs-exterior-screen]")) {
        screenLayer.toggleAttribute("hidden", screenLayer.dataset.pcsExteriorScreen !== screenKey);
      }
      const isPowerOn = s.operational.power === "on";
      const ledLayer = viewStage.querySelector("[data-pcs-exterior-led]");
      if (ledLayer) {
        ledLayer.hidden = false;
        ledLayer.classList.toggle("is-on", isPowerOn);
        ledLayer.classList.toggle("is-off", !isPowerOn);
      }
      const powerChip = viewStage.querySelector("[data-pcs-power-chip]");
      if (powerChip) {
        powerChip.textContent = isPowerOn ? "Power: On" : "Power: Off";
        powerChip.classList.toggle("chip-on", isPowerOn);
        powerChip.classList.toggle("chip-off", !isPowerOn);
      }
      const demoPowerBtn = viewStage.querySelector("[data-pcs-demo-power]");
      if (demoPowerBtn) {
        const powerLabel = isPowerOn ? "Matikan PC" : "Nyalakan PC";
        demoPowerBtn.setAttribute("aria-label", powerLabel);
        demoPowerBtn.title = powerLabel;
      }

      for (const openImg of viewStage.querySelectorAll("[data-pcs-exterior-case-open]")) {
        openImg.hidden = !s.physical.caseOpen;
      }

      const summaryEl = page.querySelector("[data-pcs-demo-summary]");
      if (summaryEl) {
        summaryEl.textContent = `PC ${s.operational.power.toUpperCase()} · ${
          s.physical.acConnected ? "AC terhubung" : "AC terputus"
        } · ${s.physical.caseOpen ? "Casing terbuka" : "Casing tertutup"}`;
      }

      for (const el of viewStage.querySelectorAll("[data-pcs-casing-status]")) {
        el.textContent = s.physical.caseOpen ? "Terbuka" : "Tertutup";
      }
      for (const el of viewStage.querySelectorAll("[data-pcs-ac-status]")) {
        el.textContent = s.physical.acConnected ? "Terhubung" : "Tidak Terhubung";
      }
      for (const el of viewStage.querySelectorAll("[data-pcs-monitor-status]")) {
        el.textContent =
          showStartupPreview
            ? "Windows buram · belum dibuka"
            : disp === "desktop"
            ? windowsWasOpened
              ? "Menampilkan Desktop Windows"
              : "Windows buram · belum dibuka"
            : disp === "inactive"
              ? "Tidak aktif"
              : disp === "boot_error"
                ? "Menampilkan Boot Error"
                : disp === "bios"
                  ? "BIOS Setup"
                  : "Menampilkan No Signal";
      }

      for (const ctrl of page.querySelectorAll("[data-pcs-preview-control]")) {
        const type = ctrl.dataset.pcsPreviewControl;
        const labelNode = ctrl.querySelector("[data-pcs-control-label]");
        if (type === "power" && labelNode) {
          labelNode.textContent = s.operational.power === "on" ? "Matikan PC" : "Nyalakan PC";
        } else if (type === "ac" && labelNode) {
          labelNode.textContent = s.physical.acConnected ? "Cabut AC" : "Hubungkan AC";
        } else if (type === "case") {
          ctrl.title = s.physical.caseOpen ? "Tutup Casing" : "Buka Casing";
          if (labelNode) labelNode.textContent = s.physical.caseOpen ? "Tutup Casing" : "Buka Casing";
        } else if (type === "verify" && labelNode) {
          labelNode.textContent = "Verifikasi Boot";
        }

        if (type === "verify") {
          ctrl.disabled = inBios;
        } else if (type !== "reset") {
          ctrl.disabled = inBios || inWindows;
        }
      }
      for (const powerControl of page.querySelectorAll("[data-pcs-demo-power]")) {
        powerControl.disabled = false;
      }

      for (const tabBtn of viewStage.querySelectorAll("[data-pcs-view-target]")) {
        tabBtn.disabled = inBios || inWindows;
      }

      for (const hs of page.querySelectorAll("[data-exterior-hotspot], [data-interior-hotspot], [data-rear-hotspot]")) {
        const hsId = hs.dataset.exteriorHotspot || hs.dataset.interiorHotspot || hs.dataset.rearHotspot;
        const isSelected = Boolean(selectedTarget && hsId === selectedTarget.id);
        hs.classList.toggle("is-selected", isSelected);
        hs.setAttribute("aria-pressed", String(isSelected));
      }

      viewStage.inert = phase !== "active";
      actionPanel.inert = phase !== "active";

      startBtn.hidden = phase !== "ready";
      hintBtn.hidden = phase !== "active" || revealedHintCount >= caseDef.learning.hints.length;
      finishBtn.hidden = phase !== "active";
      restartBtn.hidden = phase !== "finished";
      hintBtn.textContent = `Buka Hint ${revealedHintCount + 1}`;

      practiceStatus.textContent =
        phase === "ready"
          ? "Latihan belum dimulai."
          : phase === "active"
            ? "Latihan berlangsung."
            : "Latihan telah diakhiri.";

      practiceNote.textContent =
        phase === "ready"
          ? "Mulai latihan untuk menggunakan simulator. Tidak memerlukan identitas."
          : phase === "active"
            ? "Periksa komponen secara bebas; hint bersifat opsional. Akhiri latihan untuk melihat pembahasan."
            : "Baca pembahasan di bawah Diagnostic Log, atau pilih Ulangi Latihan.";

      hintPanel.hidden = phase !== "active" && revealedHintCount === 0;
      hintList.replaceChildren();
      for (let idx = 0; idx < revealedHintCount; idx++) {
        const li = document.createElement("li");
        li.textContent = `Hint ${idx + 1}: ${caseDef.learning.hints[idx]}`;
        hintList.append(li);
      }

      learningDiagnosisEl.hidden = lastDiagnosisFeedback === null;
      learningDiagnosisEl.textContent = lastDiagnosisFeedback?.message ?? "";

      if (phase !== "finished") {
        practiceResultEl.hidden = true;
      }

      updateActionReadiness();
      updateDiagnosisReadiness();
      renderLog();
      renderChallengePicker();
      renderWindowsInstaller();
    }

    function switchBaseView(viewId) {
      if (session.state.ui.subView !== "none") {
        accessMessageEl.textContent =
          session.state.ui.subView === "bios"
            ? "Simpan atau batalkan pengaturan BIOS sebelum berpindah tampilan."
            : "Gunakan Log Off (kembali ke Eksterior) sebelum berpindah tampilan.";
        return false;
      }
      if (!Engine.canAccessView(viewId, session.state)) {
        accessMessageEl.textContent = Engine.getAccessLockMessage(session.state) ?? "Tampilan tidak dapat diakses.";
        return false;
      }
      session.state.ui.baseView = viewId;
      currentView = viewId;
      selectedTarget = null;
      populateActionSelect();
      render();
      return true;
    }

    function runFirmware(payload, label) {
      if (phase !== "active") return;
      if (!isChallengeActionAllowed(payload.type)) {
        rejectChallengeAction(label);
        return;
      }
      const res = Engine.executeFirmwareAction(caseDef, session, payload);
      session = res.session;
      if (res.status !== "blocked" && payload.type === "enter_bios") {
        visitedBiosTabs.add("main");
      } else if (res.status !== "blocked" && payload.type === "bios_select_tab") {
        visitedBiosTabs.add(payload.tab);
      }
      if (payload.type.startsWith("bios_set_")) {
        recordRepairAction(payload.type, res.status, label, payload);
      }
      accessMessageEl.textContent = res.message;
      actionStatus.textContent = res.message;
      appendLog(res.status === "blocked" ? "ditolak" : "BIOS", `${label}: ${res.message}`);
      if (
        session.state.ui.subView === "bios" ||
        payload.type === "enter_bios" ||
        payload.type === "bios_save_exit" ||
        payload.type === "bios_discard_exit"
      ) {
        currentView = "exterior";
        session.state.ui.baseView = "exterior";
        selectedTarget = null;
        populateActionSelect();
      }
      render();
    }

    function runWindows(payload, label) {
      if (phase !== "active") return;
      if (!isChallengeActionAllowed(payload.type)) {
        rejectChallengeAction(label);
        return;
      }
      const res = Engine.executeWindowsAction(caseDef, session, payload);
      session = res.session;
      if (payload.type === "open_windows" && res.status === "navigated") {
        windowsWasOpened = true;
      }
      if (
        res.status === "navigated" &&
        payload.type === "windows_open_page" &&
        payload.page === "network_connections"
      ) {
        visitedNetworkConnections = true;
      }
      if (
        res.status === "navigated" &&
        payload.type === "windows_open_page" &&
        payload.page === "task_manager"
      ) {
        visitedTaskManager = true;
      }
      if (
        res.status === "navigated" &&
        payload.type === "windows_open_page" &&
        payload.page === "device_manager"
      ) {
        visitedDeviceManager = true;
      }
      if (
        res.status === "navigated" &&
        payload.type === "windows_open_page" &&
        payload.page === "devices_printers"
      ) {
        visitedDevicesPrinters = true;
      }
      if (payload.type === "windows_set_network_adapter" || payload.type === "windows_configure_ipv4") {
        networkVerificationPassed = false;
        recordRepairAction(payload.type, res.status, label, payload);
      } else if (
        [
          "windows_end_task",
          "windows_toggle_startup_app",
          "windows_update_driver",
          "windows_restart_spooler",
          "windows_clear_print_queue",
          "windows_set_default_printer",
          "windows_print_test_page"
        ].includes(payload.type)
      ) {
        if (payload.type.startsWith("windows_") && session.state.ui.windowsPage === "devices_printers") {
          lastPrinterMessage = res.message;
        }
        recordRepairAction(payload.type, res.status, label, payload);
      } else if (payload.type === "verify_network") {
        networkVerificationPassed = res.status === "verified";
        recordVerification(res.status, label);
      }
      if (
        payload.type === "windows_open_page" ||
        payload.type === "windows_logoff_view" ||
        payload.type === "open_windows"
      ) {
        windowsOpenAdapter = null;
      }
      accessMessageEl.textContent = res.message;
      actionStatus.textContent = res.message;
      const kind =
        res.status === "blocked"
          ? "ditolak"
          : res.status === "verified" || res.status === "verification_failed"
            ? "verifikasi"
            : "Windows";
      appendLog(kind, `${label}: ${res.message}`);
      if (payload.type === "open_windows" || payload.type === "windows_logoff_view") {
        currentView = "exterior";
        session.state.ui.baseView = "exterior";
        selectedTarget = null;
        populateActionSelect();
      }
      render();
    }

    function runAction(actionId, fromQuickControl = false) {
      if (phase !== "active") return;
      if (!isChallengeActionAllowed(actionId)) {
        rejectChallengeAction(ACTION_META[actionId]?.label || actionId);
        return;
      }

      if (actionId === "enter_bios") {
        runFirmware({ type: "enter_bios" }, "Masuk BIOS");
        return;
      }
      if (actionId === "open_windows") {
        runWindows({ type: "open_windows" }, "Masuk Windows");
        return;
      }
      if (actionId === "verify_network") {
        runWindows({ type: "verify_network" }, "Verifikasi Koneksi");
        return;
      }

      const meta = ACTION_META[actionId];
      if (!meta) return;

      if (fromQuickControl && QUICK_CONTROL_IDS.has(actionId)) {
        const previousView = currentView;
        if (meta.viewId !== currentView) {
          session.state.ui.baseView = meta.viewId;
          currentView = meta.viewId;
        }
        const res = Engine.executeHardwareAction(caseDef, session, actionId);
        session = res.session;
        if (actionId === "verify_boot") {
          recordVerification(res.status, meta.label);
        } else if (isRepairAction(actionId)) {
          recordRepairAction(actionId, res.status, meta.label);
        } else {
          recordUnsafeAction(res.status, meta.label);
        }

        const targetView = actionId === "verify_boot" ? "exterior" : previousView;
        const resolvedView = Engine.canAccessView(targetView, session.state) ? targetView : "exterior";
        currentView = resolvedView;
        session.state.ui.baseView = resolvedView;
        if (currentView !== previousView) {
          selectedTarget = null;
          populateActionSelect();
        } else if (actionId === "power_on" && selectedTarget?.id === "monitor") {
          populateActionSelect();
        }

        const kind =
          res.status === "observed"
            ? "observasi"
            : res.status === "verified" || res.status === "verification_failed"
              ? "verifikasi"
              : res.status === "warning"
                ? "peringatan"
                : res.status.startsWith("blocked")
                  ? "ditolak"
                  : "tindakan";

        appendLog(kind, actionId === "verify_boot" && caseDef.displayId === "PRAC-01" ? res.message : `${meta.label}: ${res.message}`);
        accessMessageEl.textContent = res.message;
        actionStatus.textContent =
          res.status === "blocked_unsafe"
            ? "Tindakan tidak aman dan diblokir. Cek alasannya di panel Status Perubahan Kondisi PC."
            : res.status === "blocked"
              ? "Tindakan ditolak. Cek alasannya di panel Status Perubahan Kondisi PC."
              : actionId === "verify_boot"
                ? res.message
                : "Tindakan berhasil dilakukan. Cek hasil tindakan di panel Status Perubahan Kondisi PC.";
        render();
        return;
      }

      if (meta.viewId !== currentView) {
        switchBaseView(meta.viewId);
      }

      const res = Engine.executeHardwareAction(caseDef, session, actionId);
      session = res.session;
      if (actionId === "verify_boot") {
        recordVerification(res.status, meta.label);
      } else if (isRepairAction(actionId)) {
        recordRepairAction(actionId, res.status, meta.label);
      } else {
        recordUnsafeAction(res.status, meta.label);
      }
      const kind =
        res.status === "observed"
          ? "observasi"
          : res.status === "verified" || res.status === "verification_failed"
            ? "verifikasi"
            : res.status === "warning"
              ? "peringatan"
              : res.status.startsWith("blocked")
                ? "ditolak"
                : "tindakan";

      appendLog(kind, `${meta.label}: ${res.message}`);
      accessMessageEl.textContent = res.message;
      actionStatus.textContent = res.message;
      render();
    }

    function resetCurrentCase() {
      caseDef = CASES[activeCaseId];
      session = Engine.createSession(caseDef);
      phase = "ready";
      currentView = "exterior";
      selectedTarget = null;
      windowsOpenAdapter = null;
      windowsWasOpened = false;
      revealedHintCount = 0;
      score = 100;
      diagnosisSubmitted = false;
      submittedDiagnosisId = null;
      repairStarted = false;
      verificationAttempted = false;
      orderViolations = 0;
      visitedBiosTabs = new Set();
      visitedNetworkConnections = false;
      visitedEthernetDetails = false;
      networkVerificationPassed = false;
      visitedTaskManager = false;
      visitedDeviceManager = false;
      visitedDevicesPrinters = false;
      lastPrinterMessage = "Periksa status Print Spooler, printer default, dan antrean cetak.";
      taskManagerTab = "processes";
      installerStep = 0;
      installerFeedback = "";
      diagnosisAttempts = 0;
      lastDiagnosisFeedback = null;
      displayLog = [];

      Scenes.resetSceneDetailLabels();
      syncCaseMetadata();
      populateDiagnosisSelect();
      diagnosisStatus.textContent = "Belum ada diagnosis diajukan.";
      renderScore();
      accessMessageEl.textContent = caseDef.resetStatusText;
      populateActionSelect();
      render();
    }

    function confirmAndReset() {
      const dirty = displayLog.length > 0 || revealedHintCount > 0 || phase === "finished";
      if (!dirty || window.confirm("Ulangi latihan? Seluruh tindakan, diagnosis, hint, dan feedback akan dihapus.")) {
        resetCurrentCase();
      }
    }

    // Challenge picker buttons
    for (const pickerBtn of page.querySelectorAll("[data-pcs-select-challenge]")) {
      pickerBtn.addEventListener("click", () => {
        const nextChallenge = CHALLENGE_BY_ID[pickerBtn.dataset.pcsSelectChallenge];
        if (!nextChallenge || nextChallenge.id === activeChallengeId) return;
        const inProgress = phase !== "ready";
        if (
          inProgress &&
          !window.confirm("Beralih challenge? Progres tindakan, diagnosis, hint, dan log saat ini akan direset.")
        ) {
          return;
        }
        activeChallengeId = nextChallenge.id;
        activeChallenge = nextChallenge;
        activeCaseId = nextChallenge.caseId;
        try {
          const url = new URL(window.location.href);
          url.searchParams.set("challenge", activeChallengeId);
          url.searchParams.set("practice", activeCaseId);
          window.history.replaceState(window.history.state, "", url.href);
        } catch {
          // Ignore on restricted file:// environments if replaceState rejects
        }
        resetCurrentCase();
      });
    }

    // Practice lifecycle buttons
    startBtn.addEventListener("click", () => {
      phase = "active";
      accessMessageEl.textContent =
        Engine.getAccessLockMessage(session.state) ?? "Latihan dimulai. Silakan periksa PC.";
      populateActionSelect();
      render();
    });

    hintBtn.addEventListener("click", () => {
      if (phase !== "active" || revealedHintCount >= caseDef.learning.hints.length) return;
      revealedHintCount += 1;
      render();
    });

    finishBtn.addEventListener("click", () => {
      if (phase !== "active") return;
      if (
        !isChallengeComplete() &&
        !window.confirm("Tujuan challenge belum lengkap. Tetap akhiri dan lihat pembahasan?")
      ) {
        return;
      }
      phase = "finished";
      render();
      renderFinishSummary();
      practiceResultEl.focus();
    });

    restartBtn.addEventListener("click", confirmAndReset);

    installerSelect.addEventListener("change", () => {
      installerFeedback = "";
      const missingEvidence = (activeChallenge.requiredEvidence || []).some(
        (actionId) => !session.evidence.some((evidence) => evidence.actionId === actionId)
      );
      installerNextBtn.disabled = !installerSelect.value || missingEvidence;
    });
    installerNextBtn.addEventListener("click", () => {
      const steps = getInstallSteps();
      if (phase !== "active" || installerStep >= steps.length) return;
      const missingEvidence = (activeChallenge.requiredEvidence || []).some(
        (actionId) => !session.evidence.some((evidence) => evidence.actionId === actionId)
      );
      if (missingEvidence) {
        installerStatus.textContent = "Periksa monitor dan catat pesan boot sebelum memulai Windows Setup.";
        return;
      }
      if (!diagnosisSubmitted) {
        applyOrderPenalty("Langkah instalasi dilakukan sebelum diagnosis");
        installerStatus.textContent = "Ajukan diagnosis sebelum memulai langkah instalasi Windows.";
        render();
        return;
      }
      if (lastDiagnosisFeedback?.correct !== true) {
        installerStatus.textContent = "Diagnosis harus benar sebelum instalasi dapat dilanjutkan.";
        return;
      }
      if (verificationAttempted) {
        applyOrderPenalty("Langkah instalasi dilakukan setelah verifikasi boot");
        installerStatus.textContent = "Verifikasi boot sudah dilakukan. Mulai ulang latihan untuk mengulang instalasi.";
        render();
        return;
      }
      const step = steps[installerStep];
      if (installerSelect.value !== step.answer) {
        applyPenalty(SCORE_PENALTIES.incorrectAction, `Langkah instalasi Windows tidak tepat: ${step.label}`);
        installerFeedback = "Pilihan belum tepat. Tinjau kembali konteks langkah dan pilih opsi yang sesuai.";
        appendLog("challenge", `Pilihan tidak tepat pada langkah: ${step.label}`);
      } else {
        installerStep += 1;
        repairStarted = true;
        installerFeedback = `Langkah selesai: ${step.label}.`;
        if (installerStep === steps.length) {
          session.state.os.installed = true;
          session.state.firmware.savedSettings.bootOption1 = "windows_boot_manager";
          session.stateRevision += 1;
          session.verification = { valid: false, actionId: null, verifiedAtRevision: null };
        }
        installerStatus.textContent = `Langkah "${step.label}" berhasil.`;
        appendLog("challenge", `Langkah instalasi berhasil: ${step.label}`);
      }
      render();
    });

    // View tabs
    for (const tabBtn of viewStage.querySelectorAll("[data-pcs-view-target]")) {
      tabBtn.addEventListener("click", () => {
        if (phase !== "active") return;
        switchBaseView(tabBtn.dataset.pcsViewTarget);
      });
    }

    // Component action select & execute
    actionSelect.addEventListener("change", updateActionReadiness);
    runActionBtn.addEventListener("click", () => {
      if (phase !== "active") return;
      if (getAvailableActionsForTarget().includes(actionSelect.value)) {
        runAction(actionSelect.value, false);
      }
    });

    // Diagnosis select & submit
    diagnosisSelect.addEventListener("change", () => {
      updateDiagnosisReadiness();
    });
    submitDiagnosisBtn.addEventListener("click", () => {
      if (phase !== "active" || !diagnosisSelect.value) return;
      diagnosisAttempts += 1;
      const selectedDiagnosisId = diagnosisSelect.value;
      const isCorrect = selectedDiagnosisId === caseDef.learning.diagnosisMatch;
      submittedDiagnosisId = selectedDiagnosisId;
      if (repairStarted || verificationAttempted) {
        applyOrderPenalty("Diagnosis diajukan setelah tindakan perbaikan/verifikasi");
      }
      if (!isCorrect) {
        applyPenalty(SCORE_PENALTIES.incorrectDiagnosis, "Diagnosis yang diajukan tidak sesuai dengan kasus");
      }
      diagnosisSubmitted = true;
      lastDiagnosisFeedback = {
        selectedId: selectedDiagnosisId,
        correct: isCorrect,
        message: isCorrect
          ? caseDef.learning.correctDiagnosisFeedback
          : caseDef.learning.incorrectDiagnosisFeedback
      };
      const selectedText = diagnosisSelect.options[diagnosisSelect.selectedIndex]?.textContent ?? "";
      diagnosisStatus.textContent = `Diagnosis dicatat. Total pengajuan: ${diagnosisAttempts}.`;
      appendLog("diagnosis", `Diagnosis diajukan: ${selectedText}`);
      renderLog();
      render();
    });

    // Delegated clicks inside page (quick controls, power button, hotspots, BIOS, Windows)
    page.addEventListener("click", (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;

      // Windows adapter dialog open/close/actions
      const adapterOpenBtn = target.closest("[data-pcs-windows-adapter-open]");
      if (
        adapterOpenBtn &&
        session.state.ui.subView === "windows" &&
        session.state.ui.windowsPage === "network_connections"
      ) {
        const id = adapterOpenBtn.dataset.pcsWindowsAdapterOpen;
        if (id === "ethernet" || id === "host_only") {
          windowsOpenAdapter = id;
          if (id === "ethernet") visitedEthernetDetails = true;
          render();
          q("[data-pcs-windows-status-window] [data-pcs-windows-status-close]").focus();
        }
        return;
      }

      if (target.closest("[data-pcs-windows-status-close]") && windowsOpenAdapter !== null) {
        const prev = windowsOpenAdapter;
        windowsOpenAdapter = null;
        render();
        page.querySelector(`[data-pcs-windows-adapter-open="${prev}"]`)?.focus();
        return;
      }

      const winNavBtn = target.closest("[data-pcs-windows-nav]");
      if (winNavBtn && session.state.ui.subView === "windows") {
        const dest = winNavBtn.dataset.pcsWindowsNav;
        if (["desktop", "control_panel", "network_connections", "devices_printers", "task_manager", "device_manager", "vm_app", "cmd"].includes(dest)) {
          runWindows({ type: "windows_open_page", page: dest }, `Buka ${winNavBtn.textContent?.trim() || "Windows"}`);
        }
        return;
      }

      const taskmgrTabBtn = target.closest("[data-pcs-win-taskmgr-tab]");
      if (taskmgrTabBtn && session.state.ui.subView === "windows" && session.state.ui.windowsPage === "task_manager") {
        const nextTab = taskmgrTabBtn.dataset.pcsWinTaskmgrTab;
        if (["processes", "performance", "startup"].includes(nextTab)) {
          taskManagerTab = nextTab;
          render();
        }
        return;
      }

      if (target.closest("[data-pcs-win-end-task]") && session.state.ui.subView === "windows" && session.state.ui.windowsPage === "task_manager") {
        runWindows({ type: "windows_end_task" }, "End Task HeavyUpdater.exe");
        return;
      }

      if (target.closest("[data-pcs-win-toggle-startup]") && session.state.ui.subView === "windows" && session.state.ui.windowsPage === "task_manager") {
        runWindows({ type: "windows_toggle_startup_app" }, "Ubah Status Startup HeavyUpdater");
        return;
      }

      if (target.closest("[data-pcs-win-update-driver]") && session.state.ui.subView === "windows" && session.state.ui.windowsPage === "device_manager") {
        runWindows({ type: "windows_update_driver" }, "Update Display Driver");
        return;
      }

      if (target.closest("[data-pcs-win-restart-spooler]") && session.state.ui.subView === "windows" && session.state.ui.windowsPage === "devices_printers") {
        runWindows({ type: "windows_restart_spooler" }, "Restart Print Spooler");
        return;
      }

      if (target.closest("[data-pcs-win-clear-queue]") && session.state.ui.subView === "windows" && session.state.ui.windowsPage === "devices_printers") {
        runWindows({ type: "windows_clear_print_queue" }, "Clear & Resume Print Queue");
        return;
      }

      const defaultPrinterBtn = target.closest("[data-pcs-win-set-default-printer]");
      if (defaultPrinterBtn && session.state.ui.subView === "windows" && session.state.ui.windowsPage === "devices_printers") {
        runWindows(
          { type: "windows_set_default_printer", printerId: defaultPrinterBtn.dataset.pcsWinSetDefaultPrinter },
          "Set Default Printer"
        );
        return;
      }

      if (target.closest("[data-pcs-win-print-test]") && session.state.ui.subView === "windows" && session.state.ui.windowsPage === "devices_printers") {
        runWindows({ type: "windows_print_test_page" }, "Print Test Page");
        return;
      }

      if (target.closest("[data-pcs-win-toggle-printer-online]") && session.state.ui.subView === "windows" && session.state.ui.windowsPage === "devices_printers") {
        runWindows({ type: "windows_toggle_printer_online" }, "Ubah Status Online/Offline Printer");
        return;
      }

      const cancelJobBtn = target.closest("[data-pcs-win-cancel-job]");
      if (cancelJobBtn && session.state.ui.subView === "windows" && session.state.ui.windowsPage === "devices_printers") {
        runWindows({ type: "windows_cancel_print_job" }, `Cancel Print Job (${cancelJobBtn.dataset.pcsWinCancelJob})`);
        return;
      }

      if (target.closest("[data-pcs-win-start-vm]") && session.state.ui.subView === "windows" && session.state.ui.windowsPage === "vm_app") {
        runWindows({ type: "windows_start_vm" }, "Start VM (Ubuntu Server)");
        q("[data-pcs-win-vm-message]").textContent = accessMessageEl.textContent;
        return;
      }

      if (target.closest("[data-pcs-win-stop-vm]") && session.state.ui.subView === "windows" && session.state.ui.windowsPage === "vm_app") {
        runWindows({ type: "windows_stop_vm" }, "Stop VM (Ubuntu Server)");
        q("[data-pcs-win-vm-message]").textContent = accessMessageEl.textContent;
        return;
      }

      const cmdPresetBtn = target.closest("[data-pcs-win-cmd-preset]");
      if ((cmdPresetBtn || target.closest("[data-pcs-win-cmd-run]")) && session.state.ui.subView === "windows" && session.state.ui.windowsPage === "cmd") {
        const rawCmd = (cmdPresetBtn ? cmdPresetBtn.dataset.pcsWinCmdPreset : q("[data-pcs-win-cmd-input]").value).trim();
        const cmd = rawCmd.toLowerCase();
        const s = session.state;
        const ipv4Eval = Engine.evaluateIpv4Config(s.os);
        let out = `C:\\Users\\Teknisi> ${rawCmd}\n`;
        if (cmd === "ipconfig") {
          if (!s.os.networkAdapterEnabled) {
            out += "Ethernet adapter Ethernet:\n   Media State . . . . . . . . . . . : Media disconnected";
          } else {
            const addr = s.os.ipv4Mode === "dhcp" ? "192.168.1.50" : (s.os.ipv4Address || "169.254.12.34");
            const sub = s.os.ipv4Mode === "dhcp" ? "255.255.255.0" : (s.os.ipv4Subnet || "255.255.0.0");
            const gw = s.os.ipv4Mode === "dhcp" ? "192.168.1.1" : (s.os.ipv4Gateway || "");
            out += `Ethernet adapter Ethernet:\n   DHCP Enabled. . . . . . . . . . . : ${s.os.ipv4Mode === "dhcp" ? "Yes" : "No"}\n   IPv4 Address. . . . . . . . . . . : ${addr}\n   Subnet Mask . . . . . . . . . . . : ${sub}\n   Default Gateway . . . . . . . . . : ${gw || "(none)"}`;
          }
        } else if (cmd.startsWith("ping ")) {
          const host = cmd.slice(5).trim();
          if (!s.os.networkAdapterEnabled || !ipv4Eval.valid) {
            out += `Pinging ${host} with 32 bytes of data:\nPING: transmit failed. General failure. (${!s.os.networkAdapterEnabled ? "Adapter Disabled" : ipv4Eval.reason})`;
          } else {
            out += `Pinging ${host} with 32 bytes of data:\nReply from ${host}: bytes=32 time=1ms TTL=64\nReply from ${host}: bytes=32 time=1ms TTL=64\nPackets: Sent = 2, Received = 2, Lost = 0 (0% loss)`;
          }
        } else if (cmd === "systeminfo") {
          const fw = s.firmware.savedSettings;
          out += `Processor Cores Active : ${fw.activeProcessorCores === "all" ? s.physical.processorAvailableCores : fw.activeProcessorCores}\nVirtualization (VT-x)  : ${fw.virtualizationEnabled !== false ? "Enabled" : "Disabled"}\nMemory Speed           : ${fw.xmpProfile === "profile1" ? "DDR4-3200 (XMP)" : "DDR4-2133"}\nDisplay Driver         : ${s.os.displayDriverStatus === "error" ? "Microsoft Basic Display Adapter (Error)" : "NVIDIA GeForce Graphics (OK)"}\nPrint Spooler          : ${s.os.printSpoolerRunning !== false ? "Running" : "Stopped"}`;
        } else {
          out += `'${rawCmd}' is not recognized. Try: ipconfig, ping 192.168.1.1, ping 8.8.8.8, systeminfo`;
        }
        q("[data-pcs-win-cmd-output]").textContent = out;
        if (!cmdPresetBtn) q("[data-pcs-win-cmd-input]").value = "";
        return;
      }

      if (
        target.closest("[data-pcs-win-ipv4-apply]") &&
        windowsOpenAdapter === "ethernet" &&
        session.state.ui.subView === "windows" &&
        session.state.ui.windowsPage === "network_connections"
      ) {
        const mode = q("[data-pcs-win-ipv4-mode]").value;
        runWindows(
          {
            type: "windows_configure_ipv4",
            mode,
            address: q("[data-pcs-win-ipv4-address]").value,
            subnet: q("[data-pcs-win-ipv4-subnet]").value,
            gateway: q("[data-pcs-win-ipv4-gateway]").value,
            dns: q("[data-pcs-win-ipv4-dns]").value
          },
          mode === "dhcp" ? "Atur IPv4 ke DHCP" : "Terapkan IPv4 Statis"
        );
        return;
      }

      if (
        target.closest("[data-pcs-windows-adapter-toggle]") &&
        windowsOpenAdapter === "ethernet" &&
        session.state.ui.subView === "windows" &&
        session.state.ui.windowsPage === "network_connections"
      ) {
        const nextEnabled = !session.state.os.networkAdapterEnabled;
        runWindows(
          { type: "windows_set_network_adapter", enabled: nextEnabled },
          nextEnabled ? "Enable Ethernet" : "Disable Ethernet"
        );
        return;
      }

      if (
        target.closest("[data-pcs-windows-verify]") &&
        windowsOpenAdapter === "ethernet" &&
        session.state.ui.subView === "windows" &&
        session.state.ui.windowsPage === "network_connections"
      ) {
        runWindows({ type: "verify_network" }, "Verifikasi Koneksi");
        return;
      }

      if (target.closest("[data-pcs-windows-logoff]") && session.state.ui.subView === "windows") {
        runWindows({ type: "windows_logoff_view" }, "Log Off (kembali ke Eksterior)");
        return;
      }

      // BIOS tabs & Save/Discard
      const biosTabBtn = target.closest("[data-pcs-bios-tab-target]");
      if (biosTabBtn && session.state.ui.subView === "bios") {
        const tab = biosTabBtn.dataset.pcsBiosTabTarget;
        if (["main", "cpu_configuration", "advanced", "boot", "save_exit"].includes(tab)) {
          runFirmware({ type: "bios_select_tab", tab }, `Tab ${biosTabBtn.textContent?.trim() || "BIOS"}`);
        }
        return;
      }

      const biosExitBtn = target.closest("[data-pcs-bios-exit]");
      if (biosExitBtn && session.state.ui.subView === "bios") {
        if (biosExitBtn.dataset.pcsBiosExit === "save") {
          runFirmware({ type: "bios_save_exit" }, "Save Changes & Exit");
        } else if (biosExitBtn.dataset.pcsBiosExit === "discard") {
          runFirmware({ type: "bios_discard_exit" }, "Discard Changes & Exit");
        }
        return;
      }

      // Quick controls & Reset
      const previewCtrl = target.closest("[data-pcs-preview-control]");
      if (previewCtrl) {
        const ctrlType = previewCtrl.dataset.pcsPreviewControl;
        if (ctrlType === "reset") {
          confirmAndReset();
          return;
        }
        if (phase !== "active" || session.state.ui.subView === "bios") return;

        const mappedAction =
          ctrlType === "power"
            ? session.state.operational.power === "on"
              ? "power_off"
              : "power_on"
            : ctrlType === "ac"
              ? session.state.physical.acConnected
                ? "disconnect_ac"
                : "connect_ac"
              : ctrlType === "case"
                ? session.state.physical.caseOpen
                  ? "close_case"
                  : "open_case"
                : ctrlType === "verify"
                  ? "verify_boot"
                  : "";

        if (mappedAction && (session.state.ui.subView === "none" || mappedAction === "verify_network")) {
          runAction(mappedAction, true);
        }
        return;
      }

      // Exterior tower power button
      if (target.closest("[data-pcs-demo-power]")) {
        if (phase !== "active") return;
        runAction(session.state.operational.power === "on" ? "power_off" : "power_on", true);
        return;
      }

      // Component hotspots
      const hotspotEl = target.closest("[data-exterior-hotspot], [data-interior-hotspot], [data-rear-hotspot]");
      if (!hotspotEl || phase !== "active" || hotspotEl.closest("[hidden]")) return;
      const hsView = hotspotEl.hasAttribute("data-exterior-hotspot")
        ? "exterior"
        : hotspotEl.hasAttribute("data-interior-hotspot")
          ? "interior"
          : "rear";
      if (hsView !== currentView) return;

      const hsId =
        hotspotEl.dataset.exteriorHotspot ??
        hotspotEl.dataset.interiorHotspot ??
        hotspotEl.dataset.rearHotspot;
      if (hsId) {
        selectedTarget = {
          id: hsId,
          label: hotspotEl.dataset.hotspotLabel ?? "Komponen"
        };
        populateActionSelect();
        render();
      }
    });

    // Escape closes Windows status dialog
    page.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && session.state.ui.subView === "windows" && windowsOpenAdapter !== null) {
        const prev = windowsOpenAdapter;
        windowsOpenAdapter = null;
        render();
        page.querySelector(`[data-pcs-windows-adapter-open="${prev}"]`)?.focus();
      }
    });

    // Windows IPv4 mode & BIOS select changes
    page.addEventListener("change", (event) => {
      const target = event.target;
      if (!(target instanceof HTMLSelectElement)) return;
      if (target.matches("[data-pcs-win-ipv4-mode]") && session.state.ui.subView === "windows") {
        const isStatic = target.value === "static";
        for (const sel of ["address", "subnet", "gateway", "dns"]) {
          q(`[data-pcs-win-ipv4-${sel}]`).disabled = !isStatic;
        }
        return;
      }
      if (phase !== "active" || session.state.ui.subView !== "bios") return;
      if (target.matches("[data-pcs-bios-cores]")) {
        const val = target.value;
        if (val === "all" || ["1", "2", "4"].includes(val)) {
          runFirmware(
            { type: "bios_set_active_cores", cores: val === "all" ? "all" : Number(val) },
            "Active Processor Cores"
          );
        }
      } else if (target.matches("[data-pcs-bios-virtualization]")) {
        runFirmware(
          { type: "bios_set_virtualization", enabled: target.value === "enabled" },
          "Virtualization Technology"
        );
      } else if (target.matches("[data-pcs-bios-turbo]")) {
        runFirmware(
          { type: "bios_set_turbo_boost", enabled: target.value === "enabled" },
          "Turbo Boost / Performance Mode"
        );
      } else if (target.matches("[data-pcs-bios-xmp]")) {
        runFirmware(
          { type: "bios_set_xmp_profile", profile: target.value },
          "XMP Memory Profile"
        );
      } else if (target.matches("[data-pcs-bios-usb-controller]")) {
        runFirmware(
          { type: "bios_set_usb_controller", enabled: target.value === "enabled" },
          "USB Controller"
        );
      } else if (target.matches("[data-pcs-bios-legacy-usb]")) {
        runFirmware(
          { type: "bios_set_legacy_usb", enabled: target.value === "enabled" },
          "Legacy USB Support"
        );
      } else if (target.matches("[data-pcs-bios-sata-mode]")) {
        runFirmware(
          { type: "bios_set_sata_mode", mode: target.value },
          "SATA / NVMe Mode"
        );
      } else if (target.matches("[data-pcs-bios-fan-profile]")) {
        runFirmware(
          { type: "bios_set_fan_profile", profile: target.value },
          "CPU Fan Profile"
        );
      } else if (target.matches("[data-pcs-bios-boot]")) {
        const val = target.value;
        if (["network", "usb", "windows_boot_manager"].includes(val)) {
          runFirmware({ type: "bios_set_boot_option", target: val }, "Boot Option #1");
        }
      } else if (target.matches("[data-pcs-bios-boot-mode]")) {
        runFirmware(
          { type: "bios_set_boot_mode", mode: target.value },
          "Boot Mode"
        );
      } else if (target.matches("[data-pcs-bios-secure-boot]")) {
        runFirmware(
          { type: "bios_set_secure_boot", enabled: target.value === "enabled" },
          "Secure Boot"
        );
      } else if (target.matches("[data-pcs-bios-fast-boot]")) {
        runFirmware(
          { type: "bios_set_fast_boot", enabled: target.value === "enabled" },
          "Fast Boot"
        );
      }
    });

    // Initialize default view
    syncCaseMetadata();
    populateDiagnosisSelect();
    accessMessageEl.textContent = Engine.getAccessLockMessage(session.state) ?? "";
    populateActionSelect();
    render();
  }

  document.addEventListener("DOMContentLoaded", initSimulator);
})(window);
