// src/controllers/analyticsController.js
const ReportDataFilter = require('../models/ReportDataFilter'); // Pastikan model ini sudah ada

const getReportSummary = async (request, h) => {
  try {
    // Mengambil ringkasan berdasarkan status_pencarian
    const statusSummary = await ReportDataFilter.findAll({
      attributes: [
        // Menggunakan array untuk meng-alias nama kolom database ke nama properti JavaScript
        ['status_pencarian', 'statusPencarian'], // Alias status_pencarian sebagai statusPencarian
        [ReportDataFilter.sequelize.fn('COUNT', ReportDataFilter.sequelize.col('id')), 'count']
      ],
      group: ['status_pencarian'] // <-- PENTING: Gunakan nama kolom database di GROUP BY
    });

    // Mengambil ringkasan berdasarkan kc_cab
    const kcabSummary = await ReportDataFilter.findAll({
      attributes: [
        // Menggunakan array untuk meng-alias nama kolom database ke nama properti JavaScript
        ['kc_cab', 'kcab'], // Alias kc_cab sebagai kcab
        [ReportDataFilter.sequelize.fn('COUNT', ReportDataFilter.sequelize.col('id')), 'count']
      ],
      group: ['kc_cab'], // <-- PENTING: Gunakan nama kolom database di GROUP BY
      order: [[ReportDataFilter.sequelize.col('count'), 'DESC']]
    });

    return h.response({
      status: 'success',
      data: {
        statusSummary,
        kcabSummary
      }
    }).code(200);

  } catch (error) {
    console.error('Error fetching report summary:', error);
    return h.response({
      status: 'error',
      message: 'Gagal mengambil data ringkasan laporan.',
      error: error.message
    }).code(500);
  }
};

module.exports = {
  getReportSummary
};
