// generate_password_hash.js
const bcrypt = require('bcrypt');
const saltRounds = 12; // Ini adalah faktor kompleksitas hash. Gunakan 10-12 untuk keamanan yang baik.

const plainPassword = '241223'; // <--- PASSWORD YANG AKAN DI-HASH

console.log(`Menghasilkan hash untuk password: "${plainPassword}"`);

bcrypt.hash(plainPassword, saltRounds, function(err, hash) {
    if (err) {
        console.error('Terjadi kesalahan saat hashing:', err);
        return;
    }
    console.log('\n======================================');
    console.log('HASH PASSWORD ANDA (SALIN INI):');
    console.log(hash);
    console.log('======================================\n');
});