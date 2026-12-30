# Suara Warga — KWN Tolak Pungli

Survei dengan video opsional, tiga soal pemahaman dan lima pertanyaan umpan balik. Nama dan persetujuan diperlukan. Hanya testimoni yang diberi izin dapat dikutip tanpa nama. Masukan peserta dan refleksi anggota tim proyek merupakan dua sumber berbeda.

## Produksi
Vercel menyajikan public/ dan fungsi api/responses.js. Hubungkan private Blob melalui BLOB_READ_WRITE_TOKEN dan isi ADMIN_PASSWORD sebagai secret produksi. Dashboard /admin membaca respons ketika masuk atau saat Perbarui ditekan. CSV mengikuti filter aktif dan memuat nama, jadi simpan secara privat. Satu respons berarti satu pengiriman, bukan satu identitas mahasiswa terverifikasi. Memutar video berarti pemutaran pernah dimulai. Skor memakai tiga soal pertama saja.

## Lokal
Gunakan Node 22+, npm ci, npm test, lalu atur ADMIN_PASSWORD di lingkungan lokal dan jalankan npm start. Buka http://127.0.0.1:4317. Data uji lokal disimpan di .data, terpisah dari produksi.

