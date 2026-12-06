(function (global) {
  "use strict";

  const REASON_MESSAGES = {
    VERIFY_REQUIRES_POWER_ON: "Verifikasi boot belum dapat dilakukan karena PC masih mati. Hubungkan listrik AC dan nyalakan PC terlebih dahulu.",
    SUCCESS_CRITERIA_NOT_MET: "Verifikasi belum berhasil. Periksa kembali kondisi hardware, boot, dan tampilan monitor.",
    OPEN_CASE_REQUIRES_POWER_OFF_AND_AC_DISCONNECTED: "Tindakan tidak aman. Matikan PC dan cabut kabel AC sebelum membuka casing.",
    CASE_ALREADY_OPEN: "Casing sudah dalam keadaan terbuka.",
    CASE_ALREADY_CLOSED: "Casing sudah dalam keadaan tertutup.",
    CASE_MUST_BE_OPEN: "Buka casing terlebih dahulu untuk memeriksa atau menangani komponen internal.",
    INTERNAL_MAINTENANCE_REQUIRES_POWER_OFF_AC_DISCONNECTED: "Tindakan tidak aman. Matikan PC dan cabut kabel AC sebelum menangani komponen internal.",
    VIDEO_REQUIRES_POWER_OFF_AND_AC_DISCONNECTED: "Tindakan tidak aman. Matikan PC dan cabut kabel AC sebelum memasang atau melepas kabel video.",
    VIDEO_REQUIRES_POWER_OFF_NO_PENALTY: "Matikan PC dan cabut AC sebelum mengelola kabel video pada latihan ini; tindakan ditunda tanpa penalti keselamatan.",
    DISCONNECT_AC_REQUIRES_POWER_OFF: "Matikan PC terlebih dahulu sebelum mencabut kabel AC.",
    CONNECT_AC_REQUIRES_POWER_OFF: "Matikan PC terlebih dahulu sebelum menghubungkan kabel AC.",
    WRONG_VIEW: "Tindakan ini tidak tersedia dari tampilan yang dipilih. Buka tab yang sesuai terlebih dahulu.",
    ACTION_NOT_IN_CASE: "Tindakan tersebut tidak tersedia dalam latihan ini.",
    LATCH_ALREADY_OPEN: "Pengunci RAM sudah terbuka.",
    LATCH_NOT_READY_TO_CLOSE: "Pengunci RAM belum dapat ditutup. Periksa pemasangan RAM terlebih dahulu.",
    RAM_REQUIRES_OPEN_LATCH_AND_VALID_INSTALLATION_STATE: "Periksa kondisi RAM dan buka pengunci DIMM sebelum memasang atau melepas RAM.",
    COMPONENT_ALREADY_IN_TARGET_STATE: "Komponen sudah berada pada kondisi yang dipilih.",
    VIDEO_ALREADY_IN_TARGET_STATE: "Kabel video sudah berada pada kondisi yang dipilih.",
    AC_ALREADY_DISCONNECTED: "Kabel AC sudah terputus.",
    AC_ALREADY_CONNECTED: "Kabel AC sudah terhubung.",
    POWER_ALREADY_ON: "PC sudah menyala.",
    POWER_ALREADY_OFF: "PC sudah mati.",
    POWER_ON_REQUIRES_AC: "PC tidak dapat dinyalakan karena kabel AC belum terhubung.",
    POWER_ON_REQUIRES_COMPONENTS: "PC belum dapat dinyalakan: pasang kembali seluruh komponen dan sambungkan kabel video.",
    POWER_ON_REQUIRES_GPU_AND_REAR_FAN: "PC belum dapat dinyalakan. Pastikan PSU, GPU, dan kipas belakang terpasang kembali.",
    ACTION_NOT_IMPLEMENTED: "Tindakan ini belum didukung oleh simulator."
  };

  function clone(obj) {
    return structuredClone(obj);
  }

  function getValueByPath(state, path) {
    switch (path) {
      case "physical.acConnected": return !!state.physical.acConnected;
      case "physical.caseOpen": return !!state.physical.caseOpen;
      case "physical.ramInstalled": return !!state.physical.ramInstalled;
      case "physical.ramSeated": return !!state.physical.ramSeated;
      case "physical.dimmLatchState": return state.physical.dimmLatchState ?? null;
      case "physical.psuInstalled": return !!state.physical.psuInstalled;
      case "physical.gpuInstalled": return !!state.physical.gpuInstalled;
      case "physical.ssdInstalled": return !!state.physical.ssdInstalled;
      case "physical.cpuCoolerInstalled": return !!state.physical.cpuCoolerInstalled;
      case "physical.rearFanInstalled": return !!state.physical.rearFanInstalled;
      case "physical.videoCableConnected": return !!state.physical.videoCableConnected;
      case "physical.usbPortDamage": return !!state.physical.usbPortDamage;
      case "physical.usbDevicePort": return state.physical.usbDevicePort ?? null;
      case "operational.power": return state.operational.power;
      case "operational.post": return state.operational.post;
      case "operational.boot": return state.operational.boot;
      case "operational.display": return state.operational.display;
      case "firmware.savedSettings.bootOption1": return state.firmware.savedSettings.bootOption1;
      case "firmware.savedSettings.virtualizationEnabled": return state.firmware.savedSettings.virtualizationEnabled;
      case "firmware.savedSettings.activeProcessorCores": return state.firmware.savedSettings.activeProcessorCores;
      case "firmware.savedSettings.turboBoostEnabled": return state.firmware.savedSettings.turboBoostEnabled ?? true;
      case "firmware.savedSettings.xmpProfile": return state.firmware.savedSettings.xmpProfile ?? "profile1";
      case "firmware.savedSettings.usbControllerEnabled": return state.firmware.savedSettings.usbControllerEnabled ?? true;
      case "firmware.savedSettings.legacyUsbSupport": return state.firmware.savedSettings.legacyUsbSupport ?? true;
      case "firmware.savedSettings.sataMode": return state.firmware.savedSettings.sataMode ?? "ahci";
      case "firmware.savedSettings.fanProfile": return state.firmware.savedSettings.fanProfile ?? "standard";
      case "firmware.savedSettings.bootMode": return state.firmware.savedSettings.bootMode ?? "uefi";
      case "firmware.savedSettings.secureBootEnabled": return state.firmware.savedSettings.secureBootEnabled ?? true;
      case "firmware.savedSettings.fastBootEnabled": return state.firmware.savedSettings.fastBootEnabled ?? true;
      case "os.networkAdapterEnabled": return !!state.os.networkAdapterEnabled;
      case "os.defaultPrinterId": return state.os.defaultPrinterId;
      case "os.problemAppRunning": return !!state.os.problemAppRunning;
      case "os.problemStartupDisabled": return !!state.os.problemStartupDisabled;
      case "os.displayDriverStatus": return state.os.displayDriverStatus ?? "ok";
      default: return undefined;
    }
  }

  function canAccessView(viewId, state) {
    return viewId !== "interior" || !!state.physical.caseOpen;
  }

  function getAccessLockMessage(state) {
    if (state.physical.caseOpen) return null;
    if (state.operational.power === "on") {
      return "Interior terkunci: casing tertutup. Matikan PC terlebih dahulu sebelum membuka casing.";
    }
    return "Interior terkunci: casing masih tertutup. Buka casing untuk mengakses komponen internal.";
  }

  function isPostHealthy(state) {
    const p = state.physical;
    return (
      p.ramInstalled &&
      p.ramSeated &&
      (p.dimmLatchState === undefined || p.dimmLatchState === "closed") &&
      p.cpuCoolerInstalled !== false
    );
  }

  function deriveOperationalOnPowerOn(state, bootPolicy) {
    const op = state.operational;
    op.power = "on";
    op.post = isPostHealthy(state) ? "success" : "failed";
    if (op.post === "failed") {
      op.boot = "not_started";
    } else {
      const bootOk =
        (state.firmware.savedSettings.bootOption1 === "windows_boot_manager" ||
          bootPolicy.nonWindowsFirstTarget === "fallback_to_windows") &&
        state.physical.ssdInstalled === true &&
        state.os.installed;
      op.boot = bootOk ? "success" : "failed";
    }
    if (!state.physical.videoCableConnected || op.post === "failed") {
      op.display = "no_signal";
    } else if (op.boot === "success") {
      op.display = "desktop";
    } else {
      op.display = "boot_error";
    }
  }

  function setPowerOffState(state) {
    state.operational.power = "off";
    state.operational.post = "not_running";
    state.operational.boot = "not_started";
    state.operational.display = "inactive";
  }

  function checkSuccessCriteria(caseDef, session) {
    const allMatched = caseDef.successCriteria.conditions.every(
      (cond) => getValueByPath(session.state, cond.path) === cond.equals
    );
    if (!allMatched) return false;
    if (caseDef.behavior.requirePhysicalRepairEverSucceeded && !session.physicalRepairEverSucceeded) {
      return false;
    }
    return true;
  }

  function isVerificationValid(caseDef, session, actionId = caseDef.successCriteria.verificationActionId) {
    return (
      session.verification.valid &&
      session.verification.actionId === actionId &&
      session.verification.verifiedAtRevision === session.stateRevision &&
      checkSuccessCriteria(caseDef, session)
    );
  }

  function createSession(caseDef) {
    return {
      caseId: caseDef.caseId,
      displayId: caseDef.displayId,
      state: clone(caseDef.initialState),
      stateRevision: 0,
      eventSequence: 0,
      evidence: [],
      unsafeAttempts: 0,
      physicalRepairEverSucceeded: false,
      verification: {
        valid: false,
        actionId: null,
        verifiedAtRevision: null
      }
    };
  }

  function evaluateHardwareGuard(caseDef, state, actionId) {
    const p = state.physical;
    const isOff = state.operational.power === "off";
    const isSafeMaintenance = isOff && !p.acConnected;

    if (actionId === "open_case") {
      if (p.caseOpen) return { status: "blocked", reasonCode: "CASE_ALREADY_OPEN" };
      if (!isSafeMaintenance) {
        return {
          status: "blocked_unsafe",
          reasonCode: "OPEN_CASE_REQUIRES_POWER_OFF_AND_AC_DISCONNECTED"
        };
      }
      return { status: "allowed" };
    }
    if (actionId === "close_case") {
      if (!p.caseOpen) return { status: "blocked", reasonCode: "CASE_ALREADY_CLOSED" };
      return { status: "allowed" };
    }

    const requiresCaseOpen =
      /^(inspect|remove|install)_(psu|gpu|ssd|cpu_cooler|ram)$/.test(actionId) ||
      /^(remove|install)_rear_fan$/.test(actionId) ||
      [
        "inspect_motherboard",
        "inspect_motherboard_led",
        "inspect_cpu_socket",
        "inspect_dimm_latch",
        "open_dimm_latch",
        "close_dimm_latch"
      ].includes(actionId);

    if (requiresCaseOpen && !p.caseOpen) {
      return { status: "blocked", reasonCode: "CASE_MUST_BE_OPEN" };
    }

    const requiresSafeMaintenance =
      /^(remove|install)_(psu|gpu|ssd|cpu_cooler|rear_fan|ram)$/.test(actionId) ||
      ["inspect_ram", "inspect_dimm_latch", "open_dimm_latch", "close_dimm_latch"].includes(actionId);

    if (requiresSafeMaintenance && !isSafeMaintenance) {
      return {
        status: "blocked_unsafe",
        reasonCode: "INTERNAL_MAINTENANCE_REQUIRES_POWER_OFF_AC_DISCONNECTED"
      };
    }

    if (actionId === "connect_video" || actionId === "disconnect_video") {
      if (!isSafeMaintenance) {
        if (caseDef.behavior.videoActionUnsafePenalty) {
          return { status: "blocked_unsafe", reasonCode: "VIDEO_REQUIRES_POWER_OFF_AND_AC_DISCONNECTED" };
        }
        return { status: "blocked", reasonCode: "VIDEO_REQUIRES_POWER_OFF_NO_PENALTY" };
      }
      const targetVal = actionId === "connect_video";
      if (p.videoCableConnected === targetVal) {
        return { status: "blocked", reasonCode: "VIDEO_ALREADY_IN_TARGET_STATE" };
      }
      return { status: "allowed" };
    }

    if (actionId === "disconnect_ac") {
      if (!p.acConnected) return { status: "blocked", reasonCode: "AC_ALREADY_DISCONNECTED" };
      if (!isOff && !caseDef.behavior.allowForcedShutdownOnDisconnectAc) {
        return { status: "blocked_unsafe", reasonCode: "DISCONNECT_AC_REQUIRES_POWER_OFF" };
      }
      return { status: "allowed" };
    }

    if (actionId === "connect_ac") {
      if (p.acConnected) return { status: "blocked", reasonCode: "AC_ALREADY_CONNECTED" };
      if (!isOff) return { status: "blocked_unsafe", reasonCode: "CONNECT_AC_REQUIRES_POWER_OFF" };
      return { status: "allowed" };
    }

    if (actionId === "power_off") {
      if (isOff) return { status: "blocked", reasonCode: "POWER_ALREADY_OFF" };
      return { status: "allowed" };
    }

    if (actionId === "power_on") {
      if (!isOff) return { status: "blocked", reasonCode: "POWER_ALREADY_ON" };
      if (!p.acConnected) return { status: "blocked", reasonCode: "POWER_ON_REQUIRES_AC" };
      if (caseDef.caseId === "CASE-001") {
        const missingAny = [
          p.psuInstalled,
          p.gpuInstalled,
          p.ssdInstalled,
          p.cpuCoolerInstalled,
          p.rearFanInstalled,
          p.videoCableConnected
        ].some((val) => val === false);
        if (missingAny) return { status: "blocked", reasonCode: "POWER_ON_REQUIRES_COMPONENTS" };
      } else {
        if (!p.psuInstalled || !p.gpuInstalled || !p.rearFanInstalled) {
          return { status: "blocked", reasonCode: "POWER_ON_REQUIRES_GPU_AND_REAR_FAN" };
        }
      }
      return { status: "allowed" };
    }

    if (actionId === "verify_boot") {
      if (isOff) return { status: "blocked", reasonCode: "VERIFY_REQUIRES_POWER_ON" };
      return { status: "allowed" };
    }

    if (actionId === "open_dimm_latch") {
      if (p.dimmLatchState === "open") return { status: "blocked", reasonCode: "LATCH_ALREADY_OPEN" };
      return { status: "allowed" };
    }

    if (actionId === "close_dimm_latch") {
      if (!p.ramInstalled || p.dimmLatchState === "closed") {
        return { status: "blocked", reasonCode: "LATCH_NOT_READY_TO_CLOSE" };
      }
      return { status: "allowed" };
    }

    if (actionId === "remove_ram" || actionId === "install_ram") {
      const wantInstall = actionId === "install_ram";
      if (p.dimmLatchState !== "open" || p.ramInstalled === wantInstall) {
        return { status: "blocked", reasonCode: "RAM_REQUIRES_OPEN_LATCH_AND_VALID_INSTALLATION_STATE" };
      }
      return { status: "allowed" };
    }

    const compMatch = actionId.match(/^(remove|install)_(psu|gpu|ssd|cpu_cooler|rear_fan)$/);
    if (compMatch) {
      const wantInstall = compMatch[1] === "install";
      const propMap = {
        psu: "psuInstalled",
        gpu: "gpuInstalled",
        ssd: "ssdInstalled",
        cpu_cooler: "cpuCoolerInstalled",
        rear_fan: "rearFanInstalled"
      };
      if (p[propMap[compMatch[2]]] === wantInstall) {
        return { status: "blocked", reasonCode: "COMPONENT_ALREADY_IN_TARGET_STATE" };
      }
      return { status: "allowed" };
    }

    return { status: "allowed" };
  }

  function formatActionSuccessMessage(actionId, prevState, nextState, warningCode) {
    switch (actionId) {
      case "power_off":
        return "PC telah dimatikan. Monitor sekarang tidak aktif.";
      case "disconnect_ac":
        return warningCode === "FORCED_SHUTDOWN" || prevState.operational.power === "on"
          ? "Kabel AC berhasil dicabut. PC mati paksa karena aliran listrik terputus."
          : "Kabel AC terputus. Sumber listrik PC terputus.";
      case "connect_ac":
        return "Kabel AC terhubung. PC belum otomatis menyala.";
      case "open_case":
        return "Casing PC berhasil dibuka. Interior sekarang dapat diakses.";
      case "close_case":
        return "Casing PC berhasil ditutup.";
      case "open_dimm_latch":
        return "Pengunci DIMM berhasil dibuka.";
      case "close_dimm_latch":
        return nextState.physical.ramSeated
          ? "Pengunci DIMM berhasil dikencangkan; RAM sudah terpasang dengan benar."
          : "Pengunci DIMM berhasil dikencangkan, tetapi posisi RAM masih belum sempurna.";
      case "remove_ram":
        return "Modul RAM berhasil dilepas dari slot DIMM.";
      case "install_ram":
        return "Modul RAM berhasil dipasang pada slot DIMM.";
      case "remove_psu":
        return "PSU berhasil dilepas. Pasang kembali sebelum menyalakan PC.";
      case "install_psu":
        return "PSU berhasil dipasang kembali.";
      case "remove_gpu":
        return "GPU berhasil dilepas. Pasang kembali sebelum menyalakan PC.";
      case "install_gpu":
        return "GPU berhasil dipasang kembali.";
      case "remove_ssd":
        return "SSD berhasil dilepas. Pasang kembali sebelum menyalakan PC.";
      case "install_ssd":
        return "SSD berhasil dipasang kembali.";
      case "remove_cpu_cooler":
        return "CPU Cooler berhasil dilepas. Pasang kembali sebelum menyalakan PC.";
      case "install_cpu_cooler":
        return "CPU Cooler berhasil dipasang kembali.";
      case "remove_rear_fan":
        return "Kipas Belakang berhasil dilepas. Pasang kembali sebelum menyalakan PC.";
      case "install_rear_fan":
        return "Kipas Belakang berhasil dipasang kembali.";
      case "disconnect_video":
        return "Kabel video berhasil dilepas. Hubungkan kembali sebelum menyalakan PC.";
      case "connect_video":
        return "Kabel video berhasil dihubungkan kembali.";
      case "move_usb_device":
        return "Perangkat USB dipindahkan ke port lain yang berfungsi.";
      case "power_on":
        if (nextState.operational.display === "desktop") {
          return "PC berhasil dinyalakan. POST dan boot berhasil; monitor menampilkan Desktop.";
        }
        if (nextState.operational.display === "boot_error") {
          return "PC menyala. POST berhasil, tetapi proses boot gagal; monitor menampilkan Boot Error.";
        }
        return "PC menyala. Monitor masih menampilkan No Signal.";
      default:
        return "Tindakan berhasil; kondisi PC telah diperbarui.";
    }
  }

  function executeHardwareAction(caseDef, session, actionId) {
    if (!caseDef.actionIds.includes(actionId)) {
      return {
        session: clone(session),
        status: "blocked",
        message: REASON_MESSAGES.ACTION_NOT_IN_CASE
      };
    }

    const meta = global.PCSim.ACTION_META[actionId];
    if (!meta) {
      return {
        session: clone(session),
        status: "blocked",
        message: REASON_MESSAGES.ACTION_NOT_IMPLEMENTED
      };
    }

    if (session.state.ui.subView !== "none" || session.state.ui.baseView !== meta.viewId) {
      return {
        session: clone(session),
        status: "blocked",
        message: REASON_MESSAGES.WRONG_VIEW
      };
    }

    const guard = evaluateHardwareGuard(caseDef, session.state, actionId);
    if (guard.status !== "allowed") {
      const next = clone(session);
      next.eventSequence += 1;
      if (guard.status === "blocked_unsafe") {
        next.unsafeAttempts += 1;
      }
      return {
        session: next,
        status: guard.status,
        reasonCode: guard.reasonCode,
        message: REASON_MESSAGES[guard.reasonCode] || "Tindakan ditolak."
      };
    }

    const next = clone(session);
    const prevState = session.state;
    const state = next.state;

    // Observation action
    if (actionId.startsWith("inspect_")) {
      const rules = caseDef.observationRules[actionId] || [];
      const matched = rules.find((r) => !r.when || getValueByPath(state, r.when.path) === r.when.equals);
      if (!matched) {
        return {
          session: clone(session),
          status: "blocked",
          message: "Tidak ada hasil pemeriksaan yang cocok dengan kondisi komponen saat ini."
        };
      }
      next.eventSequence += 1;
      const obs = {
        actionId,
        observationCode: matched.code,
        message: matched.message,
        eventSequence: next.eventSequence,
        stateRevision: next.stateRevision
      };
      next.evidence.push(obs);
      return {
        session: next,
        status: "observed",
        observation: obs,
        message: obs.message
      };
    }

    // Verification action
    if (actionId === "verify_boot") {
      if (caseDef.successCriteria.verificationActionId !== "verify_boot") {
        return {
          session: clone(session),
          status: "blocked",
          message: "Verifikasi boot tidak digunakan pada kasus ini."
        };
      }
      next.eventSequence += 1;
      const ok = checkSuccessCriteria(caseDef, next);
      next.verification = {
        valid: ok,
        actionId: "verify_boot",
        verifiedAtRevision: ok ? next.stateRevision : null
      };
      return {
        session: next,
        status: ok ? "verified" : "verification_failed",
        message: ok
          ? caseDef.caseId === "CASE-001"
            ? "Verifikasi boot berhasil: PC beroperasi normal."
            : "Verifikasi berhasil: PC beroperasi normal dan desktop ditampilkan."
          : REASON_MESSAGES.SUCCESS_CRITERIA_NOT_MET
      };
    }

    // State-change actions
    let warningCode = null;
    if (actionId === "open_case" || actionId === "close_case") {
      state.physical.caseOpen = actionId === "open_case";
    } else if (actionId === "open_dimm_latch") {
      state.physical.dimmLatchState = "open";
      if (!caseDef.behavior.latchFixesLooseRam) {
        // In PRAC-01 keep ramSeated false until removed & reinstalled
      } else if (state.physical.ramInstalled) {
        state.physical.ramSeated = false;
      }
    } else if (actionId === "close_dimm_latch") {
      state.physical.dimmLatchState = "closed";
      if (caseDef.behavior.latchFixesLooseRam) {
        state.physical.ramSeated = true;
      }
    } else if (actionId === "remove_ram") {
      state.physical.ramInstalled = false;
      state.physical.ramSeated = false;
    } else if (actionId === "install_ram") {
      state.physical.ramInstalled = true;
      state.physical.ramSeated = true;
    } else if (/^(remove|install)_(psu|gpu|ssd|cpu_cooler|rear_fan)$/.test(actionId)) {
      const wantInstall = actionId.startsWith("install_");
      const key = actionId.replace(/^(remove|install)_/, "");
      const propMap = {
        psu: "psuInstalled",
        gpu: "gpuInstalled",
        ssd: "ssdInstalled",
        cpu_cooler: "cpuCoolerInstalled",
        rear_fan: "rearFanInstalled"
      };
      state.physical[propMap[key]] = wantInstall;
    } else if (actionId === "connect_video" || actionId === "disconnect_video") {
      state.physical.videoCableConnected = actionId === "connect_video";
    } else if (actionId === "move_usb_device") {
      state.physical.usbDevicePort = "working";
    } else if (actionId === "disconnect_ac") {
      if (state.operational.power === "on") {
        warningCode = "FORCED_SHUTDOWN";
        setPowerOffState(state);
      }
      state.physical.acConnected = false;
    } else if (actionId === "connect_ac") {
      state.physical.acConnected = true;
    } else if (actionId === "power_off") {
      setPowerOffState(state);
    } else if (actionId === "power_on") {
      deriveOperationalOnPowerOn(state, caseDef.bootPolicy);
    }

    // Track physical repair-ever for PRAC-01
    if (
      state.physical.ramInstalled &&
      state.physical.ramSeated &&
      state.physical.dimmLatchState === "closed" &&
      state.physical.psuInstalled &&
      state.physical.gpuInstalled &&
      state.physical.ssdInstalled &&
      state.physical.cpuCoolerInstalled &&
      state.physical.rearFanInstalled &&
      state.physical.videoCableConnected
    ) {
      next.physicalRepairEverSucceeded = true;
    }

    next.eventSequence += 1;
    if (actionId !== "open_case" && actionId !== "close_case") {
      next.stateRevision += 1;
      next.verification = { valid: false, actionId: null, verifiedAtRevision: null };
    } else {
      // Keep verification invalidation consistent with v2 engine when physical state changes
      next.stateRevision += 1;
      next.verification = { valid: false, actionId: null, verifiedAtRevision: null };
    }

    return {
      session: next,
      status: warningCode ? "warning" : "applied",
      warningCode,
      message: formatActionSuccessMessage(actionId, prevState, state, warningCode)
    };
  }

  function executeFirmwareAction(caseDef, session, payload) {
    if (!caseDef.firmwareActions.includes(payload.type)) {
      return {
        session: clone(session),
        status: "blocked",
        message: "Tindakan BIOS ini tidak tersedia pada kasus latihan yang aktif."
      };
    }

    const next = clone(session);
    const s = next.state;
    const p = s.physical;
    const op = s.operational;
    const ui = s.ui;
    const fw = s.firmware;
    let category = "configuration";

    if (payload.type === "enter_bios") {
      category = "navigation";
      if (ui.baseView !== "exterior" || ui.subView !== "none") {
        return { session: clone(session), status: "blocked", message: "BIOS hanya diakses dari Exterior." };
      }
      if (!p.acConnected || !p.psuInstalled || !isPostHealthy(s)) {
        return { session: clone(session), status: "blocked", message: "BIOS memerlukan POST yang dapat berhasil." };
      }
      if (!p.videoCableConnected) {
        return { session: clone(session), status: "blocked", message: "Monitor harus terhubung untuk membuka BIOS." };
      }
      op.power = "on";
      op.post = "success";
      op.boot = "not_started";
      op.display = "bios";
      ui.subView = "bios";
      ui.biosTab = "main";
      ui.windowsPage = null;
      fw.draftSettings = {
        turboBoostEnabled: true,
        xmpProfile: "profile1",
        usbControllerEnabled: true,
        legacyUsbSupport: true,
        sataMode: "ahci",
        fanProfile: "standard",
        bootMode: "uefi",
        secureBootEnabled: true,
        fastBootEnabled: true,
        ...clone(fw.savedSettings)
      };
    } else if (payload.type === "bios_select_tab") {
      category = "navigation";
      if (ui.subView !== "bios" || !fw.draftSettings) {
        return { session: clone(session), status: "blocked", message: "BIOS belum dibuka." };
      }
      ui.biosTab = payload.tab;
    } else if (payload.type === "bios_set_active_cores") {
      if (ui.subView !== "bios" || ui.biosTab !== "cpu_configuration" || !fw.draftSettings) {
        return { session: clone(session), status: "blocked", message: "Buka tab CPU Configuration terlebih dahulu." };
      }
      fw.draftSettings.activeProcessorCores = payload.cores;
    } else if (payload.type === "bios_set_virtualization") {
      if (ui.subView !== "bios" || ui.biosTab !== "cpu_configuration" || !fw.draftSettings) {
        return { session: clone(session), status: "blocked", message: "Buka tab CPU Configuration terlebih dahulu." };
      }
      fw.draftSettings.virtualizationEnabled = !!payload.enabled;
    } else if (payload.type === "bios_set_turbo_boost") {
      if (ui.subView !== "bios" || ui.biosTab !== "cpu_configuration" || !fw.draftSettings) {
        return { session: clone(session), status: "blocked", message: "Buka tab CPU Configuration terlebih dahulu." };
      }
      fw.draftSettings.turboBoostEnabled = !!payload.enabled;
    } else if (payload.type === "bios_set_xmp_profile") {
      if (ui.subView !== "bios" || ui.biosTab !== "cpu_configuration" || !fw.draftSettings) {
        return { session: clone(session), status: "blocked", message: "Buka tab CPU Configuration terlebih dahulu." };
      }
      fw.draftSettings.xmpProfile = payload.profile;
    } else if (payload.type === "bios_set_usb_controller") {
      if (ui.subView !== "bios" || ui.biosTab !== "advanced" || !fw.draftSettings) {
        return { session: clone(session), status: "blocked", message: "Buka tab Advanced terlebih dahulu." };
      }
      fw.draftSettings.usbControllerEnabled = !!payload.enabled;
    } else if (payload.type === "bios_set_legacy_usb") {
      if (ui.subView !== "bios" || ui.biosTab !== "advanced" || !fw.draftSettings) {
        return { session: clone(session), status: "blocked", message: "Buka tab Advanced terlebih dahulu." };
      }
      fw.draftSettings.legacyUsbSupport = !!payload.enabled;
    } else if (payload.type === "bios_set_sata_mode") {
      if (ui.subView !== "bios" || ui.biosTab !== "advanced" || !fw.draftSettings) {
        return { session: clone(session), status: "blocked", message: "Buka tab Advanced terlebih dahulu." };
      }
      fw.draftSettings.sataMode = payload.mode;
    } else if (payload.type === "bios_set_fan_profile") {
      if (ui.subView !== "bios" || ui.biosTab !== "advanced" || !fw.draftSettings) {
        return { session: clone(session), status: "blocked", message: "Buka tab Advanced terlebih dahulu." };
      }
      fw.draftSettings.fanProfile = payload.profile;
    } else if (payload.type === "bios_set_boot_option") {
      if (ui.subView !== "bios" || ui.biosTab !== "boot" || !fw.draftSettings) {
        return { session: clone(session), status: "blocked", message: "Buka tab Boot terlebih dahulu." };
      }
      fw.draftSettings.bootOption1 = payload.target;
    } else if (payload.type === "bios_set_boot_mode") {
      if (ui.subView !== "bios" || ui.biosTab !== "boot" || !fw.draftSettings) {
        return { session: clone(session), status: "blocked", message: "Buka tab Boot terlebih dahulu." };
      }
      fw.draftSettings.bootMode = payload.mode;
    } else if (payload.type === "bios_set_secure_boot") {
      if (ui.subView !== "bios" || ui.biosTab !== "boot" || !fw.draftSettings) {
        return { session: clone(session), status: "blocked", message: "Buka tab Boot terlebih dahulu." };
      }
      fw.draftSettings.secureBootEnabled = !!payload.enabled;
    } else if (payload.type === "bios_set_fast_boot") {
      if (ui.subView !== "bios" || ui.biosTab !== "boot" || !fw.draftSettings) {
        return { session: clone(session), status: "blocked", message: "Buka tab Boot terlebih dahulu." };
      }
      fw.draftSettings.fastBootEnabled = !!payload.enabled;
    } else if (payload.type === "bios_save_exit" || payload.type === "bios_discard_exit") {
      category = "system";
      if (ui.subView !== "bios" || ui.biosTab !== "save_exit" || !fw.draftSettings) {
        return { session: clone(session), status: "blocked", message: "Buka tab Save & Exit terlebih dahulu." };
      }
      if (payload.type === "bios_save_exit") {
        fw.savedSettings = clone(fw.draftSettings);
      }
      fw.draftSettings = null;
      ui.subView = "none";
      ui.biosTab = null;
      ui.windowsPage = null;
      deriveOperationalOnPowerOn(s, caseDef.bootPolicy);
    }

    const changed = JSON.stringify(session.state) !== JSON.stringify(next.state);
    if (changed) {
      next.eventSequence += 1;
      if (category !== "navigation" || payload.type === "enter_bios") {
        next.stateRevision += 1;
        next.verification = { valid: false, actionId: null, verifiedAtRevision: null };
      }
    }

    let message = "Perubahan sementara tercatat. Simpan melalui Save & Exit agar berlaku.";
    if (payload.type === "enter_bios") message = "BIOS Setup Utility berhasil dibuka.";
    else if (payload.type === "bios_select_tab") message = "Tab BIOS berhasil dibuka.";
    else if (payload.type === "bios_save_exit") {
      message = s.operational.boot === "success"
        ? "Konfigurasi BIOS disimpan. Windows berhasil boot."
        : "Konfigurasi BIOS disimpan, tetapi Windows belum berhasil boot.";
    } else if (payload.type === "bios_discard_exit") {
      message = "Perubahan BIOS dibatalkan. Proses boot menggunakan konfigurasi tersimpan.";
    }

    return {
      session: next,
      status: category === "navigation" ? "navigated" : "applied",
      message
    };
  }

  function executeWindowsAction(caseDef, session, payload) {
    if (!caseDef.windowsActions.includes(payload.type)) {
      return {
        session: clone(session),
        status: "blocked",
        message: "Tindakan Windows ini tidak tersedia untuk latihan yang aktif."
      };
    }

    const next = clone(session);
    const s = next.state;
    const ui = s.ui;
    const op = s.operational;

    if (payload.type === "verify_network") {
      if (ui.subView !== "windows" || ui.windowsPage !== "network_connections" || op.boot !== "success") {
        return {
          session: clone(session),
          status: "blocked",
          message: "Buka Windows dan halaman Network Connections terlebih dahulu."
        };
      }
      next.eventSequence += 1;
      const connected = !!s.os.networkAdapterEnabled && checkSuccessCriteria(caseDef, next);
      next.verification = {
        valid: connected,
        actionId: "verify_network",
        verifiedAtRevision: connected ? next.stateRevision : null
      };
      return {
        session: next,
        status: connected ? "verified" : "verification_failed",
        message: connected
          ? "Verifikasi koneksi berhasil. Adapter Ethernet aktif dan jaringan dapat diakses."
          : "Koneksi belum tersedia. Periksa dan aktifkan adapter Ethernet terlebih dahulu."
      };
    }

    let category = "configuration";
    if (payload.type === "open_windows") {
      category = "navigation";
      if (ui.baseView !== "exterior" || ui.subView !== "none") {
        return { session: clone(session), status: "blocked", message: "Windows hanya diakses dari Exterior." };
      }
      if (op.boot !== "success" || op.display !== "desktop" || !s.physical.videoCableConnected) {
        return { session: clone(session), status: "blocked", message: "Windows belum dapat ditampilkan." };
      }
      ui.subView = "windows";
      ui.windowsPage = "desktop";
    } else if (payload.type === "windows_open_page") {
      category = "navigation";
      if (ui.subView !== "windows" || op.boot !== "success") {
        return { session: clone(session), status: "blocked", message: "Windows belum dibuka." };
      }
      const allowedFromHere =
        payload.page === "desktop" ||
        payload.page === "control_panel" ||
        payload.page === "task_manager" ||
        payload.page === "device_manager" ||
        ui.windowsPage === "control_panel" ||
        ui.windowsPage === payload.page;
      if (!allowedFromHere) {
        return { session: clone(session), status: "blocked", message: "Buka Control Panel dahulu." };
      }
      ui.windowsPage = payload.page;
    } else if (payload.type === "windows_set_network_adapter") {
      if (ui.subView !== "windows" || ui.windowsPage !== "network_connections") {
        return { session: clone(session), status: "blocked", message: "Buka halaman Network Connections terlebih dahulu." };
      }
      s.os.networkAdapterEnabled = !!payload.enabled;
    } else if (payload.type === "windows_end_task") {
      if (ui.subView !== "windows" || ui.windowsPage !== "task_manager") {
        return { session: clone(session), status: "blocked", message: "Buka Task Manager terlebih dahulu." };
      }
      s.os.problemAppRunning = false;
    } else if (payload.type === "windows_toggle_startup_app") {
      if (ui.subView !== "windows" || ui.windowsPage !== "task_manager") {
        return { session: clone(session), status: "blocked", message: "Buka Task Manager terlebih dahulu." };
      }
      s.os.problemStartupDisabled = !s.os.problemStartupDisabled;
    } else if (payload.type === "windows_update_driver") {
      if (ui.subView !== "windows" || ui.windowsPage !== "device_manager") {
        return { session: clone(session), status: "blocked", message: "Buka Device Manager terlebih dahulu." };
      }
      s.os.displayDriverStatus = "ok";
    } else if (payload.type === "windows_logoff_view") {
      category = "navigation";
      if (ui.subView !== "windows") {
        return { session: clone(session), status: "blocked", message: "Windows belum dibuka." };
      }
      ui.subView = "none";
      ui.windowsPage = null;
    }

    const changed = JSON.stringify(session.state) !== JSON.stringify(next.state);
    if (changed) {
      next.eventSequence += 1;
      if (category !== "navigation") {
        next.stateRevision += 1;
        next.verification = { valid: false, actionId: null, verifiedAtRevision: null };
      }
    }

    let message = "Tindakan Windows berhasil.";
    if (payload.type === "open_windows") message = "Windows Desktop berhasil dibuka.";
    else if (payload.type === "windows_logoff_view") message = "Kembali ke Eksterior. Pengaturan Windows tetap tersimpan.";
    else if (payload.type === "windows_open_page") message = "Halaman Windows berhasil dibuka.";
    else if (payload.type === "windows_set_network_adapter") {
      message = payload.enabled
        ? "Adapter Ethernet diaktifkan. Lakukan Verifikasi Koneksi."
        : "Adapter Ethernet dinonaktifkan. Koneksi perlu diverifikasi ulang.";
    } else if (payload.type === "windows_end_task") {
      message = "Proses HeavyUpdater.exe berhasil dihentikan (End Task). Penggunaan CPU kembali normal.";
    } else if (payload.type === "windows_toggle_startup_app") {
      message = s.os.problemStartupDisabled
        ? "Aplikasi startup HeavyUpdater Service dinonaktifkan (Disabled)."
        : "Aplikasi startup HeavyUpdater Service diaktifkan (Enabled).";
    } else if (payload.type === "windows_update_driver") {
      message = "Driver grafis berhasil diperbarui ke NVIDIA GeForce Graphics (Working properly).";
    }

    return {
      session: next,
      status: category === "navigation" ? "navigated" : "applied",
      message
    };
  }

  global.PCSim = global.PCSim || {};
  global.PCSim.Engine = {
    REASON_MESSAGES,
    canAccessView,
    getAccessLockMessage,
    checkSuccessCriteria,
    isVerificationValid,
    createSession,
    evaluateHardwareGuard,
    executeHardwareAction,
    executeFirmwareAction,
    executeWindowsAction
  };
})(window);
