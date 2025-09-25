const Hapi = require('@hapi/hapi');
const { Sequelize, DataTypes } = require('sequelize');
const sql = require('mssql'); 
const { checkId } = require('./src/controllers/verificationController');
const { searchHistoricalData } = require('./src/controllers/dataFilterController');
const { saveReportData } = require('./src/controllers/reportController');
const { login } = require('./src/controllers/authController');
const { getReportSummary } = require('./src/controllers/analyticsController');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Inisialisasi Sequelize dan Konfigurasi Database
const sequelize = new Sequelize({
  dialect: 'mssql',
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT, 10),
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  dialectOptions: {
    options: {
      trustServerCertificate: true,
      // Perbaikan baru: Menghapus enkripsi untuk mengatasi masalah SSL
      encrypt: false 
    }
  },
  // Perbaikan baru: Menambahkan logging untuk SQL query
  logging: console.log
});

const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log('Koneksi ke database berhasil!');
  } catch (error) {
    console.error('Gagal terhubung ke database:', error);
    throw error;
  }
};

const dbConfig = {
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  server: process.env.DB_HOST,
  database: process.env.DB_DATABASE,
  port: parseInt(process.env.DB_PORT, 10),
  options: {
    trustedConnection: false,
    enableArithAbort: true,
    // Perbaikan baru: Menghapus enkripsi untuk mengatasi masalah SSL
    encrypt: false
  }
};

// Fungsi getDataGrid1 dan getDataGrid2 tidak diubah karena sudah benar
const getDataGrid1 = async (request, h) => {
  console.log('API /api/data-grid-1 diakses.');
  const sqlQuery = `
    SELECT
      CASE WHEN b.status_pencarian = 'ditemukan' THEN 'Ditemukan'
           WHEN b.status_pencarian = 'tidak ditemukan' THEN 'Tidak Ditemukan'
           ELSE b.status_pencarian END AS STATUS_CEK,
      ISNULL(b.nik_terkait,'') AS HASIL_CEK_TERKAIT,
      CONVERT(date, b.tanggal_laporan) AS TGL_CEK,
      CONVERT(date, a.TGLJUAL) AS TGLJUAL,
      a.NOPSB AS NOPK,
      a.KCAB,
      a.KTP,
      CASE WHEN b.status_pencarian = 'ditemukan' THEN 'Sales dengan catatan' 
           WHEN b.status_pencarian = 'tidak ditemukan' THEN 'Sales murni' 
           ELSE b.status_pencarian END AS KETERANGAN
    FROM Data_Consolidation..Source_konsol_ar a
    INNER JOIN Data_Consolidation..report_data_filter b 
      ON a.KTP = SUBSTRING(b.input_text, 14, 16);
  `;
  try {
    const [results] = await sequelize.query(sqlQuery);
    return h.response(results).code(200);
  } catch (error) {
    console.error('Error fetching Data Grid 1:', error);
    return h.response({ message: 'Error fetching Data Grid 1', error: error.message }).code(500);
  }
};

const getDataGrid2 = async (request, h) => {
  console.log('API /api/data-grid-2 diakses.');
  const sqlQuery = `
SELECT
    ID,
    case when status_pencarian = 'ditemukan'  then 'Ditemukan' 
    when status_pencarian = 'tidak ditemukan' then 'Tidak Ditemukan'
    else status_pencarian end as STATUS_PENCARIAN, 
    CONVERT(date,tanggal_laporan) as TGL_PENCARIAN,
    replace(ltrim(rtrim(isnull([1],''))),'NIK Pemohon: ','') AS NIK_PEMOHON,
    replace(ltrim(rtrim(isnull([2],''))),'Nama Pemohon: ','') AS NAMA_PEMOHON,  
    replace(ltrim(rtrim(isnull([3],''))),'No. Telepon: ','') AS NO_TLP, 
    replace(ltrim(rtrim(isnull([4],''))),'NIK Pasangan: ','') AS NIK_PASANGAN,
    replace(ltrim(rtrim(isnull([5],''))),'Nama Pasangan: ','') AS NAMA_PASANGAN,  
    replace(ltrim(rtrim(isnull([6],''))),'No. Telepon Pasangan: ','') AS NO_TLP_PASANGAN, 
    replace(ltrim(rtrim(isnull([7],''))),'No. Polisi: ','') AS NO_POLISI, 
    replace(ltrim(rtrim(isnull([8],''))),'Sumber Order: ','') AS SUMBER_ORDER
FROM
    ( 
      SELECT
    id, kc_cab, status_pencarian, tanggal_laporan,
          T.c.value('.', 'VARCHAR(MAX)') AS SplitValue,
          ROW_NUMBER() OVER(PARTITION BY r.input_text ORDER BY (SELECT 0)) AS SplitIndex,
          r.input_text AS OriginalText
      FROM
          data_consolidation..report_data_filter r 
      CROSS APPLY (
          SELECT
              CAST('<root><x>' + REPLACE(r.input_text, '|', '</x><x>') + '</x></root>' AS XML)
      ) AS a (XmlData)
      CROSS APPLY a.XmlData.nodes('/root/x') AS T(c)
    ) AS SourceTable  
PIVOT
(
    MAX(SplitValue)
    FOR SplitIndex IN ([1], [2], [3], [4], [5], [6], [7], [8])
) AS PivotTable
order by id desc;
  `;
  try {
    const [results] = await sequelize.query(sqlQuery);
    return h.response(results).code(200);
  } catch (error) {
    console.error('Error fetching Data Grid 2:', error);
    return h.response({ message: 'Error fetching Data Grid 2', error: error.message }).code(500);
  }
};


