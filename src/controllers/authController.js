// src/controllers/authController.js
const User = require('../models/User');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken'); // Pastikan Anda sudah menginstal 'jsonwebtoken'

const login = async (request, h) => {
  const { username, password } = request.payload;

  try {
    // 1. Cari pengguna berdasarkan UserName
    const user = await User.findOne({
      where: { UserName: username }
    });

    // 2. Jika pengguna tidak ditemukan
    if (!user) {
      console.log(`[Login Failed] Username not found: ${username}`);
      return h.response({
        status: 'fail',
        message: 'Username atau password salah.'
      }).code(401);
    }

    // 3. Bandingkan password yang diinput dengan hash yang tersimpan
    const isPasswordValid = await bcrypt.compare(password, user.UserPWD);

    // 4. Jika password tidak valid
    if (!isPasswordValid) {
      console.log(`[Login Failed] Invalid password for user: ${username}`);
      return h.response({
        status: 'fail',
        message: 'Username atau password salah.'
      }).code(401);
    }

    // 5. Jika login berhasil, buat JWT
    // Menggunakan user.UserID sebagai payload token
    const token = jwt.sign({ userId: user.UserID }, 'SUPER_SECRET_KEY', { expiresIn: '1h' });

    console.log(`[Login Success] User: ${username}`);
    return h.response({
      status: 'success',
      message: 'Login berhasil!',
      user: {
        userId: user.UserID,
        username: user.UserName,
        userEmail: user.UserEmail,
        userKcab: user.UserKcab
      },
      token: token // Mengirim token kembali ke front-end
    }).code(200);

  } catch (error) {
    console.error('Error saat proses login:', error);
    return h.response({
      status: 'error',
      message: 'Terjadi kesalahan server saat login.',
      error: error.message
    }).code(500);
  }
};

// Fungsi baru untuk mendapatkan data pengguna berdasarkan token
const getUserData = async (request, h) => {
  try {
    // Diasumsikan middleware otentikasi telah memverifikasi token dan
    // menyisipkan data pengguna ke dalam 'request.auth.credentials'
    const userId = request.auth.credentials.userId; 

    const user = await User.findOne({
      where: { UserID: userId },
      attributes: ['UserID', 'UserName', 'UserEmail', 'UserKcab'] // Hanya kirim data yang aman
    });

    if (!user) {
      return h.response({
        status: 'fail',
        message: 'Pengguna tidak ditemukan.'
      }).code(404);
    }

    return h.response({
      status: 'success',
      message: 'Data pengguna berhasil diambil.',
      user: {
        userId: user.UserID,
        username: user.UserName,
        userEmail: user.UserEmail,
        userKcab: user.UserKcab
      }
    }).code(200);

  } catch (error) {
    console.error('Error saat mengambil data pengguna:', error);
    return h.response({
      status: 'error',
      message: 'Terjadi kesalahan server saat mengambil data pengguna.'
    }).code(500);
  }
};

module.exports = {
  login,
  getUserData
};
