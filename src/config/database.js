const { Sequelize } = require('sequelize');
require('dotenv').config(); // Memuat variabel lingkungan dari .env

// --- START: Debugging Environment Variables ---
console.log('--- Checking Database Configuration from .env ---');
console.log('DB_HOST:', process.env.DB_HOST);
console.log('DB_PORT:', process.env.DB_PORT);
console.log('DB_USER:', process.env.DB_USER);
console.log('DB_DATABASE:', process.env.DB_DATABASE);
console.log('-----------------------------------------------');
// --- END: Debugging Environment Variables ---

// Inisialisasi Sequelize dengan konfigurasi SQL Server
const sequelize = new Sequelize(
    process.env.DB_DATABASE,
    process.env.DB_USER,
    process.env.DB_PASSWORD,
    {
        host: process.env.DB_HOST,
        dialect: 'mssql', // Menentukan dialek SQL Server
        port: process.env.DB_PORT,
        dialectOptions: {
            options: {
                encrypt: false, // Set ke true jika Anda menggunakan enkripsi SSL
                trustServerCertificate: true // Set ke false di produksi jika Anda memiliki sertifikat CA yang valid
            }
        },
        logging: false // Atur ke true untuk melihat query SQL di konsol
    }
);

// Fungsi untuk menguji koneksi database
async function connectDB() {
    try {
        await sequelize.authenticate();
        console.log('Koneksi ke database berhasil!');
    } catch (error) {
        console.error('Gagal terhubung ke database:', error.message);
        // Penting: Jika gagal, aplikasi tidak bisa berjalan.
        // Anda mungkin ingin exit process di sini atau melemparkan error lebih lanjut.
    }
}

module.exports = { sequelize, connectDB };