const init = async () => {
  const server = Hapi.server({
    port: process.env.PORT || 3000,
    host: 'localhost',
    routes: {
      cors: {
        origin: ['*'],
        headers: ['Accept', 'Content-Type', 'Authorization'],
        additionalHeaders: ['X-Requested-With']
      }
    }
  });

  try {
    await connectDB();
    
    server.route([
      {
        method: 'GET',
        path: '/',
        handler: (request, h) => {
          return 'Selamat datang di API Sistem ID Checking!';
        }
      },
      {
        method: 'POST',
        path: '/api/check-id',
        handler: checkId,
        options: {
          payload: {
            allow: 'application/json',
            parse: true,
            failAction: 'error'
          },
        }
      },
      {
        method: 'GET',
        path: '/api/search',
        handler: searchHistoricalData,
        options: { }
      },
      {
        method: 'POST',
        path: '/api/report',
        handler: saveReportData,
        options: {
          payload: {
            allow: 'application/json',
            parse: true,
            failAction: 'error'
          }
        }
      },
      {
        method: 'POST',
        path: '/api/login',
        handler: login,
        options: {
          payload: {
            allow: 'application/json',
            parse: true,
            failAction: 'error'
          }
        }
      },
      { 
        method: 'GET',
        path: '/api/data-grid-1',
        handler: getDataGrid1,
        options: {}
      },
      { 
        method: 'GET',
        path: '/api/data-grid-2',
        handler: getDataGrid2,
        options: {}
      },
      { 
        method: 'GET',
        path: '/api/analytics/report-summary',
        handler: getReportSummary,
        options: {
        }
      },
      {
        method: 'GET',
        path: '/api/surat-pernyataan/{nopk}', 
        handler: async (request, h) => {
          const nopk = request.params.nopk;

          try {
            const pool = new sql.ConnectionPool(dbConfig);
            await pool.connect();
            const result = await pool.request()
              .input('nopk', sql.VarChar, nopk)
              .query(`
                SELECT 
                  [NAMA_1], [NIK_2], [ALAMAT_3], [NOPK_4], [TGLJUAL_5], [MERK_6],
                  [RANGKA_7], [NOBPKB_8], [TAHUN_9], [NOMESIN_10], [NOPOLISI_11],
                  [WARNA_12], [NOPK_13], [NOPK_14], [TGLJUAL_15], [KCAB_16],
                  [TGLJUAL_17], [NAMA_18]
                FROM 
                  [Data_Consolidation]..[source_surat_pernyataan]
                WHERE
                  [NOPK_4] = @nopk;
              `);
            await pool.close();

            if (result.recordset.length > 0) {
              return h.response({
                status: 'success',
                data: result.recordset[0]
              }).code(200);
            } else {
              return h.response({
                status: 'error',
                message: 'Data dengan NOPK tersebut tidak ditemukan.'
              }).code(404);
            }
          } catch (err) {
            console.error('SQL Server error:', err);
            return h.response({
              status: 'error',
              message: 'Terjadi kesalahan pada server saat mengambil data.'
            }).code(500);
          }
        }
      },
      { 
        method: '*',
        path: '/{any*}',
        handler: (request, h) => {
          const apiPath = request.path;
          console.error(`Jalur API tidak dikenali: ${apiPath}.`);
          return h.response({ 
            message: 'Jalur API tidak dikenali. Silakan periksa kembali URL-nya.',
            path: apiPath
          }).code(404);
        }
      }
    ]);

    await server.start();
    console.log('Server berjalan di:', server.info.uri);
  } catch (err) {
    console.error('Gagal memulai server:', err);
    process.exit(1);
  }
};

process.on('unhandledRejection', (err) => {
  console.log(err);
  process.exit(1);
});

init();
