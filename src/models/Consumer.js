const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database'); // Pastikan path ini benar

const Consumer = sequelize.define('Consumer', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
    },
    nik: {
        type: DataTypes.STRING(16), // Sesuaikan panjang NIK jika perlu
        allowNull: false,
        unique: true, // NIK harus unik
    },
    fullName: {
        type: DataTypes.STRING(255),
        allowNull: false,
    },
    dateOfBirth: {
        type: DataTypes.DATEONLY, // Hanya tanggal, tanpa waktu
        allowNull: true,
    },
    address: {
        type: DataTypes.STRING(255),
        allowNull: true,
    },
    phone: {
        type: DataTypes.STRING(20),
        allowNull: true,
    },
    email: {
        type: DataTypes.STRING(100),
        allowNull: true,
        unique: true, // Email sebaiknya unik
    },
}, {
    tableName: 'Consumers', // Nama tabel di database
    timestamps: true, // Mengaktifkan createdAt dan updatedAt secara otomatis
});

module.exports = Consumer;