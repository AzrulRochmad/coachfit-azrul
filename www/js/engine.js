window.COACHFIT_ENGINE = (function () {
  const DATA = window.COACHFIT_DATA;

  function todayKey() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function dateKeyOffset(offsetDays) {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function formatShortDate(isoKey) {
    const parts = isoKey.split('-');
    if (parts.length !== 3) return isoKey;
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const m = parseInt(parts[1], 10) - 1;
    const d = parseInt(parts[2], 10);
    return `${d} ${months[m] || parts[1]}`;
  }

  function formatDayName(isoKey) {
    const [y, m, d] = isoKey.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    const days = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
    return days[dt.getDay()];
  }

  function calculateMetrics(profile) {
    const w = Math.max(30, Number(profile.weightKg) || 65);
    const h = Math.max(120, Number(profile.heightCm) || 165);
    const a = Math.max(13, Number(profile.age) || 25);
    const isMale = profile.gender !== 'female';

    // Mifflin-St Jeor Equation
    const bmrRaw = 10 * w + 6.25 * h - 5 * a + (isMale ? 5 : -161);
    const bmr = Math.round(bmrRaw);

    const actObj = DATA.ACTIVITY_LEVELS.find((x) => x.key === profile.activity) || DATA.ACTIVITY_LEVELS[2];
    const tdee = Math.round(bmrRaw * actObj.factor);

    const goalObj = DATA.GOALS.find((x) => x.key === profile.goal) || DATA.GOALS[0];
    const minSafe = isMale ? 1500 : 1200;
    const targetKcal = Math.max(minSafe, Math.round(tdee + goalObj.delta));

    const proteinG = Math.round(w * goalObj.proteinPerKg);
    const fatKcal = targetKcal * goalObj.fatRatio;
    const fatG = Math.round(fatKcal / 9);
    const carbsKcal = Math.max(0, targetKcal - proteinG * 4 - fatG * 9);
    const carbsG = Math.round(carbsKcal / 4);

    // BMI
    const hm = h / 100;
    const bmi = Number((w / (hm * hm)).toFixed(1));
    let bmiCat = 'Normal';
    if (bmi < 18.5) bmiCat = 'Kurus';
    else if (bmi < 25) bmiCat = 'Ideal';
    else if (bmi < 30) bmiCat = 'Berlebih';
    else bmiCat = 'Obesitas';

    // Water target (35 ml/kg)
    const waterTargetMl = Math.round((w * 35) / 100) * 100;

    // ETA to target weight
    const targetW = Number(profile.targetWeightKg) || w;
    const diffKg = Number((targetW - w).toFixed(1));
    let etaWeeks = 0;
    if (Math.abs(diffKg) >= 0.3 && Math.abs(goalObj.delta) > 0) {
      const weeklyKg = (Math.abs(goalObj.delta) * 7) / 7700;
      etaWeeks = Math.max(1, Math.ceil(Math.abs(diffKg) / weeklyKg));
    }

    return {
      bmr,
      tdee,
      targetKcal,
      proteinG,
      carbsG,
      fatG,
      bmi,
      bmiCat,
      waterTargetMl,
      diffKg,
      etaWeeks,
      goalObj,
      actObj
    };
  }

  function calcCaloriesBurned(met, weightKg, minutes) {
    const w = Math.max(30, Number(weightKg) || 65);
    const min = Math.max(1, Number(minutes) || 1);
    return Math.round(met * w * (min / 60));
  }

  function getDayLog(state, key) {
    if (!state.days[key]) {
      state.days[key] = { meals: [], waterMl: 0, steps: 0 };
    }
    return state.days[key];
  }

  function summarizeDay(state, key) {
    const log = state.days[key] || { meals: [], waterMl: 0, steps: 0 };
    let kcal = 0, p = 0, c = 0, f = 0;
    for (const m of log.meals) {
      kcal += Number(m.kcal) || 0;
      p += Number(m.p) || 0;
      c += Number(m.c) || 0;
      f += Number(m.f) || 0;
    }
    const dayWorkouts = state.workouts.filter((w) => w.date === key);
    const burned = dayWorkouts.reduce((acc, w) => acc + (Number(w.kcal) || 0), 0);
    const workoutMin = dayWorkouts.reduce((acc, w) => acc + (Number(w.duration) || 0), 0);
    return {
      kcal: Math.round(kcal),
      p: Math.round(p),
      c: Math.round(c),
      f: Math.round(f),
      waterMl: log.waterMl || 0,
      steps: log.steps || 0,
      burned,
      workoutMin,
      workoutCount: dayWorkouts.length
    };
  }

  function computeStreak(state) {
    let streak = 0;
    for (let i = 0; i < 365; i++) {
      const key = dateKeyOffset(-i);
      const sum = summarizeDay(state, key);
      const active = sum.kcal > 0 || sum.workoutCount > 0 || sum.waterMl >= 1000;
      if (active) {
        streak++;
      } else if (i === 0) {
        // Still allow counting consecutive days ending yesterday
        continue;
      } else {
        break;
      }
    }
    return streak;
  }

  function pickFood(list, slot, maxKcal, preferProtein, usedIds) {
    let pool = list.filter((x) => x.slots.includes(slot) && !usedIds.has(x.id));
    if (pool.length === 0) pool = list.filter((x) => x.slots.includes(slot));
    const within = pool.filter((x) => x.kcal <= maxKcal + 60);
    const finalPool = within.length > 0 ? within : pool;
    finalPool.sort((a, b) => {
      if (preferProtein) return (b.p / Math.max(1, b.kcal)) - (a.p / Math.max(1, a.kcal));
      return Math.abs(a.kcal - maxKcal) - Math.abs(b.kcal - maxKcal);
    });
    const topSlice = finalPool.slice(0, Math.min(3, finalPool.length));
    return topSlice[Math.floor(Math.random() * topSlice.length)];
  }

  function generateMealPlan(targetKcal) {
    const foods = DATA.INDONESIAN_FOODS;
    const used = new Set();
    const plan = [];

    const makeEntry = (slot, food, qty) => ({
      id: 'm_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
      slot,
      name: qty === 1 ? food.name : `${food.name} (${qty}x)`,
      kcal: Math.round(food.kcal * qty),
      p: Math.round(food.p * qty),
      c: Math.round(food.c * qty),
      f: Math.round(food.f * qty)
    });

    // Sarapan (~25%)
    const bTarget = targetKcal * 0.25;
    const bMain = pickFood(foods, 'sarapan', bTarget * 0.8, true, used);
    used.add(bMain.id);
    plan.push(makeEntry('sarapan', bMain, 1));
    if (bTarget - bMain.kcal > 80) {
      const bAdd = foods.find((x) => x.id === 'kopi_hitam');
      const bFruit = pickFood(foods.filter((x) => x.kcal <= bTarget - bMain.kcal + 30), 'camilan', bTarget - bMain.kcal, false, used);
      if (bFruit && bFruit.id !== bMain.id) {
        used.add(bFruit.id);
        plan.push(makeEntry('sarapan', bFruit, 1));
      } else if (bAdd) {
        plan.push(makeEntry('sarapan', bAdd, 1));
      }
    }

    // Makan Siang (~34%)
    const lTarget = targetKcal * 0.34;
    const carbL = foods.find((x) => x.id === (targetKcal < 1900 ? 'nasi_putih' : 'nasi_putih_besar'));
    plan.push(makeEntry('makan_siang', carbL, 1));
    const lProt = pickFood(foods.filter((x) => x.p >= 18), 'makan_siang', lTarget - carbL.kcal - 80, true, used);
    used.add(lProt.id);
    plan.push(makeEntry('makan_siang', lProt, 1));
    const vegL = foods.find((x) => x.id === 'tumis_kangkung') || foods.find((x) => x.id === 'lalapan_komplit');
    if (vegL) plan.push(makeEntry('makan_siang', vegL, 1));
    if (lTarget - (carbL.kcal + lProt.kcal + (vegL ? vegL.kcal : 0)) > 110) {
      const side = foods.find((x) => x.id === 'tempe_orek');
      if (side) plan.push(makeEntry('makan_siang', side, 1));
    }

    // Makan Malam (~27%)
    const dTarget = targetKcal * 0.27;
    const carbD = foods.find((x) => x.id === (targetKcal < 1750 ? 'ubi_rebus' : 'nasi_merah'));
    plan.push(makeEntry('makan_malam', carbD, 1));
    const dProt = pickFood(foods.filter((x) => x.p >= 18), 'makan_malam', dTarget - carbD.kcal - 65, true, used);
    used.add(dProt.id);
    plan.push(makeEntry('makan_malam', dProt, 1));
    const vegD = foods.find((x) => x.id === 'lalapan_komplit');
    if (vegD) plan.push(makeEntry('makan_malam', vegD, 1));

    // Camilan (~14%)
    const sTarget = targetKcal * 0.14;
    const snack = pickFood(foods.filter((x) => x.kcal <= Math.max(180, sTarget + 40)), 'camilan', sTarget, true, used);
    if (snack) {
      used.add(snack.id);
      plan.push(makeEntry('camilan', snack, 1));
    }
    const usedKcal = plan.reduce((a, b) => a + b.kcal, 0);
    if (targetKcal - usedKcal > 140) {
      const boost = foods.find((x) => x.id === 'susu_lowfat') || foods.find((x) => x.id === 'telur_rebus_2');
      if (boost) plan.push(makeEntry('camilan', boost, 1));
    }

    return plan;
  }

  function generateWorkout(goal, duration, equipment) {
    const templates = DATA.WORKOUT_TEMPLATES;
    // Exact match first
    let found = templates.find((t) => t.goal === goal && t.equipment === equipment && t.duration === Number(duration));
    if (!found) {
      // Same equipment + goal, closest duration
      const byEqGoal = templates.filter((t) => t.goal === goal && t.equipment === equipment);
      if (byEqGoal.length) {
        found = byEqGoal.sort((a, b) => Math.abs(a.duration - duration) - Math.abs(b.duration - duration))[0];
      }
    }
    if (!found) {
      // Same equipment, closest duration
      const byEq = templates.filter((t) => t.equipment === equipment);
      if (byEq.length) {
        found = byEq.sort((a, b) => Math.abs(a.duration - duration) - Math.abs(b.duration - duration))[0];
      }
    }
    if (!found) {
      found = templates.find((t) => t.duration === Number(duration)) || templates[0];
    }

    // Clone and adjust rounds cleanly if user picked a different duration
    const scale = Number(duration) / found.duration;
    let rounds = found.rounds;
    if (scale <= 0.6) rounds = Math.max(1, found.rounds - 1);
    else if (scale >= 1.4) rounds = Math.min(5, found.rounds + 1);

    const avgMet = found.exercises.reduce((a, e) => a + e.met, 0) / found.exercises.length;
    return {
      ...found,
      targetDuration: Number(duration),
      rounds,
      avgMet
    };
  }

  function coachAIReply(rawInput, state, metrics) {
    const q = (rawInput || '').toLowerCase();
    const today = todayKey();
    const sum = summarizeDay(state, today);
    const remKcal = metrics.targetKcal + sum.burned - sum.kcal;
    const remProt = Math.max(0, metrics.proteinG - sum.p);
    const remWater = Math.max(0, metrics.waterTargetMl - sum.waterMl);
    const streak = computeStreak(state);
    const name = (state.profile.name || 'Atlet').split(' ')[0];

    // Helper: pick fitting local dinner items
    const suggestMeals = (budgetKcal) => {
      if (budgetKcal <= 150) {
        return '• Tahu kukus 2 potong (~80 kkal, 8g protein)\n• Atau 1 buah apel (~82 kkal) + kopi/teh tawar.';
      }
      if (budgetKcal <= 320) {
        return '• Dada ayam panggang 120g + lalapan (~263 kkal, 39g protein)\n• Atau 2 telur rebus + tahu kukus 2 potong (~235 kkal, 21g protein)\n• Atau edamame rebus 100g + lalapan (~186 kkal).';
      }
      if (budgetKcal <= 500) {
        return '• Nasi putih 1 centong + ikan tongkol bakar + lalapan (~370 kkal, 31g protein)\n• Atau nasi merah 150g + dada ayam panggang + lalapan (~431 kkal, 43g protein)\n• Atau soto ayam bening + 1 telur rebus (~420 kkal, 32g protein).';
      }
      return '• Nasi merah 150g + ayam bakar tanpa kulit + tumis kangkung (~473 kkal, 34g protein)\n• Atau nasi putih 1 piring + ikan kembung bakar + tempe orek (~505 kkal, 37g protein).';
    };

    if (q.includes('evaluasi') || q.includes('progres') || q.includes('status') || q.includes('ringkas')) {
      const pctKcal = Math.round((sum.kcal / metrics.targetKcal) * 100);
      const pctProt = Math.round((sum.p / metrics.proteinG) * 100);
      let note = '';
      if (sum.kcal === 0 && sum.workoutCount === 0) {
        note = 'Kamu belum mencatat makanan atau latihan hari ini. Coba isi sarapan di tab Makan atau jalankan sesi 15 menit di tab Latihan supaya tracking langsung aktif.';
      } else if (remKcal < -200) {
        note = `Asupan hari ini melewati target sekitar ${Math.abs(remKcal)} kkal. Jangan stres—lanjutkan saja dengan hidrasi cukup dan kembali ke target besok.`;
      } else if (remProt > 40) {
        note = `Kalori terpantau aman (${pctKcal}%), tapi protein masih kurang ${remProt}g. Prioritaskan sumber protein tanpa banyak minyak di waktu makan berikutnya.`;
      } else {
        note = `Ritme hari ini sangat solid! Pertahankan konsistensi ini.`;
      }
      return `Ringkasan hari ini, ${name}:\n• Kalori: ${sum.kcal} / ${metrics.targetKcal} kkal (bonus latihan +${sum.burned} kkal → sisa ${remKcal} kkal)\n• Protein: ${sum.p} / ${metrics.proteinG} g (${pctProt}%)\n• Air minum: ${sum.waterMl} / ${metrics.waterTargetMl} ml\n• Latihan tercatat: ${sum.workoutCount} sesi (${sum.workoutMin} menit)\n• Streak aktif: ${streak} hari\n\nSaran: ${note}`;
    }

    if (q.includes('makan malam') || q.includes('dinner') || q.includes('sisa kalori') || q.includes('makan apa') || q.includes('rekomendasi makan')) {
      const budget = Math.max(150, remKcal > 0 ? remKcal : 300);
      return `Sisa anggaran kalorimu hari ini sekitar ${remKcal} kkal (kekurangan protein: ${remProt}g).\n\nOpsi makan lokal yang pas:\n${suggestMeals(budget)}\n\nTip: Kalau lapar malam setelah makan, minum 1 gelas air hangat dulu dan tunggu 10 menit.`;
    }

    if (q.includes('protein') || q.includes('otot') || q.includes('hemat')) {
      return `Target proteinmu: ${metrics.proteinG}g/hari (saat ini ${sum.p}g, kurang ${remProt}g).\n\nSumber protein lokal hemat & tinggi efisiensi:\n• Telur rebus (2 butir = 13g protein / ~155 kkal)\n• Ikan tongkol / kembung (100g = 21–26g protein)\n• Dada ayam tanpa kulit (120g = 37g protein)\n• Tempe orek/panggang 75g + tahu kukus 100g (~20g protein)\n\nBagi rata di 3 kali makan utama (sekitar ${Math.round(metrics.proteinG / 3)}g per porsi) biar lebih kenyang dan mudah tercapai.`;
    }

    if (q.includes('15 menit') || q.includes('cepat') || q.includes('sibuk') || q.includes('latihan')) {
      return `Rekomendasi sesi cepat saat waktu mepet (bisa langsung dimulai di tab Latihan):\n1. Jumping Jack — 40 dtk kerja / 20 dtk istirahat\n2. Bodyweight Squat — 40 dtk / 20 dtk\n3. Push-Up — 35 dtk / 25 dtk\n4. Mountain Climber — 35 dtk / 25 dtk\n5. High Knees — 35 dtk / 25 dtk\n6. Plank — 40 dtk / 20 dtk\n\nUlangi 2 putaran (±12–15 menit). Estimasi bakar sekitar ${calcCaloriesBurned(7.5, state.profile.weightKg, 15)} kkal untuk beratmu saat ini.`;
    }

    if (q.includes('lari') || q.includes('5k') || q.includes('sepeda') || q.includes('endurance') || q.includes('gowes')) {
      return `Pola latihan mingguan ringkas untuk lari 5K & bersepeda:\n• 2× Easy Pace / Zona 2 (30–45 menit) — masih bisa bicara kalimat pendek.\n• 1× Interval / Tempo (20–30 menit) — misal 4× (2 mnt kuat + 1 mnt santai).\n• 1–2× Latihan Kekuatan Kaki & Core (Squat, Lunge, Plank) untuk cegah cedera.\n\nBahan bakar pra-latihan: 1 pisang (±95 kkal) 30 menit sebelum sesi, dan cukupi elektrolit bila durasi > 60 menit.`;
    }

    if (q.includes('stagnan') || q.includes('plateau') || q.includes('tidak turun') || q.includes('stuck')) {
      return `Kalau berat badan stagnan ≥ 2 minggu, cek 4 hal ini berurutan:\n1. Kalori tersembunyi (minyak goreng, bumbu kacang, minuman manis, kerupuk).\n2. Langkah harian (NEAT) — naikkan jadi 7.000–9.000 langkah/hari.\n3. Kualitas tidur (< 6 jam menaikkan rasa lapar & retensi air).\n4. Pastikan menimbang berat di pagi hari setelah ke toilet, lalu pakai rata-rata 7 hari (bukan angka harian).\n\nKalau semua sudah rapi tapi tetap rata, kurangi 100–150 kkal/hari atau tambah 2× jalan cepat 25 menit.`;
    }

    if (q.includes('bmr') || q.includes('tdee') || q.includes('defisit') || q.includes('surplus') || q.includes('kalori')) {
      return `Hitungan otomatis profil ${name} (rumus Mifflin-St Jeor):\n• BMR (istirahat total): ${metrics.bmr} kkal/hari\n• TDEE (dengan aktivitas): ${metrics.tdee} kkal/hari\n• Target (${metrics.goalObj.label}): ${metrics.targetKcal} kkal/hari\n• Makro: Protein ${metrics.proteinG}g • Karbo ${metrics.carbsG}g • Lemak ${metrics.fatG}g\n• BMI saat ini: ${metrics.bmi} (${metrics.bmiCat})\n\nPerubahan data bisa kamu atur lewat ikon ⚙️ di pojok kanan atas.`;
    }

    if (q.includes('kopi') || q.includes('air') || q.includes('hidrasi') || q.includes('minum')) {
      return `Target air harianmu: ${metrics.waterTargetMl} ml (kurang ${remWater} ml hari ini).\n\nSoal kopi saat defisit kalori:\n• Kopi hitam / ice roast tanpa gula (~10 kkal) sangat aman dan membantu fokus sebelum latihan.\n• Kopi susu gula aren bisa 150–250 kkal — kalau tetap ingin minum, pilih *less sugar* dan catat di tab Makan.\n• Hindari kafein minimal 6–7 jam sebelum tidur agar pemulihan otot maksimal.`;
    }

    if (q.includes('tidur') || q.includes('pegal') || q.includes('nyeri') || q.includes('recovery') || q.includes('istirahat')) {
      return `Tips pemulihan otot & energi:\n• Target tidur 7–8 jam konsisten.\n• Pegal ringan (DOMS) 24–48 jam setelah latihan itu wajar — lakukan jalan santai 10–15 menit dan peregangan ringan.\n• Pastikan asupan protein tercapai (${metrics.proteinG}g/hari) dan air cukup (${metrics.waterTargetMl} ml).\n• Jika terasa nyeri tajam di sendi/tendon, hentikan gerakan tersebut dan istirahatkan area terkait.`;
    }

    if (q.includes('meal prep') || q.includes('mingguan') || q.includes('jadwal makan')) {
      return `Template Meal Prep Sederhana (hemat waktu & biaya):\n• Siapkan 1–2 sumber protein sekaligus (dada ayam rebus/panggang bumbu bawang-lada & telur rebus).\n• Simpan tempe orek/panggang dalam wadah tertutup (tahan 2–3 hari di kulkas).\n• Sayur segar: lalapan timun/tomat/kol atau sayur sop bening.\n• Buah cepat: pisang atau apel untuk camilan sebelum latihan.`;
    }

    return `Siap bantu, ${name}! Posisi hari ini: ${sum.kcal}/${metrics.targetKcal} kkal (sisa ${remKcal} kkal), protein ${sum.p}/${metrics.proteinG}g, air ${sum.waterMl}/${metrics.waterTargetMl} ml.\n\nKamu bisa tanyakan hal spesifik seperti:\n• "Makan malam apa yang pas?"\n• "Cara kejar target protein hemat"\n• "Latihan cepat 15 menit"\n• "Evaluasi progres saya hari ini"\n• "Strategi lari 5K / sepeda"`;
  }

  return {
    todayKey,
    dateKeyOffset,
    formatShortDate,
    formatDayName,
    calculateMetrics,
    calcCaloriesBurned,
    getDayLog,
    summarizeDay,
    computeStreak,
    generateMealPlan,
    generateWorkout,
    coachAIReply
  };
})();
