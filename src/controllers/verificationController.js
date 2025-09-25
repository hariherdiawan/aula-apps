const Consumer = require('../models/Consumer'); // Import model Consumer secara langsung
const Verification = require('../models/Verification'); // Import model Verification secara langsung
const { Op } = require('sequelize'); // Import Op untuk operator Sequelize seperti OR

// Asumsi ini adalah fungsi untuk mengambil data historis dari source_data_filter
// Pastikan fungsi ini tersedia dan berfungsi dengan baik
const { getFilteredSourceData } = require('../services/sourceDataFilter');

exports.checkId = async (request, h) => {
    try {
        const { nik, fullName, dateOfBirth, address, phone, email } = request.payload;

        // Validasi dasar: Pastikan NIK dan fullName ada
        if (!nik || !fullName) {
            return h.response({
                status: 'fail',
                message: 'NIK dan Nama Lengkap wajib diisi.'
            }).code(400);
        }

        // 1. Cek apakah konsumen sudah ada berdasarkan NIK
        // Menggunakan findOrCreate untuk menghindari duplikasi
        const [consumer, created] = await Consumer.findOrCreate({
            where: { nik: nik },
            defaults: {
                nik,
                fullName,
                dateOfBirth,
                address,
                phone,
                email
            }
        });

        if (created) {
            console.log(`Konsumen baru dengan NIK ${consumer.nik} berhasil dibuat.`);
        } else {
            console.log(`Konsumen dengan NIK ${consumer.nik} sudah ada, menggunakan data yang ada.`);
            // Opsional: Anda bisa memperbarui data konsumen yang sudah ada di sini
            // await consumer.update({ fullName, dateOfBirth, address, phone, email });
        }

        // 2. Lakukan pencarian di source_data_filter dengan kriteria yang lebih fleksibel
        const query = nik; // Gunakan NIK sebagai query utama untuk mencari di source_data_filter
        const sourceData = await getFilteredSourceData(query); // Panggil fungsi filter

        let verificationResult = {};
        let badDebtStatus = 'AMAN';
        let badDebtMessage = 'Tidak ditemukan indikasi kredit macet.';

        if (sourceData && sourceData.length > 0) {
            // Asumsi: Jika ada data di source_data_filter, itu mengindikasikan bad debt
            badDebtStatus = 'BAD DEBT';
            badDebtMessage = `Ditemukan ${sourceData.length} data historis terkait kredit macet.`;
            verificationResult = sourceData[0]; // Ambil data pertama sebagai contoh
        }

        // 3. Simpan hasil verifikasi
        const verification = await Verification.create({
            consumerId: consumer.id, // Gunakan ID dari record consumer yang ditemukan/dibuat
            nik: consumer.nik,
            fullName: consumer.fullName,
            verificationDate: new Date(),
            status: badDebtStatus === 'AMAN' ? 'SUCCESS' : 'RISK_DETECTED',
            message: badDebtMessage,
            details: JSON.stringify(verificationResult) // Simpan detail dari source_data_filter
        });

        console.log(`Hasil verifikasi untuk NIK ${consumer.nik} berhasil disimpan.`);

        return h.response({
            status: 'success',
            message: `ID checking berhasil: ${badDebtMessage}`,
            consumer: consumer,
            verification: verification,
            sourceData: sourceData // Sertakan sourceData untuk debugging/informasi tambahan di Front-End
        }).code(200);

    } catch (error) {
        console.error('Error saat ID Checking:', error);
        // Tangani error spesifik jika perlu, misalnya SequelizeValidationError
        if (error.name === 'SequelizeValidationError') {
            return h.response({
                status: 'error',
                message: `Validasi data gagal: ${error.errors.map(e => e.message).join(', ')}`
            }).code(400);
        }
        return h.response({
            status: 'error',
            message: 'Terjadi kesalahan saat melakukan ID checking'
        }).code(500);
    }
};