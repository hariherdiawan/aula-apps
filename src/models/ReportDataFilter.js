// src/models/ReportDataFilter.js
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const ReportDataFilter = sequelize.define('ReportDataFilter', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false,
    field: 'id'
  },
  inputText: {
    type: DataTypes.STRING(255),
    allowNull: true,
    field: 'input_text' // Nama kolom di DB: input_text
  },
  nik: {
    type: DataTypes.STRING(255),
    allowNull: true,
    field: 'nik_terkait' // Nama kolom di DB: nik_terkait
  },
  // Properti 'nama' dihapus karena tidak ada di tabel database
  kcab: {
    type: DataTypes.STRING(50),
    allowNull: true,
    field: 'kc_cab' // Nama kolom di DB: kc_cab
  },
  statusPencarian: {
    type: DataTypes.STRING(50),
    allowNull: true,
    field: 'status_pencarian' // Nama kolom di DB: status_pencarian
  },
  tanggalLaporan: {
    type: DataTypes.STRING(10), // <-- PERUBAHAN PENTING DI SINI: Ubah ke STRING
    allowNull: true,
    field: 'tanggal_laporan' // Nama kolom di DB: tanggal_laporan
  },
  // Hapus createdAt dan updatedAt dari definisi model jika tidak ada di DB
  // createdAt: {
  //   type: DataTypes.DATE,
  //   allowNull: false,
  //   field: 'createdAt'
  // },
  // updatedAt: {
  //   type: DataTypes.DATE,
  //   allowNull: false,
  //   field: 'updatedAt'
  // }
}, {
  tableName: 'report_data_filter',
  timestamps: false // Tetap false
});

module.exports = ReportDataFilter;
