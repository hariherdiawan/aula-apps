// src/models/User.js
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const User = sequelize.define('User', {
  UserID: {
    type: DataTypes.STRING(6), // Sesuaikan panjang jika berbeda
    primaryKey: true,
    allowNull: false,
    field: 'UserID' // Nama kolom di database
  },
  UserName: {
    type: DataTypes.STRING(255), // Sesuaikan panjang jika berbeda
    allowNull: false,
    unique: true, // Username harus unik
    field: 'UserName'
  },
  UserEmail: {
    type: DataTypes.STRING(255), // Sesuaikan panjang jika berbeda
    allowNull: true, // Sesuaikan jika ini NOT NULL di DB Anda
    field: 'UserEmail'
  },
  UserPWD: {
    type: DataTypes.STRING(255), // Sesuaikan panjang jika berbeda (hash bcrypt cukup panjang)
    allowNull: false,
    field: 'UserPWD'
  },
  UserKcab: {
    type: DataTypes.STRING(50), // Sesuaikan panjang jika berbeda
    allowNull: true, // Sesuaikan jika ini NOT NULL di DB Anda
    field: 'UserKcab'
  }
}, {
  tableName: 'tbl_user_konsolidasi', // Nama tabel di database Anda
  timestamps: false // Jika tidak ada kolom createdAt dan updatedAt
});

module.exports = User;