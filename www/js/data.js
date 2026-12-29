window.COACHFIT_DATA = {
  ACTIVITY_LEVELS: [
    { key: 'sedentary', label: 'Santai / Duduk (jarang olahraga)', factor: 1.2 },
    { key: 'light', label: 'Ringan (1–3x / minggu)', factor: 1.375 },
    { key: 'moderate', label: 'Sedang (3–5x / minggu)', factor: 1.55 },
    { key: 'active', label: 'Aktif (6–7x / minggu)', factor: 1.725 },
    { key: 'athlete', label: 'Sangat Aktif (2x sehari / atlet)', factor: 1.9 }
  ],

  GOALS: [
    { key: 'cutting', label: 'Turun Lemak (Cutting)', delta: -400, proteinPerKg: 1.8, fatRatio: 0.25 },
    { key: 'maintenance', label: 'Jaga Berat (Maintenance)', delta: 0, proteinPerKg: 1.5, fatRatio: 0.27 },
    { key: 'bulking', label: 'Naik Otot (Lean Bulk)', delta: 300, proteinPerKg: 1.8, fatRatio: 0.25 }
  ],

  MEAL_SLOTS: [
    { key: 'sarapan', label: 'Sarapan', ratio: 0.25 },
    { key: 'makan_siang', label: 'Makan Siang', ratio: 0.34 },
    { key: 'makan_malam', label: 'Makan Malam', ratio: 0.27 },
    { key: 'camilan', label: 'Camilan', ratio: 0.14 }
  ],

  INDONESIAN_FOODS: [
    // Sumber Karbohidrat
    { id: 'nasi_putih', name: 'Nasi Putih (1 centong / 100g)', kcal: 130, p: 2.7, c: 28, f: 0.3, slots: ['sarapan', 'makan_siang', 'makan_malam'], tags: ['hemat'] },
    { id: 'nasi_putih_besar', name: 'Nasi Putih (1 piring / 150g)', kcal: 195, p: 4, c: 42, f: 0.4, slots: ['makan_siang', 'makan_malam'], tags: ['hemat'] },
    { id: 'nasi_merah', name: 'Nasi Merah (150g)', kcal: 168, p: 3.8, c: 35, f: 1.4, slots: ['makan_siang', 'makan_malam'], tags: ['serat'] },
    { id: 'oatmeal_pisang', name: 'Oatmeal 50g + 1 Pisang', kcal: 285, p: 7.5, c: 55, f: 3.8, slots: ['sarapan', 'camilan'], tags: ['praktis'] },
    { id: 'roti_gandum_telur', name: 'Roti Gandum 2 lbr + 2 Telur', kcal: 305, p: 17, c: 30, f: 12, slots: ['sarapan'], tags: ['tinggi_protein', 'praktis'] },
    { id: 'roti_selai_kacang', name: 'Roti Gandum 2 lbr + Selai Kacang', kcal: 290, p: 10, c: 33, f: 13, slots: ['sarapan', 'camilan'], tags: ['praktis'] },
    { id: 'ubi_rebus', name: 'Ubi Jalar Rebus (150g)', kcal: 135, p: 2.4, c: 31, f: 0.2, slots: ['sarapan', 'camilan', 'makan_malam'], tags: ['hemat', 'serat'] },
    { id: 'jagung_rebus', name: 'Jagung Rebus (1 tongkol sedang)', kcal: 125, p: 4.5, c: 27, f: 1.5, slots: ['camilan', 'makan_malam'], tags: ['hemat'] },

    // Protein Lokal
    { id: 'dada_ayam_panggang', name: 'Dada Ayam Panggang/Rebus (120g)', kcal: 198, p: 37, c: 0, f: 4.3, slots: ['makan_siang', 'makan_malam'], tags: ['tinggi_protein', 'rendah_kalori'] },
    { id: 'ayam_bakar_lalapan', name: 'Ayam Bakar Tanpa Kulit (1 potong)', kcal: 220, p: 27, c: 4, f: 10, slots: ['makan_siang', 'makan_malam'], tags: ['tinggi_protein'] },
    { id: 'ayam_geprek', name: 'Ayam Geprek Sambal (1 potong tanpa nasi)', kcal: 310, p: 24, c: 12, f: 18, slots: ['makan_siang', 'makan_malam'], tags: ['favorit'] },
    { id: 'telur_rebus_2', name: 'Telur Rebus (2 butir)', kcal: 155, p: 13, c: 1.1, f: 10.6, slots: ['sarapan', 'camilan', 'makan_malam'], tags: ['tinggi_protein', 'hemat'] },
    { id: 'telur_dadar_2', name: 'Telur Dadar Daun Bawang (2 butir)', kcal: 215, p: 13, c: 2, f: 17, slots: ['sarapan', 'makan_siang', 'makan_malam'], tags: ['hemat'] },
    { id: 'ikan_tongkol', name: 'Ikan Tongkol Bakar/Balado (100g)', kcal: 175, p: 26, c: 3, f: 6.5, slots: ['makan_siang', 'makan_malam'], tags: ['tinggi_protein', 'hemat'] },
    { id: 'ikan_kembung', name: 'Ikan Kembung Bakar (1 ekor sedang)', kcal: 165, p: 21, c: 0, f: 9, slots: ['makan_siang', 'makan_malam'], tags: ['tinggi_protein', 'hemat'] },
    { id: 'tempe_orek', name: 'Tempe Orek/Panggang (75g)', kcal: 145, p: 12, c: 11, f: 6, slots: ['sarapan', 'makan_siang', 'makan_malam'], tags: ['hemat', 'tinggi_protein'] },
    { id: 'tempe_goreng', name: 'Tempe Goreng (2 potong)', kcal: 185, p: 10, c: 9, f: 12, slots: ['makan_siang', 'makan_malam', 'camilan'], tags: ['hemat'] },
    { id: 'tahu_kukus', name: 'Tahu Kukus/Rebus (2 potong / 100g)', kcal: 80, p: 8.5, c: 2, f: 4.5, slots: ['makan_siang', 'makan_malam', 'camilan'], tags: ['hemat', 'rendah_kalori'] },
    { id: 'tahu_goreng', name: 'Tahu Goreng (2 potong)', kcal: 140, p: 8, c: 4, f: 10, slots: ['makan_siang', 'makan_malam', 'camilan'], tags: ['hemat'] },
    { id: 'sate_ayam_5', name: 'Sate Ayam (5 tusuk + bumbu kacang tipis)', kcal: 210, p: 20, c: 10, f: 10, slots: ['makan_malam', 'camilan'], tags: ['tinggi_protein'] },
    { id: 'rendang_tipis', name: 'Daging Sapi Semur/Bumbu Tipis (80g)', kcal: 195, p: 22, c: 6, f: 9, slots: ['makan_siang', 'makan_malam'], tags: ['tinggi_protein'] },

    // Menu Lengkap & Sayur
    { id: 'bubur_ayam', name: 'Bubur Ayam (1 mangkuk tanpa kerupuk)', kcal: 280, p: 14, c: 38, f: 8, slots: ['sarapan'], tags: ['praktis'] },
    { id: 'soto_ayam', name: 'Soto Ayam Kuah Bening (1 mangkuk)', kcal: 265, p: 19, c: 24, f: 10, slots: ['sarapan', 'makan_siang', 'makan_malam'], tags: ['favorit'] },
    { id: 'gado_gado', name: 'Gado-gado Telur (bumbu sedang)', kcal: 330, p: 15, c: 32, f: 16, slots: ['makan_siang', 'makan_malam'], tags: ['serat'] },
    { id: 'sayur_sop', name: 'Sayur Sop Ayam & Wortel (1 mangkuk)', kcal: 130, p: 9, c: 14, f: 4, slots: ['makan_siang', 'makan_malam'], tags: ['rendah_kalori'] },
    { id: 'tumis_kangkung', name: 'Tumis Kangkung / Buncis (1 porsi)', kcal: 85, p: 3.5, c: 7, f: 5, slots: ['makan_siang', 'makan_malam'], tags: ['rendah_kalori', 'serat'] },
    { id: 'lalapan_komplit', name: 'Lalapan Komplit + Sambal Tomat', kcal: 65, p: 2, c: 9, f: 2, slots: ['makan_siang', 'makan_malam'], tags: ['rendah_kalori', 'hemat'] },

    // Camilan, Buah & Minuman
    { id: 'pisang', name: 'Pisang Lokal / Cavendish (1 buah)', kcal: 95, p: 1.2, c: 24, f: 0.3, slots: ['sarapan', 'camilan'], tags: ['hemat', 'praktis'] },
    { id: 'apel', name: 'Apel Merah/Fuji (1 buah sedang)', kcal: 82, p: 0.4, c: 22, f: 0.2, slots: ['camilan'], tags: ['rendah_kalori', 'praktis'] },
    { id: 'alpukat_setengah', name: 'Alpukat Segar (1/2 buah)', kcal: 140, p: 1.8, c: 7, f: 12.5, slots: ['sarapan', 'camilan'], tags: ['serat'] },
    { id: 'edamame', name: 'Edamame Rebus (100g)', kcal: 121, p: 11.9, c: 9, f: 5.2, slots: ['camilan', 'makan_malam'], tags: ['tinggi_protein', 'rendah_kalori'] },
    { id: 'yogurt_plain', name: 'Yogurt Plain Tanpa Gula (150g)', kcal: 98, p: 8, c: 7, f: 4, slots: ['sarapan', 'camilan'], tags: ['praktis'] },
    { id: 'susu_lowfat', name: 'Susu UHT Low Fat (250ml)', kcal: 125, p: 8.5, c: 12, f: 4.2, slots: ['sarapan', 'camilan'], tags: ['praktis'] },
    { id: 'whey_protein', name: 'Whey Protein (1 scoop + air)', kcal: 120, p: 24, c: 3, f: 1.5, slots: ['sarapan', 'camilan', 'makan_malam'], tags: ['tinggi_protein', 'rendah_kalori'] },
    { id: 'kopi_hitam', name: 'Kopi Hitam / Ice Roast Tanpa Gula', kcal: 10, p: 0.3, c: 1, f: 0, slots: ['sarapan', 'camilan'], tags: ['rendah_kalori', 'praktis'] },
    { id: 'kopi_susu_less', name: 'Es Kopi Susu (Less Sugar / 250ml)', kcal: 115, p: 3.5, c: 16, f: 4, slots: ['sarapan', 'camilan'], tags: ['favorit'] }
  ],

  WORKOUT_TEMPLATES: [
    // Fat Loss - Bodyweight
    {
      id: 'fl_bw_15',
      title: 'HIIT Pembakar Lemak Cepat',
      goal: 'fat_loss',
      equipment: 'bodyweight',
      duration: 15,
      rounds: 2,
      desc: 'Sirkuit intensitas tinggi tanpa alat, cocok untuk jadwal padat.',
      exercises: [
        { name: 'Jumping Jack', detail: '40 dtk kerja / 20 dtk istirahat', workSec: 40, restSec: 20, met: 8.0, muscle: 'Kardio' },
        { name: 'Bodyweight Squat', detail: '40 dtk kerja / 20 dtk istirahat', workSec: 40, restSec: 20, met: 6.5, muscle: 'Kaki' },
        { name: 'Mountain Climber', detail: '35 dtk kerja / 25 dtk istirahat', workSec: 35, restSec: 25, met: 8.5, muscle: 'Core' },
        { name: 'Push-Up (biasa / lutut)', detail: '35 dtk kerja / 25 dtk istirahat', workSec: 35, restSec: 25, met: 6.0, muscle: 'Dada & Bahu' },
        { name: 'High Knees', detail: '35 dtk kerja / 25 dtk istirahat', workSec: 35, restSec: 25, met: 9.0, muscle: 'Kardio' },
        { name: 'Plank Statis', detail: '40 dtk tahan / 20 dtk istirahat', workSec: 40, restSec: 20, met: 4.0, muscle: 'Core' }
      ]
    },
    {
      id: 'fl_bw_30',
      title: 'Full Body Fat Loss Circuit',
      goal: 'fat_loss',
      equipment: 'bodyweight',
      duration: 30,
      rounds: 3,
      desc: 'Kombinasi kardio & kekuatan tubuh sendiri untuk memaksimalkan kalori terbakar.',
      exercises: [
        { name: 'High Knees / Jogging Ditempat', detail: '45 dtk kerja / 15 dtk istirahat', workSec: 45, restSec: 15, met: 8.5, muscle: 'Kardio' },
        { name: 'Squat to Calf Raise', detail: '45 dtk kerja / 15 dtk istirahat', workSec: 45, restSec: 15, met: 6.5, muscle: 'Kaki' },
        { name: 'Push-Up Tempo', detail: '40 dtk kerja / 20 dtk istirahat', workSec: 40, restSec: 20, met: 6.2, muscle: 'Dada' },
        { name: 'Alternating Reverse Lunge', detail: '45 dtk kerja / 15 dtk istirahat', workSec: 45, restSec: 15, met: 6.8, muscle: 'Kaki & Glutes' },
        { name: 'Burpee (tanpa lompat jika perlu)', detail: '35 dtk kerja / 25 dtk istirahat', workSec: 35, restSec: 25, met: 9.5, muscle: 'Full Body' },
        { name: 'Bicycle Crunch', detail: '40 dtk kerja / 20 dtk istirahat', workSec: 40, restSec: 20, met: 5.0, muscle: 'Core' },
        { name: 'Side Plank (ganti sisi)', detail: '40 dtk kerja / 20 dtk istirahat', workSec: 40, restSec: 20, met: 4.2, muscle: 'Core' },
        { name: 'Shadow Boxing', detail: '45 dtk kerja / 15 dtk istirahat', workSec: 45, restSec: 15, met: 7.5, muscle: 'Kardio' }
      ]
    },
    {
      id: 'fl_bw_45',
      title: 'Metabolic Burn 45 Menit',
      goal: 'fat_loss',
      equipment: 'bodyweight',
      duration: 45,
      rounds: 4,
      desc: 'Sesi metabolik lengkap dengan pendinginan & peregangan core.',
      exercises: [
        { name: 'Jumping Jack Pemanasan', detail: '45 dtk kerja / 15 dtk istirahat', workSec: 45, restSec: 15, met: 7.5, muscle: 'Kardio' },
        { name: 'Jump Squat / Pulse Squat', detail: '40 dtk kerja / 20 dtk istirahat', workSec: 40, restSec: 20, met: 8.5, muscle: 'Kaki' },
        { name: 'Push-Up + Shoulder Tap', detail: '40 dtk kerja / 20 dtk istirahat', workSec: 40, restSec: 20, met: 6.8, muscle: 'Upper Body' },
        { name: 'Mountain Climber Cepat', detail: '40 dtk kerja / 20 dtk istirahat', workSec: 40, restSec: 20, met: 8.8, muscle: 'Core & Kardio' },
        { name: 'Bulgarian / Split Squat Kanan', detail: '40 dtk kerja / 20 dtk istirahat', workSec: 40, restSec: 20, met: 6.5, muscle: 'Kaki' },
        { name: 'Bulgarian / Split Squat Kiri', detail: '40 dtk kerja / 20 dtk istirahat', workSec: 40, restSec: 20, met: 6.5, muscle: 'Kaki' },
        { name: 'Hollow Hold / Dead Bug', detail: '45 dtk kerja / 15 dtk istirahat', workSec: 45, restSec: 15, met: 4.5, muscle: 'Core' },
        { name: 'Burpee Step-Back', detail: '40 dtk kerja / 20 dtk istirahat', workSec: 40, restSec: 20, met: 8.8, muscle: 'Full Body' }
      ]
    },

    // Strength - Bodyweight
    {
      id: 'st_bw_30',
      title: 'Kekuatan Bodyweight Full Body',
      goal: 'strength',
      equipment: 'bodyweight',
      duration: 30,
      rounds: 3,
      desc: 'Fokus tempo lambat (3 detik turun) untuk membangun otot tanpa gym.',
      exercises: [
        { name: 'Slow Push-Up (3 dtk turun)', detail: '3 set × 10–15 rep', workSec: 45, restSec: 30, met: 5.5, muscle: 'Dada & Triceps' },
        { name: 'Tempo Squat', detail: '3 set × 15–20 rep', workSec: 50, restSec: 30, met: 5.5, muscle: 'Kaki' },
        { name: 'Pike Push-Up', detail: '3 set × 8–12 rep', workSec: 40, restSec: 35, met: 5.8, muscle: 'Bahu' },
        { name: 'Glute Bridge Single/Double', detail: '3 set × 15 rep', workSec: 45, restSec: 25, met: 4.5, muscle: 'Hamstring & Glutes' },
        { name: 'Inverted Row / Superman Pull', detail: '3 set × 12 rep', workSec: 45, restSec: 30, met: 5.0, muscle: 'Punggung' },
        { name: 'Plank Forearm', detail: '3 set × 45 dtk', workSec: 45, restSec: 25, met: 4.0, muscle: 'Core' }
      ]
    },

    // Strength - Dumbbell
    {
      id: 'st_db_30',
      title: 'Dumbbell Hypertrophy Full Body',
      goal: 'strength',
      equipment: 'dumbbell',
      duration: 30,
      rounds: 3,
      desc: 'Latihan beban menyeluruh untuk massa otot dan postur tubuh.',
      exercises: [
        { name: 'Goblet Squat', detail: '3 set × 12 rep', workSec: 45, restSec: 35, met: 6.0, muscle: 'Kaki' },
        { name: 'Dumbbell Floor / Bench Press', detail: '3 set × 10–12 rep', workSec: 45, restSec: 35, met: 5.5, muscle: 'Dada' },
        { name: 'Bent-Over Dumbbell Row', detail: '3 set × 12 rep', workSec: 45, restSec: 35, met: 5.8, muscle: 'Punggung' },
        { name: 'Dumbbell Overhead Press', detail: '3 set × 10 rep', workSec: 40, restSec: 35, met: 5.5, muscle: 'Bahu' },
        { name: 'Romanian Deadlift (RDL)', detail: '3 set × 12 rep', workSec: 45, restSec: 35, met: 5.8, muscle: 'Hamstring' },
        { name: 'Hammer Curl + Core Plank', detail: '3 set × 12 rep / 30 dtk', workSec: 45, restSec: 30, met: 4.8, muscle: 'Lengan & Core' }
      ]
    },
    {
      id: 'st_db_15',
      title: 'Dumbbell Express Upper & Core',
      goal: 'strength',
      equipment: 'dumbbell',
      duration: 15,
      rounds: 2,
      desc: 'Sesi beban kilat 15 menit saat sibuk.',
      exercises: [
        { name: 'Dumbbell Thruster', detail: '40 dtk / 20 dtk', workSec: 40, restSec: 20, met: 7.2, muscle: 'Full Body' },
        { name: 'Renegade Row', detail: '40 dtk / 20 dtk', workSec: 40, restSec: 20, met: 6.0, muscle: 'Punggung & Core' },
        { name: 'Dumbbell Curl to Press', detail: '40 dtk / 20 dtk', workSec: 40, restSec: 20, met: 5.5, muscle: 'Lengan & Bahu' },
        { name: 'Russian Twist (pakai beban)', detail: '40 dtk / 20 dtk', workSec: 40, restSec: 20, met: 5.0, muscle: 'Core' }
      ]
    },
    {
      id: 'st_db_45',
      title: 'Dumbbell Complete Split 45m',
      goal: 'strength',
      equipment: 'dumbbell',
      duration: 45,
      rounds: 4,
      desc: 'Volume penuh untuk kekuatan otot dan progres beban bertahap.',
      exercises: [
        { name: 'Goblet Squat', detail: '4 set × 12 rep', workSec: 45, restSec: 40, met: 6.0, muscle: 'Kaki' },
        { name: 'Dumbbell Press', detail: '4 set × 10–12 rep', workSec: 45, restSec: 40, met: 5.6, muscle: 'Dada' },
        { name: 'Single-Arm Row (ganti sisi)', detail: '4 set × 10 rep/sisi', workSec: 50, restSec: 35, met: 5.8, muscle: 'Punggung' },
        { name: 'Walking / Reverse Lunge', detail: '4 set × 10 rep/kaki', workSec: 50, restSec: 35, met: 6.2, muscle: 'Kaki' },
        { name: 'Lateral Raise', detail: '4 set × 12–15 rep', workSec: 40, restSec: 30, met: 4.5, muscle: 'Bahu' },
        { name: 'Dead Bug + Weighted Crunch', detail: '4 set × 45 dtk', workSec: 45, restSec: 30, met: 4.6, muscle: 'Core' }
      ]
    },

    // Endurance - Outdoor (Lari / Sepeda)
    {
      id: 'en_out_15',
      title: 'Pemanasan & Stride Lari Cepat',
      goal: 'endurance',
      equipment: 'outdoor',
      duration: 15,
      rounds: 2,
      desc: 'Cocok sebelum lari 5K atau recovery spin singkat.',
      exercises: [
        { name: 'Jalan Cepat / Spin Ringan', detail: '3 menit pemanasan', workSec: 180, restSec: 15, met: 4.5, muscle: 'Pemanasan' },
        { name: 'Easy Jog / Cadence Tinggi', detail: '2 menit zona 2', workSec: 120, restSec: 30, met: 7.5, muscle: 'Aerobik' },
        { name: 'Stride Cepat 75–80%', detail: '30 dtk cepat / 30 dtk santai', workSec: 30, restSec: 30, met: 10.0, muscle: 'Kecepatan' },
        { name: 'Pendinginan & Calf Stretch', detail: '2 menit santai', workSec: 120, restSec: 0, met: 3.0, muscle: 'Recovery' }
      ]
    },
    {
      id: 'en_out_30',
      title: 'Interval Lari 5K / Tempo Sepeda',
      goal: 'endurance',
      equipment: 'outdoor',
      duration: 30,
      rounds: 4,
      desc: 'Meningkatkan VO2 max dan pace dasar 5K maupun kayuhan sepeda.',
      exercises: [
        { name: 'Warm-up Easy Pace', detail: '2 menit santai', workSec: 120, restSec: 20, met: 6.5, muscle: 'Aerobik' },
        { name: 'Tempo Effort (Zona 3–4)', detail: '2 menit stabil kuat', workSec: 120, restSec: 60, met: 9.8, muscle: 'VO2 Max' },
        { name: 'Easy Recovery Jog / Spin', detail: '1 menit napas teratur', workSec: 60, restSec: 15, met: 6.0, muscle: 'Recovery' },
        { name: 'Sprint / Surge Ringan', detail: '30 dtk dorong kuat', workSec: 30, restSec: 45, met: 11.0, muscle: 'Anaerobik' }
      ]
    },
    {
      id: 'en_out_45',
      title: 'Endurance Base Ride / Long Run',
      goal: 'endurance',
      equipment: 'outdoor',
      duration: 45,
      rounds: 3,
      desc: 'Latihan daya tahan Zona 2 panjang (catat hasil GPS jam tangan ke log manual bila perlu).',
      exercises: [
        { name: 'Pemanasan Zona 1–2', detail: '5 menit awal', workSec: 300, restSec: 0, met: 5.5, muscle: 'Pemanasan' },
        { name: 'Steady Aerobic Cruise (Zona 2)', detail: '7 menit konstan', workSec: 420, restSec: 30, met: 8.2, muscle: 'Endurance' },
        { name: 'Hill / Heavy Gear Cadence', detail: '2 menit beban sedang', workSec: 120, restSec: 60, met: 9.5, muscle: 'Power Kaki' }
      ]
    }
  ],

  QUICK_CHIPS: [
    'Evaluasi progres saya hari ini',
    'Rekomendasi makan malam sesuai sisa kalori',
    'Cara kejar target protein hemat',
    'Menu latihan cepat 15 menit',
    'Strategi persiapan lari 5K / sepeda',
    'Berat badan stagnan, harus gimana?',
    'Hitung ulang BMR & TDEE saya',
    'Tips hidrasi & kopi saat defisit'
  ]
};
