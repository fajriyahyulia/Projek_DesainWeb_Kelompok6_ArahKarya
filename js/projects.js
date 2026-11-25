(() => {
  'use strict';
  const projects = {
    'desain-grafis': {
      title: 'Buat poster Festival Kreatif', product: 'Poster acara', icon: 'palette', color: 'clay',
      brief: 'Panitia akan menempel poster di lorong kampus. Orang yang lewat perlu tahu nama acara, kapan, dan di mana acaranya berlangsung. Susun informasinya agar terbaca sekilas.',
      questions: [
        ['Panitia meminta judul, tanggal, lokasi, dan tagline sama-sama besar. Apa yang kamu tunjukkan saat revisi?', ['Satu versi dengan semua teks tebal', 'Dua susunan dengan urutan baca berbeda', 'Versi yang hanya berisi judul'], 1, 'Bandingkan kedua susunan dari jarak yang sama. Urutan baca yang jelas membantu orang menemukan detail setelah menangkap judul.'],
        ['Orang ingat nama festival tetapi melewatkan lokasinya. Perubahan mana yang paling tepat diuji?', ['Dekatkan lokasi dengan tanggal dan beri ruang di sekitarnya', 'Tambahkan satu tagline lagi', 'Gunakan jenis huruf berbeda untuk setiap kata'], 0, 'Tanggal dan lokasi menjawab dua pertanyaan praktis. Mengelompokkannya memudahkan pembaca merencanakan kedatangan.']
      ]
    },
    'pengembangan-web': {
      title: 'Bangun kartu profil portofolio', product: 'Halaman profil', icon: 'code-slash', color: 'blue',
      brief: 'Naya ingin mengirim halaman profil kepada calon rekan proyek. Bantu pembaca mengenali keahliannya dan menemukan contoh karya. Uji juga di layar HP.',
      questions: [
        ['Pembaca layar ingin langsung menemukan nama pemilik profil. Elemen mana yang kamu pilih?', ['Paragraf dengan ukuran huruf besar', 'Gambar nama beresolusi tinggi', 'Heading utama dengan nama sebagai teks'], 2, 'Heading memberi struktur yang dapat dinavigasi pembaca layar. Ukuran huruf dapat diatur terpisah lewat CSS.'],
        ['Kartu selebar 480 piksel terpotong di layar 375 piksel. Perbaikan mana yang tetap nyaman di desktop?', ['Batasi lebar maksimum dan biarkan kartu menyusut', 'Paksa halaman memakai lebar 480 piksel', 'Kecilkan semua teks menjadi 9 piksel'], 0, 'Lebar fleksibel dan batas maksimum menjaga teks tetap terbaca pada dua ukuran layar.']
      ]
    },
    'analisis-data': {
      title: 'Tentukan stok kantin kampus', product: 'Grafik dan rekomendasi stok', icon: 'bar-chart-line', color: 'sage',
      brief: 'Pengelola kantin ingin menyiapkan stok untuk pekan depan. Periksa jumlah pesanan harian, bandingkan hari tersibuk, lalu tulis usulan yang menyebut bukti angkanya.',
      questions: [
        ['Jumlah pesanan pada satu hari belum dicatat. Bagaimana kamu memperlakukannya?', ['Isi nol agar grafik lengkap', 'Tandai sebagai data belum tersedia dan cek catatan kasir', 'Isi dengan angka hari sebelumnya'], 1, 'Nol berarti memang tidak ada pesanan. Catatan yang kosong punya arti berbeda dan dapat mengubah rata-rata jika dianggap nol.'],
        ['Pesanan memuncak pada satu hari. Apa saran paling masuk akal untuk pekan depan?', ['Gandakan stok setiap hari', 'Simpulkan hari itu selalu ramai', 'Siapkan tambahan terbatas dan bandingkan dengan pekan lain'], 2, 'Satu pekan memberi petunjuk awal. Bandingkan beberapa pekan dan cek apakah ada acara khusus sebelum menetapkan stok rutin.']
      ]
    },
    'analisis-bisnis': {
      title: 'Susun prioritas satu sprint', product: 'Daftar prioritas tim', icon: 'kanban', color: 'plum',
      brief: 'Tim aplikasi belajar hanya punya kapasitas 10 poin. Pilih fitur yang memberi dampak terbesar bagi pengguna. Jelaskan satu fitur yang sengaja kamu tunda.',
      questions: [
        ['Sebuah fitur butuh 5 poin saat sisa kapasitas hanya 3. Apa yang kamu tawarkan?', ['Pecah menjadi bagian yang tetap berguna dan estimasi ulang', 'Masukkan semua pekerjaan tanpa mengubah rencana', 'Turunkan angkanya agar muat'], 0, 'Memperkecil cakupan bisa menghasilkan bagian yang berguna. Tim tetap perlu menyepakati ulang estimasinya.'],
        ['Apa yang paling dibutuhkan ketika menjelaskan fitur yang ditunda?', ['Jumlah orang yang hadir saat rapat', 'Manfaat yang dikorbankan dan alasan pilihan tim', 'Urutan permintaan masuk saja'], 1, 'Menjelaskan manfaat dan biaya membuat prioritas bisa ditinjau kembali saat kebutuhan atau kapasitas berubah.']
      ]
    },
    'konten-komunikasi': {
      title: 'Ajak relawan ikut kelas berbagi', product: 'Naskah kampanye', icon: 'megaphone', color: 'ochre',
      brief: 'Komunitas kampus mencari relawan untuk kelas berbagi hari Sabtu. Tentukan audiens dan kanal, ceritakan kegiatan relawan, lalu beri satu langkah pendaftaran yang jelas.',
      questions: [
        ['Unggahan banyak disukai, tetapi pendaftar masih sedikit. Apa yang kamu periksa dulu?', ['Jumlah warna pada poster', 'Jam unggahan komunitas lain', 'Apakah pembaca menemukan dan bisa membuka formulir'], 2, 'Telusuri perjalanan dari unggahan sampai formulir. Langkah yang membingungkan bisa menghambat pendaftaran.'],
        ['Kamu ingin membandingkan dua ajakan mendaftar. Bagaimana membuat hasilnya mudah ditafsirkan?', ['Ubah kanal, audiens, dan teks sekaligus', 'Ubah kalimat ajakan dengan audiens dan kanal sebanding', 'Pilih versi dengan judul terpanjang'], 1, 'Mengubah satu unsur memudahkan tim membaca pengaruhnya. Bandingkan jumlah pendaftaran terhadap jumlah pembaca masing-masing versi.']
      ]
    },
    'studi-kasus-kesehatan': {
      title: 'Dampingi pengunjung di meja layanan', product: 'Percakapan dan tindak lanjut', icon: 'chat-heart', color: 'teal',
      brief: 'Seorang pengunjung belum tahu harus mengantre di mana. Dengarkan kebutuhannya, jelaskan langkah berikutnya, dan jaga percakapan pribadi tetap di ruang yang sesuai.',
      questions: [
        ['Antrean ramai dan pengunjung ingin menyampaikan hal pribadi. Apa yang kamu tawarkan?', ['Minta bicara lebih keras', 'Ajak ke tempat yang lebih privat dengan persetujuannya', 'Tulis keluhannya di papan antrean'], 1, 'Tawarkan tempat yang menjaga privasi dan beri pengunjung kesempatan memilih.'],
        ['Setelah menunjukkan loket tujuan, bagaimana kamu memastikan petunjukmu cukup jelas?', ['Tanyakan apakah ia ingin petunjuk diulang atau ditemani', 'Segera panggil antrean berikutnya', 'Ulangi penjelasan lebih keras'], 0, 'Pertanyaan singkat memberi ruang bagi pengunjung untuk meminta bantuan sesuai kebutuhannya.']
      ]
    }
  };
  AK.projects = projects;
})();
