const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database'); // Pastikan path ini benar untuk instance sequelize Anda

const SourceDataFilter = sequelize.define('SourceDataFilter', {
    NIK_X: {
        type: DataTypes.STRING,
        allowNull: false,
        field: 'NIK_X' // Nama kolom di database
    },
    NIK_PENJAMIN: {
        type: DataTypes.STRING,
        allowNull: false,
        field: 'NIKPENJAMIN' // Nama kolom di database
    },
    NAMA: {
        type: DataTypes.STRING,
        allowNull: false,
        field: 'NAMA'
    },
    TGLJUAL: {
        type: DataTypes.DATEONLY, // Menggunakan DATEONLY karena format 2021-10-05
        field: 'TGLJUAL'
    },
    NORANGKA: {
        type: DataTypes.STRING,
        field: 'NORANGKA'
    },
    NOMESIN: {
        type: DataTypes.STRING,
        field: 'NOMESIN'
    },
    NOPOLISI: {
        type: DataTypes.STRING,
        field: 'NOPOLISI'
    },
    NOBPKB: {
        type: DataTypes.STRING,
        field: 'NOBPKB'
    },
    KET: {
        type: DataTypes.STRING,
        field: 'KET'
    },
    KCAB: {
        type: DataTypes.STRING,
        field: 'KCAB'
    }
}, {
    tableName: 'source_data_filter', // Nama tabel persis di database Anda
    timestamps: false // Asumsi tabel ini tidak memiliki kolom createdAt dan updatedAt
});

module.exports = SourceDataFilter;