(function () {
  const STORAGE_KEY = 'coachfit_state_v1';
  const DATA = window.COACHFIT_DATA;
  const ENG = window.COACHFIT_ENGINE;
  const CHARTS = window.COACHFIT_CHARTS;

  const $ = (id) => document.getElementById(id);

  function defaultState() {
    const today = ENG.todayKey();
    return {
      profile: {
        name: 'Azrul',
        gender: 'male',
        age: 25,
        heightCm: 165,
        weightKg: 65,
        targetWeightKg: 62,
        activity: 'moderate',
        goal: 'cutting',
        theme: 'dark',
        configured: false
      },
      days: {
        [today]: { meals: [], waterMl: 0, steps: 0 }
      },
      workouts: [],
      weightLogs: [
        { date: today, weight: 65 }
      ],
      chat: [
        {
          role: 'ai',
          text: 'Halo! Saya CoachFit AI offline. Saya langsung membaca target kalori, protein, hidrasi, dan latihanmu hari ini. Mau cek evaluasi progres atau cari menu makan lokal yang pas?'
        }
      ],
      workoutPrefs: {
        goal: 'fat_loss',
        duration: 30,
        equipment: 'bodyweight'
      },
      checkedExercises: {}
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      const base = defaultState();
      return {
        ...base,
        ...parsed,
        profile: { ...base.profile, ...(parsed.profile || {}) },
        workoutPrefs: { ...base.workoutPrefs, ...(parsed.workoutPrefs || {}) },
        days: parsed.days || base.days,
        workouts: Array.isArray(parsed.workouts) ? parsed.workouts : [],
        weightLogs: Array.isArray(parsed.weightLogs) ? parsed.weightLogs : base.weightLogs,
        chat: Array.isArray(parsed.chat) && parsed.chat.length ? parsed.chat : base.chat,
        checkedExercises: parsed.checkedExercises || {}
      };
    } catch (e) {
      return defaultState();
    }
  }

  let state = loadState();
  let activeTab = 'today';
  let activePickerSlot = 'sarapan';
  let confirmCallback = null;

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      toast('Gagal menyimpan data lokal.');
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function haptic(ms) {
    try {
      if (navigator.vibrate) navigator.vibrate(ms || 12);
    } catch (_) {}
  }

  let toastTimer = null;
  function toast(msg) {
    const el = $('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
  }

  function openModal(id) {
    const el = $(id);
    if (el) el.classList.add('open');
  }

  function closeModal(id) {
    const el = $(id);
    if (el) el.classList.remove('open');
  }

  function showConfirm(title, msg, onOk) {
    $('confirm-title').textContent = title;
    $('confirm-msg').textContent = msg;
    confirmCallback = onOk;
    openModal('modal-confirm');
  }

  // Audio cue for interval timer (offline Web Audio API)
  let audioCtx = null;
  function beep(freq, dur) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq || 880;
      gain.gain.value = 0.08;
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + (dur || 0.14));
    } catch (_) {}
  }

  // Interval timer state
  let currentPlan = null;
  const timer = {
    running: false,
    intervalId: null,
    round: 1,
    exIdx: 0,
    phase: 'work', // 'work' | 'rest'
    remaining: 40,
    totalPhase: 40
  };

  function syncTimerFromPlan(resetPosition) {
    currentPlan = ENG.generateWorkout(
      state.workoutPrefs.goal,
      state.workoutPrefs.duration,
      state.workoutPrefs.equipment
    );
    if (resetPosition) {
      stopTimer();
      timer.round = 1;
      timer.exIdx = 0;
      timer.phase = 'work';
      const first = currentPlan.exercises[0];
      timer.remaining = first ? first.workSec : 40;
      timer.totalPhase = timer.remaining;
    }
    renderTimerUI();
  }

  function formatMMSS(sec) {
    const s = Math.max(0, sec);
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function renderTimerUI() {
    if (!currentPlan) return;
    const ex = currentPlan.exercises[timer.exIdx] || currentPlan.exercises[0];
    const phaseEl = $('timer-phase');
    if (timer.running) {
      phaseEl.textContent = timer.phase === 'work' ? 'KERJA' : 'ISTIRAHAT';
      phaseEl.className = `timer-phase ${timer.phase}`;
    } else {
      phaseEl.textContent = timer.remaining === timer.totalPhase && timer.round === 1 && timer.exIdx === 0 ? 'SIAP' : 'JEDA';
      phaseEl.className = 'timer-phase';
    }
    $('timer-display').textContent = formatMMSS(timer.remaining);
    $('timer-ex').textContent = timer.phase === 'work'
      ? (ex ? ex.name : '-')
      : `Istirahat • Berikutnya: ${(currentPlan.exercises[timer.exIdx + 1] || currentPlan.exercises[0]).name}`;
    const pct = timer.totalPhase > 0 ? ((timer.totalPhase - timer.remaining) / timer.totalPhase) * 100 : 0;
    $('timer-progress').style.width = `${pct}%`;
    $('timer-progress').style.background = timer.phase === 'work' ? 'var(--primary)' : 'var(--amber)';
    $('timer-meta').textContent = `Putaran ${timer.round} / ${currentPlan.rounds} • Gerakan ${timer.exIdx + 1} / ${currentPlan.exercises.length}`;
    $('btn-timer-toggle').textContent = timer.running ? 'Jeda' : 'Mulai';
  }

  function advanceTimerPhase() {
    if (!currentPlan) return;
    const ex = currentPlan.exercises[timer.exIdx];
    if (timer.phase === 'work' && ex && ex.restSec > 0) {
      timer.phase = 'rest';
      timer.remaining = ex.restSec;
      timer.totalPhase = ex.restSec;
      beep(520, 0.2);
      haptic(25);
    } else {
      // Next exercise or round
      timer.phase = 'work';
      if (timer.exIdx + 1 < currentPlan.exercises.length) {
        timer.exIdx++;
      } else if (timer.round < currentPlan.rounds) {
        timer.round++;
        timer.exIdx = 0;
      } else {
        stopTimer();
        beep(1040, 0.3);
        haptic(60);
        toast('Timer selesai! Ketuk "Selesaikan & Catat Sesi Ini".');
        renderTimerUI();
        return;
      }
      const nextEx = currentPlan.exercises[timer.exIdx];
      timer.remaining = nextEx.workSec;
      timer.totalPhase = nextEx.workSec;
      beep(880, 0.18);
      haptic(25);
    }
    renderTimerUI();
  }

  function startTimer() {
    if (timer.running) return;
    timer.running = true;
    beep(880, 0.12);
    timer.intervalId = setInterval(() => {
      timer.remaining--;
      if (timer.remaining <= 3 && timer.remaining > 0) beep(660, 0.08);
      if (timer.remaining <= 0) {
        advanceTimerPhase();
      } else {
        renderTimerUI();
      }
    }, 1000);
    renderTimerUI();
  }

  function stopTimer() {
    timer.running = false;
    if (timer.intervalId) {
      clearInterval(timer.intervalId);
      timer.intervalId = null;
    }
    renderTimerUI();
  }

  // Theme
  function applyTheme() {
    const theme = state.profile.theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'light' ? '#f4f7f9' : '#0b1116');
  }

  // Navigation
  function switchTab(tab) {
    activeTab = tab;
    document.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
    const target = $('tab-' + tab);
    if (target) target.classList.add('active');
    document.querySelectorAll('.nav-btn').forEach((b) => {
      const isAct = b.dataset.tab === tab;
      b.classList.toggle('active', isAct);
      b.setAttribute('aria-selected', isAct ? 'true' : 'false');
    });
    window.scrollTo({ top: 0, behavior: 'instant' });
    renderAll();
  }

  // RENDERERS
  function renderTopbar() {
    const today = ENG.todayKey();
    $('topbar-date').textContent = `${ENG.formatDayName(today)}, ${ENG.formatShortDate(today)}`;
    $('topbar-streak').textContent = `🔥 ${ENG.computeStreak(state)}`;
  }

  function renderToday(metrics) {
    const today = ENG.todayKey();
    const sum = ENG.summarizeDay(state, today);
    const netTarget = metrics.targetKcal + sum.burned;
    const rem = netTarget - sum.kcal;
    const pct = netTarget > 0 ? Math.min(100, Math.round((sum.kcal / netTarget) * 100)) : 0;

    $('onboarding-banner').style.display = state.profile.configured ? 'none' : 'flex';
    const hr = new Date().getHours();
    const greet = hr < 11 ? 'Selamat pagi' : hr < 15 ? 'Selamat siang' : hr < 18 ? 'Selamat sore' : 'Selamat malam';
    $('today-greeting').textContent = `${greet}, ${state.profile.name || 'Atlet'}!`;
    $('today-goal-badge').textContent = metrics.goalObj.label.split(' ')[0] === 'Turun' ? 'Cutting' : metrics.goalObj.label.split(' ')[0] === 'Naik' ? 'Bulking' : 'Maintenance';

    const ringColor = rem >= 0 ? '#32d77b' : '#f59e0b';
    $('today-kcal-ring').innerHTML = CHARTS.renderRing(122, 11, pct, ringColor);
    $('today-rem-kcal').textContent = Math.abs(rem);
    $('today-rem-lbl').textContent = rem >= 0 ? 'sisa kkal' : 'lebih kkal';

    $('today-target-kcal').textContent = `${metrics.targetKcal} kkal`;
    $('today-in-kcal').textContent = `${sum.kcal} kkal`;
    $('today-burn-kcal').textContent = `${sum.burned} kkal`;
    $('today-bmr-tdee').textContent = `${metrics.bmr} / ${metrics.tdee}`;

    // Macros
    $('macro-p-text').textContent = `${sum.p} / ${metrics.proteinG} g`;
    $('macro-p-bar').style.width = `${Math.min(100, Math.round((sum.p / Math.max(1, metrics.proteinG)) * 100))}%`;
    $('macro-c-text').textContent = `${sum.c} / ${metrics.carbsG} g`;
    $('macro-c-bar').style.width = `${Math.min(100, Math.round((sum.c / Math.max(1, metrics.carbsG)) * 100))}%`;
    $('macro-f-text').textContent = `${sum.f} / ${metrics.fatG} g`;
    $('macro-f-bar').style.width = `${Math.min(100, Math.round((sum.f / Math.max(1, metrics.fatG)) * 100))}%`;

    // Water
    const wPct = Math.min(100, Math.round((sum.waterMl / Math.max(1, metrics.waterTargetMl)) * 100));
    $('water-pct').textContent = `${wPct}%`;
    $('water-val').textContent = `${sum.waterMl} ml`;
    $('water-target-lbl').textContent = `target ${metrics.waterTargetMl} ml`;
    $('water-bar').style.width = `${wPct}%`;

    // Steps
    $('steps-val').textContent = (sum.steps || 0).toLocaleString('id-ID');
    $('steps-bar').style.width = `${Math.min(100, Math.round(((sum.steps || 0) / 8000) * 100))}%`;

    // Workout preview
    const rec = ENG.generateWorkout(state.workoutPrefs.goal, state.workoutPrefs.duration, state.workoutPrefs.equipment);
    const estKcal = ENG.calcCaloriesBurned(rec.avgMet, state.profile.weightKg, rec.targetDuration);
    $('today-wk-dur').textContent = `${rec.targetDuration} mnt`;
    $('today-wk-summary').textContent = `${rec.title} — ${rec.exercises.length} gerakan × ${rec.rounds} putaran (estimasi ~${estKcal} kkal).`;
  }

  function renderWorkoutTab() {
    document.querySelectorAll('#wk-goal-chips .chip').forEach((c) => c.classList.toggle('active', c.dataset.val === state.workoutPrefs.goal));
    document.querySelectorAll('#wk-dur-chips .chip').forEach((c) => c.classList.toggle('active', Number(c.dataset.val) === Number(state.workoutPrefs.duration)));
    document.querySelectorAll('#wk-eq-chips .chip').forEach((c) => c.classList.toggle('active', c.dataset.val === state.workoutPrefs.equipment));

    if (!currentPlan) syncTimerFromPlan(true);
    const estKcal = ENG.calcCaloriesBurned(currentPlan.avgMet, state.profile.weightKg, currentPlan.targetDuration);
    $('wk-plan-title').textContent = currentPlan.title;
    $('wk-plan-desc').textContent = `${currentPlan.desc} (${currentPlan.rounds} putaran)`;
    $('wk-est-kcal').textContent = `~${estKcal} kkal`;

    const listEl = $('wk-exercise-list');
    const todayKey = ENG.todayKey();
    listEl.innerHTML = currentPlan.exercises.map((ex, i) => {
      const ck = `${todayKey}_${currentPlan.id}_${i}`;
      const done = !!state.checkedExercises[ck];
      return `
        <div class="item-row ${done ? 'done' : ''}">
          <button class="check-btn ${done ? 'checked' : ''}" data-ck="${escapeHtml(ck)}" aria-label="Tandai selesai">
            ${done ? '✓' : ''}
          </button>
          <div class="item-info" data-jump="${i}" style="cursor:pointer;">
            <div class="item-title">${escapeHtml(ex.name)}</div>
            <div class="item-sub">${escapeHtml(ex.detail)} • ${escapeHtml(ex.muscle)}</div>
          </div>
          <span class="badge">${ex.workSec}d</span>
        </div>
      `;
    }).join('');

    listEl.querySelectorAll('[data-ck]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.ck;
        state.checkedExercises[k] = !state.checkedExercises[k];
        haptic(10);
        saveState();
        renderWorkoutTab();
      });
    });

    listEl.querySelectorAll('[data-jump]').forEach((el) => {
      el.addEventListener('click', () => {
        const idx = Number(el.dataset.jump);
        stopTimer();
        timer.exIdx = idx;
        timer.phase = 'work';
        const ex = currentPlan.exercises[idx];
        timer.remaining = ex.workSec;
        timer.totalPhase = ex.workSec;
        renderTimerUI();
        toast(`Timer diatur ke: ${ex.name}`);
      });
    });

    renderTimerUI();
  }

  function renderMealsTab(metrics) {
    const today = ENG.todayKey();
    const log = ENG.getDayLog(state, today);
    const sum = ENG.summarizeDay(state, today);

    $('meals-total-kcal').textContent = sum.kcal;
    $('meals-target-kcal').textContent = `/ ${metrics.targetKcal} kkal`;
    $('meals-p').textContent = `${sum.p} / ${metrics.proteinG}g`;
    $('meals-c').textContent = `${sum.c} / ${metrics.carbsG}g`;
    $('meals-f').textContent = `${sum.f} / ${metrics.fatG}g`;

    const container = $('meal-slots-container');
    container.innerHTML = DATA.MEAL_SLOTS.map((slot) => {
      const items = log.meals.filter((m) => m.slot === slot.key);
      const slotKcal = items.reduce((a, m) => a + (Number(m.kcal) || 0), 0);
      const targetSlot = Math.round(metrics.targetKcal * slot.ratio);
      const itemsHtml = items.length === 0
        ? `<div class="tiny dim" style="padding:6px 2px;">Belum ada catatan.</div>`
        : items.map((m) => `
            <div class="item-row" style="margin-bottom:6px;">
              <div class="item-info">
                <div class="item-title">${escapeHtml(m.name)}</div>
                <div class="item-sub">${m.kcal} kkal • P ${m.p}g • K ${m.c}g • L ${m.f}g</div>
              </div>
              <button class="btn btn-danger btn-sm" data-del-meal="${escapeHtml(m.id)}" aria-label="Hapus">×</button>
            </div>
          `).join('');
      return `
        <div class="card meal-group">
          <div class="meal-group-head">
            <div>
              <div class="meal-group-title">${escapeHtml(slot.label)}</div>
              <div class="tiny muted">${slotKcal} / ~${targetSlot} kkal</div>
            </div>
            <button class="btn btn-secondary btn-sm" data-add-slot="${slot.key}">+ Tambah</button>
          </div>
          <div style="margin-top:8px;">${itemsHtml}</div>
        </div>
      `;
    }).join('');

    container.querySelectorAll('[data-add-slot]').forEach((b) => {
      b.addEventListener('click', () => openFoodPicker(b.dataset.addSlot));
    });
    container.querySelectorAll('[data-del-meal]').forEach((b) => {
      b.addEventListener('click', () => {
        const id = b.dataset.delMeal;
        log.meals = log.meals.filter((m) => m.id !== id);
        saveState();
        renderAll();
        toast('Item makan dihapus.');
      });
    });
  }

  function openFoodPicker(slotKey) {
    activePickerSlot = slotKey;
    const slotObj = DATA.MEAL_SLOTS.find((x) => x.key === slotKey);
    $('picker-title').textContent = `Tambah ${slotObj ? slotObj.label : 'Makanan'}`;
    $('food-search').value = '';
    renderFoodPickerList('');
    openModal('modal-food-picker');
  }

  function renderFoodPickerList(query) {
    const q = (query || '').trim().toLowerCase();
    const list = DATA.INDONESIAN_FOODS.filter((f) => {
      if (!q) return true;
      return f.name.toLowerCase().includes(q) || f.tags.some((t) => t.includes(q));
    });
    const el = $('food-picker-list');
    if (list.length === 0) {
      el.innerHTML = '<div class="empty-state">Tidak ditemukan. Gunakan tombol Input Makanan Custom di bawah.</div>';
      return;
    }
    el.innerHTML = list.map((f) => `
      <div class="item-row">
        <div class="item-info">
          <div class="item-title">${escapeHtml(f.name)}</div>
          <div class="item-sub">${f.kcal} kkal • P ${f.p}g • K ${f.c}g • L ${f.f}g</div>
        </div>
        <button class="btn btn-primary btn-sm" data-pick-food="${f.id}">+ Pilih</button>
      </div>
    `).join('');

    el.querySelectorAll('[data-pick-food]').forEach((b) => {
      b.addEventListener('click', () => {
        const food = DATA.INDONESIAN_FOODS.find((x) => x.id === b.dataset.pickFood);
        if (!food) return;
        const log = ENG.getDayLog(state, ENG.todayKey());
        log.meals.push({
          id: 'm_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
          slot: activePickerSlot,
          name: food.name,
          kcal: Math.round(food.kcal),
          p: Math.round(food.p),
          c: Math.round(food.c),
          f: Math.round(food.f)
        });
        haptic(12);
        saveState();
        closeModal('modal-food-picker');
        renderAll();
        toast(`${food.name} ditambahkan!`);
      });
    });
  }

  function renderCoachTab() {
    const wrap = $('chat-messages');
    wrap.innerHTML = state.chat.map((m) => `
      <div class="chat-bubble ${m.role === 'user' ? 'user' : 'ai'}">${escapeHtml(m.text)}</div>
    `).join('');
    wrap.scrollTop = wrap.scrollHeight;

    const chipsEl = $('chat-quick-chips');
    if (chipsEl.children.length === 0) {
      chipsEl.innerHTML = DATA.QUICK_CHIPS.map((c) => `<button class="chip" type="button" data-qchip="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join('');
      chipsEl.querySelectorAll('[data-qchip]').forEach((btn) => {
        btn.addEventListener('click', () => sendChat(btn.dataset.qchip));
      });
    }
  }

  function sendChat(text) {
    const msg = (text || '').trim();
    if (!msg) return;
    const metrics = ENG.calculateMetrics(state.profile);
    state.chat.push({ role: 'user', text: msg });
    const reply = ENG.coachAIReply(msg, state, metrics);
    state.chat.push({ role: 'ai', text: reply });
    if (state.chat.length > 50) state.chat = state.chat.slice(-50);
    haptic(10);
    saveState();
    renderCoachTab();
  }

  function renderProgressTab(metrics) {
    $('prog-weight-now').textContent = `${state.profile.weightKg} kg`;
    const etaTxt = metrics.etaWeeks > 0
      ? `Target ${state.profile.targetWeightKg} kg (~${metrics.etaWeeks} mgg)`
      : `Target: ${state.profile.targetWeightKg} kg`;
    $('prog-weight-eta').textContent = etaTxt;
    $('prog-bmi').textContent = metrics.bmi;
    $('prog-bmi-cat').textContent = metrics.bmiCat;
    $('prog-total-wk').textContent = state.workouts.length;
    const totalMin = state.workouts.reduce((a, w) => a + (Number(w.duration) || 0), 0);
    $('prog-total-min').textContent = `${totalMin} menit`;
    $('prog-target-badge').textContent = `Target ${metrics.targetKcal}`;

    const dayRows = [];
    let loggedDays = 0, sumKcal7 = 0;
    for (let i = -6; i <= 0; i++) {
      const k = ENG.dateKeyOffset(i);
      const s = ENG.summarizeDay(state, k);
      if (s.kcal > 0) {
        loggedDays++;
        sumKcal7 += s.kcal;
      }
      dayRows.push({
        date: k,
        dayName: ENG.formatDayName(k),
        kcal: s.kcal,
        workoutMin: s.workoutMin,
        burned: s.burned
      });
    }
    $('prog-avg-kcal').textContent = loggedDays > 0 ? Math.round(sumKcal7 / loggedDays) : 0;

    CHARTS.renderWeightChart($('chart-weight'), $('chart-weight-tip'), state.weightLogs, state.profile.targetWeightKg);
    CHARTS.renderCalorieChart($('chart-calories'), $('chart-calories-tip'), dayRows, metrics.targetKcal);
    CHARTS.renderWorkoutChart($('chart-workouts'), $('chart-workouts-tip'), dayRows);

    const histEl = $('workout-history-list');
    if (state.workouts.length === 0) {
      histEl.innerHTML = '<div class="empty-state">Belum ada sesi latihan tercatat. Mulai di tab Latihan atau tambah manual!</div>';
    } else {
      const sorted = [...state.workouts].sort((a, b) => b.createdAt - a.createdAt).slice(0, 12);
      histEl.innerHTML = sorted.map((w) => `
        <div class="item-row">
          <div class="item-info">
            <div class="item-title">${escapeHtml(w.title)}</div>
            <div class="item-sub">${ENG.formatShortDate(w.date)} • ${w.duration} mnt • ${w.kcal} kkal</div>
          </div>
          <button class="btn btn-danger btn-sm" data-del-wk="${escapeHtml(w.id)}">×</button>
        </div>
      `).join('');
      histEl.querySelectorAll('[data-del-wk]').forEach((b) => {
        b.addEventListener('click', () => {
          state.workouts = state.workouts.filter((w) => w.id !== b.dataset.delWk);
          saveState();
          renderAll();
          toast('Riwayat latihan dihapus.');
        });
      });
    }
  }

  function renderAll() {
    applyTheme();
    const metrics = ENG.calculateMetrics(state.profile);
    renderTopbar();
    if (activeTab === 'today') renderToday(metrics);
    else if (activeTab === 'workout') renderWorkoutTab();
    else if (activeTab === 'meals') renderMealsTab(metrics);
    else if (activeTab === 'coach') renderCoachTab();
    else if (activeTab === 'progress') renderProgressTab(metrics);
  }

  function populateSettingsForm() {
    const actSel = $('set-activity');
    if (actSel.options.length === 0) {
      DATA.ACTIVITY_LEVELS.forEach((a) => {
        const opt = document.createElement('option');
        opt.value = a.key;
        opt.textContent = a.label;
        actSel.appendChild(opt);
      });
    }
    const goalSel = $('set-goal');
    if (goalSel.options.length === 0) {
      DATA.GOALS.forEach((g) => {
        const opt = document.createElement('option');
        opt.value = g.key;
        opt.textContent = g.label;
        goalSel.appendChild(opt);
      });
    }
    const p = state.profile;
    $('set-name').value = p.name || '';
    $('set-gender').value = p.gender || 'male';
    $('set-age').value = p.age || 25;
    $('set-height').value = p.heightCm || 165;
    $('set-weight').value = p.weightKg || 65;
    $('set-target-weight').value = p.targetWeightKg || 62;
    $('set-activity').value = p.activity || 'moderate';
    $('set-goal').value = p.goal || 'cutting';
    $('set-theme').value = p.theme || 'dark';
  }

  function bindEvents() {
    // Bottom nav
    document.querySelectorAll('.nav-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        haptic(8);
        switchTab(btn.dataset.tab);
      });
    });

    // Quick goto buttons
    document.querySelectorAll('[data-goto]').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.goto));
    });

    // Modal close buttons & backdrop click
    document.querySelectorAll('[data-close]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(btn.dataset.close));
    });
    document.querySelectorAll('.modal-backdrop').forEach((bd) => {
      bd.addEventListener('click', (e) => {
        if (e.target === bd) bd.classList.remove('open');
      });
    });

    // Confirm OK
    $('btn-confirm-ok').addEventListener('click', () => {
      closeModal('modal-confirm');
      if (typeof confirmCallback === 'function') {
        const fn = confirmCallback;
        confirmCallback = null;
        fn();
      }
    });

    // Settings
    const openSet = () => { populateSettingsForm(); openModal('modal-settings'); };
    $('btn-open-settings').addEventListener('click', openSet);
    $('btn-banner-settings').addEventListener('click', openSet);
    $('settings-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const newW = Number($('set-weight').value);
      state.profile = {
        name: $('set-name').value.trim() || 'Atlet',
        gender: $('set-gender').value,
        age: Number($('set-age').value) || 25,
        heightCm: Number($('set-height').value) || 165,
        weightKg: newW || 65,
        targetWeightKg: Number($('set-target-weight').value) || 62,
        activity: $('set-activity').value,
        goal: $('set-goal').value,
        theme: $('set-theme').value,
        configured: true
      };
      // Sync latest weight log for today
      const today = ENG.todayKey();
      const idx = state.weightLogs.findIndex((x) => x.date === today);
      if (idx >= 0) state.weightLogs[idx].weight = state.profile.weightKg;
      else state.weightLogs.push({ date: today, weight: state.profile.weightKg });
      saveState();
      closeModal('modal-settings');
      renderAll();
      toast('Profil & target kalori diperbarui.');
    });

    // Water & Steps
    $('btn-water-plus').addEventListener('click', () => {
      const log = ENG.getDayLog(state, ENG.todayKey());
      log.waterMl = (log.waterMl || 0) + 250;
      haptic(10);
      saveState();
      renderAll();
      toast('+250 ml air tercatat');
    });
    $('btn-water-minus').addEventListener('click', () => {
      const log = ENG.getDayLog(state, ENG.todayKey());
      log.waterMl = Math.max(0, (log.waterMl || 0) - 250);
      saveState();
      renderAll();
    });
    $('btn-steps-add1k').addEventListener('click', () => {
      const log = ENG.getDayLog(state, ENG.todayKey());
      log.steps = (log.steps || 0) + 1000;
      haptic(10);
      saveState();
      renderAll();
      toast('+1.000 langkah');
    });
    $('btn-steps-edit').addEventListener('click', () => {
      const log = ENG.getDayLog(state, ENG.todayKey());
      $('steps-input').value = log.steps || 0;
      openModal('modal-steps');
    });
    $('steps-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const log = ENG.getDayLog(state, ENG.todayKey());
      log.steps = Math.max(0, Number($('steps-input').value) || 0);
      saveState();
      closeModal('modal-steps');
      renderAll();
      toast('Langkah diperbarui');
    });

    // Workout filter chips
    ['wk-goal-chips', 'wk-dur-chips', 'wk-eq-chips'].forEach((groupId) => {
      $(groupId).querySelectorAll('.chip').forEach((chip) => {
        chip.addEventListener('click', () => {
          if (groupId === 'wk-goal-chips') state.workoutPrefs.goal = chip.dataset.val;
          if (groupId === 'wk-dur-chips') state.workoutPrefs.duration = Number(chip.dataset.val);
          if (groupId === 'wk-eq-chips') state.workoutPrefs.equipment = chip.dataset.val;
          saveState();
          syncTimerFromPlan(true);
          renderWorkoutTab();
        });
      });
    });

    // Timer controls
    $('btn-timer-toggle').addEventListener('click', () => {
      if (timer.running) stopTimer();
      else startTimer();
    });
    $('btn-timer-next').addEventListener('click', () => advanceTimerPhase());
    $('btn-timer-reset').addEventListener('click', () => syncTimerFromPlan(true));

    // Finish workout
    $('btn-finish-workout').addEventListener('click', () => {
      if (!currentPlan) return;
      const kcal = ENG.calcCaloriesBurned(currentPlan.avgMet, state.profile.weightKg, currentPlan.targetDuration);
      state.workouts.push({
        id: 'wk_' + Date.now(),
        date: ENG.todayKey(),
        title: currentPlan.title,
        duration: currentPlan.targetDuration,
        kcal,
        createdAt: Date.now()
      });
      stopTimer();
      haptic(30);
      saveState();
      renderAll();
      toast(`Sesi selesai! +${kcal} kkal tercatat.`);
    });

    // Manual workout modal
    const openManualWk = () => {
      $('mw-title').value = '';
      $('mw-kcal').value = '';
      $('mw-dur').value = 30;
      openModal('modal-manual-wk');
    };
    $('btn-open-manual-wk').addEventListener('click', openManualWk);
    $('btn-today-manual-wk').addEventListener('click', openManualWk);
    $('manual-wk-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const [label, metStr] = $('mw-type').value.split('|');
      const dur = Math.max(1, Number($('mw-dur').value) || 30);
      const customKcal = $('mw-kcal').value ? Number($('mw-kcal').value) : 0;
      const kcal = customKcal > 0 ? Math.round(customKcal) : ENG.calcCaloriesBurned(Number(metStr), state.profile.weightKg, dur);
      state.workouts.push({
        id: 'wk_' + Date.now(),
        date: ENG.todayKey(),
        title: $('mw-title').value.trim() || label,
        duration: dur,
        kcal,
        createdAt: Date.now()
      });
      haptic(20);
      saveState();
      closeModal('modal-manual-wk');
      renderAll();
      toast(`Latihan tercatat (${kcal} kkal)!`);
    });

    // Meals
    $('btn-auto-mealplan').addEventListener('click', () => {
      const log = ENG.getDayLog(state, ENG.todayKey());
      const applyPlan = () => {
        const metrics = ENG.calculateMetrics(state.profile);
        log.meals = ENG.generateMealPlan(metrics.targetKcal);
        saveState();
        renderAll();
        toast('Rekomendasi menu harian siap!');
      };
      if (log.meals.length > 0) {
        showConfirm('Ganti Menu Hari Ini?', 'Rekomendasi otomatis akan menggantikan daftar makan yang sudah tercatat hari ini.', applyPlan);
      } else {
        applyPlan();
      }
    });

    $('food-search').addEventListener('input', (e) => renderFoodPickerList(e.target.value));
    $('btn-picker-to-custom').addEventListener('click', () => {
      closeModal('modal-food-picker');
      $('cf-slot').value = activePickerSlot;
      openModal('modal-custom-food');
    });
    $('btn-open-custom-food').addEventListener('click', () => {
      $('cf-slot').value = 'makan_siang';
      openModal('modal-custom-food');
    });
    $('custom-food-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const log = ENG.getDayLog(state, ENG.todayKey());
      log.meals.push({
        id: 'm_' + Date.now(),
        slot: $('cf-slot').value,
        name: $('cf-name').value.trim(),
        kcal: Math.round(Number($('cf-kcal').value) || 0),
        p: Math.round(Number($('cf-p').value) || 0),
        c: Math.round(Number($('cf-c').value) || 0),
        f: Math.round(Number($('cf-f').value) || 0)
      });
      $('custom-food-form').reset();
      saveState();
      closeModal('modal-custom-food');
      renderAll();
      toast('Makanan manual ditambahkan!');
    });

    // Coach AI
    $('chat-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = $('chat-input');
      const val = inp.value;
      inp.value = '';
      sendChat(val);
    });
    $('btn-reset-chat').addEventListener('click', () => {
      showConfirm('Reset Chat Coach?', 'Riwayat percakapan offline akan dihapus.', () => {
        state.chat = defaultState().chat;
        saveState();
        renderCoachTab();
      });
    });

    // Weight Log
    $('btn-open-weight').addEventListener('click', () => {
      $('wl-date').value = ENG.todayKey();
      $('wl-val').value = state.profile.weightKg;
      openModal('modal-weight');
    });
    $('weight-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const dt = $('wl-date').value || ENG.todayKey();
      const w = Number($('wl-val').value);
      if (!w) return;
      const idx = state.weightLogs.findIndex((x) => x.date === dt);
      if (idx >= 0) state.weightLogs[idx].weight = w;
      else state.weightLogs.push({ date: dt, weight: w });
      state.weightLogs.sort((a, b) => a.date.localeCompare(b.date));
      const latest = state.weightLogs[state.weightLogs.length - 1];
      state.profile.weightKg = latest.weight;
      saveState();
      closeModal('modal-weight');
      renderAll();
      toast(`Berat ${w} kg tersimpan.`);
    });

    // Backup / Restore
    $('btn-export-json').addEventListener('click', () => {
      try {
        const dataStr = JSON.stringify(state, null, 2);
        const blob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `coachfit-backup-${ENG.todayKey()}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        toast('Backup JSON diunduh. Jika WebView tidak mengunduh, pakai tombol "Salin JSON".');
      } catch (e) {
        toast('Gagal mengunduh. Gunakan tombol Salin JSON.');
      }
    });

    $('btn-copy-json').addEventListener('click', async () => {
      const dataStr = JSON.stringify(state);
      try {
        await navigator.clipboard.writeText(dataStr);
        toast('JSON backup disalin ke clipboard!');
      } catch (_) {
        const ta = document.createElement('textarea');
        ta.value = dataStr;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
        toast('JSON backup disalin!');
      }
    });

    $('btn-open-import').addEventListener('click', () => {
      $('import-text').value = '';
      $('import-file').value = '';
      openModal('modal-import');
    });

    $('import-file').addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => { $('import-text').value = String(reader.result || ''); };
      reader.readAsText(file);
    });

    $('btn-do-import').addEventListener('click', () => {
      const raw = $('import-text').value.trim();
      if (!raw) { toast('Isi JSON terlebih dahulu.'); return; }
      try {
        const parsed = JSON.parse(raw);
        if (!parsed.profile || typeof parsed.profile !== 'object') throw new Error('Invalid');
        state = { ...defaultState(), ...parsed };
        saveState();
        closeModal('modal-import');
        renderAll();
        toast('Backup berhasil dipulihkan!');
      } catch (_) {
        toast('Format JSON tidak valid.');
      }
    });

    $('btn-reset-all').addEventListener('click', () => {
      showConfirm('Reset Semua Data?', 'Seluruh profil, log makan, latihan, berat badan, dan chat akan dihapus permanen.', () => {
        localStorage.removeItem(STORAGE_KEY);
        state = defaultState();
        saveState();
        renderAll();
        toast('Semua data direset.');
      });
    });

    // Android hardware back button handling inside Capacitor
    if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App) {
      window.Capacitor.Plugins.App.addListener('backButton', () => {
        const openModals = document.querySelectorAll('.modal-backdrop.open');
        if (openModals.length > 0) {
          openModals[openModals.length - 1].classList.remove('open');
        } else if (activeTab !== 'today') {
          switchTab('today');
        } else {
          window.Capacitor.Plugins.App.exitApp();
        }
      });
    }
  }

  // Register Service Worker for offline caching
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  // Init
  bindEvents();
  syncTimerFromPlan(true);
  renderAll();
})();
