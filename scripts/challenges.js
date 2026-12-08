(function (global) {
  "use strict";

  const REPAIR_DIAGNOSIS_BY_CASE = Object.freeze({
    "CASE-001": { open_dimm_latch: "DIA-03", close_dimm_latch: "DIA-03", remove_ram: "DIA-03", install_ram: "DIA-03" },
    "CASE-007": { open_dimm_latch: "DIA-03", close_dimm_latch: "DIA-03", remove_ram: "DIA-03", install_ram: "DIA-03", install_gpu: "DIA-03", install_ssd: "DIA-03" },
    "CASE-002": { disconnect_video: "DIA-04", connect_video: "DIA-04" },
    "CASE-003": { bios_set_boot_option: "DIA-03" },
    "CASE-005": { bios_set_virtualization: "DIA-03" },
    "CASE-008": { bios_set_boot_option: "DIA-02", install_ssd: "DIA-02" },
    "CASE-009": { install_rear_fan: "DIA-02" },
    "CASE-004": { windows_set_network_adapter: "DIA-02" },
    "CASE-010": { move_usb_device: "DIA-03" },
    "CASE-011": { bios_set_usb_controller: "DIA-03" },
    "CASE-012": { bios_set_active_cores: "DIA-03", bios_set_turbo_boost: "DIA-03", bios_set_xmp_profile: "DIA-03" },
    "CASE-015": { windows_end_task: "DIA-02", windows_toggle_startup_app: "DIA-02" },
    "CASE-016": { windows_update_driver: "DIA-03" },
    "CASE-017": { windows_configure_ipv4: "DIA-02" },
    "CASE-018": { windows_restart_spooler: "DIA-02", windows_clear_print_queue: "DIA-02", windows_set_default_printer: "DIA-02", windows_print_test_page: "DIA-02" },
    "CASE-019": { remove_gpu: "DIA-02", install_gpu: "DIA-02" },
    "CASE-020": { remove_cpu_cooler: "DIA-01", replace_thermal_paste: "DIA-01", install_cpu_cooler: "DIA-01" },
    "CASE-021": { remove_psu: "DIA-04", install_psu: "DIA-04" },
    "CASE-022": { bios_set_sata_mode: "DIA-03", bios_set_boot_mode: "DIA-03" }
  });

  const CHALLENGES = [
    // Unit 1 – Pengenalan dan Perakitan Komponen Komputer
    { id: "CH-01", unit: 1, title: "Investigasi PC Rakitan", objective: "Ajukan diagnosis dari gejala awal, kumpulkan bukti yang relevan, tangani temuan dengan SOP, lalu uji hasilnya.", caseId: "PRAC-07", requiredEvidence: ["inspect_motherboard_led", "inspect_ram", "inspect_dimm_latch", "inspect_gpu", "inspect_ssd"] },
    { id: "CH-02", unit: 1, title: "Investigasi Gejala Startup", objective: "Gunakan indikasi startup dan pemeriksaan fisik untuk menilai penyebab, lakukan perbaikan aman, lalu verifikasi hasil.", caseId: "PRAC-01", requiredEvidence: ["inspect_motherboard_led", "inspect_ram", "inspect_dimm_latch"] },
    { id: "CH-03", unit: 1, title: "Investigasi Gangguan Tampilan", objective: "Ajukan diagnosis berdasarkan gejala, bandingkan beberapa sumber bukti, lakukan perbaikan yang didukung temuan, lalu validasi.", caseId: "PRAC-02", requiredEvidence: ["inspect_monitor", "inspect_monitor_power", "inspect_monitor_input", "inspect_video"] },
    { id: "CH-04", unit: 1, title: "Investigasi Suhu dan Aliran Udara", objective: "Telusuri keluhan suhu melalui pemeriksaan sistem pendingin, tangani penyebab dengan SOP, lalu uji kembali.", caseId: "PRAC-10", requiredEvidence: ["inspect_rear_fan"] },
    { id: "CH-19", unit: 1, title: "Investigasi Kartu Grafis (GPU)", objective: "Periksa indikator VGA, kabel video, dan dudukan GPU pada slot PCIe, pasang kembali sesuai SOP, lalu verifikasi boot.", caseId: "PRAC-20", requiredEvidence: ["inspect_monitor", "inspect_video", "inspect_motherboard_led", "inspect_gpu"] },
    { id: "CH-20", unit: 1, title: "Investigasi Overheating & Thermal Paste", objective: "Periksa CPU Cooler dan area soket CPU, lepas CPU Cooler terlebih dahulu, ganti thermal paste, pasang kembali cooler sesuai SOP, lalu verifikasi boot.", caseId: "PRAC-21", requiredEvidence: ["inspect_cpu_cooler", "inspect_cpu_socket"] },
    { id: "CH-21", unit: 1, title: "Investigasi Gangguan Daya PSU", objective: "Periksa soket AC dan unit PSU di dalam casing, pasang ulang PSU sesuai SOP keselamatan, nyalakan PC, lalu verifikasi boot.", caseId: "PRAC-22", requiredEvidence: ["inspect_power_inlet", "inspect_psu"] },

    // Unit 2 – Pengujian dan Konfigurasi BIOS
    { id: "CH-05", unit: 2, title: "Pemulihan Prioritas Boot", objective: "Ajukan diagnosis, perbaiki target startup firmware, simpan perubahan, lalu verifikasi boot.", caseId: "PRAC-03", requiredBiosTabs: ["main", "boot"] },
    { id: "CH-06", unit: 2, title: "Analisis Proses Startup", objective: "Ajukan diagnosis dari bukti sistem, atasi temuan yang terkonfirmasi dengan urutan aman, lalu verifikasi.", caseId: "PRAC-08", requiredEvidence: ["inspect_ssd"], requiredBiosTabs: ["main", "boot"] },
    { id: "CH-07", unit: 2, title: "Investigasi Fitur Mesin Virtual", objective: "Periksa konfigurasi firmware yang relevan dengan gejala, tentukan perubahan yang diperlukan, simpan, dan verifikasi.", caseId: "PRAC-05", requiredBiosTabs: ["cpu_configuration"] },
    { id: "CH-11", unit: 2, title: "Pemulihan Port USB dari BIOS", objective: "Periksa port USB fisik, periksa konfigurasi USB Controller di tab Advanced BIOS, aktifkan kembali, simpan, lalu verifikasi boot.", caseId: "PRAC-12", requiredEvidence: ["inspect_usb_ports"], requiredBiosTabs: ["advanced"] },
    { id: "CH-12", unit: 2, title: "Optimasi Performa CPU & Memori", objective: "Periksa pembatasan core CPU, Turbo Boost, dan profil XMP di BIOS, pulihkan ke setelan optimal, simpan, lalu verifikasi boot.", caseId: "PRAC-13", requiredBiosTabs: ["main", "cpu_configuration"] },
    { id: "CH-22", unit: 2, title: "Konfigurasi SATA/AHCI & Boot Mode UEFI", objective: "Periksa mode SATA dan Boot Mode di BIOS, kembalikan ke AHCI dan UEFI Only, simpan perubahan, lalu verifikasi boot.", caseId: "PRAC-23", requiredBiosTabs: ["advanced", "boot"] },

    // Unit 3 – Sistem Operasi dan Instalasi Windows
    { id: "CH-08", unit: 3, title: "Pemulihan Konektivitas", objective: "Ajukan diagnosis dari bukti jaringan, perbaiki konfigurasi, verifikasi konektivitas, lalu verifikasi boot.", caseId: "PRAC-04", requiredEvidence: ["inspect_lan_port"], requiresNetworkConnections: true, requiresEthernetDetails: true, requiresNetworkVerification: true },
    { id: "CH-17", unit: 3, title: "Konfigurasi IPv4 & Gateway Jaringan", objective: "Periksa port LAN dan konfigurasi IPv4 pada Ethernet Status, perbaiki IPv4/Gateway ke DHCP atau subnet 192.168.1.x, verifikasi koneksi, lalu verifikasi boot.", caseId: "PRAC-18", requiredEvidence: ["inspect_lan_port"], requiresNetworkConnections: true, requiresEthernetDetails: true, requiresNetworkVerification: true },
    { id: "CH-18", unit: 3, title: "Pemulihan Printer & Print Spooler", objective: "Masuk Windows, buka Devices and Printers, jalankan Print Spooler, bersihkan antrean, atur printer default, cetak Test Page, lalu verifikasi boot.", caseId: "PRAC-19", requiresDevicesPrinters: true },
    { id: "CH-09", unit: 3, title: "Pemulihan Koneksi USB", objective: "Bandingkan bukti I/O, ajukan diagnosis, pindahkan perangkat ke konektor yang berfungsi, lalu verifikasi boot.", caseId: "PRAC-11", requiredEvidence: ["inspect_io_ports", "inspect_usb_ports"] },
    { id: "CH-10", unit: 3, title: "Pemulihan Proses Startup", objective: "Ajukan diagnosis dari gejala, ikuti alur pemulihan yang sesuai, lindungi partisi lain, lalu verifikasi hasil.", caseId: "PRAC-06", completion: "windows-install", requiredEvidence: ["inspect_monitor"] },
    { id: "CH-13", unit: 3, title: "Persiapan USB Bootable & Boot UEFI", objective: "Periksa monitor, ajukan diagnosis, selesaikan langkah pembuatan USB bootable UEFI, prioritas boot, partisi GPT, dan verifikasi boot.", caseId: "PRAC-14", completion: "windows-install", requiredEvidence: ["inspect_monitor"] },
    { id: "CH-14", unit: 3, title: "Konfigurasi Awal Windows (OOBE)", objective: "Periksa monitor, ajukan diagnosis, selesaikan konfigurasi awal Windows (OOBE) hingga pemeriksaan driver, lalu verifikasi boot.", caseId: "PRAC-15", completion: "windows-install", requiredEvidence: ["inspect_monitor"] },
    { id: "CH-15", unit: 3, title: "Investigasi Aplikasi & Task Manager", objective: "Masuk Windows, buka Task Manager, hentikan proses yang hang (End Task), nonaktifkan aplikasi startup berat, lalu verifikasi boot.", caseId: "PRAC-16", requiresTaskManager: true },
    { id: "CH-16", unit: 3, title: "Pemulihan Driver Windows", objective: "Masuk Windows, buka Device Manager, perbarui driver grafis yang bermasalah, kembali ke eksterior, lalu verifikasi boot.", caseId: "PRAC-17", requiresDeviceManager: true }
  ];

  const WINDOWS_INSTALL_SCENARIOS = {
    "CH-10": [
      { label: "Pilih media boot", context: "Pilih media yang sesuai untuk menjalankan proses pemulihan.", answer: "usb", options: [["usb", "USB: Windows Setup"], ["network", "Network/PXE Boot"]] },
      { label: "Persetujuan lisensi", context: "Setup tidak dapat dilanjutkan tanpa persetujuan lisensi.", answer: "accept", options: [["accept", "Setujui persyaratan lisensi"], ["decline", "Tolak persyaratan"]] },
      { label: "Pilih jenis instalasi", context: "Pilih jalur instalasi yang sesuai dengan kondisi sistem.", answer: "custom", options: [["custom", "Custom: Install Windows only"], ["upgrade", "Upgrade Windows"]] },
      { label: "Pilih partisi tujuan", context: "Bandingkan nama, kapasitas, dan fungsi partisi sebelum menentukan tujuan.", answer: "primary", options: [["primary", "Drive 0: Primary 100 GB"], ["recovery", "Drive 0: Recovery 600 MB"]] },
      { label: "Tinjau perubahan partisi", context: "Pastikan perubahan yang akan diterapkan sesuai dengan tujuan dan tidak menghapus data yang diperlukan.", answer: "preserve", options: [["preserve", "Terapkan instalasi pada partisi yang dipilih"], ["erase", "Hapus seluruh partisi Drive 0"]] },
      { label: "Atur boot pertama setelah instalasi", context: "Pilih target startup yang sesuai setelah proses pemulihan selesai.", answer: "windows", options: [["windows", "Windows Boot Manager (SSD)"], ["usb", "USB Windows Setup"]] }
    ],
    "CH-13": [
      { label: "Buat USB bootable Windows", context: "Flashdisk kosong tersedia beserta file ISO Windows resmi. Pilih cara membuat media instalasi yang dapat di-boot.", answer: "tool", options: [["tool", "Gunakan Media Creation Tool / Rufus dengan file ISO resmi"], ["copy", "Salin (copy-paste) file .iso langsung ke flashdisk"]] },
      { label: "Pilih skema partisi USB untuk UEFI", context: "BIOS target menggunakan mode UEFI Only. Tentukan skema partisi saat membuat USB bootable.", answer: "gpt", options: [["gpt", "GPT (GUID Partition Table) untuk UEFI"], ["mbr", "MBR untuk Legacy BIOS / CSM"]] },
      { label: "Atur Boot Priority di BIOS/UEFI", context: "USB bootable sudah terpasang pada port USB. Tentukan target boot pertama untuk memulai Windows Setup.", answer: "usb_uefi", options: [["usb_uefi", "USB Drive (UEFI) sebagai Boot Option #1"], ["pxe", "Network Boot (PXE) sebagai Boot Option #1"]] },
      { label: "Tangani pesan partisi MBR pada disk OS", context: "Windows Setup menampilkan error bahwa disk OS masih bertipe MBR. Pilih tindakan aman agar instalasi UEFI berhasil.", answer: "convert_gpt", options: [["convert_gpt", "Hapus partisi sistem lama / konversi disk OS ke GPT tanpa menghapus drive data lain"], ["disable_uefi", "Hapus seluruh disk data lain dan paksa instalasi"]] },
      { label: "Atur Boot Priority setelah restart pertama", context: "Penyalinan file Windows selesai dan PC restart. Apa yang harus dipilih agar tidak kembali ke awal installer USB?", answer: "ssd_first", options: [["ssd_first", "Arahkan Boot Option #1 ke Windows Boot Manager (SSD) / cabut USB"], ["usb_loop", "Biarkan Boot Option #1 tetap di USB Drive"]] }
    ],
    "CH-14": [
      { label: "Pilih wilayah dan tata letak keyboard", context: "PC masuk ke layar konfigurasi awal (OOBE) setelah instalasi dari USB selesai.", answer: "region_ok", options: [["region_ok", "Pilih wilayah Indonesia dan tata letak keyboard US"], ["skip_region", "Abaikan tata letak keyboard dengan bahasa acak"]] },
      { label: "Siapkan akun pengguna & keamanan", context: "Tentukan konfigurasi akun awal agar perangkat aman sebelum diserahkan ke pengguna.", answer: "secure_account", options: [["secure_account", "Buat akun pengguna dengan kata sandi dan PIN/keamanan yang tepat"], ["blank_pass", "Buat akun tanpa kata sandi agar semua orang bisa masuk"]] },
      { label: "Pengaturan privasi & diagnostik", context: "Tinjau opsi lokasi, diagnostik, dan periklanan pada layar privasi OOBE.", answer: "review_privacy", options: [["review_privacy", "Tinjau dan sesuaikan izin privasi sesuai kebutuhan pengguna"], ["allow_all", "Aktifkan seluruh pelacakan tanpa peninjauan"]] },
      { label: "Pemeriksaan pasca-instalasi di Desktop", context: "Desktop Windows pertama kali muncul. Langkah apa yang wajib dilakukan teknisi sebelum menyerahkan PC?", answer: "update_drivers", options: [["update_drivers", "Jalankan Windows Update dan periksa Device Manager untuk memastikan semua driver terpasang"], ["disable_update", "Matikan Windows Update secara permanen tanpa memeriksa driver"]] }
    ]
  };

  const CHALLENGE_BY_ID = Object.fromEntries(CHALLENGES.map((challenge) => [challenge.id, challenge]));
  const CHALLENGE_BY_LEGACY_CASE = {
    "PRAC-01": "CH-02",
    "PRAC-02": "CH-03",
    "PRAC-03": "CH-05",
    "PRAC-04": "CH-08",
    "PRAC-05": "CH-07",
    "PRAC-06": "CH-10",
    "PRAC-07": "CH-01",
    "PRAC-08": "CH-06",
    "PRAC-10": "CH-04",
    "PRAC-11": "CH-09"
  };
  const CHALLENGES_REQUIRING_REPLAY = new Set(["CH-05", "CH-08", "CH-09", "CH-10"]);

  function getInitialChallengeId() {
    const params = new URL(window.location.href).searchParams;
    const requestedChallenge = params.get("challenge");
    if (requestedChallenge && CHALLENGE_BY_ID[requestedChallenge]) return requestedChallenge;
    return CHALLENGE_BY_LEGACY_CASE[params.get("practice")] || "CH-02";
  }

  global.PCSim = global.PCSim || {};
  global.PCSim.Challenges = {
    REPAIR_DIAGNOSIS_BY_CASE,
    CHALLENGES,
    WINDOWS_INSTALL_SCENARIOS,
    CHALLENGE_BY_ID,
    CHALLENGE_BY_LEGACY_CASE,
    CHALLENGES_REQUIRING_REPLAY,
    getInitialChallengeId
  };
})(window);
