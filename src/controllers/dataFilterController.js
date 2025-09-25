// src/controllers/dataFilterController.js
const { sequelize } = require('../config/database');
const { Op } = require('sequelize');

const searchHistoricalData = async (request, h) => {
  const { q, userKcab } = request.query; // Ambil q (query) dan userKcab dari query parameter

  if (!q) {
    return h.response({ status: 'fail', message: 'Query pencarian tidak boleh kosong.' }).code(400);
  }

  // Menambahkan logging yang lebih jelas untuk userKcab
  console.log(`[dataFilterController] Received search query: "${q}"`);
  console.log(`[dataFilterController] Received userKcab from frontend: "${userKcab}" (Type: ${typeof userKcab})`);

  try {
    let sqlQuery = `
      SELECT
        NIK,
        NIKPENJAMIN,
        NAMA,
        TGLJUAL,
        NORANGKA,
        NOMESIN,
        NOPOLISI,
        NOBPKB,
        KET,
        KCAB
      FROM data_consolidation.dbo.source_data_filter
      WHERE
        (CAST(NIK AS NVARCHAR(MAX)) COLLATE Latin1_General_CI_AI LIKE N'%${q}%' OR
        CAST(NIKPENJAMIN AS NVARCHAR(MAX)) COLLATE Latin1_General_CI_AI LIKE N'%${q}%' OR
        NAMA COLLATE Latin1_General_CI_AI LIKE N'%${q}%' OR
        NORANGKA COLLATE Latin1_General_CI_AI LIKE N'%${q}%' OR
        NOMESIN COLLATE Latin1_General_CI_AI LIKE N'%${q}%' OR
        NOPOLISI COLLATE Latin1_General_CI_AI LIKE N'%${q}%' OR
        NOBPKB COLLATE Latin1_General_CI_AI LIKE N'%${q}%' OR
        KET COLLATE Latin1_General_CI_AI LIKE N'%${q}%' OR
        KCAB COLLATE Latin1_General_CI_AI LIKE N'%${q}%')
    `;

    // Tambahkan filter KCAB ke raw query jika userKcab ada dan valid
    if (userKcab && userKcab.toLowerCase() !== 'undefined' && userKcab.toLowerCase() !== 'null' && userKcab.trim() !== '') {
      // Menggunakan LTRIM(RTRIM(KCAB)) sebagai pengganti TRIM(KCAB) untuk kompatibilitas SQL Server
      sqlQuery += ` AND UPPER(LTRIM(RTRIM(KCAB))) = UPPER(N'${userKcab.trim()}')`; // <-- PERUBAHAN DI SINI
    }
    
    console.log(`[dataFilterController] Final SQL Query: ${sqlQuery}`); // Log final query

    const [results] = await sequelize.query(sqlQuery);

    console.log(`[dataFilterController] Found ${results.length} results for query "${q}"`);

    return h.response({
      status: 'success',
      data: results
    }).code(200);

  } catch (error) {
    console.error('[dataFilterController] Error searching historical data:', error);
    // Tambahkan logging detail error dari database driver
    if (error.parent && error.parent.message) {
      console.error('Database Error Detail:', error.parent.message);
    } else {
      console.error('Unknown Database Error Structure:', error);
    }
    return h.response({
      status: 'error',
      message: 'Gagal mencari data historis.',
      error: error.message
    }).code(500);
  }
};

module.exports = {
  searchHistoricalData
};
