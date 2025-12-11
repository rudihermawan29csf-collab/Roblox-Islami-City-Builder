import { AvatarId, Level, VisualMode } from './types';

export const AVATARS: { id: AvatarId; name: string; desc: string; color: string; image: string }[] = [
  { 
    id: 'REX', 
    name: 'Rex Blockman', 
    desc: 'Petualang, rompi hijau', 
    color: 'bg-green-600',
    image: 'https://api.dicebear.com/9.x/bottts/svg?seed=Rex&baseColor=16a34a'
  },
  { 
    id: 'LUNA', 
    name: 'Luna Pixel', 
    desc: 'Rambut neon, hoodie ungu', 
    color: 'bg-purple-600',
    image: 'https://api.dicebear.com/9.x/bottts/svg?seed=Luna&baseColor=9333ea'
  },
  { 
    id: 'AXEL', 
    name: 'Axel Gear', 
    desc: 'Armor robotik', 
    color: 'bg-blue-600',
    image: 'https://api.dicebear.com/9.x/bottts/svg?seed=Axel&baseColor=2563eb'
  },
  { 
    id: 'MIRA', 
    name: 'Mira Skyler', 
    desc: 'Gaun hijau, penjaga alam', 
    color: 'bg-teal-500',
    image: 'https://api.dicebear.com/9.x/bottts/svg?seed=Mira&baseColor=14b8a6'
  },
];

export const SOUND_URLS = {
  // Menu: Upbeat generic game music
  MENU_BGM: 'https://cdn.pixabay.com/audio/2022/01/18/audio_d0a13f69d2.mp3',
  // Gameplay: Arabic Style (Request)
  GAMEPLAY_BGM: 'https://cdn.pixabay.com/audio/2024/09/16/audio_496052f523.mp3', 
  // Victory: Celebration
  VICTORY_BGM: 'https://cdn.pixabay.com/audio/2021/08/04/audio_33a5953048.mp3',
  
  // SFX
  CORRECT: 'https://assets.mixkit.co/sfx/preview/mixkit-arcade-game-jump-coin-216.mp3',
  WRONG: 'https://assets.mixkit.co/sfx/preview/mixkit-wrong-answer-fail-notification-946.mp3',
  
  // NEW SFX
  LEVEL_UP: 'https://assets.mixkit.co/sfx/preview/mixkit-video-game-treasure-2066.mp3',
  ACTION: 'https://assets.mixkit.co/sfx/preview/mixkit-unlock-game-notification-253.mp3',
  NEXT_Q: 'https://assets.mixkit.co/sfx/preview/mixkit-quick-jump-arcade-game-239.mp3',
  
  // INTERACTION SFX
  CLICK: 'https://assets.mixkit.co/sfx/preview/mixkit-modern-technology-select-3124.mp3', // Snappy UI click
  SUBMIT: 'https://assets.mixkit.co/sfx/preview/mixkit-sci-fi-click-900.mp3' // Heavier button press
};

export const FEEDBACK_TEXT = {
  CORRECT: ["GG! 🎉", "EZ! 😎", "NICE! 🔥", "PRO! 🏆", "COOL! ✨"],
  WRONG: ["OOF! 💀", "BRUH... 😅", "NOOB? 🤔", "TRY AGAIN! 🔄"]
};

export const VISUAL_MODES: { id: VisualMode; name: string; desc: string }[] = [
  { id: 'CLASSIC', name: 'Classic Roblox', desc: 'Karakter blocky retro, warna sederhana' },
  { id: 'MODERN', name: 'Modern Roblox', desc: 'Karakter lebih smooth, efek lebih banyak' },
  { id: 'LOWPOLY', name: 'Low-Poly', desc: 'Dunia terlihat seperti kotak-kotak aesthetic' },
];

