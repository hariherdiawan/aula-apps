const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database'); // Pastikan path ini benar
const Consumer = require('./Consumer'); // Import model Consumer

const Verification = sequelize.define('Verification', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
    },
    // consumerId akan ditambahkan secara otomatis oleh relasi hasMany/belongsTo
    verificationDate: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW, // Otomatis mengisi tanggal saat ini
    },
    idStatus: {
        type: DataTypes.STRING(50),
        allowNull: false,
    },
    riskScore: {
        type: DataTypes.FLOAT,
        allowNull: true,
    },
    riskCategory: {
        type: DataTypes.STRING(50),
        allowNull: true,
    },
    recommendation: {
        type: DataTypes.TEXT,
        allowNull: true,
    },
    details: {
        type: DataTypes.TEXT, // Bisa JSON string jika detailnya kompleks
        allowNull: true,
    },
}, {
    tableName: 'Verifications', // Nama tabel di database
    timestamps: true, // Mengaktifkan createdAt dan updatedAt
});

// Definisi relasi: Satu Konsumen bisa memiliki banyak Verifikasi
Consumer.hasMany(Verification, {
    foreignKey: 'consumerId', // Nama kolom foreign key di tabel Verifications
    onDelete: 'CASCADE', // Jika konsumen dihapus, verifikasinya ikut dihapus
});
// Definisi relasi balik: Sebuah Verifikasi adalah milik satu Konsumen
Verification.belongsTo(Consumer, {
    foreignKey: 'consumerId',
});

module.exports = Verification;