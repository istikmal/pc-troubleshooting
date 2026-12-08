(function (global) {
  "use strict";

  const REASON_MESSAGES = {
    VERIFY_REQUIRES_POWER_ON: "Verifikasi boot belum dapat dilakukan karena PC masih mati. Hubungkan listrik AC dan nyalakan PC terlebih dahulu.",
    SUCCESS_CRITERIA_NOT_MET: "Verifikasi belum berhasil. Periksa kembali kondisi hardware, konfigurasi, boot, dan tampilan monitor.",
    OPEN_CASE_REQUIRES_POWER_OFF_AND_AC_DISCONNECTED: "Tindakan tidak aman. Matikan PC dan cabut kabel AC sebelum membuka casing.",
    CASE_ALREADY_OPEN: "Casing sudah dalam keadaan terbuka.",
    CASE_ALREADY_CLOSED: "Casing sudah dalam keadaan tertutup.",
    CASE_MUST_BE_OPEN: "Buka casing terlebih dahulu untuk memeriksa atau menangani komponen internal.",
    INTERNAL_MAINTENANCE_REQUIRES_POWER_OFF_AC_DISCONNECTED: "Tindakan tidak aman. Matikan PC dan cabut kabel AC sebelum menangani komponen internal.",
    THERMAL_PASTE_REQUIRES_CPU_COOLER_REMOVED: "Lepas CPU Cooler terlebih dahulu sebelum membersihkan dan mengganti thermal paste.",
    THERMAL_PASTE_ALREADY_REPLACED: "Thermal paste sudah diganti.",
    CPU_COOLER_REQUIRES_NEW_THERMAL_PASTE: "Bersihkan thermal paste lama dan ganti dengan pasta baru sebelum memasang kembali CPU Cooler.",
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
    POWER_ON_REQUIRES_PSU_READY: "PC gagal menyala karena PSU belum terpasang atau konektor dayanya belum terhubung dengan benar.",
    POWER_ON_REQUIRES_COMPONENTS: "PC belum dapat dinyalakan: pasang kembali seluruh komponen dan sambungkan kabel video.",
    POWER_ON_REQUIRES_GPU_AND_REAR_FAN: "PC belum dapat dinyalakan. Pastikan PSU, GPU, dan kipas belakang terpasang kembali.",
    ACTION_NOT_IMPLEMENTED: "Tindakan ini belum didukung oleh simulator."
  };

  const PATH_DEFAULTS = {
    "physical.dimmLatchState": null,
    "physical.usbDevicePort": null,
    "physical.gpuSeated": true,
    "physical.cpuCoolerSeated": true,
    "physical.psuSeated": true,
    "firmware.savedSettings.turboBoostEnabled": true,
    "firmware.savedSettings.xmpProfile": "profile1",
    "firmware.savedSettings.usbControllerEnabled": true,
    "firmware.savedSettings.legacyUsbSupport": true,
    "firmware.savedSettings.sataMode": "ahci",
    "firmware.savedSettings.fanProfile": "standard",
    "firmware.savedSettings.bootMode": "uefi",
    "firmware.savedSettings.secureBootEnabled": true,
    "firmware.savedSettings.fastBootEnabled": true,
    "os.displayDriverStatus": "ok",
    "os.ipv4Mode": "dhcp",
    "os.ipv4Valid": true,
    "os.printSpoolerRunning": true,
    "os.printerOnline": true,
    "os.printerQueueCount": 0,
    "os.defaultPrinterId": "hp_laserjet",
    "os.testPagePrinted": false,
    "os.vmRunning": false
  };

  const COMPONENT_PROP_MAP = {
    psu: { installed: "psuInstalled", seated: "psuSeated", label: "PSU" },
    gpu: { installed: "gpuInstalled", seated: "gpuSeated", label: "GPU" },
    ssd: { installed: "ssdInstalled", label: "SSD" },
    cpu_cooler: { installed: "cpuCoolerInstalled", seated: "cpuCoolerSeated", label: "CPU Cooler" },
    rear_fan: { installed: "rearFanInstalled", label: "Kipas Belakang" }
  };

  const BIOS_FIELD_HANDLERS = {
    bios_set_active_cores: { tab: "cpu_configuration", tabLabel: "CPU Configuration", apply: (d, p) => { d.activeProcessorCores = p.cores; } },
    bios_set_virtualization: { tab: "cpu_configuration", tabLabel: "CPU Configuration", apply: (d, p) => { d.virtualizationEnabled = !!p.enabled; } },
    bios_set_turbo_boost: { tab: "cpu_configuration", tabLabel: "CPU Configuration", apply: (d, p) => { d.turboBoostEnabled = !!p.enabled; } },
    bios_set_xmp_profile: { tab: "cpu_configuration", tabLabel: "CPU Configuration", apply: (d, p) => { d.xmpProfile = p.profile; } },
    bios_set_usb_controller: { tab: "advanced", tabLabel: "Advanced", apply: (d, p) => { d.usbControllerEnabled = !!p.enabled; } },
    bios_set_legacy_usb: { tab: "advanced", tabLabel: "Advanced", apply: (d, p) => { d.legacyUsbSupport = !!p.enabled; } },
    bios_set_sata_mode: { tab: "advanced", tabLabel: "Advanced", apply: (d, p) => { d.sataMode = p.mode; } },
    bios_set_fan_profile: { tab: "advanced", tabLabel: "Advanced", apply: (d, p) => { d.fanProfile = p.profile; } },
    bios_set_boot_option: { tab: "boot", tabLabel: "Boot", apply: (d, p) => { d.bootOption1 = p.target; } },
    bios_set_boot_mode: { tab: "boot", tabLabel: "Boot", apply: (d, p) => { d.bootMode = p.mode; } },
    bios_set_secure_boot: { tab: "boot", tabLabel: "Boot", apply: (d, p) => { d.secureBootEnabled = !!p.enabled; } },
    bios_set_fast_boot: { tab: "boot", tabLabel: "Boot", apply: (d, p) => { d.fastBootEnabled = !!p.enabled; } }
  };

  function clone(obj) {
    return structuredClone(obj);
  }

  function getValueByPath(state, path) {
    const value = path.split(".").reduce((acc, key) => (acc == null ? undefined : acc[key]), state);
    if (value !== undefined) return value;
    if (Object.prototype.hasOwnProperty.call(PATH_DEFAULTS, path)) {
      return PATH_DEFAULTS[path];
    }
    return undefined;
  }

  function isValidIpv4(ip) {
    if (typeof ip !== "string") return false;
    const parts = ip.trim().split(".");
    if (parts.length !== 4) return false;
    return parts.every((part) => /^\d{1,3}$/.test(part) && Number(part) >= 0 && Number(part) <= 255);
  }

  function evaluateIpv4Config(osState) {
    if (osState.ipv4Mode === "dhcp") {
      return {
        valid: true,
        address: "192.168.1.50",
        subnet: "255.255.255.0",
        gateway: "192.168.1.1",
        dns: "8.8.8.8",
        reason: "DHCP memperoleh IP 192.168.1.50/24 dengan gateway 192.168.1.1."
      };
    }
    const addr = (osState.ipv4Address || "").trim();
    const subnet = (osState.ipv4Subnet || "").trim();
    const gw = (osState.ipv4Gateway || "").trim();
    const dns = (osState.ipv4Dns || "").trim();

    if (!isValidIpv4(addr) || !isValidIpv4(subnet) || !isValidIpv4(gw) || !isValidIpv4(dns)) {
      return { valid: false, reason: "Format IPv4, Subnet Mask, Gateway, atau DNS tidak valid." };
    }
    const octets = addr.split(".").map(Number);
    const sameSubnet = octets[0] === 192 && octets[1] === 168 && octets[2] === 1 && octets[3] >= 2 && octets[3] <= 254;
    if (!sameSubnet) {
      return { valid: false, reason: `Alamat IP ${addr} tidak berada pada subnet jaringan lokal 192.168.1.0/24.` };
    }
    if (subnet !== "255.255.255.0") {
      return { valid: false, reason: `Subnet Mask ${subnet} tidak sesuai dengan jaringan lokal (255.255.255.0).` };
    }
    if (gw !== "192.168.1.1") {
      return { valid: false, reason: `Default Gateway ${gw} tidak dapat dijangkau (seharusnya 192.168.1.1).` };
    }
    return { valid: true, address: addr, subnet, gateway: gw, dns, reason: `Konfigurasi IPv4 statis ${addr}/24 terhubung ke gateway ${gw}.` };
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
      p.gpuInstalled !== false &&
      p.gpuSeated !== false &&
      p.cpuCoolerInstalled !== false &&
      p.cpuCoolerSeated !== false
    );
  }

  function deriveOperationalOnPowerOn(state, bootPolicy = {}) {
    const op = state.operational;
    const fw = state.firmware.savedSettings;
    op.power = "on";
    op.post = isPostHealthy(state) ? "success" : "failed";
    if (op.post === "failed") {
      op.boot = "not_started";
    } else {
      const targetOk =
        fw.bootOption1 === "windows_boot_manager" ||
        bootPolicy.nonWindowsFirstTarget === "fallback_to_windows";
      const sataOk = !bootPolicy.requiredSataMode || (fw.sataMode ?? "ahci") === bootPolicy.requiredSataMode;
      const modeOk = !bootPolicy.requiredBootMode || (fw.bootMode ?? "uefi") === bootPolicy.requiredBootMode;
      const bootOk = targetOk && sataOk && modeOk && state.physical.ssdInstalled === true && state.os.installed;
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
        return { status: "blocked_unsafe", reasonCode: "OPEN_CASE_REQUIRES_POWER_OFF_AND_AC_DISCONNECTED" };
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
      actionId === "replace_thermal_paste" ||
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
      actionId === "replace_thermal_paste" ||
      ["inspect_ram", "inspect_dimm_latch", "open_dimm_latch", "close_dimm_latch"].includes(actionId);

    if (requiresSafeMaintenance && !isSafeMaintenance) {
      return { status: "blocked_unsafe", reasonCode: "INTERNAL_MAINTENANCE_REQUIRES_POWER_OFF_AC_DISCONNECTED" };
    }

    if (actionId === "connect_video" || actionId === "disconnect_video") {
      if (!isSafeMaintenance) {
        return caseDef.behavior.videoActionUnsafePenalty
          ? { status: "blocked_unsafe", reasonCode: "VIDEO_REQUIRES_POWER_OFF_AND_AC_DISCONNECTED" }
          : { status: "blocked", reasonCode: "VIDEO_REQUIRES_POWER_OFF_NO_PENALTY" };
      }
      if (p.videoCableConnected === (actionId === "connect_video")) {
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
      return isOff ? { status: "blocked", reasonCode: "POWER_ALREADY_OFF" } : { status: "allowed" };
    }

    if (actionId === "power_on") {
      if (!isOff) return { status: "blocked", reasonCode: "POWER_ALREADY_ON" };
      if (!p.acConnected) return { status: "blocked", reasonCode: "POWER_ON_REQUIRES_AC" };
      if (p.psuSeated === false || !p.psuInstalled) {
        return { status: "blocked", reasonCode: "POWER_ON_REQUIRES_PSU_READY" };
      }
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
      } else if (!p.psuInstalled || !p.gpuInstalled || !p.rearFanInstalled) {
        return { status: "blocked", reasonCode: "POWER_ON_REQUIRES_GPU_AND_REAR_FAN" };
      }
      return { status: "allowed" };
    }

    if (actionId === "verify_boot") {
      return isOff ? { status: "blocked", reasonCode: "VERIFY_REQUIRES_POWER_ON" } : { status: "allowed" };
    }

    if (actionId === "open_dimm_latch") {
      return p.dimmLatchState === "open" ? { status: "blocked", reasonCode: "LATCH_ALREADY_OPEN" } : { status: "allowed" };
    }

    if (actionId === "close_dimm_latch") {
      return !p.ramInstalled || p.dimmLatchState === "closed"
        ? { status: "blocked", reasonCode: "LATCH_NOT_READY_TO_CLOSE" }
        : { status: "allowed" };
    }

    if (actionId === "remove_ram" || actionId === "install_ram") {
      const wantInstall = actionId === "install_ram";
      return p.dimmLatchState !== "open" || p.ramInstalled === wantInstall
        ? { status: "blocked", reasonCode: "RAM_REQUIRES_OPEN_LATCH_AND_VALID_INSTALLATION_STATE" }
        : { status: "allowed" };
    }

    if (actionId === "replace_thermal_paste") {
      if (caseDef.caseId !== "CASE-020") return { status: "blocked", reasonCode: "ACTION_NOT_IN_CASE" };
      if (p.cpuCoolerInstalled !== false) {
        return { status: "blocked", reasonCode: "THERMAL_PASTE_REQUIRES_CPU_COOLER_REMOVED" };
      }
      if (p.thermalPasteReplaced) {
        return { status: "blocked", reasonCode: "THERMAL_PASTE_ALREADY_REPLACED" };
      }
      return { status: "allowed" };
    }

    if (actionId === "install_cpu_cooler" && caseDef.caseId === "CASE-020" && !p.thermalPasteReplaced) {
      return { status: "blocked", reasonCode: "CPU_COOLER_REQUIRES_NEW_THERMAL_PASTE" };
    }

    const compMatch = actionId.match(/^(remove|install)_(psu|gpu|ssd|cpu_cooler|rear_fan)$/);
    if (compMatch) {
      const wantInstall = compMatch[1] === "install";
      const cfg = COMPONENT_PROP_MAP[compMatch[2]];
      const isCurrentlyReady = p[cfg.installed] && (cfg.seated ? p[cfg.seated] !== false : true);
      if (wantInstall && isCurrentlyReady) {
        return { status: "blocked", reasonCode: "COMPONENT_ALREADY_IN_TARGET_STATE" };
      }
      if (!wantInstall && !p[cfg.installed]) {
        return { status: "blocked", reasonCode: "COMPONENT_ALREADY_IN_TARGET_STATE" };
      }
      return { status: "allowed" };
    }

    return { status: "allowed" };
  }

  function formatActionSuccessMessage(actionId, prevState, nextState, warningCode) {
    const compMatch = actionId.match(/^(remove|install)_(psu|gpu|ssd|cpu_cooler|rear_fan)$/);
    if (compMatch) {
      const cfg = COMPONENT_PROP_MAP[compMatch[2]];
      return compMatch[1] === "remove"
        ? `${cfg.label} berhasil dilepas. Pasang kembali sebelum menyalakan PC.`
        : `${cfg.label} berhasil dipasang kembali dengan benar.`;
    }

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
      case "replace_thermal_paste":
        return "Thermal paste lama dibersihkan dan diganti dengan pasta baru.";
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
    const meta = global.PCSim.ACTION_META[actionId];
    if (!meta) {
      return { session: clone(session), status: "blocked", message: REASON_MESSAGES.ACTION_NOT_IMPLEMENTED };
    }

    if (session.state.ui.subView !== "none" || session.state.ui.baseView !== meta.viewId) {
      return { session: clone(session), status: "blocked", message: REASON_MESSAGES.WRONG_VIEW };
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
      return { session: next, status: "observed", observation: obs, message: obs.message };
    }

    if (actionId === "verify_boot") {
      if (caseDef.successCriteria.verificationActionId !== "verify_boot") {
        return { session: clone(session), status: "blocked", message: "Verifikasi boot tidak digunakan pada kasus ini." };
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

    let warningCode = null;
    if (actionId === "open_case" || actionId === "close_case") {
      state.physical.caseOpen = actionId === "open_case";
    } else if (actionId === "open_dimm_latch") {
      state.physical.dimmLatchState = "open";
      if (caseDef.behavior.latchFixesLooseRam && state.physical.ramInstalled) {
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
    } else if (actionId === "replace_thermal_paste") {
      state.physical.thermalPasteReplaced = true;
    } else if (/^(remove|install)_(psu|gpu|ssd|cpu_cooler|rear_fan)$/.test(actionId)) {
      const wantInstall = actionId.startsWith("install_");
      const key = actionId.replace(/^(remove|install)_/, "");
      const cfg = COMPONENT_PROP_MAP[key];
      state.physical[cfg.installed] = wantInstall;
      if (cfg.seated) state.physical[cfg.seated] = wantInstall;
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

    if (
      state.physical.ramInstalled &&
      state.physical.ramSeated &&
      state.physical.dimmLatchState === "closed" &&
      state.physical.psuInstalled &&
      state.physical.psuSeated !== false &&
      state.physical.gpuInstalled &&
      state.physical.gpuSeated !== false &&
      state.physical.ssdInstalled &&
      state.physical.cpuCoolerInstalled &&
      state.physical.cpuCoolerSeated !== false &&
      state.physical.rearFanInstalled &&
      state.physical.videoCableConnected
    ) {
      next.physicalRepairEverSucceeded = true;
    }

    next.eventSequence += 1;
    next.stateRevision += 1;
    next.verification = { valid: false, actionId: null, verifiedAtRevision: null };

    return {
      session: next,
      status: warningCode ? "warning" : "applied",
      warningCode,
      message: formatActionSuccessMessage(actionId, prevState, state, warningCode)
    };
  }

  function executeFirmwareAction(caseDef, session, payload) {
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
      if (!p.acConnected || !p.psuInstalled || p.psuSeated === false || !isPostHealthy(s)) {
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
    } else if (BIOS_FIELD_HANDLERS[payload.type]) {
      const handler = BIOS_FIELD_HANDLERS[payload.type];
      if (ui.subView !== "bios" || ui.biosTab !== handler.tab || !fw.draftSettings) {
        return { session: clone(session), status: "blocked", message: `Buka tab ${handler.tabLabel} terlebih dahulu.` };
      }
      handler.apply(fw.draftSettings, payload);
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
      const ipv4Eval = evaluateIpv4Config(s.os);
      s.os.ipv4Valid = ipv4Eval.valid;
      const connected = !!s.os.networkAdapterEnabled && ipv4Eval.valid && checkSuccessCriteria(caseDef, next);
      next.verification = {
        valid: connected,
        actionId: "verify_network",
        verifiedAtRevision: connected ? next.stateRevision : null
      };
      return {
        session: next,
        status: connected ? "verified" : "verification_failed",
        message: connected
          ? `Verifikasi koneksi berhasil. ${ipv4Eval.reason}`
          : !s.os.networkAdapterEnabled
            ? "Koneksi belum tersedia. Aktifkan adapter Ethernet terlebih dahulu."
            : `Koneksi gagal: ${ipv4Eval.reason}`
      };
    }

    let category = "configuration";
    let customMessage = null;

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
      customMessage = "Windows Desktop berhasil dibuka.";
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
        payload.page === "vm_app" ||
        payload.page === "cmd" ||
        ui.windowsPage === "control_panel" ||
        ui.windowsPage === payload.page;
      if (!allowedFromHere) {
        return { session: clone(session), status: "blocked", message: "Buka Control Panel dahulu." };
      }
      ui.windowsPage = payload.page;
      customMessage = "Halaman Windows berhasil dibuka.";
    } else if (payload.type === "windows_set_network_adapter") {
      if (ui.subView !== "windows" || ui.windowsPage !== "network_connections") {
        return { session: clone(session), status: "blocked", message: "Buka halaman Network Connections terlebih dahulu." };
      }
      s.os.networkAdapterEnabled = !!payload.enabled;
      customMessage = payload.enabled
        ? "Adapter Ethernet diaktifkan. Lakukan Verifikasi Koneksi."
        : "Adapter Ethernet dinonaktifkan. Koneksi perlu diverifikasi ulang.";
    } else if (payload.type === "windows_configure_ipv4") {
      if (ui.subView !== "windows" || ui.windowsPage !== "network_connections") {
        return { session: clone(session), status: "blocked", message: "Buka halaman Network Connections terlebih dahulu." };
      }
      s.os.ipv4Mode = payload.mode === "static" ? "static" : "dhcp";
      if (s.os.ipv4Mode === "dhcp") {
        s.os.ipv4Address = "192.168.1.50";
        s.os.ipv4Subnet = "255.255.255.0";
        s.os.ipv4Gateway = "192.168.1.1";
        s.os.ipv4Dns = "8.8.8.8";
      } else {
        s.os.ipv4Address = (payload.address || "").trim();
        s.os.ipv4Subnet = (payload.subnet || "").trim();
        s.os.ipv4Gateway = (payload.gateway || "").trim();
        s.os.ipv4Dns = (payload.dns || "").trim();
      }
      const ipv4Eval = evaluateIpv4Config(s.os);
      s.os.ipv4Valid = ipv4Eval.valid;
      customMessage = ipv4Eval.valid
        ? `Pengaturan IPv4 diterapkan (${ipv4Eval.reason}). Klik Verify Connection untuk memverifikasi.`
        : `Pengaturan IPv4 disimpan, namun bermasalah: ${ipv4Eval.reason}`;
    } else if (payload.type === "windows_restart_spooler") {
      if (ui.subView !== "windows" || ui.windowsPage !== "devices_printers") {
        return { session: clone(session), status: "blocked", message: "Buka Devices and Printers terlebih dahulu." };
      }
      s.os.printSpoolerRunning = true;
      customMessage = "Layanan Print Spooler berhasil dijalankan ulang (Running).";
    } else if (payload.type === "windows_clear_print_queue") {
      if (ui.subView !== "windows" || ui.windowsPage !== "devices_printers") {
        return { session: clone(session), status: "blocked", message: "Buka Devices and Printers terlebih dahulu." };
      }
      s.os.printerQueueCount = 0;
      s.os.printerQueuePaused = false;
      s.os.printerOnline = true;
      customMessage = "Antrean cetak dibersihkan dan status printer diubah ke Online / Ready.";
    } else if (payload.type === "windows_cancel_print_job") {
      if (ui.subView !== "windows" || ui.windowsPage !== "devices_printers") {
        return { session: clone(session), status: "blocked", message: "Buka Devices and Printers terlebih dahulu." };
      }
      const currentCount = s.os.printerQueueCount ?? 0;
      s.os.printerQueueCount = Math.max(0, currentCount - 1);
      if (s.os.printerQueueCount === 0) {
        s.os.printerQueuePaused = false;
      }
      customMessage = `Dokumen dibatalkan dari Print Queue. Sisa antrean: ${s.os.printerQueueCount} dokumen.`;
    } else if (payload.type === "windows_toggle_printer_online") {
      if (ui.subView !== "windows" || ui.windowsPage !== "devices_printers") {
        return { session: clone(session), status: "blocked", message: "Buka Devices and Printers terlebih dahulu." };
      }
      s.os.printerOnline = !(s.os.printerOnline !== false);
      s.os.printerQueuePaused = !s.os.printerOnline;
      customMessage = s.os.printerOnline
        ? "Printer diubah ke mode Online (Ready)."
        : "Printer diubah ke mode Use Printer Offline.";
    } else if (payload.type === "windows_set_default_printer") {
      if (ui.subView !== "windows" || ui.windowsPage !== "devices_printers") {
        return { session: clone(session), status: "blocked", message: "Buka Devices and Printers terlebih dahulu." };
      }
      s.os.defaultPrinterId = payload.printerId;
      customMessage = `Printer default diubah ke ${payload.printerId === "hp_laserjet" ? "HP LaserJet Pro M404" : "Microsoft Print to PDF"}.`;
    } else if (payload.type === "windows_print_test_page") {
      if (ui.subView !== "windows" || ui.windowsPage !== "devices_printers") {
        return { session: clone(session), status: "blocked", message: "Buka Devices and Printers terlebih dahulu." };
      }
      const ready =
        s.os.printSpoolerRunning !== false &&
        s.os.printerOnline !== false &&
        !s.os.printerQueuePaused &&
        (s.os.printerQueueCount ?? 0) === 0 &&
        s.os.defaultPrinterId === "hp_laserjet";
      if (!ready) {
        return {
          session: clone(session),
          status: "verification_failed",
          message: "Test Page gagal dicetak. Pastikan Print Spooler berjalan, printer default benar, status Online, dan antrean cetak bersih."
        };
      }
      s.os.testPagePrinted = true;
      customMessage = "Test Page berhasil dicetak melalui HP LaserJet Pro M404!";
    } else if (payload.type === "windows_end_task") {
      if (ui.subView !== "windows" || ui.windowsPage !== "task_manager") {
        return { session: clone(session), status: "blocked", message: "Buka Task Manager terlebih dahulu." };
      }
      s.os.problemAppRunning = false;
      customMessage = "Proses HeavyUpdater.exe berhasil dihentikan (End Task). Penggunaan CPU kembali normal.";
    } else if (payload.type === "windows_toggle_startup_app") {
      if (ui.subView !== "windows" || ui.windowsPage !== "task_manager") {
        return { session: clone(session), status: "blocked", message: "Buka Task Manager terlebih dahulu." };
      }
      s.os.problemStartupDisabled = !s.os.problemStartupDisabled;
      customMessage = s.os.problemStartupDisabled
        ? "Aplikasi startup HeavyUpdater Service dinonaktifkan (Disabled)."
        : "Aplikasi startup HeavyUpdater Service diaktifkan (Enabled).";
    } else if (payload.type === "windows_update_driver") {
      if (ui.subView !== "windows" || ui.windowsPage !== "device_manager") {
        return { session: clone(session), status: "blocked", message: "Buka Device Manager terlebih dahulu." };
      }
      s.os.displayDriverStatus = "ok";
      customMessage = "Driver grafis berhasil diperbarui ke NVIDIA GeForce Graphics (Working properly).";
    } else if (payload.type === "windows_start_vm") {
      if (ui.subView !== "windows" || ui.windowsPage !== "vm_app") {
        return { session: clone(session), status: "blocked", message: "Buka VM Manager terlebih dahulu." };
      }
      if (!s.firmware.savedSettings.virtualizationEnabled) {
        s.os.vmRunning = false;
        return {
          session: next,
          status: "verification_failed",
          message: "Gagal menjalankan VM: VT-x / AMD-V Hardware Virtualization tidak aktif di BIOS/UEFI (E_FAIL)."
        };
      }
      s.os.vmRunning = true;
      customMessage = "Ubuntu Server 24.04 LTS berhasil dijalankan (Running · Hardware Virtualization Active).";
    } else if (payload.type === "windows_stop_vm") {
      if (ui.subView !== "windows" || ui.windowsPage !== "vm_app") {
        return { session: clone(session), status: "blocked", message: "Buka VM Manager terlebih dahulu." };
      }
      s.os.vmRunning = false;
      customMessage = "Ubuntu Server 24.04 LTS dihentikan (Powered Off).";
    } else if (payload.type === "windows_logoff_view") {
      category = "navigation";
      if (ui.subView !== "windows") {
        return { session: clone(session), status: "blocked", message: "Windows belum dibuka." };
      }
      ui.subView = "none";
      ui.windowsPage = null;
      customMessage = "Kembali ke Eksterior. Pengaturan Windows tetap tersimpan.";
    }

    const changed = JSON.stringify(session.state) !== JSON.stringify(next.state);
    if (changed) {
      next.eventSequence += 1;
      if (category !== "navigation") {
        next.stateRevision += 1;
        next.verification = { valid: false, actionId: null, verifiedAtRevision: null };
      }
    }

    return {
      session: next,
      status: category === "navigation" ? "navigated" : "applied",
      message: customMessage || "Tindakan Windows berhasil."
    };
  }

  global.PCSim = global.PCSim || {};
  global.PCSim.Engine = {
    REASON_MESSAGES,
    evaluateIpv4Config,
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