export const LEVELS: Level[] = [
  {
    id: 1,
    title: 'Zona Polusi',
    verse: 'Q.S. Ar-Rum/30:41',
    narrative: 'Sungai kotak berwarna hijau pekat, asap kubus dari pabrik, sampah blocky memenuhi jalanan.',
    rewardCoins: 50,
    rewardBuildings: ['Pusat 3R', 'Sungai Cleaner', 'Anti-Polusi Tower'],
    minigame: {
      description: 'Kota penuh sampah! Bantu bersihkan dengan membuang sampah ke tempatnya.',
      actionCommand: 'AKSI',
      resultNarrative: '🗑️ Avatar-mu mengambil sampah pixel… lalu melemparkannya ke kotak sampah Roblox! TING! Lingkungan jadi bersih.',
      bonusCoins: 10,
      visualDescription: 'A first-person view of a Roblox character cleaning up a polluted river bank, picking up trash with a tool. Green toxic water background.',
      visualImage: 'https://placehold.co/800x400/1e293b/4ade80?text=Membersihkan+Sampah+Sungai&font=roboto'
    },
    questions: [
      {
        id: '1-1',
        visualization: 'Terlihat sungai kotak-kotak berwarna hijau pekat. Avatar Roblox memegang sapu besar pixel. Asap hitam kubus keluar dari pabrik di belakang.',
        visualizationImage: 'https://placehold.co/800x400/1e293b/4ade80?text=Sungai+Hijau+Beracun+dan+Pabrik+Berasap&font=roboto',
        correctFeedback: 'Kerja bagus! Asap pabrik mulai berkurang sedikit.',
        wrongFeedback: 'Oh tidak! Asap makin tebal karena jawaban salah.',
        text: 'Penyebab kerusakan alam menurut Q.S. Ar-Rum/30:41 adalah:',
        type: 'PG',
        options: ['Iklim', 'Hewan', 'Ulah manusia', 'Angin'],
        correctAnswer: 'Ulah manusia',
      },
      {
        id: '1-2',
        visualization: 'Seorang warga Roblox hendak melempar kantong sampah hitam ke sungai hijau yang berbuih pixel.',
        visualizationImage: 'https://placehold.co/800x400/1e293b/ef4444?text=Warga+Hendak+Buang+Sampah+ke+Sungai&font=roboto',
        correctFeedback: 'Benar! Warga itu membatalkan niatnya membuang sampah.',
        wrongFeedback: 'Oops! Sampah terjatuh ke sungai. Coba lagi!',
        text: '“Membuang sampah ke sungai bertentangan dengan ayat ini.”',
        type: 'TRUE_FALSE',
        correctAnswer: true,
      },
      {
        id: '1-3',
        visualization: 'Pemandangan hutan gundul dengan batang pohon kotak berserakan. Di sisi lain, ada tumpukan botol plastik pixel menggunung.',
        visualizationImage: 'https://placehold.co/800x400/7f1d1d/fca5a5?text=Hutan+Gundul+dan+Tumpukan+Plastik&font=roboto',
        correctFeedback: 'Cerdas! Kamu mengidentifikasi bahaya dengan tepat.',
        wrongFeedback: 'Hati-hati, ada pilihan yang justru baik untuk alam.',
        text: 'Perilaku yang merusak alam (Pilih semua yang benar):',
        type: 'PGK',
        options: ['Membakar hutan', 'Menanam pohon', 'Buang limbah ke sungai', 'Gunakan plastik berlebihan'],
        correctAnswer: ['Membakar hutan', 'Buang limbah ke sungai', 'Gunakan plastik berlebihan'],
      },
      {
        id: '1-4',
        visualization: 'Tiga panel hologram muncul: Langit abu-abu (asap), Ikan mengambang (limbah), dan Rumah terendam air (banjir).',
        visualizationImage: 'https://placehold.co/800x400/374151/d1d5db?text=Panel+Hologram+Dampak+Polusi&font=roboto',
        correctFeedback: 'Mantap! Panel hologram menjadi hijau tanda solusi ditemukan.',
        wrongFeedback: 'Koneksi error! Pasangan masalah dan dampak belum tepat.',
        text: 'Jodohkan dampak kerusakan berikut:',
        type: 'MATCHING',
        pairs: [
          { left: 'Polusi udara', right: 'Gangguan napas' },
          { left: 'Sampah laut', right: 'Biota mati' },
          { left: 'Deforestasi', right: 'Banjir' },
        ],
      },
    ],
  },
  {
    id: 2,
    title: 'Lembah Nikmat Allah',
    verse: 'Q.S. Ibrahim/14:32',
    narrative: 'Hujan kubus biru turun perlahan, kebun buah pixel mulai tumbuh subur.',
    rewardCoins: 75,
    rewardBuildings: ['Kebun Buah Pixel', 'Taman Syukur', 'Pelabuhan Ni’mah'],
    minigame: {
      description: 'Tanaman butuh air! Siram kebun buah pixel agar tumbuh subur.',
      actionCommand: 'AKSI',
      resultNarrative: '💧 Air kubus biru jatuh, pohon-pohon pixel mulai tumbuh… POOF! Kebun Syukur aktif!',
      bonusCoins: 15,
      visualDescription: 'Roblox character watering pixelated fruit trees with a blue watering can. Bright sunny day, droplets of water everywhere.',
      visualImage: 'https://placehold.co/800x400/0ea5e9/e0f2fe?text=Menyiram+Tanaman+Buah&font=roboto'
    },
    questions: [
      {
        id: '2-1',
        visualization: 'Awan mendung berbentuk balok menurunkan butiran air biru neon ke tanah yang kering.',
        visualizationImage: 'https://placehold.co/800x400/0ea5e9/e0f2fe?text=Hujan+Kubus+Membasahi+Tanah&font=roboto',
        correctFeedback: 'Segar! Tanah kering kini basah oleh hujan berkah.',
        wrongFeedback: 'Tanah masih kering. Air hujan adalah kuncinya.',
        text: 'Apa yang Allah turunkan dari langit untuk menumbuhkan tanaman?',
        type: 'PG',
        options: ['Api', 'Air Hujan', 'Batu', 'Angin'],
        correctAnswer: 'Air Hujan',
      },
      {
        id: '2-2',
        visualization: 'Kamera menyorot panorama luas: Sungai mengalir, Kapal kotak berlayar, dan keranjang berisi Apel & Jeruk pixel.',
        visualizationImage: 'https://placehold.co/800x400/0284c7/e0f2fe?text=Panorama+Sungai,+Kapal,+dan+Buah&font=roboto',
        correctFeedback: 'Hebat! Semua nikmat itu muncul di layar inventory-mu.',
        wrongFeedback: 'Kurang tepat. Coba lihat apa saja yang ada di gambar.',
        text: 'Nikmat yang disebutkan dalam Q.S. Ibrahim/14:32 meliputi:',
        type: 'PGK',
        options: ['Sungai yang mengalir', 'Kapal yang berlayar', 'Gedung pencakar langit', 'Buah-buahan'],
        correctAnswer: ['Sungai yang mengalir', 'Kapal yang berlayar', 'Buah-buahan'],
      },
      {
        id: '2-3',
        visualization: 'Sebuah kapal besar dari balok kayu mengapung stabil di atas air laut yang bergelombang pixel.',
        visualizationImage: 'https://placehold.co/800x400/0369a1/e0f2fe?text=Kapal+Besar+Berlayar+di+Lautan&font=roboto',
        correctFeedback: 'Benar! Kapal berlayar dengan hukum Allah.',
        wrongFeedback: 'Salah, kapal tidak tenggelam karena ada hukum alam.',
        text: 'Kapal bisa berlayar di lautan karena izin Allah melalui hukum alam (Archimedes).',
        type: 'TRUE_FALSE',
        correctAnswer: true,
      },
      {
        id: '2-4',
        visualization: 'Avatar-mu memegang sebuah Apel Merah pixel yang bersinar. Wajahnya tampak gembira.',
        visualizationImage: 'https://placehold.co/800x400/16a34a/dcfce7?text=Avatar+Memegang+Apel+Bersinar&font=roboto',
        correctFeedback: 'Nyam! Nikmat buah disyukuri, badan jadi sehat.',
        wrongFeedback: 'Jangan dibuang! Itu rezeki dari Allah.',
        text: 'Buah-buahan yang tumbuh subur harus kita...',
        type: 'PG',
        options: ['Buang', 'Syukuri & Makan', 'Jual Mahal', 'Sembunyikan'],
        correctAnswer: 'Syukuri & Makan',
      },
    ],
  },
  {
    id: 3,
    title: 'Highway Syukur',
    verse: 'Q.S. Az-Zukhruf/43:13',
    narrative: 'Jalanan dipenuhi unta kubus dan motor futuristik blocky yang berjalan tertib.',
    rewardCoins: 50,
    rewardBuildings: ['Terminal Aman', 'Stasiun Kendaraan Islami'],
    minigame: {
      description: 'Motor berdebu! Bersihkan motor pixel dan baca doa kendaraan.',
      actionCommand: 'AKSI',
      resultNarrative: '🛵 Avatar-mu mengelap motor blocky sampai mengkilap… Ding! Motor Syukur siap dipakai!',
      bonusCoins: 10,
      visualDescription: 'Roblox character washing a futuristic blocky motorbike with a sponge and foam. Sparkles, clean garage setting.',
      visualImage: 'https://placehold.co/800x400/f59e0b/fef3c7?text=Mencuci+Motor+Pixel&font=roboto'
    },
    questions: [
      {
        id: '3-1',
        visualization: 'Avatar duduk di atas motor sport blocky. Di atas kepalanya ada balon teks berisi lafaz "Alhamdulillah".',
        visualizationImage: 'https://placehold.co/800x400/f59e0b/fef3c7?text=Avatar+Naik+Motor+Ucap+Alhamdulillah&font=roboto',
        correctFeedback: 'Gas pol! Syukur membuat perjalananmu berkah.',
        wrongFeedback: 'Jangan sombong, nanti motornya mogok!',
        text: 'Kendaraan adalah nikmat Allah. Kita harus ... setiap kali menggunakannya.',
        type: 'PG',
        options: ['Sombong', 'Bersyukur', 'Lupa diri', 'Marah'],
        correctAnswer: 'Bersyukur',
      },
      {
        id: '3-2',
        visualization: 'Sebuah mobil melaju di jalan tol neon. Terdengar suara samar "Subhanalladzi sakhkhara lana..."',
        visualizationImage: 'https://placehold.co/800x400/d97706/fef3c7?text=Mobil+di+Jalan+Tol+Neon&font=roboto',
        correctFeedback: 'Tepat! Doa adalah pelindung perjalanan.',
        wrongFeedback: 'Salah. Doa itu penting lho.',
        text: 'Doa naik kendaraan adalah wujud pengamalan ayat ini.',
        type: 'TRUE_FALSE',
        correctAnswer: true,
      },
      {
        id: '3-3',
        visualization: 'Peta GPS 3D muncul, menunjukkan rute hijau dari Rumah ke Sekolah dengan cepat.',
        visualizationImage: 'https://placehold.co/800x400/b45309/fef3c7?text=Peta+GPS+3D+Rute+Efisien&font=roboto',
        correctFeedback: 'Sampai tujuan! Kendaraan memang memudahkan.',
        wrongFeedback: 'Bukan itu tujuannya. Coba pikirkan fungsi utamanya.',
        text: 'Manfaat utama kendaraan menurut ayat ini adalah:',
        type: 'PG',
        options: ['Pamer kekayaan', 'Memudahkan perjalanan', 'Membuat macet', 'Balapan liar'],
        correctAnswer: 'Memudahkan perjalanan',
      },
      {
        id: '3-4',
        visualization: 'Di kiri: Unta gurun & Kapal layar kayu. Di kanan: Mobil listrik modern. Garis waktu menghubungkan mereka.',
        visualizationImage: 'https://placehold.co/800x400/78350f/fef3c7?text=Evolusi+Kendaraan:+Unta+ke+Mobil&font=roboto',
        correctFeedback: 'Matching sempurna! Sejarah transportasi terhubung.',
        wrongFeedback: 'Garis waktu kusut! Coba pasangkan lagi.',
        text: 'Jodohkan kendaraan dengan zamannya:',
        type: 'MATCHING',
        pairs: [
          { left: 'Unta/Kuda', right: 'Masa Lalu' },
          { left: 'Mobil Listrik', right: 'Masa Kini' },
          { left: 'Kapal Layar', right: 'Transportasi Air' },
        ],
      },
    ],
  },
  {
    id: 4,
    title: 'Hutan Sedekah',
    verse: 'Hadis Menanam Pohon',
    narrative: 'Tanah gersang berubah menjadi hijau neon saat pohon-pohon ditanam.',
    rewardCoins: 100,
    rewardBuildings: ['Garden of Barakah', 'Hutan Sedekah Pixel'],
    minigame: {
      description: 'Lahan masih kosong. Tanam benih pohon untuk sedekah bumi.',
      actionCommand: 'AKSI',
      resultNarrative: '🌱 Avatar-mu menggali tanah kotak, menanam bibit… BOOM! Pohon Barakah tumbuh!',
      bonusCoins: 20,
      visualDescription: 'Close up of a Roblox character planting a small green sapling into the soil. Sun rays shining down, peaceful nature atmosphere.',
      visualImage: 'https://placehold.co/800x400/16a34a/f0fdf4?text=Menanam+Bibit+Pohon&font=roboto'
    },
    questions: [
      {
        id: '4-1',
        visualization: 'Seekor burung biru pixel hinggap di dahan pohon dan memakan buah ceri kotak.',
        visualizationImage: 'https://placehold.co/800x400/22c55e/f0fdf4?text=Burung+Biru+Makan+Buah+Pohon&font=roboto',
        correctFeedback: 'Pahala mengalir! Burung kenyang, kamu dapat sedekah.',
        wrongFeedback: 'Bukan kerugian, ingat hadis nabinya.',
        text: 'Jika tanaman kita dimakan burung atau hewan, itu terhitung sebagai:',
        type: 'PG',
        options: ['Kerugian', 'Musibah', 'Sedekah', 'Sampah'],
        correctAnswer: 'Sedekah',
      },
      {
        id: '4-2',
        visualization: 'Avatar menanam pohon sendirian, tapi di sekitarnya muncul ikon hati (love) yang melayang ke orang lain.',
        visualizationImage: 'https://placehold.co/800x400/16a34a/f0fdf4?text=Love+Icon+Menyebar+dari+Pohon&font=roboto',
        correctFeedback: 'Benar! Manfaatnya menyebar ke seluruh makhluk.',
        wrongFeedback: 'Salah. Pohon memberi oksigen untuk semua, bukan cuma penanam.',
        text: 'Menanam pohon hanya bermanfaat untuk diri sendiri.',
        type: 'TRUE_FALSE',
        correctAnswer: false,
      },
      {
        id: '4-3',
        visualization: 'Pohon besar dengan daun rimbun. Di bawahnya ada gelembung O2 dan tanah yang menyerap air hujan.',
        visualizationImage: 'https://placehold.co/800x400/15803d/f0fdf4?text=Pohon+Rimbun+Penghasil+Oksigen&font=roboto',
        correctFeedback: 'Super! Lingkungan jadi sejuk dan aman.',
        wrongFeedback: 'Ada jawaban yang kurang tepat. Pohon itu pahlawan lingkungan.',
        text: 'Fungsi pohon bagi lingkungan:',
        type: 'PGK',
        options: ['Menghasilkan Oksigen', 'Mencegah Banjir', 'Sumber Makanan', 'Menambah Polusi'],
        correctAnswer: ['Menghasilkan Oksigen', 'Mencegah Banjir', 'Sumber Makanan'],
      },
      {
        id: '4-4',
        visualization: 'Cahaya emas turun menyinari seorang Avatar yang sedang menyiram bibit pohon.',
        visualizationImage: 'https://placehold.co/800x400/14532d/f0fdf4?text=Cahaya+Emas+Pahala+Menanam&font=roboto',
        correctFeedback: 'Tepat! Pahala milikmu sang penanam.',
        wrongFeedback: 'Masa pemerintah? Pahala untuk yang berusaha dong.',
        text: 'Siapa yang mendapat pahala jika pohon yang ditanam memberi manfaat?',
        type: 'PG',
        options: ['Penanamnya', 'Penebangnya', 'Pemerintah', 'Tidak ada'],
        correctAnswer: 'Penanamnya',
      },
    ],
  },
  {
    id: 5,
    title: 'FINAL BOSS QUIZ',
    verse: 'Evaluasi Komprehensif',
    narrative: 'Ujian terakhir sebelum kotamu berubah menjadi Kota Cahaya Qur’ani yang sempurna!',
    rewardCoins: 200,
    rewardBuildings: ['Masjid Raya Pixel', 'Menara Cahaya'],
    questions: [
      {
        id: '5-1',
        visualization: 'Kilas balik: Adegan pabrik berasap di Level 1 muncul kembali dalam layar monitor besar.',
        visualizationImage: 'https://placehold.co/800x400/4c1d95/ede9fe?text=Monitor+Layar+Besar+Polusi&font=roboto',
        correctFeedback: 'Ingatanmu tajam! Ar-Rum 41 adalah kuncinya.',
        wrongFeedback: 'Lupa ya? Coba ingat lagi materi level 1.',
        text: 'Ayat yang menjelaskan kerusakan alam akibat ulah manusia adalah:',
        type: 'PG',
        options: ['Ar-Rum 41', 'Ibrahim 32', 'Al-Fatihah 1', 'Az-Zukhruf 13'],
        correctAnswer: 'Ar-Rum 41',
      },
      {
        id: '5-2',
        visualization: 'Avatar sedang menservis mobilnya di bengkel futuristik agar emisi gas buangnya bersih.',
        visualizationImage: 'https://placehold.co/800x400/5b21b6/ede9fe?text=Bengkel+Futuristik+Servis+Mobil&font=roboto',
        correctFeedback: 'Setuju! Merawat kendaraan = bersyukur + menjaga alam.',
        wrongFeedback: 'Salah. Membiarkan kendaraan rusak itu kufur nikmat.',
        text: 'Salah satu cara bersyukur atas nikmat kendaraan adalah merawatnya agar tidak menimbulkan polusi.',
        type: 'TRUE_FALSE',
        correctAnswer: true,
      },
      {
        id: '5-3',
        visualization: 'Hujan deras membasahi bumi, lalu muncullah tunas-tunas hijau di mana-mana.',
        visualizationImage: 'https://placehold.co/800x400/6d28d9/ede9fe?text=Tunas+Hijau+Tumbuh+Setelah+Hujan&font=roboto',
        correctFeedback: 'Benar! Air hujan menghidupkan bumi yang mati.',
        wrongFeedback: 'Coba baca lagi Q.S. Ibrahim ayat 32.',
        text: 'Tanaman yang tumbuh karena air hujan adalah bukti kekuasaan Allah (Q.S. Ibrahim: 32).',
        type: 'TRUE_FALSE',
        correctAnswer: true,
      },
      {
        id: '5-4',
        visualization: 'Avatar memakai jubah "Guardian" berdiri gagah di atas bukit memandang kota yang hijau dan damai.',
        visualizationImage: 'https://placehold.co/800x400/7c3aed/ede9fe?text=Guardian+Kota+Cahaya+di+Bukit&font=roboto',
        correctFeedback: 'Sempurna! Jadilah Khalifah yang amanah.',
        wrongFeedback: 'Bukan itu misi kita. Kita adalah penjaga, bukan perusak.',
        text: 'Misi utama kita sebagai "Wali Kota Cahaya" di bumi adalah:',
        type: 'PG',
        options: ['Merusak alam', 'Khalifah/Penjaga Bumi', 'Mencari harta', 'Tidur seharian'],
        correctAnswer: 'Khalifah/Penjaga Bumi',
      },
    ],
  },
];