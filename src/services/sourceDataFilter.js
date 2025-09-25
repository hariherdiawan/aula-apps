const { Op, sequelize } = require('sequelize'); // Pastikan sequelize juga diimpor di sini
const SourceDataFilter = require('../models/SourceDataFilter');

const getFilteredSourceData = async (query) => {
    try {
        const lowerCaseQuery = query.toLowerCase(); // Konversi input pencarian ke huruf kecil

        // Log: Menampilkan query yang sedang dicari
        console.log('Searching for query:', lowerCaseQuery);

        const results = await SourceDataFilter.findAll({
            where: {
                [Op.or]: [
                    // Untuk kolom yang kemungkinan berupa angka atau format spesifik (seperti NIK_X),
                    // bisa gunakan Op.like langsung
                    { NIK_X: { [Op.like]: `%${lowerCaseQuery}%` } },

                    // Untuk kolom teks yang perlu case-insensitive, gunakan sequelize.where dengan lower()
                    {
                        [Op.and]: [
                            sequelize.where(sequelize.fn('lower', sequelize.col('NAMA')), {
                                [Op.like]: `%${lowerCaseQuery}%`
                            })
                        ]
                    },
                    {
                        [Op.and]: [
                            sequelize.where(sequelize.fn('lower', sequelize.col('NORANGKA')), {
                                [Op.like]: `%${lowerCaseQuery}%`
                            })
                        ]
                    },
                    {
                        [Op.and]: [
                            sequelize.where(sequelize.fn('lower', sequelize.col('NOMESIN')), {
                                [Op.like]: `%${lowerCaseQuery}%`
                            })
                        ]
                    },
                    {
                        [Op.and]: [
                            sequelize.where(sequelize.fn('lower', sequelize.col('NOPOLISI')), {
                                [Op.like]: `%${lowerCaseQuery}%`
                            })
                        ]
                    },
                    {
                        [Op.and]: [
                            sequelize.where(sequelize.fn('lower', sequelize.col('NOBPKB')), {
                                [Op.like]: `%${lowerCaseQuery}%`
                            })
                        ]
                    },
                    {
                        [Op.and]: [
                            sequelize.where(sequelize.fn('lower', sequelize.col('KET')), {
                                [Op.like]: `%${lowerCaseQuery}%`
                            })
                        ]
                    },
                    {
                        [Op.and]: [
                            sequelize.where(sequelize.fn('lower', sequelize.col('KCAB')), {
                                [Op.like]: `%${lowerCaseQuery}%`
                            })
                        ]
                    }
                ]
            },
            // Tambahkan logging SQL mentah di konsol (hanya untuk debugging, HAPUS di produksi)
            logging: console.log
        });

        // Log: Menampilkan berapa banyak hasil yang ditemukan
        console.log('Found results:', results.length);

        return results.map(result => result.toJSON());
    } catch (error) {
        console.error('Error fetching data from source_data_filter:', error);
        throw new Error('Gagal mengambil data dari sumber historis.');
    }
};

module.exports = {
    getFilteredSourceData
};