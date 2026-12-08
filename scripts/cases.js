(function (global) {
  "use strict";

  const ACTION_META = {
    inspect_monitor: { viewId: "exterior", targetId: "monitor", label: "Periksa Monitor" },
    inspect_monitor_input: { viewId: "exterior", targetId: "monitor", label: "Periksa Input Monitor" },
    inspect_monitor_power: { viewId: "exterior", targetId: "monitor", label: "Periksa Daya Monitor" },
    enter_bios: { viewId: "exterior", targetId: "monitor", label: "Masuk BIOS" },
    open_windows: { viewId: "exterior", targetId: "monitor", label: "Masuk Windows" },

    power_off: { viewId: "exterior", targetId: "pc_system", label: "Matikan PC" },
    disconnect_ac: { viewId: "exterior", targetId: "pc_system", label: "Cabut AC" },
    open_case: { viewId: "exterior", targetId: "pc_system", label: "Buka Casing" },
    close_case: { viewId: "exterior", targetId: "pc_system", label: "Tutup Casing" },
    connect_ac: { viewId: "exterior", targetId: "pc_system", label: "Hubungkan AC" },
    power_on: { viewId: "exterior", targetId: "pc_system", label: "Nyalakan PC" },
    verify_boot: { viewId: "exterior", targetId: "pc_system", label: "Verifikasi Boot" },

    inspect_video: { viewId: "rear", targetId: "video_connector", label: "Periksa Kabel Video" },
    disconnect_video: { viewId: "rear", targetId: "video_connector", label: "Lepas Kabel Video" },
    connect_video: { viewId: "rear", targetId: "video_connector", label: "Pasang Kabel Video" },

    inspect_power_inlet: { viewId: "rear", targetId: "psu_inlet", label: "Periksa Soket Daya PSU" },
    inspect_io_ports: { viewId: "rear", targetId: "motherboard_io", label: "Periksa Port I/O" },
    inspect_usb_ports: { viewId: "rear", targetId: "motherboard_io", label: "Periksa Port USB" },
    move_usb_device: { viewId: "rear", targetId: "motherboard_io", label: "Pindahkan Perangkat ke Port USB yang Berfungsi" },
    inspect_lan_port: { viewId: "rear", targetId: "motherboard_io", label: "Periksa Port LAN" },

    inspect_rear_fan: { viewId: "rear", targetId: "rear_fan", label: "Periksa Kipas Belakang" },
    remove_rear_fan: { viewId: "rear", targetId: "rear_fan", label: "Lepas Kipas Belakang" },
    install_rear_fan: { viewId: "rear", targetId: "rear_fan", label: "Pasang Kipas Belakang" },

    inspect_motherboard: { viewId: "interior", targetId: "motherboard", label: "Periksa Motherboard" },
    inspect_motherboard_led: { viewId: "interior", targetId: "motherboard", label: "Periksa Indikator Motherboard" },
    inspect_cpu_socket: { viewId: "interior", targetId: "motherboard", label: "Periksa Area Soket CPU" },

    inspect_ram: { viewId: "interior", targetId: "ram", label: "Periksa RAM" },
    remove_ram: { viewId: "interior", targetId: "ram", label: "Lepas RAM" },
    install_ram: { viewId: "interior", targetId: "ram", label: "Pasang RAM" },

    inspect_dimm_latch: { viewId: "interior", targetId: "dimm_latch", label: "Periksa Pengunci DIMM" },
    open_dimm_latch: { viewId: "interior", targetId: "dimm_latch", label: "Buka Pengunci DIMM" },
    close_dimm_latch: { viewId: "interior", targetId: "dimm_latch", label: "Tutup/Kencangkan Pengunci DIMM" },

    inspect_psu: { viewId: "interior", targetId: "psu", label: "Periksa PSU" },
    remove_psu: { viewId: "interior", targetId: "psu", label: "Lepas PSU" },
    install_psu: { viewId: "interior", targetId: "psu", label: "Pasang PSU" },

    inspect_gpu: { viewId: "interior", targetId: "gpu", label: "Periksa GPU" },
    remove_gpu: { viewId: "interior", targetId: "gpu", label: "Lepas GPU" },
    install_gpu: { viewId: "interior", targetId: "gpu", label: "Pasang GPU" },

    inspect_ssd: { viewId: "interior", targetId: "ssd", label: "Periksa SSD" },
    remove_ssd: { viewId: "interior", targetId: "ssd", label: "Lepas SSD" },
    install_ssd: { viewId: "interior", targetId: "ssd", label: "Pasang SSD" },

    inspect_cpu_cooler: { viewId: "interior", targetId: "cpu_cooler", label: "Periksa CPU Cooler" },
    remove_cpu_cooler: { viewId: "interior", targetId: "cpu_cooler", label: "Lepas CPU Cooler" },
    install_cpu_cooler: { viewId: "interior", targetId: "cpu_cooler", label: "Pasang CPU Cooler" },
    replace_thermal_paste: { viewId: "interior", targetId: "cpu_cooler", label: "Bersihkan dan Ganti Thermal Paste" }
  };

  function getTargetActions(targetId) {
    return Object.keys(ACTION_META).filter((id) => ACTION_META[id].targetId === targetId);
  }

  const STANDARD_HARDWARE_ACTIONS = [
    "inspect_monitor",
    "inspect_video",
    "power_off",
    "disconnect_ac",
    "open_case",
    "close_case",
    "inspect_motherboard_led",
    "inspect_ram",
    "inspect_dimm_latch",
    "open_dimm_latch",
    "close_dimm_latch",
    "remove_ram",
    "install_ram",
    "inspect_psu",
    "remove_psu",
    "install_psu",
    "inspect_gpu",
    "remove_gpu",
    "install_gpu",
    "inspect_ssd",
    "remove_ssd",
    "install_ssd",
    "inspect_cpu_cooler",
    "remove_cpu_cooler",
    "install_cpu_cooler",
    "inspect_rear_fan",
    "remove_rear_fan",
    "install_rear_fan",
    "inspect_motherboard",
    "inspect_cpu_socket",
    "inspect_power_inlet",
    "inspect_io_ports",
    "inspect_usb_ports",
    "inspect_lan_port",
    "inspect_monitor_input",
    "inspect_monitor_power",
    "disconnect_video",
    "connect_video",
    "connect_ac",
    "power_on",
    "verify_boot"
  ];

  const SHARED_HARDWARE_DIAGNOSIS_OPTIONS = [
    { id: "DIA-01", label: "Kabel video monitor tidak terhubung dengan benar" },
    { id: "DIA-02", label: "GPU mengalami gangguan" },
    { id: "DIA-04", label: "Suplai daya PSU ke komponen mengalami gangguan" },
    { id: "DIA-03", label: "RAM tidak terpasang sempurna" },
    { id: "DIA-05", label: "Sumber input monitor tidak sesuai" }
  ];

  const CASES = {
    "PRAC-01": {
      displayId: "PRAC-01",
      caseId: "CASE-001",
      summaryTitle: "Komputer Menyala, tetapi Monitor Tidak Menampilkan Gambar",
      resetStatusText: "Skenario direset. PC menyala, monitor menampilkan No Signal, dan casing tertutup.",
      behavior: {
        latchFixesLooseRam: false,
        allowForcedShutdownOnDisconnectAc: false,
        videoActionUnsafePenalty: false,
        requirePhysicalRepairEverSucceeded: true,
        keyEvidenceCodes: ["MONITOR_NO_SIGNAL", "DRAM_LED_FAULT", "DIMM_LATCH_LOOSE", "RAM_LOOSE", "VIDEO_NORMAL"]
      },
      initialState: {
        physical: {
          acConnected: true,
          caseOpen: false,
          ramInstalled: true,
          ramSeated: false,
          dimmLatchState: "loose",
          psuInstalled: true,
          gpuInstalled: true,
          ssdInstalled: true,
          cpuCoolerInstalled: true,
          rearFanInstalled: true,
          videoCableConnected: true,
          processorAvailableCores: 4,
          printerUsbConnected: true
        },
        firmware: {
          savedSettings: {
            activeProcessorCores: "all",
            virtualizationEnabled: true,
            bootOption1: "windows_boot_manager"
          },
          draftSettings: null
        },
        os: {
          installed: true,
          networkAdapterEnabled: true,
          defaultPrinterId: null,
          printerQueuePaused: false
        },
        operational: {
          power: "on",
          post: "failed",
          boot: "not_started",
          display: "no_signal"
        },
        ui: {
          baseView: "exterior",
          subView: "none",
          biosTab: null,
          windowsPage: null
        }
      },
      bootPolicy: {
        nonWindowsFirstTarget: "fallback_to_windows"
      },
      actionIds: STANDARD_HARDWARE_ACTIONS,
      firmwareActions: [],
      windowsActions: [],
      observationRules: {
        inspect_monitor: [
          { when: { path: "operational.power", equals: "off" }, code: "MONITOR_INACTIVE", message: "Layar monitor gelap atau standby." },
          { when: { path: "operational.display", equals: "desktop" }, code: "MONITOR_DESKTOP", message: "Monitor menampilkan desktop." },
          { code: "MONITOR_NO_SIGNAL", message: "Monitor menampilkan No Signal." }
        ],
        inspect_video: [
          { when: { path: "physical.videoCableConnected", equals: false }, code: "VIDEO_DISCONNECTED", message: "Kabel video terlepas dari konektor." },
          { code: "VIDEO_NORMAL", message: "Kabel video terhubung dengan baik." }
        ],
        inspect_motherboard_led: [
          { when: { path: "operational.power", equals: "off" }, code: "DRAM_LED_INACTIVE", message: "Indikator DRAM tidak menyala." },
          { when: { path: "operational.post", equals: "failed" }, code: "DRAM_LED_FAULT", message: "Indikator DRAM menunjukkan gangguan memori." },
          { code: "DRAM_LED_NORMAL", message: "Indikator DRAM normal." }
        ],
        inspect_ram: [
          { when: { path: "physical.ramInstalled", equals: false }, code: "RAM_SLOT_EMPTY", message: "Modul RAM tidak ada pada slot DIMM." },
          { when: { path: "physical.ramSeated", equals: false }, code: "RAM_LOOSE", message: "RAM kendor dan tidak terpasang sempurna pada slot DIMM." },
          { code: "RAM_SEATED", message: "RAM terpasang dengan benar." }
        ],
        inspect_dimm_latch: [
          { when: { path: "physical.dimmLatchState", equals: "open" }, code: "DIMM_LATCH_OPEN", message: "Pengunci DIMM dalam posisi terbuka." },
          { when: { path: "physical.dimmLatchState", equals: "loose" }, code: "DIMM_LATCH_LOOSE", message: "Pengunci DIMM tidak rapat." },
          { code: "DIMM_LATCH_CLOSED", message: "Pengunci DIMM sudah tertutup rapat." }
        ],
        inspect_psu: [
          { when: { path: "physical.psuInstalled", equals: false }, code: "PSU_REMOVED", message: "PSU sedang dilepas dari komputer." },
          { code: "PSU_NORMAL", message: "PSU dalam kondisi normal dan konektor dayanya terpasang baik." }
        ],
        inspect_gpu: [
          { when: { path: "physical.gpuInstalled", equals: false }, code: "GPU_REMOVED", message: "GPU sedang dilepas dari komputer." },
          { code: "GPU_NORMAL", message: "GPU terpasang baik pada slot ekspansi dan kondisi fisiknya normal." }
        ],
        inspect_ssd: [
          { when: { path: "physical.ssdInstalled", equals: false }, code: "SSD_REMOVED", message: "SSD sedang dilepas dari komputer." },
          { code: "SSD_NORMAL", message: "SSD terpasang dan koneksi penyimpanannya dalam kondisi baik." }
        ],
        inspect_cpu_cooler: [
          { when: { path: "physical.cpuCoolerInstalled", equals: false }, code: "CPU_COOLER_REMOVED", message: "CPU Cooler sedang dilepas dari komputer." },
          { when: { path: "operational.power", equals: "on" }, code: "CPU_COOLER_NORMAL", message: "Kipas CPU Cooler berputar normal dan thermal paste dalam kondisi baik." },
          { code: "CPU_COOLER_OFF", message: "CPU Cooler terpasang dengan baik; thermal paste dalam kondisi baik. Kipas tidak berputar karena PC mati." }
        ],
        inspect_rear_fan: [
          { when: { path: "physical.rearFanInstalled", equals: false }, code: "REAR_FAN_REMOVED", message: "Kipas belakang sedang dilepas dari komputer." },
          { code: "REAR_FAN_NORMAL", message: "Kipas ventilasi belakang berfungsi normal." }
        ],
        inspect_motherboard: [
          { code: "MOTHERBOARD_VISUAL_NORMAL", message: "Papan motherboard dan konektornya terlihat normal." }
        ],
        inspect_cpu_socket: [
          { code: "CPU_SOCKET_NORMAL", message: "Area soket prosesor terlihat normal; CPU Cooler menutupi prosesor." }
        ],
        inspect_power_inlet: [
          { code: "POWER_INLET_NORMAL", message: "Soket input daya PSU dalam kondisi fisik normal." }
        ],
        inspect_io_ports: [
          { code: "IO_PORTS_NORMAL", message: "Port I/O motherboard dalam kondisi fisik normal." }
        ],
        inspect_usb_ports: [
          { code: "USB_PORTS_NORMAL", message: "Port USB terlihat normal dan tidak ada kerusakan konektor." }
        ],
        inspect_lan_port: [
          { code: "LAN_PORT_NORMAL", message: "Konektor Ethernet pada rear panel dalam kondisi fisik normal." }
        ],
        inspect_monitor_input: [
          { code: "MONITOR_INPUT_NORMAL", message: "Sumber input monitor sudah sesuai dengan kabel video." }
        ],
        inspect_monitor_power: [
          { code: "MONITOR_POWER_NORMAL", message: "Catu daya monitor dan indikator daya bekerja normal." }
        ]
      },
      successCriteria: {
        conditions: [
          { path: "physical.ramInstalled", equals: true },
          { path: "physical.ramSeated", equals: true },
          { path: "physical.dimmLatchState", equals: "closed" },
          { path: "physical.psuInstalled", equals: true },
          { path: "physical.gpuInstalled", equals: true },
          { path: "physical.ssdInstalled", equals: true },
          { path: "physical.cpuCoolerInstalled", equals: true },
          { path: "physical.rearFanInstalled", equals: true },
          { path: "physical.videoCableConnected", equals: true },
          { path: "operational.power", equals: "on" },
          { path: "operational.post", equals: "success" },
          { path: "operational.boot", equals: "success" },
          { path: "operational.display", equals: "desktop" }
        ],
        verificationActionId: "verify_boot"
      },
      learning: {
        hints: [
          "Pisahkan gejala tampilan dari proses POST; catat kapan gangguan mulai muncul.",
          "Gunakan indikator motherboard dan hasil pemeriksaan fisik untuk menguji beberapa kemungkinan.",
          "Sebelum menangani komponen internal, matikan PC dan putuskan AC. Pastikan komponen yang diperiksa terpasang aman sebelum pengujian ulang."
        ],
        diagnosisOptions: SHARED_HARDWARE_DIAGNOSIS_OPTIONS,
        diagnosisMatch: "DIA-03",
        correctDiagnosisFeedback: "Diagnosis sesuai dengan kasus latihan. Cocokkan dugaan ini dengan hasil pemeriksaan RAM/pengunci DIMM, kemudian pastikan pemulihan melalui POST/boot dan verifikasi eksplisit.",
        incorrectDiagnosisFeedback: "Diagnosis belum sesuai dengan kasus latihan. Periksa lagi hasil observasi, termasuk indikator POST serta kondisi fisik komponen yang relevan.",
        rootCause: "RAM semula tidak terpasang sempurna dan pengunci DIMM tidak rapat. Mengencangkan pengunci saja tidak cukup jika kedudukan RAM belum diperbaiki.",
        safeRepair: "Matikan PC, cabut AC, buka casing, periksa RAM dan penguncinya; buka pengunci, lepas lalu pasang RAM dengan benar, kencangkan pengunci, hubungkan AC dan nyalakan PC. Konfirmasikan POST/boot dengan tindakan verifikasi."
      }
    },

    "PRAC-02": {
      displayId: "PRAC-02",
      caseId: "CASE-002",
      summaryTitle: "Komputer Menyala, tetapi Monitor Tidak Menampilkan Gambar",
      resetStatusText: "Skenario direset. PC menyala, monitor menampilkan No Signal, dan casing tertutup.",
      behavior: {
        latchFixesLooseRam: true,
        allowForcedShutdownOnDisconnectAc: false,
        videoActionUnsafePenalty: true,
        requirePhysicalRepairEverSucceeded: false
      },
      initialState: {
        physical: {
          acConnected: true,
          caseOpen: false,
          ramInstalled: true,
          ramSeated: true,
          dimmLatchState: "closed",
          psuInstalled: true,
          gpuInstalled: true,
          ssdInstalled: true,
          cpuCoolerInstalled: true,
          rearFanInstalled: true,
          videoCableConnected: false,
          processorAvailableCores: 4,
          printerUsbConnected: true
        },
        firmware: {
          savedSettings: {
            activeProcessorCores: "all",
            virtualizationEnabled: true,
            bootOption1: "windows_boot_manager"
          },
          draftSettings: null
        },
        os: {
          installed: true,
          networkAdapterEnabled: true,
          defaultPrinterId: null,
          printerQueuePaused: false
        },
        operational: {
          power: "on",
          post: "success",
          boot: "success",
          display: "no_signal"
        },
        ui: {
          baseView: "exterior",
          subView: "none",
          biosTab: null,
          windowsPage: null
        }
      },
      bootPolicy: {
        nonWindowsFirstTarget: "fallback_to_windows"
      },
      actionIds: STANDARD_HARDWARE_ACTIONS,
      firmwareActions: [],
      windowsActions: [],
      observationRules: {
        inspect_monitor: [
          { when: { path: "operational.display", equals: "no_signal" }, code: "MONITOR_NO_SIGNAL", message: "Monitor menyala, tetapi tidak menerima sinyal video." },
          { when: { path: "operational.display", equals: "desktop" }, code: "MONITOR_DESKTOP", message: "Monitor berhasil menampilkan desktop Windows." },
          { code: "MONITOR_INACTIVE", message: "Monitor belum menampilkan desktop." }
        ],
        inspect_video: [
          { when: { path: "physical.videoCableConnected", equals: false }, code: "VIDEO_DISCONNECTED", message: "Kabel video tidak terhubung pada konektor PC." },
          { code: "VIDEO_NORMAL", message: "Kabel video terhubung dengan baik." }
        ],
        inspect_motherboard_led: [
          { when: { path: "operational.post", equals: "failed" }, code: "POST_WARNING", message: "Indikator diagnostik menunjukkan masalah pada POST." },
          { code: "INSPECT_MOTHERBOARD_LED_NORMAL", message: "Tidak ditemukan indikasi gangguan memori." }
        ],
        inspect_ram: [
          { when: { path: "physical.ramInstalled", equals: false }, code: "RAM_MISSING", message: "Modul RAM tidak terpasang." },
          { when: { path: "physical.ramSeated", equals: false }, code: "RAM_LOOSE", message: "RAM belum terpasang sempurna." },
          { code: "INSPECT_RAM_NORMAL", message: "RAM terpasang dengan benar." }
        ],
        inspect_dimm_latch: [
          { when: { path: "physical.dimmLatchState", equals: "open" }, code: "DIMM_LATCH_OPEN", message: "Pengunci DIMM dalam posisi terbuka." },
          { when: { path: "physical.dimmLatchState", equals: "loose" }, code: "DIMM_LATCH_LOOSE", message: "Pengunci DIMM belum terkunci sempurna." },
          { code: "INSPECT_DIMM_LATCH_NORMAL", message: "Pengunci DIMM tertutup dan terpasang dengan baik." }
        ],
        inspect_psu: [
          { when: { path: "physical.psuInstalled", equals: false }, code: "INSPECT_PSU_MISSING", message: "PSU tidak terpasang." },
          { code: "INSPECT_PSU_NORMAL", message: "PSU terpasang dengan baik." }
        ],
        inspect_gpu: [
          { when: { path: "physical.gpuInstalled", equals: false }, code: "INSPECT_GPU_MISSING", message: "GPU tidak terpasang." },
          { code: "INSPECT_GPU_NORMAL", message: "GPU terpasang dengan baik." }
        ],
        inspect_ssd: [
          { when: { path: "physical.ssdInstalled", equals: false }, code: "INSPECT_SSD_MISSING", message: "SSD tidak terpasang." },
          { code: "INSPECT_SSD_NORMAL", message: "SSD terpasang dengan baik." }
        ],
        inspect_cpu_cooler: [
          { when: { path: "physical.cpuCoolerInstalled", equals: false }, code: "INSPECT_CPU_COOLER_MISSING", message: "CPU COOLER tidak terpasang." },
          { code: "INSPECT_CPU_COOLER_NORMAL", message: "CPU Cooler terpasang dengan baik." }
        ],
        inspect_rear_fan: [
          { when: { path: "physical.rearFanInstalled", equals: false }, code: "INSPECT_REAR_FAN_MISSING", message: "REAR FAN tidak terpasang." },
          { code: "INSPECT_REAR_FAN_NORMAL", message: "Kipas belakang terpasang dengan baik." }
        ],
        inspect_motherboard: [
          { code: "INSPECT_MOTHERBOARD_NORMAL", message: "Motherboard tampak normal." }
        ],
        inspect_cpu_socket: [
          { code: "INSPECT_CPU_SOCKET_NORMAL", message: "Area soket CPU tampak normal." }
        ],
        inspect_power_inlet: [
          { code: "INSPECT_POWER_INLET_NORMAL", message: "Konektor daya PSU tidak menunjukkan kerusakan fisik." }
        ],
        inspect_io_ports: [
          { code: "INSPECT_IO_PORTS_NORMAL", message: "Port I/O motherboard tidak menunjukkan kerusakan." }
        ],
        inspect_usb_ports: [
          { code: "INSPECT_USB_PORTS_NORMAL", message: "Port USB tampak normal." }
        ],
        inspect_lan_port: [
          { code: "INSPECT_LAN_PORT_NORMAL", message: "Port LAN tampak normal." }
        ],
        inspect_monitor_input: [
          { code: "MONITOR_INPUT_NORMAL", message: "Sumber input monitor sesuai dengan jenis koneksi video yang digunakan." }
        ],
        inspect_monitor_power: [
          { code: "MONITOR_POWER_NORMAL", message: "Daya monitor berfungsi normal." }
        ]
      },
      successCriteria: {
        conditions: [
          { path: "physical.videoCableConnected", equals: true },
          { path: "operational.power", equals: "on" },
          { path: "operational.post", equals: "success" },
          { path: "operational.boot", equals: "success" },
          { path: "operational.display", equals: "desktop" }
        ],
        verificationActionId: "verify_boot"
      },
      learning: {
        hints: [
          "Catat apakah komputer melewati POST dan apakah monitor menerima daya.",
          "Bandingkan sumber input monitor dengan hasil pemeriksaan pada sisi komputer sebelum menentukan letak gangguan.",
          "Jika pemeriksaan menunjukkan sambungan eksternal bermasalah, matikan PC dan putuskan AC sebelum memperbaikinya. Uji tampilan kembali setelahnya."
        ],
        diagnosisOptions: [
          { id: "DIA-01", label: "Gangguan pada GPU menghambat keluaran gambar" },
          { id: "DIA-02", label: "RAM tidak melewati inisialisasi dengan benar" },
          { id: "DIA-03", label: "Catu daya komponen tidak stabil" },
          { id: "DIA-05", label: "Monitor menggunakan sumber input yang keliru" },
          { id: "DIA-04", label: "Jalur koneksi antara komputer dan monitor terputus" }
        ],
        diagnosisMatch: "DIA-04",
        correctDiagnosisFeedback: "Diagnosis sesuai dengan bukti pemeriksaan kabel video dan pemulihan tampilan.",
        incorrectDiagnosisFeedback: "Diagnosis belum sesuai. Tinjau hubungan antara gejala monitor dan hasil pemeriksaan yang sudah dicatat.",
        rootCause: "Kabel video PC–monitor terlepas. POST dan Windows tetap berhasil boot, tetapi monitor tidak menerima sinyal.",
        safeRepair: "Matikan PC, putuskan daya AC, hubungkan kabel video, lalu hubungkan kembali AC, nyalakan PC, dan lakukan verifikasi tampilan."
      }
    },

    "PRAC-03": {
      displayId: "PRAC-03",
      caseId: "CASE-003",
      summaryTitle: "Komputer Menyala, tetapi Windows Gagal Boot",
      resetStatusText: "Skenario direset. PC menyala, tetapi Windows belum dapat boot.",
      behavior: {
        latchFixesLooseRam: true,
        allowForcedShutdownOnDisconnectAc: false,
        videoActionUnsafePenalty: true,
        requirePhysicalRepairEverSucceeded: false
      },
      initialState: {
        physical: {
          acConnected: true,
          caseOpen: false,
          ramInstalled: true,
          ramSeated: true,
          dimmLatchState: "closed",
          psuInstalled: true,
          gpuInstalled: true,
          ssdInstalled: true,
          cpuCoolerInstalled: true,
          rearFanInstalled: true,
          videoCableConnected: true,
          processorAvailableCores: 4,
          printerUsbConnected: true
        },
        firmware: {
          savedSettings: {
            activeProcessorCores: "all",
            virtualizationEnabled: true,
            turboBoostEnabled: true,
            xmpProfile: "profile1",
            usbControllerEnabled: true,
            legacyUsbSupport: true,
            sataMode: "ahci",
            fanProfile: "standard",
            bootOption1: "network",
            bootMode: "uefi",
            secureBootEnabled: true,
            fastBootEnabled: true
          },
          draftSettings: null
        },
        os: {
          installed: true,
          networkAdapterEnabled: true,
          defaultPrinterId: null,
          printerQueuePaused: false
        },
        operational: {
          power: "on",
          post: "success",
          boot: "failed",
          display: "boot_error"
        },
        ui: {
          baseView: "exterior",
          subView: "none",
          biosTab: null,
          windowsPage: null
        }
      },
      bootPolicy: {
        nonWindowsFirstTarget: "blocks_windows"
      },
      actionIds: STANDARD_HARDWARE_ACTIONS,
      firmwareActions: [
        "enter_bios",
        "bios_select_tab",
        "bios_set_active_cores",
        "bios_set_virtualization",
        "bios_set_turbo_boost",
        "bios_set_xmp_profile",
        "bios_set_usb_controller",
        "bios_set_legacy_usb",
        "bios_set_sata_mode",
        "bios_set_fan_profile",
        "bios_set_boot_option",
        "bios_set_boot_mode",
        "bios_set_secure_boot",
        "bios_set_fast_boot",
        "bios_save_exit",
        "bios_discard_exit"
      ],
      windowsActions: [],
      observationRules: {
        inspect_monitor: [
          { when: { path: "operational.display", equals: "boot_error" }, code: "MONITOR_BOOT_ERROR", message: "Monitor menampilkan pesan bahwa Windows tidak dapat dimulai, tanpa keterangan penyebab yang spesifik." },
          { when: { path: "operational.display", equals: "desktop" }, code: "MONITOR_DESKTOP", message: "Monitor berhasil menampilkan desktop Windows." },
          { when: { path: "operational.display", equals: "no_signal" }, code: "MONITOR_NO_SIGNAL", message: "Monitor tidak menerima sinyal video." },
          { code: "MONITOR_INACTIVE", message: "Monitor belum menampilkan desktop Windows." }
        ],
        inspect_video: [
          { when: { path: "physical.videoCableConnected", equals: false }, code: "VIDEO_DISCONNECTED", message: "Kabel video tidak terhubung pada konektor PC." },
          { code: "VIDEO_NORMAL", message: "Kabel video terhubung dengan baik." }
        ],
        inspect_motherboard_led: [
          { when: { path: "operational.post", equals: "failed" }, code: "POST_WARNING", message: "Indikator diagnostik menunjukkan masalah pada POST." },
          { code: "INSPECT_MOTHERBOARD_LED_NORMAL", message: "Tidak ditemukan indikasi gangguan memori." }
        ],
        inspect_ram: [
          { when: { path: "physical.ramInstalled", equals: false }, code: "RAM_MISSING", message: "Modul RAM tidak terpasang." },
          { when: { path: "physical.ramSeated", equals: false }, code: "RAM_LOOSE", message: "RAM belum terpasang sempurna." },
          { code: "INSPECT_RAM_NORMAL", message: "RAM terpasang dengan benar." }
        ],
        inspect_dimm_latch: [
          { when: { path: "physical.dimmLatchState", equals: "open" }, code: "DIMM_LATCH_OPEN", message: "Pengunci DIMM dalam posisi terbuka." },
          { when: { path: "physical.dimmLatchState", equals: "loose" }, code: "DIMM_LATCH_LOOSE", message: "Pengunci DIMM belum terkunci sempurna." },
          { code: "INSPECT_DIMM_LATCH_NORMAL", message: "Pengunci DIMM tertutup dan terpasang dengan baik." }
        ],
        inspect_psu: [
          { when: { path: "physical.psuInstalled", equals: false }, code: "INSPECT_PSU_MISSING", message: "PSU tidak terpasang." },
          { code: "INSPECT_PSU_NORMAL", message: "PSU terpasang dengan baik." }
        ],
        inspect_gpu: [
          { when: { path: "physical.gpuInstalled", equals: false }, code: "INSPECT_GPU_MISSING", message: "GPU tidak terpasang." },
          { code: "INSPECT_GPU_NORMAL", message: "GPU terpasang dengan baik." }
        ],
        inspect_ssd: [
          { when: { path: "physical.ssdInstalled", equals: false }, code: "INSPECT_SSD_MISSING", message: "SSD tidak terpasang." },
          { code: "INSPECT_SSD_NORMAL", message: "SSD terpasang dan terdeteksi secara fisik." }
        ],
        inspect_cpu_cooler: [
          { when: { path: "physical.cpuCoolerInstalled", equals: false }, code: "INSPECT_CPU_COOLER_MISSING", message: "CPU COOLER tidak terpasang." },
          { code: "INSPECT_CPU_COOLER_NORMAL", message: "CPU Cooler terpasang dengan baik." }
        ],
        inspect_rear_fan: [
          { when: { path: "physical.rearFanInstalled", equals: false }, code: "INSPECT_REAR_FAN_MISSING", message: "REAR FAN tidak terpasang." },
          { code: "INSPECT_REAR_FAN_NORMAL", message: "Kipas belakang terpasang dengan baik." }
        ],
        inspect_motherboard: [
          { code: "INSPECT_MOTHERBOARD_NORMAL", message: "Motherboard tampak normal." }
        ],
        inspect_cpu_socket: [
          { code: "INSPECT_CPU_SOCKET_NORMAL", message: "Area soket CPU tampak normal." }
        ],
        inspect_power_inlet: [
          { code: "INSPECT_POWER_INLET_NORMAL", message: "Konektor daya PSU tidak menunjukkan kerusakan fisik." }
        ],
        inspect_io_ports: [
          { code: "INSPECT_IO_PORTS_NORMAL", message: "Port I/O motherboard tidak menunjukkan kerusakan." }
        ],
        inspect_usb_ports: [
          { code: "INSPECT_USB_PORTS_NORMAL", message: "Port USB tampak normal." }
        ],
        inspect_lan_port: [
          { code: "INSPECT_LAN_PORT_NORMAL", message: "Port LAN tampak normal." }
        ],
        inspect_monitor_input: [
          { code: "MONITOR_INPUT_NORMAL", message: "Sumber input monitor sesuai dengan jenis koneksi video yang digunakan." }
        ],
        inspect_monitor_power: [
          { code: "MONITOR_POWER_NORMAL", message: "Daya monitor berfungsi normal." }
        ]
      },
      successCriteria: {
        conditions: [
          { path: "firmware.savedSettings.bootOption1", equals: "windows_boot_manager" },
          { path: "operational.power", equals: "on" },
          { path: "operational.post", equals: "success" },
          { path: "operational.boot", equals: "success" },
          { path: "operational.display", equals: "desktop" }
        ],
        verificationActionId: "verify_boot"
      },
      learning: {
        hints: [
          "Pastikan apakah PC gagal pada POST atau setelah proses awal selesai; gunakan pesan layar sebagai bukti, bukan kesimpulan.",
          "Bandingkan perangkat yang tersedia dengan pilihan startup firmware. Kedua sumber informasi dapat menunjukkan masalah yang berbeda.",
          "Ubah hanya konfigurasi yang didukung oleh hasil pemeriksaan, simpan perubahan, lalu uji apakah Windows dapat dimulai."
        ],
        diagnosisOptions: [
          { id: "DIA-01", label: "Kegagalan POST membuat sistem belum mencapai tahap startup Windows" },
          { id: "DIA-02", label: "Berkas startup Windows bermasalah meskipun perangkat tersedia" },
          { id: "DIA-03", label: "Pilihan target startup firmware tidak sesuai dengan sistem yang tersedia" },
          { id: "DIA-04", label: "Perangkat penyimpanan utama tidak terdeteksi oleh sistem" },
          { id: "DIA-05", label: "Keluaran tampilan gagal setelah proses startup berjalan" }
        ],
        diagnosisMatch: "DIA-03",
        correctDiagnosisFeedback: "Diagnosis awal sesuai sebagai dugaan. Lanjutkan pemeriksaan untuk menguji hipotesis sebelum memperbaiki.",
        incorrectDiagnosisFeedback: "Tinjau hubungan antara tahap startup dan hasil pemeriksaan yang sudah dicatat sebelum menentukan penyebab.",
        rootCause: "Prioritas boot di BIOS/UEFI diarahkan ke Network Boot (PXE) dan kebijakan simulasi tidak meneruskan ke Windows Boot Manager, sehingga Windows gagal dimuat walaupun SSD terpasang.",
        safeRepair: "Masuk BIOS, buka tab Boot, pilih Windows Boot Manager (SSD) sebagai Boot Option #1, lalu Save Changes & Exit. Pastikan desktop Windows tampil dan lakukan verifikasi boot."
      }
    },

    "PRAC-04": {
      displayId: "PRAC-04",
      caseId: "CASE-004",
      summaryTitle: "Windows Berjalan, tetapi Jaringan Tidak Tersedia",
      resetStatusText: "Skenario direset. Windows berjalan, tetapi jaringan belum dapat diakses.",
      behavior: {
        latchFixesLooseRam: true,
        allowForcedShutdownOnDisconnectAc: false,
        videoActionUnsafePenalty: true,
        requirePhysicalRepairEverSucceeded: false
      },
      initialState: {
        physical: {
          acConnected: true,
          caseOpen: false,
          ramInstalled: true,
          ramSeated: true,
          dimmLatchState: "closed",
          psuInstalled: true,
          gpuInstalled: true,
          ssdInstalled: true,
          cpuCoolerInstalled: true,
          rearFanInstalled: true,
          videoCableConnected: true,
          processorAvailableCores: 4,
          printerUsbConnected: true
        },
        firmware: {
          savedSettings: {
            activeProcessorCores: "all",
            virtualizationEnabled: true,
            bootOption1: "windows_boot_manager"
          },
          draftSettings: null
        },
        os: {
          installed: true,
          networkAdapterEnabled: false,
          defaultPrinterId: null,
          printerQueuePaused: false
        },
        operational: {
          power: "on",
          post: "success",
          boot: "success",
          display: "desktop"
        },
        ui: {
          baseView: "exterior",
          subView: "none",
          biosTab: null,
          windowsPage: null
        }
      },
      bootPolicy: {
        nonWindowsFirstTarget: "fallback_to_windows"
      },
      actionIds: STANDARD_HARDWARE_ACTIONS,
      firmwareActions: [],
      windowsActions: [
        "open_windows",
        "windows_open_page",
        "windows_set_network_adapter",
        "windows_logoff_view",
        "verify_network"
      ],
      observationRules: {
        inspect_monitor: [
          { when: { path: "operational.display", equals: "boot_error" }, code: "MONITOR_BOOT_ERROR", message: "Monitor menampilkan pesan bahwa Windows tidak dapat dimulai, tanpa keterangan penyebab yang spesifik." },
          { when: { path: "operational.display", equals: "desktop" }, code: "MONITOR_DESKTOP", message: "Monitor berhasil menampilkan desktop Windows." },
          { when: { path: "operational.display", equals: "no_signal" }, code: "MONITOR_NO_SIGNAL", message: "Monitor tidak menerima sinyal video." },
          { code: "MONITOR_INACTIVE", message: "Monitor belum menampilkan desktop Windows." }
        ],
        inspect_video: [
          { when: { path: "physical.videoCableConnected", equals: false }, code: "VIDEO_DISCONNECTED", message: "Kabel video tidak terhubung pada konektor PC." },
          { code: "VIDEO_NORMAL", message: "Kabel video terhubung dengan baik." }
        ],
        inspect_motherboard_led: [
          { when: { path: "operational.post", equals: "failed" }, code: "POST_WARNING", message: "Indikator diagnostik menunjukkan masalah pada POST." },
          { code: "INSPECT_MOTHERBOARD_LED_NORMAL", message: "Tidak ditemukan indikasi gangguan memori." }
        ],
        inspect_ram: [
          { when: { path: "physical.ramInstalled", equals: false }, code: "RAM_MISSING", message: "Modul RAM tidak terpasang." },
          { when: { path: "physical.ramSeated", equals: false }, code: "RAM_LOOSE", message: "RAM belum terpasang sempurna." },
          { code: "INSPECT_RAM_NORMAL", message: "RAM terpasang dengan benar." }
        ],
        inspect_dimm_latch: [
          { when: { path: "physical.dimmLatchState", equals: "open" }, code: "DIMM_LATCH_OPEN", message: "Pengunci DIMM dalam posisi terbuka." },
          { when: { path: "physical.dimmLatchState", equals: "loose" }, code: "DIMM_LATCH_LOOSE", message: "Pengunci DIMM belum terkunci sempurna." },
          { code: "INSPECT_DIMM_LATCH_NORMAL", message: "Pengunci DIMM tertutup dan terpasang dengan baik." }
        ],
        inspect_psu: [
          { when: { path: "physical.psuInstalled", equals: false }, code: "INSPECT_PSU_MISSING", message: "PSU tidak terpasang." },
          { code: "INSPECT_PSU_NORMAL", message: "PSU terpasang dengan baik." }
        ],
        inspect_gpu: [
          { when: { path: "physical.gpuInstalled", equals: false }, code: "INSPECT_GPU_MISSING", message: "GPU tidak terpasang." },
          { code: "INSPECT_GPU_NORMAL", message: "GPU terpasang dengan baik." }
        ],
        inspect_ssd: [
          { when: { path: "physical.ssdInstalled", equals: false }, code: "INSPECT_SSD_MISSING", message: "SSD tidak terpasang." },
          { code: "INSPECT_SSD_NORMAL", message: "SSD terpasang dan terdeteksi secara fisik." }
        ],
        inspect_cpu_cooler: [
          { when: { path: "physical.cpuCoolerInstalled", equals: false }, code: "INSPECT_CPU_COOLER_MISSING", message: "CPU COOLER tidak terpasang." },
          { code: "INSPECT_CPU_COOLER_NORMAL", message: "CPU Cooler terpasang dengan baik." }
        ],
        inspect_rear_fan: [
          { when: { path: "physical.rearFanInstalled", equals: false }, code: "INSPECT_REAR_FAN_MISSING", message: "REAR FAN tidak terpasang." },
          { code: "INSPECT_REAR_FAN_NORMAL", message: "Kipas belakang terpasang dengan baik." }
        ],
        inspect_motherboard: [
          { code: "INSPECT_MOTHERBOARD_NORMAL", message: "Motherboard tampak normal." }
        ],
        inspect_cpu_socket: [
          { code: "INSPECT_CPU_SOCKET_NORMAL", message: "Area soket CPU tampak normal." }
        ],
        inspect_power_inlet: [
          { code: "INSPECT_POWER_INLET_NORMAL", message: "Konektor daya PSU tidak menunjukkan kerusakan fisik." }
        ],
        inspect_io_ports: [
          { code: "INSPECT_IO_PORTS_NORMAL", message: "Port I/O motherboard tidak menunjukkan kerusakan." }
        ],
        inspect_usb_ports: [
          { code: "INSPECT_USB_PORTS_NORMAL", message: "Port USB tampak normal." }
        ],
        inspect_lan_port: [
          { code: "INSPECT_LAN_PORT_NORMAL", message: "Port LAN dan koneksi kabel tampak normal. Pemeriksaan ini belum memastikan status adapter di Windows." }
        ],
        inspect_monitor_input: [
          { code: "MONITOR_INPUT_NORMAL", message: "Sumber input monitor sesuai dengan jenis koneksi video yang digunakan." }
        ],
        inspect_monitor_power: [
          { code: "MONITOR_POWER_NORMAL", message: "Daya monitor berfungsi normal." }
        ]
      },
      successCriteria: {
        conditions: [
          { path: "os.networkAdapterEnabled", equals: true },
          { path: "operational.power", equals: "on" },
          { path: "operational.post", equals: "success" },
          { path: "operational.boot", equals: "success" },
          { path: "operational.display", equals: "desktop" }
        ],
        verificationActionId: "verify_boot"
      },
      learning: {
        hints: [
          "Tentukan apakah gangguan terjadi pada koneksi fisik, perangkat jaringan di Windows, atau konfigurasi jaringan.",
          "Bandingkan pemeriksaan port dengan status koneksi pada Network Connections; hasil normal di satu lapisan belum memastikan lapisan lain.",
          "Gunakan status adapter dan detailnya untuk memilih perubahan yang didukung bukti. Verifikasi konektivitas, kembali ke Exterior, lalu verifikasi boot."
        ],
        diagnosisOptions: [
          { id: "DIA-01", label: "Kabel LAN tidak terhubung dengan benar" },
          { id: "DIA-03", label: "Konfigurasi IP atau gateway salah" },
          { id: "DIA-02", label: "Network adapter di Windows dinonaktifkan" },
          { id: "DIA-04", label: "Router atau perangkat jaringan mengalami gangguan" },
          { id: "DIA-05", label: "Network interface mengalami kerusakan hardware" }
        ],
        diagnosisMatch: "DIA-02",
        correctDiagnosisFeedback: "Diagnosis awal sesuai sebagai dugaan. Lanjutkan pemeriksaan untuk menguji hipotesis sebelum memperbaiki.",
        incorrectDiagnosisFeedback: "Bandingkan bukti dari beberapa lapisan jaringan dan pastikan diagnosis menjelaskan gejala yang dilaporkan.",
        rootCause: "Network adapter Ethernet dalam keadaan Disabled pada konfigurasi Windows sehingga konektivitas tidak tersedia meskipun Windows berhasil boot dan koneksi fisik normal.",
        safeRepair: "Masuk Windows, buka Control Panel kemudian Network Connections, aktifkan adapter Ethernet, lakukan Verifikasi Koneksi, kembali ke Exterior, lalu lakukan Verifikasi Boot."
      }
    }
  };

  const virtualizationChallenge = structuredClone(CASES["PRAC-03"]);
  virtualizationChallenge.displayId = "PRAC-07";
  virtualizationChallenge.caseId = "CASE-005";
  virtualizationChallenge.summaryTitle = "Aplikasi Mesin Virtual Tidak Dapat Dimulai";
  virtualizationChallenge.resetStatusText = "Skenario direset. PC dapat boot, tetapi perangkat lunak mesin virtual tidak dapat digunakan.";
  virtualizationChallenge.initialState.firmware.savedSettings.bootOption1 = "windows_boot_manager";
  virtualizationChallenge.initialState.firmware.savedSettings.virtualizationEnabled = false;
  virtualizationChallenge.initialState.operational.boot = "success";
  virtualizationChallenge.initialState.operational.display = "desktop";
  virtualizationChallenge.successCriteria.conditions = [
    { path: "firmware.savedSettings.virtualizationEnabled", equals: true },
    { path: "operational.power", equals: "on" },
    { path: "operational.post", equals: "success" },
    { path: "operational.boot", equals: "success" },
    { path: "operational.display", equals: "desktop" }
  ];
  virtualizationChallenge.learning = {
    hints: [
      "Gejala tidak mengganggu startup biasa; cari pengaturan yang berkaitan dengan kebutuhan aplikasi.",
      "Tinjau konfigurasi CPU di firmware dan bandingkan statusnya dengan kebutuhan hypervisor.",
      "Jika fitur yang dibutuhkan tidak aktif, ubah pengaturan itu saja, simpan, lalu uji kembali aplikasi dan boot."
    ],
    diagnosisOptions: [
      { id: "DIA-01", label: "Mode startup firmware mencegah hypervisor dimuat" },
      { id: "DIA-03", label: "Dukungan hardware untuk mesin virtual tidak diaktifkan pada konfigurasi sistem" },
      { id: "DIA-02", label: "Komponen perangkat lunak hypervisor tidak tersedia di Windows" }
    ],
    diagnosisMatch: "DIA-03",
    correctDiagnosisFeedback: "Diagnosis sesuai dengan bukti konfigurasi CPU dan kebutuhan perangkat lunak mesin virtual.",
    incorrectDiagnosisFeedback: "Tinjau kembali gejala aplikasi dan informasi sistem yang sudah dikumpulkan.",
    rootCause: "Virtualization Technology dinonaktifkan pada konfigurasi BIOS/UEFI.",
    safeRepair: "Masuk BIOS/UEFI, buka CPU Configuration, aktifkan Virtualization Technology, simpan perubahan, lalu verifikasi boot."
  };
  CASES["PRAC-05"] = virtualizationChallenge;

  const windowsInstallChallenge = structuredClone(CASES["PRAC-03"]);
  windowsInstallChallenge.displayId = "PRAC-06";
  windowsInstallChallenge.caseId = "CASE-006";
  windowsInstallChallenge.summaryTitle = "PC Berhenti Sebelum Mencapai Desktop";
  windowsInstallChallenge.resetStatusText = "Skenario direset. PC menyala, tetapi startup belum mencapai desktop.";
  windowsInstallChallenge.initialState.firmware.savedSettings.bootOption1 = "usb";
  windowsInstallChallenge.initialState.os.installed = false;
  windowsInstallChallenge.initialState.operational.boot = "failed";
  windowsInstallChallenge.initialState.operational.display = "boot_error";
  windowsInstallChallenge.learning = {
    hints: [
      "Periksa pesan startup dan tentukan apakah sistem memiliki lingkungan yang dapat dijalankan.",
      "Pilih jalur pemulihan berdasarkan kondisi yang ditemukan; tinjau pilihan instalasi dan partisi dengan cermat.",
      "Setelah pemulihan selesai, pastikan perangkat memulai dari sistem yang benar dan mencapai desktop."
    ],
    diagnosisOptions: [
      { id: "DIA-01", label: "Firmware memilih target startup yang tidak sesuai" },
      { id: "DIA-02", label: "Drive sistem belum memiliki lingkungan Windows yang dapat dijalankan" },
      { id: "DIA-03", label: "Berkas startup Windows rusak pada drive yang berisi sistem" },
      { id: "DIA-04", label: "Perangkat penyimpanan tidak terdeteksi dengan benar" }
    ],
    diagnosisMatch: "DIA-02",
    correctDiagnosisFeedback: "Diagnosis sesuai dengan kondisi drive sistem dan hasil pemeriksaan startup.",
    incorrectDiagnosisFeedback: "Tinjau pesan startup dan hasil pemeriksaan sistem sebelum menentukan jalur pemulihan.",
    rootCause: "Windows belum terpasang pada perangkat penyimpanan.",
    safeRepair: "Boot dari media USB Windows Setup, setujui lisensi, pilih Custom installation dan partisi utama. Setelah instalasi, verifikasi boot."
  };
  CASES["PRAC-06"] = windowsInstallChallenge;

  const multiFaultAssemblyChallenge = structuredClone(CASES["PRAC-01"]);
  multiFaultAssemblyChallenge.displayId = "PRAC-08";
  multiFaultAssemblyChallenge.caseId = "CASE-007";
  multiFaultAssemblyChallenge.summaryTitle = "PC Rakitan Tidak Menampilkan Desktop";
  multiFaultAssemblyChallenge.resetStatusText = "Skenario direset. PC menyala, tetapi belum menampilkan desktop.";
  multiFaultAssemblyChallenge.behavior.allowForcedShutdownOnDisconnectAc = false;
  multiFaultAssemblyChallenge.behavior.keyEvidenceCodes = [
    "DRAM_LED_FAULT",
    "RAM_LOOSE",
    "INSPECT_GPU_MISSING",
    "INSPECT_SSD_MISSING"
  ];
  multiFaultAssemblyChallenge.initialState.physical.gpuInstalled = false;
  multiFaultAssemblyChallenge.initialState.physical.ssdInstalled = false;
  multiFaultAssemblyChallenge.learning = {
    hints: [
      "Pisahkan gejala saat POST dari gejala yang hanya muncul setelah sistem melewati POST.",
      "Gunakan indikator dan inventarisasi komponen untuk mengetahui apakah satu atau beberapa subsistem berkontribusi.",
      "Selesaikan semua temuan yang terkonfirmasi dengan PC mati dan AC terputus; tutup casing sebelum pengujian ulang."
    ],
    diagnosisOptions: [
      { id: "DIA-01", label: "Gangguan gabungan pada daya sistem dan konfigurasi motherboard" },
      { id: "DIA-03", label: "Masalah komponen yang memengaruhi POST dan kesiapan startup" },
      { id: "DIA-02", label: "Gangguan jalur tampilan disertai masalah pada inisialisasi memori" },
      { id: "DIA-04", label: "Masalah media penyimpanan bersama konfigurasi startup" }
    ],
    diagnosisMatch: "DIA-03",
    correctDiagnosisFeedback: "Diagnosis mencakup beberapa temuan independen. Pulihkan seluruh masalah sebelum menyimpulkan sistem sudah normal.",
    incorrectDiagnosisFeedback: "Cocokkan diagnosis dengan seluruh indikator dan hasil pemeriksaan; jangan menyimpulkan dari satu gejala saja.",
    rootCause: "RAM longgar menyebabkan POST gagal; GPU dan SSD yang tidak terpasang akan tetap menghalangi pemulihan setelah POST berhasil.",
    safeRepair: "Matikan PC, cabut AC, buka casing, lepaskan dan pasang ulang RAM, pasang GPU serta SSD, tutup casing, hubungkan AC, nyalakan PC, lalu verifikasi POST/boot."
  };
  CASES["PRAC-07"] = multiFaultAssemblyChallenge;

  const multiFaultBootChallenge = structuredClone(CASES["PRAC-03"]);
  multiFaultBootChallenge.displayId = "PRAC-09";
  multiFaultBootChallenge.caseId = "CASE-008";
  multiFaultBootChallenge.summaryTitle = "PC Melewati POST tetapi Tidak Memulai Windows";
  multiFaultBootChallenge.resetStatusText = "Skenario direset. POST berhasil, tetapi startup belum mencapai Windows.";
  multiFaultBootChallenge.initialState.physical.ssdInstalled = false;
  multiFaultBootChallenge.learning = {
    hints: [
      "POST berhasil; lanjutkan penelusuran pada tahap startup berikutnya sebelum membuka casing.",
      "Bandingkan inventaris perangkat dengan pilihan startup firmware. Jangan menganggap satu temuan menjelaskan semuanya.",
      "Jika bukti menunjukkan masalah pada lebih dari satu lapisan, atasi tiap temuan dengan urutan aman dan uji kembali."
    ],
    diagnosisOptions: [
      { id: "DIA-01", label: "Sistem operasi tersedia, tetapi berkas startup Windows mengalami kerusakan" },
      { id: "DIA-03", label: "Gangguan POST mencegah sistem mencapai tahap pemuatan Windows" },
      { id: "DIA-04", label: "Hanya pemilihan target startup yang keliru; perangkat tersedia dan terdeteksi" },
      { id: "DIA-02", label: "Masalah gabungan pada ketersediaan perangkat dan pemilihan target startup" }
    ],
    diagnosisMatch: "DIA-02",
    correctDiagnosisFeedback: "Bukti menunjukkan bahwa pemulihan memerlukan penanganan pada perangkat dan konfigurasi startup.",
    incorrectDiagnosisFeedback: "Bandingkan semua hasil pemeriksaan sistem dan pastikan diagnosis menjelaskan seluruh temuan.",
    rootCause: "SSD tidak terpasang secara fisik sementara Boot Option #1 menunjuk Network/PXE, sehingga tidak ada target Windows yang dapat dijalankan.",
    safeRepair: "Catat kondisi BIOS, ubah dan simpan Windows Boot Manager, lalu matikan PC dan cabut AC. Pasang SSD dengan aman, tutup casing, hubungkan AC, nyalakan dan verifikasi boot."
  };
  CASES["PRAC-08"] = multiFaultBootChallenge;

  const rearFanRepairChallenge = structuredClone(CASES["PRAC-03"]);
  rearFanRepairChallenge.displayId = "PRAC-10";
  rearFanRepairChallenge.caseId = "CASE-009";
  rearFanRepairChallenge.summaryTitle = "Keluhan Suhu dan Aliran Udara PC";
  rearFanRepairChallenge.resetStatusText = "Skenario direset. PC mati setelah pengguna melaporkan kenaikan suhu yang tidak biasa.";
  rearFanRepairChallenge.initialState.physical.rearFanInstalled = false;
  rearFanRepairChallenge.initialState.firmware.savedSettings.bootOption1 = "windows_boot_manager";
  rearFanRepairChallenge.initialState.operational.power = "off";
  rearFanRepairChallenge.initialState.operational.post = "not_running";
  rearFanRepairChallenge.initialState.operational.boot = "not_started";
  rearFanRepairChallenge.initialState.operational.display = "inactive";
  rearFanRepairChallenge.actionIds = [
    "inspect_rear_fan",
    "power_off",
    "disconnect_ac",
    "open_case",
    "install_rear_fan",
    "close_case",
    "connect_ac",
    "power_on",
    "verify_boot"
  ];
  rearFanRepairChallenge.firmwareActions = [];
  rearFanRepairChallenge.windowsActions = [];
  rearFanRepairChallenge.bootPolicy = { nonWindowsFirstTarget: "fallback_to_windows" };
  rearFanRepairChallenge.successCriteria = {
    conditions: [
      { path: "physical.rearFanInstalled", equals: true },
      { path: "operational.power", equals: "on" },
      { path: "operational.post", equals: "success" },
      { path: "operational.boot", equals: "success" },
      { path: "operational.display", equals: "desktop" }
    ],
    verificationActionId: "verify_boot"
  };
  rearFanRepairChallenge.learning = {
    hints: [
      "Bedakan gangguan pendinginan komponen dengan masalah aliran udara di dalam casing.",
      "Periksa kondisi sistem pendingin dan aliran udara sebelum menentukan komponen yang perlu ditangani.",
      "Jika pemeriksaan mengarah pada kipas casing, matikan PC dan putuskan AC sebelum memperbaiki. Tutup casing sebelum pengujian."
    ],
    diagnosisOptions: [
      { id: "DIA-02", label: "Aliran udara casing tidak memadai" },
      { id: "DIA-01", label: "Pendingin prosesor tidak membuang panas secara efektif" },
      { id: "DIA-03", label: "Pembacaan suhu sistem tidak sesuai dengan kondisi sebenarnya" }
    ],
    diagnosisMatch: "DIA-02",
    correctDiagnosisFeedback: "Diagnosis sesuai dengan temuan pada sistem aliran udara casing.",
    incorrectDiagnosisFeedback: "Bandingkan keluhan awal dengan hasil pemeriksaan sistem pendingin sebelum menetapkan penyebab.",
    rootCause: "Kipas belakang belum terpasang, sehingga airflow casing tidak memadai dan sistem belum aman untuk digunakan.",
    safeRepair: "Matikan PC dan cabut AC, buka casing, pasang kipas belakang, tutup casing, sambungkan AC, nyalakan PC, lalu verifikasi boot."
  };
  CASES["PRAC-10"] = rearFanRepairChallenge;

  const usbPortAuditChallenge = structuredClone(CASES["PRAC-03"]);
  usbPortAuditChallenge.displayId = "PRAC-11";
  usbPortAuditChallenge.caseId = "CASE-010";
  usbPortAuditChallenge.summaryTitle = "Perangkat Eksternal Tidak Dikenali";
  usbPortAuditChallenge.resetStatusText = "Skenario direset. PC berfungsi normal, tetapi sebuah perangkat USB tidak dikenali.";
  usbPortAuditChallenge.initialState.physical.usbPortDamage = true;
  usbPortAuditChallenge.initialState.physical.usbDevicePort = "damaged";
  usbPortAuditChallenge.initialState.firmware.savedSettings.bootOption1 = "windows_boot_manager";
  usbPortAuditChallenge.initialState.operational.power = "on";
  usbPortAuditChallenge.initialState.operational.post = "success";
  usbPortAuditChallenge.initialState.operational.boot = "success";
  usbPortAuditChallenge.initialState.operational.display = "desktop";
  usbPortAuditChallenge.actionIds = ["inspect_io_ports", "inspect_usb_ports", "move_usb_device", "verify_boot"];
  usbPortAuditChallenge.firmwareActions = [];
  usbPortAuditChallenge.windowsActions = [];
  usbPortAuditChallenge.successCriteria = {
    conditions: [
      { path: "physical.usbDevicePort", equals: "working" },
      { path: "operational.power", equals: "on" },
      { path: "operational.post", equals: "success" },
      { path: "operational.boot", equals: "success" },
      { path: "operational.display", equals: "desktop" }
    ],
    verificationActionId: "verify_boot"
  };
  usbPortAuditChallenge.observationRules.inspect_usb_ports = [
    {
      when: { path: "physical.usbPortDamage", equals: true },
      code: "USB_PORT_DAMAGED",
      message: "Satu port USB menunjukkan kerusakan fisik pada konektornya; port I/O lainnya tampak normal."
    },
    { code: "INSPECT_USB_PORTS_NORMAL", message: "Port USB tampak normal." }
  ];
  usbPortAuditChallenge.learning = {
    hints: [
      "PC berhasil boot. Tentukan apakah gangguan mengikuti perangkat, koneksi, atau komputer.",
      "Bandingkan pemeriksaan umum I/O dengan pemeriksaan koneksi yang digunakan perangkat.",
      "Jika inspeksi menunjukkan kerusakan fisik lokal, pindahkan perangkat ke port lain yang berfungsi. Setelah itu verifikasi boot."
    ],
    diagnosisOptions: [
      { id: "DIA-03", label: "Sambungan USB pada komputer mengalami kerusakan fisik lokal" },
      { id: "DIA-01", label: "Perangkat USB atau kabelnya mengalami gangguan" },
      { id: "DIA-02", label: "Pengendali atau driver USB di sistem operasi bermasalah" },
    ],
    diagnosisMatch: "DIA-03",
    correctDiagnosisFeedback: "Diagnosis sesuai dengan bukti inspeksi. Pindahkan perangkat dari konektor yang bermasalah sebelum verifikasi boot.",
    incorrectDiagnosisFeedback: "Bandingkan hasil inspeksi dengan gejala perangkat dan tentukan di bagian mana gangguan berada.",
    rootCause: "Konektor pada satu port USB mengalami kerusakan fisik, sementara sistem operasi dan port I/O lainnya berfungsi.",
    safeRepair: "Pindahkan perangkat dari port yang rusak ke port USB yang berfungsi, lalu lakukan Verifikasi Boot."
  };
  CASES["PRAC-11"] = usbPortAuditChallenge;

  // CH-11: Pemulihan Port USB dari BIOS
  const biosUsbChallenge = structuredClone(CASES["PRAC-03"]);
  biosUsbChallenge.displayId = "PRAC-12";
  biosUsbChallenge.caseId = "CASE-011";
  biosUsbChallenge.summaryTitle = "Seluruh Perangkat USB Tidak Berfungsi";
  biosUsbChallenge.resetStatusText = "Skenario direset. PC masuk Windows, tetapi seluruh perangkat USB tidak terdeteksi.";
  biosUsbChallenge.initialState.firmware.savedSettings.bootOption1 = "windows_boot_manager";
  biosUsbChallenge.initialState.firmware.savedSettings.usbControllerEnabled = false;
  biosUsbChallenge.initialState.operational.boot = "success";
  biosUsbChallenge.initialState.operational.display = "desktop";
  biosUsbChallenge.successCriteria.conditions = [
    { path: "firmware.savedSettings.usbControllerEnabled", equals: true },
    { path: "operational.power", equals: "on" },
    { path: "operational.post", equals: "success" },
    { path: "operational.boot", equals: "success" },
    { path: "operational.display", equals: "desktop" }
  ];
  biosUsbChallenge.learning = {
    hints: [
      "Periksa apakah port USB pada panel belakang mengalami kerusakan fisik terlebih dahulu.",
      "Jika port fisik normal namun semua USB mati, periksa pengaturan I/O pada tab Advanced di BIOS/UEFI.",
      "Aktifkan USB Controller pada tab Advanced di BIOS, simpan perubahan, lalu verifikasi boot."
    ],
    diagnosisOptions: [
      { id: "DIA-01", label: "Port USB pada panel belakang mengalami kerusakan fisik" },
      { id: "DIA-02", label: "Driver USB di Windows terhapus" },
      { id: "DIA-03", label: "Pengendali USB (USB Controller) dinonaktifkan di konfigurasi BIOS/UEFI" },
      { id: "DIA-04", label: "Sumber daya PSU tidak mencukupi untuk perangkat USB" }
    ],
    diagnosisMatch: "DIA-03",
    correctDiagnosisFeedback: "Diagnosis tepat. Bukti port fisik normal mengarah pada pengaturan USB Controller di BIOS.",
    incorrectDiagnosisFeedback: "Bandingkan kondisi fisik port USB dengan pengaturan firmware di tab Advanced BIOS.",
    rootCause: "USB Controller dinonaktifkan di menu Advanced BIOS/UEFI sehingga seluruh port USB tidak aktif.",
    safeRepair: "Masuk BIOS, buka tab Advanced, ubah USB Controller menjadi Enabled, Save Changes & Exit, lalu Verifikasi Boot."
  };
  CASES["PRAC-12"] = biosUsbChallenge;

  // CH-12: Optimasi Performa CPU & Memori (BIOS)
  const biosPerformanceChallenge = structuredClone(CASES["PRAC-03"]);
  biosPerformanceChallenge.displayId = "PRAC-13";
  biosPerformanceChallenge.caseId = "CASE-012";
  biosPerformanceChallenge.summaryTitle = "Performa PC Sangat Lambat Tanpa Kerusakan Hardware";
  biosPerformanceChallenge.resetStatusText = "Skenario direset. PC menyala dan boot, tetapi performa sistem sangat lambat.";
  biosPerformanceChallenge.initialState.firmware.savedSettings.bootOption1 = "windows_boot_manager";
  biosPerformanceChallenge.initialState.firmware.savedSettings.activeProcessorCores = 1;
  biosPerformanceChallenge.initialState.firmware.savedSettings.turboBoostEnabled = false;
  biosPerformanceChallenge.initialState.firmware.savedSettings.xmpProfile = "disabled";
  biosPerformanceChallenge.initialState.operational.boot = "success";
  biosPerformanceChallenge.initialState.operational.display = "desktop";
  biosPerformanceChallenge.successCriteria.conditions = [
    { path: "firmware.savedSettings.activeProcessorCores", equals: "all" },
    { path: "firmware.savedSettings.turboBoostEnabled", equals: true },
    { path: "firmware.savedSettings.xmpProfile", equals: "profile1" },
    { path: "operational.power", equals: "on" },
    { path: "operational.post", equals: "success" },
    { path: "operational.boot", equals: "success" },
    { path: "operational.display", equals: "desktop" }
  ];
  biosPerformanceChallenge.learning = {
    hints: [
      "Sistem dapat boot normal, jadi periksa konfigurasi performa CPU dan memori di BIOS/UEFI.",
      "Buka tab CPU Configuration di BIOS dan periksa Active Processor Cores, Turbo Boost, serta XMP Memory Profile.",
      "Kembalikan Active Processor Cores ke All, aktifkan Turbo Boost, dan aktifkan XMP Profile 1, lalu Save & Exit."
    ],
    diagnosisOptions: [
      { id: "DIA-01", label: "SSD mengalami kerusakan sektor sehingga sistem lambat" },
      { id: "DIA-02", label: "Pendingin CPU terlepas dan menyebabkan thermal throttling" },
      { id: "DIA-03", label: "Konfigurasi performa CPU dan profil memori (XMP) di BIOS dibatasi" },
      { id: "DIA-04", label: "Prioritas boot mengarah ke USB sehingga sistem melambat" }
    ],
    diagnosisMatch: "DIA-03",
    correctDiagnosisFeedback: "Diagnosis sesuai dengan temuan pembatasan core CPU, Turbo Boost, dan XMP di BIOS.",
    incorrectDiagnosisFeedback: "Tinjau tab CPU Configuration di BIOS untuk melihat apakah sumber daya CPU dan RAM dibatasi.",
    rootCause: "Active Processor Cores dibatasi ke 1 core, Turbo Boost dinonaktifkan, dan XMP Memory Profile dimatikan di BIOS.",
    safeRepair: "Masuk BIOS, buka CPU Configuration, atur Active Processor Cores = All, Turbo Boost = Enabled, XMP = Profile 1, Save Changes & Exit, lalu Verifikasi Boot."
  };
  CASES["PRAC-13"] = biosPerformanceChallenge;

  // CH-13: Persiapan USB Bootable & Boot Priority UEFI
  const usbBootableInstallChallenge = structuredClone(CASES["PRAC-06"]);
  usbBootableInstallChallenge.displayId = "PRAC-14";
  usbBootableInstallChallenge.caseId = "CASE-013";
  usbBootableInstallChallenge.summaryTitle = "Gagal Boot USB Installer Windows pada Sistem UEFI";
  usbBootableInstallChallenge.resetStatusText = "Skenario direset. PC belum dapat boot dari USB installer Windows.";
  usbBootableInstallChallenge.initialState.firmware.savedSettings.bootOption1 = "network";
  usbBootableInstallChallenge.initialState.firmware.savedSettings.bootMode = "uefi";
  usbBootableInstallChallenge.initialState.os.installed = false;
  usbBootableInstallChallenge.initialState.operational.boot = "failed";
  usbBootableInstallChallenge.initialState.operational.display = "boot_error";
  usbBootableInstallChallenge.learning = {
    hints: [
      "Periksa pesan layar dan pastikan metode pembuatan USB bootable sesuai dengan mode UEFI.",
      "USB bootable tidak cukup hanya menyalin file ISO mentah; gunakan Media Creation Tool/Rufus dengan skema partisi GPT untuk UEFI.",
      "Ikuti langkah persiapan USB bootable, pengaturan prioritas boot UEFI, penanganan partisi GPT, dan kembalikan boot ke SSD."
    ],
    diagnosisOptions: [
      { id: "DIA-01", label: "Flashdisk USB harus diformat ulang dengan skema MBR agar terbaca UEFI" },
      { id: "DIA-02", label: "Media USB belum dibuat bootable untuk UEFI/GPT dan prioritas boot belum mengarah ke instalasi" },
      { id: "DIA-03", label: "RAM mengalami kegagalan POST sehingga Windows Setup tidak terbuka" },
      { id: "DIA-04", label: "Kabel video tidak terhubung saat masuk menu Windows Setup" }
    ],
    diagnosisMatch: "DIA-02",
    correctDiagnosisFeedback: "Diagnosis tepat. Pembuatan USB bootable UEFI (GPT) dan pengaturan boot priority diperlukan sebelum instalasi.",
    incorrectDiagnosisFeedback: "Tinjau syarat booting installer Windows pada sistem UEFI dan bagaimana media USB dibuat.",
    rootCause: "File ISO hanya disalin mentah ke USB (tidak bootable), skema partisi tidak sesuai UEFI (GPT), dan Boot Option #1 belum diatur dengan benar.",
    safeRepair: "Buat USB bootable dengan Media Creation Tool/Rufus (GPT/UEFI), atur Boot Option #1 ke USB, atasi partisi GPT saat Setup, lalu kembalikan Boot Option #1 ke Windows Boot Manager (SSD) dan Verifikasi Boot."
  };
  CASES["PRAC-14"] = usbBootableInstallChallenge;

  // CH-14: Konfigurasi Awal Windows (OOBE) & Pasca-Instalasi
  const windowsOobeChallenge = structuredClone(CASES["PRAC-06"]);
  windowsOobeChallenge.displayId = "PRAC-15";
  windowsOobeChallenge.caseId = "CASE-014";
  windowsOobeChallenge.summaryTitle = "Konfigurasi Awal Windows (OOBE) Setelah Instalasi USB";
  windowsOobeChallenge.resetStatusText = "Skenario direset. Instalasi file Windows selesai dan menunggu konfigurasi awal (OOBE).";
  windowsOobeChallenge.initialState.firmware.savedSettings.bootOption1 = "windows_boot_manager";
  windowsOobeChallenge.initialState.os.installed = false;
  windowsOobeChallenge.initialState.operational.boot = "failed";
  windowsOobeChallenge.initialState.operational.display = "boot_error";
  windowsOobeChallenge.learning = {
    hints: [
      "Periksa monitor terlebih dahulu untuk memastikan sistem berada pada tahap konfigurasi awal pasca-instalasi.",
      "Pada tahap OOBE, atur wilayah/keyboard, akun pengguna dengan keamanan memadai, dan privasi secara tepat.",
      "Setelah masuk desktop pertama kali, pastikan pembaruan sistem dan driver perangkat diperiksa."
    ],
    diagnosisOptions: [
      { id: "DIA-01", label: "BIOS kehilangan pengaturan tanggal dan waktu" },
      { id: "DIA-02", label: "Sistem membutuhkan penyelesaian konfigurasi awal Windows (OOBE) dan verifikasi driver" },
      { id: "DIA-03", label: "SSD belum terpasang pada slot motherboard" },
      { id: "DIA-04", label: "Network adapter mengalami kerusakan hardware" }
    ],
    diagnosisMatch: "DIA-02",
    correctDiagnosisFeedback: "Diagnosis sesuai. Selesaikan langkah konfigurasi awal (OOBE) hingga pemeriksaan pasca-instalasi.",
    incorrectDiagnosisFeedback: "Fokus pada tahap setelah instalasi Windows dari USB selesai sebelum PC siap digunakan.",
    rootCause: "Windows memerlukan penyelesaian konfigurasi awal (Region, Akun, Privasi) serta pemeriksaan Windows Update dan driver pada Device Manager.",
    safeRepair: "Selesaikan seluruh langkah OOBE secara berurutan pada panel Simulasi Windows Setup, lalu lakukan Verifikasi Boot."
  };
  CASES["PRAC-15"] = windowsOobeChallenge;

  // CH-15: Investigasi Aplikasi Hang & Startup Berat (Task Manager)
  const taskManagerChallenge = structuredClone(CASES["PRAC-04"]);
  taskManagerChallenge.displayId = "PRAC-16";
  taskManagerChallenge.caseId = "CASE-015";
  taskManagerChallenge.summaryTitle = "Windows Lambat, CPU Tinggi & Aplikasi Not Responding";
  taskManagerChallenge.resetStatusText = "Skenario direset. Windows berjalan, tetapi beban CPU tinggi dan aplikasi hang.";
  taskManagerChallenge.initialState.os.networkAdapterEnabled = true;
  taskManagerChallenge.initialState.os.problemAppRunning = true;
  taskManagerChallenge.initialState.os.problemStartupDisabled = false;
  taskManagerChallenge.windowsActions = [
    "open_windows",
    "windows_open_page",
    "windows_end_task",
    "windows_toggle_startup_app",
    "windows_logoff_view"
  ];
  taskManagerChallenge.successCriteria = {
    conditions: [
      { path: "os.problemAppRunning", equals: false },
      { path: "os.problemStartupDisabled", equals: true },
      { path: "operational.power", equals: "on" },
      { path: "operational.post", equals: "success" },
      { path: "operational.boot", equals: "success" },
      { path: "operational.display", equals: "desktop" }
    ],
    verificationActionId: "verify_boot"
  };
  taskManagerChallenge.learning = {
    hints: [
      "Masuk ke Windows dan buka Task Manager untuk melihat proses apa yang membebani CPU.",
      "Periksa tab Processes dan tab Startup di Task Manager untuk menemukan aplikasi yang hang dan berjalan otomatis saat boot.",
      "Klik End Task pada proses yang Not Responding, lalu nonaktifkan (Disable) aplikasi tersebut di tab Startup, Log Off, dan Verifikasi Boot."
    ],
    diagnosisOptions: [
      { id: "DIA-01", label: "Kapasitas RAM fisik tidak mencukupi untuk menjalankan Windows" },
      { id: "DIA-02", label: "Aplikasi latar belakang mengalami hang (CPU tinggi) dan aktif otomatis saat startup" },
      { id: "DIA-03", label: "Driver kartu grafis tidak terpasang dengan benar" },
      { id: "DIA-04", label: "Kabel jaringan LAN terputus sehingga sistem menunggu koneksi" }
    ],
    diagnosisMatch: "DIA-02",
    correctDiagnosisFeedback: "Diagnosis tepat. Gunakan Task Manager untuk menghentikan proses bermasalah dan menonaktifkan startup-nya.",
    incorrectDiagnosisFeedback: "Periksa Task Manager (Processes & Startup) untuk memastikan sumber beban CPU tinggi.",
    rootCause: "HeavyUpdater.exe mengalami hang dengan penggunaan CPU 94% dan terdaftar sebagai aplikasi Startup berdampak tinggi.",
    safeRepair: "Masuk Windows, buka Task Manager, End Task HeavyUpdater.exe di Processes, buka tab Startup lalu Disable HeavyUpdater Service, Log Off, dan Verifikasi Boot."
  };
  CASES["PRAC-16"] = taskManagerChallenge;

  // CH-16: Pemulihan Driver Perangkat Windows (Device Manager)
  const driverRecoveryChallenge = structuredClone(CASES["PRAC-04"]);
  driverRecoveryChallenge.displayId = "PRAC-17";
  driverRecoveryChallenge.caseId = "CASE-016";
  driverRecoveryChallenge.summaryTitle = "Tampilan Resolusi Rendah & Driver Grafis Bermasalah";
  driverRecoveryChallenge.resetStatusText = "Skenario direset. Windows berjalan, tetapi driver grafis bermasalah.";
  driverRecoveryChallenge.initialState.os.networkAdapterEnabled = true;
  driverRecoveryChallenge.initialState.os.displayDriverStatus = "error";
  driverRecoveryChallenge.windowsActions = [
    "open_windows",
    "windows_open_page",
    "windows_update_driver",
    "windows_logoff_view"
  ];
  driverRecoveryChallenge.successCriteria = {
    conditions: [
      { path: "os.displayDriverStatus", equals: "ok" },
      { path: "operational.power", equals: "on" },
      { path: "operational.post", equals: "success" },
      { path: "operational.boot", equals: "success" },
      { path: "operational.display", equals: "desktop" }
    ],
    verificationActionId: "verify_boot"
  };
  driverRecoveryChallenge.learning = {
    hints: [
      "PC berhasil boot hingga desktop, sehingga masalah berada pada lapisan perangkat lunak/driver di Windows.",
      "Masuk ke Windows dan buka Device Manager untuk memeriksa status adapter grafis.",
      "Perbarui driver pada Microsoft Basic Display Adapter (Code 43) melalui tombol Update Driver, Log Off, lalu Verifikasi Boot."
    ],
    diagnosisOptions: [
      { id: "DIA-01", label: "Kabel video terpasang pada port yang salah" },
      { id: "DIA-02", label: "GPU tidak terpasang pada slot motherboard" },
      { id: "DIA-03", label: "Driver perangkat grafis bermasalah atau masih menggunakan driver generik" },
      { id: "DIA-04", label: "Boot Option #1 di BIOS belum diarahkan ke SSD" }
    ],
    diagnosisMatch: "DIA-03",
    correctDiagnosisFeedback: "Diagnosis sesuai. Periksa dan perbarui driver grafis melalui Device Manager.",
    incorrectDiagnosisFeedback: "Bandingkan gejala tampilan resolusi rendah dengan status perangkat di Device Manager.",
    rootCause: "Adapter grafis masih menggunakan driver generik (Microsoft Basic Display Adapter) dengan status error Code 43.",
    safeRepair: "Masuk Windows, buka Device Manager, klik Update Driver pada adapter grafis bermasalah, Log Off, lalu Verifikasi Boot."
  };
  CASES["PRAC-17"] = driverRecoveryChallenge;

  function mergeDeep(target, source) {
    for (const [key, value] of Object.entries(source)) {
      if (value && typeof value === "object" && !Array.isArray(value) && target[key] && typeof target[key] === "object" && !Array.isArray(target[key])) {
        mergeDeep(target[key], value);
      } else {
        target[key] = value;
      }
    }
    return target;
  }

  function extendCase(baseId, patch) {
    const cloned = structuredClone(CASES[baseId]);
    return mergeDeep(cloned, patch);
  }

  // CH-17: Konfigurasi IPv4 & Gateway Jaringan
  CASES["PRAC-18"] = extendCase("PRAC-04", {
    displayId: "PRAC-18",
    caseId: "CASE-017",
    summaryTitle: "Ethernet Aktif, tetapi IPv4 & Gateway Salah Konfigurasi",
    resetStatusText: "Skenario direset. Adapter Ethernet aktif, tetapi konfigurasi IPv4 statis salah subnet/gateway.",
    initialState: {
      os: {
        networkAdapterEnabled: true,
        ipv4Mode: "static",
        ipv4Address: "10.0.0.55",
        ipv4Subnet: "255.255.255.0",
        ipv4Gateway: "192.168.1.99",
        ipv4Dns: "8.8.8.8",
        ipv4Valid: false
      }
    },
    windowsActions: [
      "open_windows",
      "windows_open_page",
      "windows_set_network_adapter",
      "windows_configure_ipv4",
      "windows_logoff_view",
      "verify_network"
    ],
    successCriteria: {
      conditions: [
        { path: "os.networkAdapterEnabled", equals: true },
        { path: "os.ipv4Valid", equals: true },
        { path: "operational.power", equals: "on" },
        { path: "operational.post", equals: "success" },
        { path: "operational.boot", equals: "success" },
        { path: "operational.display", equals: "desktop" }
      ],
      verificationActionId: "verify_boot"
    },
    learning: {
      hints: [
        "Periksa port LAN di Rear Panel untuk memastikan kabel jaringan terpasang dengan baik.",
        "Masuk Windows -> Control Panel -> Network and Internet -> Network Connections -> buka Ethernet, lalu periksa pengaturan IPv4 Properties.",
        "Alamat IP 10.0.0.55 tidak cocok dengan subnet 192.168.1.0/24 dan gateway 192.168.1.99 salah. Ubah ke DHCP atau IP statis 192.168.1.x dengan gateway 192.168.1.1, lalu Verify Connection dan Verifikasi Boot."
      ],
      diagnosisOptions: [
        { id: "DIA-01", label: "Kabel LAN terputus atau port Ethernet mengalami kerusakan fisik" },
        { id: "DIA-02", label: "Konfigurasi IPv4 (IP address/subnet/gateway) tidak sesuai dengan jaringan lokal" },
        { id: "DIA-03", label: "Driver kartu jaringan belum terpasang di Device Manager" },
        { id: "DIA-04", label: "Boot Option #1 di BIOS mengarah ke Network Boot (PXE)" }
      ],
      diagnosisMatch: "DIA-02",
      correctDiagnosisFeedback: "Diagnosis tepat. Perbaiki konfigurasi IPv4 pada Ethernet Properties, verifikasi koneksi, lalu verifikasi boot.",
      incorrectDiagnosisFeedback: "Bandingkan bukti port LAN fisik dan status adapter Ethernet dengan detail IPv4 pada Ethernet Status.",
      rootCause: "Adapter Ethernet menggunakan IP statis 10.0.0.55 dan gateway 192.168.1.99 yang tidak sesuai dengan subnet jaringan lokal 192.168.1.0/24.",
      safeRepair: "Masuk Windows -> Network Connections -> Ethernet -> atur IPv4 ke DHCP (atau statis 192.168.1.50 / 255.255.255.0 / 192.168.1.1), klik Apply IPv4, Verify Connection, Log Off, lalu Verifikasi Boot."
    }
  });

  // CH-18: Pemulihan Printer & Print Spooler
  CASES["PRAC-19"] = extendCase("PRAC-04", {
    displayId: "PRAC-19",
    caseId: "CASE-018",
    summaryTitle: "Dokumen Gagal Dicetak (Printer Offline & Print Spooler Berhenti)",
    resetStatusText: "Skenario direset. Windows berjalan, tetapi printer tidak dapat mencetak dokumen.",
    initialState: {
      os: {
        networkAdapterEnabled: true,
        defaultPrinterId: "microsoft_pdf",
        printSpoolerRunning: false,
        printerOnline: false,
        printerQueuePaused: true,
        printerQueueCount: 3,
        testPagePrinted: false
      }
    },
    windowsActions: [
      "open_windows",
      "windows_open_page",
      "windows_restart_spooler",
      "windows_clear_print_queue",
      "windows_set_default_printer",
      "windows_print_test_page",
      "windows_logoff_view"
    ],
    successCriteria: {
      conditions: [
        { path: "os.printSpoolerRunning", equals: true },
        { path: "os.printerOnline", equals: true },
        { path: "os.printerQueueCount", equals: 0 },
        { path: "os.defaultPrinterId", equals: "hp_laserjet" },
        { path: "os.testPagePrinted", equals: true },
        { path: "operational.power", equals: "on" },
        { path: "operational.post", equals: "success" },
        { path: "operational.boot", equals: "success" },
        { path: "operational.display", equals: "desktop" }
      ],
      verificationActionId: "verify_boot"
    },
    learning: {
      hints: [
        "Masuk Windows, buka Control Panel, lalu pilih Devices and Printers untuk memeriksa status printer.",
        "Periksa layanan Print Spooler, status antrean cetak (paused/stuck), dan printer mana yang disetel sebagai Default.",
        "Jalankan ulang Print Spooler, bersihkan antrean cetak, atur HP LaserJet Pro M404 sebagai Default, cetak Test Page, Log Off, lalu Verifikasi Boot."
      ],
      diagnosisOptions: [
        { id: "DIA-01", label: "Kabel monitor tidak terhubung ke GPU" },
        { id: "DIA-02", label: "Layanan Print Spooler berhenti, antrean cetak macet, dan printer default belum sesuai" },
        { id: "DIA-03", label: "RAM tidak terpasang sempurna pada slot DIMM" },
        { id: "DIA-04", label: "USB Controller dinonaktifkan dari BIOS/UEFI" }
      ],
      diagnosisMatch: "DIA-02",
      correctDiagnosisFeedback: "Diagnosis sesuai. Pulihkan layanan Print Spooler, antrean cetak, dan printer default di Devices and Printers.",
      incorrectDiagnosisFeedback: "Periksa status Print Spooler, antrean cetak, dan default printer pada menu Devices and Printers di Windows.",
      rootCause: "Print Spooler dalam kondisi Stopped, printer HP LaserJet berstatus Offline/Paused dengan 3 dokumen tersangkut, dan default printer mengarah ke Microsoft Print to PDF.",
      safeRepair: "Masuk Windows -> Control Panel -> Devices and Printers -> Restart Print Spooler, Clear & Resume Queue, Set HP LaserJet sebagai Default, Print Test Page, Log Off, lalu Verifikasi Boot."
    }
  });

  // CH-19: Investigasi Kartu Grafis (GPU)
  CASES["PRAC-20"] = extendCase("PRAC-01", {
    displayId: "PRAC-20",
    caseId: "CASE-019",
    summaryTitle: "PC Menyala Tanpa Tampilan & Indikator VGA LED Menyala",
    resetStatusText: "Skenario direset. PC menyala, monitor No Signal, dan GPU tidak terpasang sempurna.",
    behavior: {
      latchFixesLooseRam: true,
      requirePhysicalRepairEverSucceeded: false
    },
    initialState: {
      physical: {
        ramSeated: true,
        dimmLatchState: "closed",
        gpuInstalled: true,
        gpuSeated: false
      }
    },
    observationRules: {
      inspect_motherboard_led: [
        { when: { path: "operational.power", equals: "off" }, code: "VGA_LED_INACTIVE", message: "Indikator diagnostik motherboard tidak menyala karena PC mati." },
        { when: { path: "physical.gpuSeated", equals: false }, code: "VGA_LED_FAULT", message: "Indikator VGA LED menyala merah, menandakan kegagalan deteksi GPU saat POST." },
        { code: "VGA_LED_NORMAL", message: "Indikator diagnostik VGA & DRAM normal." }
      ],
      inspect_gpu: [
        { when: { path: "physical.gpuInstalled", equals: false }, code: "GPU_REMOVED", message: "GPU sedang dilepas dari slot PCIe." },
        { when: { path: "physical.gpuSeated", equals: false }, code: "GPU_LOOSE", message: "GPU tidak terpasang sempurna pada slot PCIe x16 dan konektor daya PCIe kendor." },
        { code: "GPU_NORMAL", message: "GPU terpasang kokoh pada slot PCIe x16 dan konektor daya terpasang baik." }
      ]
    },
    successCriteria: {
      conditions: [
        { path: "physical.gpuInstalled", equals: true },
        { path: "physical.gpuSeated", equals: true },
        { path: "physical.videoCableConnected", equals: true },
        { path: "operational.power", equals: "on" },
        { path: "operational.post", equals: "success" },
        { path: "operational.boot", equals: "success" },
        { path: "operational.display", equals: "desktop" }
      ],
      verificationActionId: "verify_boot"
    },
    learning: {
      hints: [
        "Periksa monitor, kabel video, dan indikator LED motherboard untuk memastikan apakah masalah pada kabel atau kartu grafis.",
        "VGA LED yang menyala menunjukkan gangguan pada GPU. Matikan PC dan cabut AC sebelum membuka casing untuk memeriksa GPU.",
        "Lepas dan pasang kembali GPU agar duduk sempurna di slot PCIe, tutup casing, sambungkan AC, nyalakan PC, lalu verifikasi boot."
      ],
      diagnosisOptions: [
        { id: "DIA-01", label: "Kabel video monitor tidak terhubung dengan benar" },
        { id: "DIA-02", label: "Kartu grafis (GPU) kendor atau tidak terpasang sempurna pada slot PCIe" },
        { id: "DIA-03", label: "Modul RAM tidak terpasang pada slot DIMM" },
        { id: "DIA-04", label: "Kipas ventilasi belakang casing tidak terpasang" }
      ],
      diagnosisMatch: "DIA-02",
      correctDiagnosisFeedback: "Diagnosis tepat. Lakukan pelepasan dan pemasangan ulang GPU sesuai SOP keselamatan.",
      incorrectDiagnosisFeedback: "Periksa indikator LED motherboard dan kondisi fisik GPU di dalam casing.",
      rootCause: "GPU tidak duduk sempurna pada slot PCIe x16 sehingga gagal terdeteksi saat POST (VGA LED menyala) dan monitor menampilkan No Signal.",
      safeRepair: "Matikan PC, cabut AC, buka casing, lepas GPU lalu pasang kembali GPU hingga kokoh, tutup casing, hubungkan AC, nyalakan PC, lalu Verifikasi Boot."
    }
  });

  // CH-20: Investigasi Overheating & CPU Cooler
  CASES["PRAC-21"] = extendCase("PRAC-10", {
    displayId: "PRAC-21",
    caseId: "CASE-020",
    summaryTitle: "PC Overheating & Mati Mendadak Akibat CPU Cooler",
    resetStatusText: "Skenario direset. PC mati akibat suhu prosesor sangat tinggi.",
    initialState: {
      physical: {
        rearFanInstalled: true,
        cpuCoolerInstalled: true,
        cpuCoolerSeated: false,
        thermalPasteReplaced: false
      }
    },
    actionIds: [
      "inspect_cpu_cooler",
      "inspect_cpu_socket",
      "remove_cpu_cooler",
      "replace_thermal_paste",
      "install_cpu_cooler",
      "power_off",
      "disconnect_ac",
      "open_case",
      "close_case",
      "connect_ac",
      "power_on",
      "verify_boot"
    ],
    observationRules: {
      inspect_cpu_cooler: [
        { when: { path: "physical.cpuCoolerInstalled", equals: false }, code: "CPU_COOLER_REMOVED", message: "CPU Cooler sedang dilepas dari motherboard." },
        { when: { path: "physical.cpuCoolerSeated", equals: false }, code: "CPU_COOLER_LOOSE", message: "Heatsink CPU Cooler kendor, pengait tidak terkunci rapat, dan thermal paste mengering." },
        { code: "CPU_COOLER_NORMAL", message: "CPU Cooler terpasang rapat dengan thermal paste baik dan kipas berfungsi normal." }
      ],
      inspect_cpu_socket: [
        { when: { path: "physical.cpuCoolerSeated", equals: false }, code: "CPU_SOCKET_HOT", message: "Area soket CPU menunjukkan celah antara IHS prosesor dan dasar heatsink CPU Cooler." },
        { code: "CPU_SOCKET_NORMAL", message: "Area soket prosesor normal dan tertutup rapat oleh heatsink CPU Cooler." }
      ]
    },
    successCriteria: {
      conditions: [
        { path: "physical.cpuCoolerInstalled", equals: true },
        { path: "physical.cpuCoolerSeated", equals: true },
        { path: "operational.power", equals: "on" },
        { path: "operational.post", equals: "success" },
        { path: "operational.boot", equals: "success" },
        { path: "operational.display", equals: "desktop" }
      ],
      verificationActionId: "verify_boot"
    },
    learning: {
      hints: [
        "Cabut kabel AC sebelum membuka casing karena PC dalam kondisi mati.",
        "Periksa CPU Cooler dan area soket CPU untuk memastikan apakah heatsink menempel sempurna.",
        "Lepas CPU Cooler terlebih dahulu. Bersihkan thermal paste lama dan oleskan thermal paste baru pada prosesor, pasang kembali CPU Cooler dengan rapat, tutup casing, sambungkan AC, nyalakan PC, lalu verifikasi boot."
      ],
      diagnosisOptions: [
        { id: "DIA-01", label: "CPU Cooler kendor atau thermal paste mengering sehingga prosesor mengalami overheating" },
        { id: "DIA-02", label: "Kipas ventilasi belakang tidak terpasang" },
        { id: "DIA-03", label: "Prioritas boot BIOS mengarah ke Network PXE" }
      ],
      diagnosisMatch: "DIA-01",
      correctDiagnosisFeedback: "Diagnosis tepat. Lepas CPU Cooler terlebih dahulu, bersihkan pasta lama, ganti thermal paste, lalu pasang cooler kembali dengan aman.",
      incorrectDiagnosisFeedback: "Periksa komponen pendingin langsung pada prosesor (CPU Cooler dan area soket CPU).",
      rootCause: "Heatsink CPU Cooler kendor dan thermal paste mengering sehingga perpindahan panas dari CPU terganggu dan memicu overheating.",
      safeRepair: "Cabut AC, buka casing, lepas CPU Cooler terlebih dahulu, bersihkan thermal paste lama dan oleskan pasta baru, pasang kembali CPU Cooler dengan rapat, tutup casing, sambungkan AC, nyalakan PC, lalu Verifikasi Boot."
    }
  });

  // CH-21: Investigasi Gangguan Daya PSU
  CASES["PRAC-22"] = extendCase("PRAC-10", {
    displayId: "PRAC-22",
    caseId: "CASE-021",
    summaryTitle: "PC Mati Total & Tidak Merespons Tombol Power",
    resetStatusText: "Skenario direset. PC mati total dan tidak menyala saat tombol daya ditekan.",
    initialState: {
      physical: {
        rearFanInstalled: true,
        psuInstalled: true,
        psuSeated: false
      }
    },
    actionIds: [
      "inspect_power_inlet",
      "inspect_psu",
      "remove_psu",
      "install_psu",
      "power_off",
      "disconnect_ac",
      "open_case",
      "close_case",
      "connect_ac",
      "power_on",
      "verify_boot"
    ],
    observationRules: {
      inspect_power_inlet: [
        { code: "POWER_INLET_NORMAL", message: "Soket input daya AC pada bagian belakang PSU normal dan kabel AC terhubung." }
      ],
      inspect_psu: [
        { when: { path: "physical.psuInstalled", equals: false }, code: "PSU_REMOVED", message: "Unit PSU sedang dilepas dari casing." },
        { when: { path: "physical.psuSeated", equals: false }, code: "PSU_LOOSE", message: "Unit PSU dan konektor daya utama ATX 24-pin kendor sehingga daya DC tidak tersalur." },
        { code: "PSU_NORMAL", message: "PSU terpasang kokoh dan seluruh kabel daya ATX tersambung normal." }
      ]
    },
    successCriteria: {
      conditions: [
        { path: "physical.psuInstalled", equals: true },
        { path: "physical.psuSeated", equals: true },
        { path: "operational.power", equals: "on" },
        { path: "operational.post", equals: "success" },
        { path: "operational.boot", equals: "success" },
        { path: "operational.display", equals: "desktop" }
      ],
      verificationActionId: "verify_boot"
    },
    learning: {
      hints: [
        "Periksa soket input daya PSU di Rear Panel terlebih dahulu.",
        "Cabut kabel AC, buka casing, lalu periksa unit PSU dan sambungan dayanya di Interior.",
        "Lepas dan pasang kembali PSU hingga konektor daya terpasang sempurna, tutup casing, sambungkan AC, nyalakan PC, lalu verifikasi boot."
      ],
      diagnosisOptions: [
        { id: "DIA-01", label: "Kabel video monitor terlepas" },
        { id: "DIA-02", label: "RAM tidak terpasang pada slot DIMM" },
        { id: "DIA-04", label: "Suplai daya PSU atau konektor daya internal bermasalah" }
      ],
      diagnosisMatch: "DIA-04",
      correctDiagnosisFeedback: "Diagnosis tepat. Tangani PSU sesuai SOP keselamatan lalu uji nyala dan verifikasi boot.",
      incorrectDiagnosisFeedback: "PC mati total tanpa respons daya; periksa jalur listrik AC dan unit PSU.",
      rootCause: "Unit PSU dan konektor daya ATX 24-pin kendor sehingga PC tidak mendapatkan suplai tegangan DC.",
      safeRepair: "Cabut AC, buka casing, lepas PSU dan pasang kembali dengan benar, tutup casing, sambungkan AC, nyalakan PC, lalu Verifikasi Boot."
    }
  });

  // CH-22: Konfigurasi SATA/AHCI & Boot Mode UEFI
  CASES["PRAC-23"] = extendCase("PRAC-03", {
    displayId: "PRAC-23",
    caseId: "CASE-022",
    summaryTitle: "Windows Gagal Boot Akibat Mode SATA & Boot Mode BIOS",
    resetStatusText: "Skenario direset. PC melewati POST, tetapi gagal boot karena mode SATA/UEFI di BIOS berubah.",
    initialState: {
      firmware: {
        savedSettings: {
          bootOption1: "windows_boot_manager",
          sataMode: "raid",
          bootMode: "legacy_csm"
        }
      }
    },
    bootPolicy: {
      nonWindowsFirstTarget: "strict",
      requiredSataMode: "ahci",
      requiredBootMode: "uefi"
    },
    successCriteria: {
      conditions: [
        { path: "firmware.savedSettings.sataMode", equals: "ahci" },
        { path: "firmware.savedSettings.bootMode", equals: "uefi" },
        { path: "operational.power", equals: "on" },
        { path: "operational.post", equals: "success" },
        { path: "operational.boot", equals: "success" },
        { path: "operational.display", equals: "desktop" }
      ],
      verificationActionId: "verify_boot"
    },
    learning: {
      hints: [
        "PC lolos POST tetapi muncul Boot Error. Masuk ke BIOS untuk memeriksa konfigurasi storage dan mode boot.",
        "Periksa tab Advanced (SATA / NVMe Mode) dan tab Boot (Boot Mode) di BIOS Setup Utility.",
        "Ubah SATA / NVMe Mode ke AHCI dan Boot Mode ke UEFI Only, simpan melalui Save Changes & Exit, lalu verifikasi boot."
      ],
      diagnosisOptions: [
        { id: "DIA-01", label: "RAM tidak terpasang sempurna pada slot DIMM" },
        { id: "DIA-02", label: "Kabel video monitor terlepas dari GPU" },
        { id: "DIA-03", label: "Konfigurasi SATA Mode (RAID) dan Boot Mode (Legacy) di BIOS tidak sesuai dengan instalasi Windows" },
        { id: "DIA-04", label: "Adapter Ethernet di Windows dinonaktifkan" }
      ],
      diagnosisMatch: "DIA-03",
      correctDiagnosisFeedback: "Diagnosis tepat. Kembalikan SATA Mode ke AHCI dan Boot Mode ke UEFI Only di BIOS.",
      incorrectDiagnosisFeedback: "Tinjau pengaturan storage dan mode boot di tab Advanced dan Boot pada BIOS.",
      rootCause: "BIOS berubah ke mode SATA RAID dan Boot Mode Legacy/CSM sehingga Windows yang terinstal dengan AHCI/UEFI gagal boot.",
      safeRepair: "Masuk BIOS -> tab Advanced (ubah SATA / NVMe Mode ke AHCI) -> tab Boot (ubah Boot Mode ke UEFI Only) -> Save Changes & Exit -> Verifikasi Boot."
    }
  });

  global.PCSim = global.PCSim || {};
  global.PCSim.ACTION_META = ACTION_META;
  global.PCSim.getTargetActions = getTargetActions;
  global.PCSim.CASES = CASES;
})(window);
