window.COACHFIT_CHARTS = (function () {
  function renderRing(size, stroke, percent, color, trackColor) {
    const r = (size - stroke) / 2;
    const c = 2 * Math.PI * r;
    const clamped = Math.max(0, Math.min(100, percent));
    const offset = c - (clamped / 100) * c;
    const track = trackColor || 'rgba(148, 163, 184, 0.2)';
    return `
      <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
        <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${track}" stroke-width="${stroke}" />
        <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="${stroke}"
          stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"
          transform="rotate(-90 ${size / 2} ${size / 2})" style="transition: stroke-dashoffset 0.45s ease;" />
      </svg>
    `;
  }

  function renderWeightChart(container, tooltipEl, logs, targetWeight) {
    if (!container) return;
    if (!logs || logs.length === 0) {
      container.innerHTML = '<div class="empty-state">Belum ada catatan berat badan. Catat berat pertama untuk menampilkan grafik tren.</div>';
      if (tooltipEl) tooltipEl.textContent = '';
      return;
    }

    const sorted = [...logs].sort((a, b) => a.date.localeCompare(b.date)).slice(-14);
    const W = 340, H = 170;
    const padL = 36, padR = 16, padT = 18, padB = 28;
    const innerW = W - padL - padR;
    const innerH = H - padT - padB;

    const values = sorted.map((x) => Number(x.weight));
    const allVals = targetWeight ? [...values, Number(targetWeight)] : values;
    let minV = Math.min(...allVals);
    let maxV = Math.max(...allVals);
    if (maxV - minV < 2) {
      minV -= 1.2;
      maxV += 1.2;
    } else {
      minV -= 0.6;
      maxV += 0.6;
    }

    const xPos = (i) => sorted.length === 1 ? padL + innerW / 2 : padL + (i / (sorted.length - 1)) * innerW;
    const yPos = (v) => padT + ((maxV - v) / (maxV - minV)) * innerH;

    let pathD = '';
    let areaD = '';
    sorted.forEach((pt, i) => {
      const x = xPos(i);
      const y = yPos(Number(pt.weight));
      pathD += (i === 0 ? `M ${x} ${y}` : ` L ${x} ${y}`);
      areaD += (i === 0 ? `M ${x} ${padT + innerH} L ${x} ${y}` : ` L ${x} ${y}`);
    });
    if (sorted.length > 1) {
      areaD += ` L ${xPos(sorted.length - 1)} ${padT + innerH} Z`;
    }

    const tY = targetWeight ? yPos(Number(targetWeight)) : null;
    const gridSteps = 3;
    let gridSvg = '';
    for (let i = 0; i <= gridSteps; i++) {
      const v = minV + ((maxV - minV) * i) / gridSteps;
      const y = yPos(v);
      gridSvg += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="rgba(148,163,184,0.16)" stroke-width="1" />`;
      gridSvg += `<text x="${padL - 6}" y="${y + 4}" text-anchor="end" fill="#94a3b8" font-size="9.5">${v.toFixed(1)}</text>`;
    }

    let dotsSvg = '';
    sorted.forEach((pt, i) => {
      const x = xPos(i);
      const y = yPos(Number(pt.weight));
      const label = window.COACHFIT_ENGINE.formatShortDate(pt.date);
      dotsSvg += `<circle cx="${x}" cy="${y}" r="11" fill="transparent" class="w-dot" data-idx="${i}" style="cursor:pointer;" />`;
      dotsSvg += `<circle cx="${x}" cy="${y}" r="4.2" fill="#32d77b" stroke="#0b1116" stroke-width="2" pointer-events="none" />`;
      if (i === 0 || i === sorted.length - 1 || sorted.length <= 5) {
        dotsSvg += `<text x="${x}" y="${H - 8}" text-anchor="middle" fill="#94a3b8" font-size="9.5">${label}</text>`;
      }
    });

    container.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" width="100%" style="display:block;overflow:visible;">
        <defs>
          <linearGradient id="cfWGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#32d77b" stop-opacity="0.32" />
            <stop offset="100%" stop-color="#32d77b" stop-opacity="0.02" />
          </linearGradient>
        </defs>
        ${gridSvg}
        ${tY !== null ? `<line x1="${padL}" y1="${tY}" x2="${W - padR}" y2="${tY}" stroke="#38bdf8" stroke-dasharray="4 4" stroke-width="1.4" />
        <text x="${W - padR}" y="${Math.max(11, tY - 4)}" text-anchor="end" fill="#38bdf8" font-size="9.5" font-weight="700">Target ${targetWeight} kg</text>` : ''}
        ${sorted.length > 1 ? `<path d="${areaD}" fill="url(#cfWGrad)" />` : ''}
        ${sorted.length > 1 ? `<path d="${pathD}" fill="none" stroke="#32d77b" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" />` : ''}
        ${dotsSvg}
      </svg>
    `;

    const last = sorted[sorted.length - 1];
    if (tooltipEl) {
      tooltipEl.textContent = `Terbaru: ${window.COACHFIT_ENGINE.formatShortDate(last.date)} — ${last.weight} kg (ketuk titik untuk detail)`;
    }
    container.querySelectorAll('.w-dot').forEach((el) => {
      el.addEventListener('click', () => {
        const pt = sorted[Number(el.dataset.idx)];
        if (tooltipEl && pt) {
          tooltipEl.textContent = `${window.COACHFIT_ENGINE.formatShortDate(pt.date)}: ${pt.weight} kg`;
        }
      });
    });
  }

  function renderCalorieChart(container, tooltipEl, dayRows, targetKcal) {
    if (!container) return;
    const W = 340, H = 170;
    const padL = 38, padR = 12, padT = 18, padB = 28;
    const innerW = W - padL - padR;
    const innerH = H - padT - padB;
    const maxVal = Math.max(targetKcal * 1.2, ...dayRows.map((d) => d.kcal), 500);

    const slotW = innerW / dayRows.length;
    const barW = Math.min(24, slotW * 0.62);
    const yPos = (v) => padT + innerH - (v / maxVal) * innerH;

    let barsSvg = '';
    dayRows.forEach((d, i) => {
      const cx = padL + i * slotW + slotW / 2;
      const barH = Math.max(d.kcal > 0 ? 4 : 2, (d.kcal / maxVal) * innerH);
      const y = padT + innerH - barH;
      let fill = 'rgba(148,163,184,0.22)';
      if (d.kcal > 0) fill = d.kcal <= targetKcal + 100 ? '#32d77b' : '#f59e0b';
      barsSvg += `<rect x="${cx - barW / 2}" y="${y}" width="${barW}" height="${barH}" rx="5" fill="${fill}" class="c-bar" data-idx="${i}" style="cursor:pointer;" />`;
      barsSvg += `<text x="${cx}" y="${H - 8}" text-anchor="middle" fill="#94a3b8" font-size="9.5">${d.dayName}</text>`;
    });

    const tY = yPos(targetKcal);
    container.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" width="100%" style="display:block;">
        <line x1="${padL}" y1="${padT + innerH}" x2="${W - padR}" y2="${padT + innerH}" stroke="rgba(148,163,184,0.25)" />
        <line x1="${padL}" y1="${tY}" x2="${W - padR}" y2="${tY}" stroke="#38bdf8" stroke-dasharray="4 4" stroke-width="1.4" />
        <text x="${padL - 5}" y="${tY + 3}" text-anchor="end" fill="#38bdf8" font-size="9">${targetKcal}</text>
        <text x="${padL - 5}" y="${padT + innerH}" text-anchor="end" fill="#94a3b8" font-size="9">0</text>
        ${barsSvg}
      </svg>
    `;

    const last = dayRows[dayRows.length - 1];
    if (tooltipEl) tooltipEl.textContent = `Hari ini: ${last.kcal} / ${targetKcal} kkal (ketuk batang untuk detail)`;
    container.querySelectorAll('.c-bar').forEach((el) => {
      el.addEventListener('click', () => {
        const d = dayRows[Number(el.dataset.idx)];
        if (tooltipEl && d) {
          tooltipEl.textContent = `${window.COACHFIT_ENGINE.formatShortDate(d.date)}: ${d.kcal} kkal (target ${targetKcal})`;
        }
      });
    });
  }

  function renderWorkoutChart(container, tooltipEl, dayRows) {
    if (!container) return;
    const W = 340, H = 155;
    const padL = 32, padR = 12, padT = 16, padB = 28;
    const innerW = W - padL - padR;
    const innerH = H - padT - padB;
    const maxVal = Math.max(45, ...dayRows.map((d) => d.workoutMin));

    const slotW = innerW / dayRows.length;
    const barW = Math.min(24, slotW * 0.62);

    let barsSvg = '';
    dayRows.forEach((d, i) => {
      const cx = padL + i * slotW + slotW / 2;
      const barH = Math.max(d.workoutMin > 0 ? 5 : 2, (d.workoutMin / maxVal) * innerH);
      const y = padT + innerH - barH;
      const fill = d.workoutMin > 0 ? '#38bdf8' : 'rgba(148,163,184,0.22)';
      barsSvg += `<rect x="${cx - barW / 2}" y="${y}" width="${barW}" height="${barH}" rx="5" fill="${fill}" class="wk-bar" data-idx="${i}" style="cursor:pointer;" />`;
      barsSvg += `<text x="${cx}" y="${H - 8}" text-anchor="middle" fill="#94a3b8" font-size="9.5">${d.dayName}</text>`;
    });

    container.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" width="100%" style="display:block;">
        <line x1="${padL}" y1="${padT + innerH}" x2="${W - padR}" y2="${padT + innerH}" stroke="rgba(148,163,184,0.25)" />
        <text x="${padL - 5}" y="${padT + 5}" text-anchor="end" fill="#94a3b8" font-size="9">${maxVal}m</text>
        <text x="${padL - 5}" y="${padT + innerH}" text-anchor="end" fill="#94a3b8" font-size="9">0</text>
        ${barsSvg}
      </svg>
    `;

    const total = dayRows.reduce((a, b) => a + b.workoutMin, 0);
    if (tooltipEl) tooltipEl.textContent = `Total 7 hari: ${total} menit aktif`;
    container.querySelectorAll('.wk-bar').forEach((el) => {
      el.addEventListener('click', () => {
        const d = dayRows[Number(el.dataset.idx)];
        if (tooltipEl && d) {
          tooltipEl.textContent = `${window.COACHFIT_ENGINE.formatShortDate(d.date)}: ${d.workoutMin} menit • ${d.burned} kkal`;
        }
      });
    });
  }

  return {
    renderRing,
    renderWeightChart,
    renderCalorieChart,
    renderWorkoutChart
  };
})();
