// src/controllers/reportController.js
const ReportDataFilter = require('../models/ReportDataFilter'); // Pastikan model ini sudah diimpor

// Helper function untuk memformat tanggal agar sesuai dengan SQL Server (hanya tanggal)
const formatDateTimeForSqlServer = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0'); // Bulan dimulai dari 0
  const day = String(date.getDate()).padStart(2, '0');

  // Format sebagai YYYY-MM-DD (hanya tanggal)
  return `${year}-${month}-${day}`; // <-- PERUBAHAN DI SINI: Hanya tanggal
};

const saveReportData = async (request, h) => {
  try {
    const { inputText, nik, kcab, statusPencarian } = request.payload;

    const newReport = await ReportDataFilter.create({
      inputText: inputText,
      nik: nik,
      kcab: kcab,
      statusPencarian: statusPencarian,
      tanggalLaporan: formatDateTimeForSqlServer(new Date()), // Menggunakan format tanggal saja
    });

    return h.response({
      status: 'success',
      message: 'Data laporan berhasil disimpan!',
      data: newReport
    }).code(201);

  } catch (error) {
    console.error('Error saving report data:', error);
    // <-- Cetak detail error dari database driver
    if (error.original && error.original.errors && error.original.errors.length > 0) {
      error.original.errors.forEach(dbError => {
        console.error('Database Error Detail:', dbError.message);
        console.error('Database Error Code:', dbError.code);
        console.error('Database Error Number:', dbError.number);
      });
    } else if (error.parent && error.parent.message) {
      console.error('Parent Error Message:', error.parent.message);
    } else {
      console.error('Unknown Database Error Structure:', error);
    }

    return h.response({
      status: 'error',
      message: 'Gagal menyimpan data laporan.',
      error: error.message // Tetap kirim pesan error umum ke frontend
    }).code(500);
  }
};

module.exports = {
  saveReportData
};
