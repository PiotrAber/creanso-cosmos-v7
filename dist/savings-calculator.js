(() => {
  const calculator = document.querySelector('.savings-calculator');
  if (!calculator) return;

  const form = calculator.querySelector('form');
  const controls = Array.from(form.querySelectorAll('input[type="range"]'), (input) => ({
    input,
    value: form.querySelector(`[data-value-for="${input.id}"]`),
  }));
  const results = Object.fromEntries(
    Array.from(calculator.querySelectorAll('[data-result]'), (element) => [element.dataset.result, element]),
  );
  const status = calculator.querySelector('.savings-status');
  const mobileMonthly = calculator.querySelector('[data-mobile-monthly]');
  const workdaysEl = document.getElementById('savings-workdays');
  const chartCanvas = document.getElementById('roi-chart-canvas');

  const money = new Intl.NumberFormat('pl-PL', {
    style: 'currency',
    currency: 'PLN',
    useGrouping: 'always',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
  const decimal = new Intl.NumberFormat('pl-PL', { maximumFractionDigits: 1 });
  const formatMoney = (value) => money.format(Math.round(value) || 0);
  const formatHours = (value) => `${decimal.format(value)} godz.`;
  const formats = {
    hours: formatHours,
    rate: (value) => `${formatMoney(value)}/godz.`,
    percent: (value) => `${value}%`,
    currency: formatMoney,
  };

  function paintRangeTrack(input) {
    const min = Number(input.min || 0);
    const max = Number(input.max || 100);
    const pct = max > min ? ((input.valueAsNumber - min) / (max - min)) * 100 : 0;
    input.style.background = `linear-gradient(to right, #ff5100 0%, #ff5100 ${pct}%, #d2d2d7 ${pct}%, #d2d2d7 100%)`;
  }

  function drawChart(monthlyManualCost, monthlyAiCost) {
    if (!chartCanvas) return;
    const ctx = chartCanvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = chartCanvas.clientWidth || 440;
    const h = chartCanvas.clientHeight || 130;
    chartCanvas.width = Math.round(w * dpr);
    chartCanvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const pad = { top: 14, right: 24, bottom: 24, left: 22 };
    const cw = w - pad.left - pad.right;
    const ch = h - pad.top - pad.bottom;
    const months = 12;
    const manualPts = [];
    const aiPts = [];
    let maxVal = 1000;

    for (let m = 1; m <= months; m++) {
      const man = monthlyManualCost * m;
      const ai = monthlyAiCost * m;
      manualPts.push(man);
      aiPts.push(ai);
      maxVal = Math.max(maxVal, man, ai);
    }

    const xOf = (idx) => pad.left + (idx / (months - 1)) * cw;
    const yOf = (val) => pad.top + ch - (val / (maxVal * 1.08)) * ch;

    // Whisper-light horizontal rules
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.05)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 2; i++) {
      const y = pad.top + (ch / 2) * i;
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(w - pad.right, y);
      ctx.stroke();
    }

    // Soft Creanso orange fill between curves
    const positive = monthlyManualCost >= monthlyAiCost;
    const grad = ctx.createLinearGradient(0, pad.top, 0, pad.top + ch);
    grad.addColorStop(0, positive ? 'rgba(255, 81, 0, 0.16)' : 'rgba(215, 0, 21, 0.12)');
    grad.addColorStop(1, 'rgba(255, 81, 0, 0.01)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    manualPts.forEach((v, idx) => (idx === 0 ? ctx.moveTo(xOf(idx), yOf(v)) : ctx.lineTo(xOf(idx), yOf(v))));
    for (let idx = months - 1; idx >= 0; idx--) ctx.lineTo(xOf(idx), yOf(aiPts[idx]));
    ctx.closePath();
    ctx.fill();

    // Baseline (Manual)
    ctx.strokeStyle = '#aeaeb2';
    ctx.lineWidth = 1.8;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    manualPts.forEach((v, idx) => (idx === 0 ? ctx.moveTo(xOf(idx), yOf(v)) : ctx.lineTo(xOf(idx), yOf(v))));
    ctx.stroke();
    ctx.setLineDash([]);

    // AI Curve
    ctx.strokeStyle = positive ? '#ff5100' : '#d70015';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    aiPts.forEach((v, idx) => (idx === 0 ? ctx.moveTo(xOf(idx), yOf(v)) : ctx.lineTo(xOf(idx), yOf(v))));
    ctx.stroke();

    // End cap
    ctx.fillStyle = positive ? '#ff5100' : '#d70015';
    ctx.beginPath();
    ctx.arc(xOf(months - 1), yOf(aiPts[months - 1]), 4, 0, Math.PI * 2);
    ctx.fill();

    // Labels
    ctx.fillStyle = '#86868b';
    ctx.font = '11px -apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif';
    ctx.textAlign = 'center';
    [0, 3, 6, 9, 11].forEach((idx) => ctx.fillText(`${idx + 1} mies.`, xOf(idx), h - 5));
  }

  function update() {
    const values = {};
    for (const { input, value } of controls) {
      const current = input.valueAsNumber;
      const label = formats[input.dataset.format](current);
      values[input.name] = current;
      value.textContent = label;
      input.setAttribute('aria-valuetext', label);
      paintRangeTrack(input);
    }

    const totalMonthlyHours = (values.hours * 52) / 12;
    const yearHours = values.hours * (values.reduction / 100) * 52;
    const monthlyHours = yearHours / 12;
    const monthlyManualCost = totalMonthlyHours * values.rate;
    const monthlyAiCost = (totalMonthlyHours - monthlyHours) * values.rate + values.running;
    const monthlyBalance = monthlyHours * values.rate - values.running;
    const yearlyBalance = yearHours * values.rate - 12 * values.running;

    const roundedMonthly = Math.round(monthlyBalance);
    results.monthly.textContent = (roundedMonthly > 0 ? '+' : '') + formatMoney(roundedMonthly);
    mobileMonthly.textContent = results.monthly.textContent;
    results.monthly.toggleAttribute('data-negative', monthlyBalance < 0);
    results.hours.textContent = formatHours(monthlyHours);
    results.yearly.textContent = formatMoney(yearlyBalance);

    if (workdaysEl) {
      const days = Math.round(yearHours / 8);
      workdaysEl.textContent = `≈ ${days} dni roboczych / rok`;
    }

    drawChart(monthlyManualCost, monthlyAiCost);
  }

  function announce() {
    status.textContent = [
      `Miesięczny bilans ${results.monthly.textContent}.`,
      `Odzyskany czas miesięcznie ${results.hours.textContent}`,
      `Bilans po roku ${results.yearly.textContent}.`,
    ].join(' ');
  }

  form.addEventListener('input', update);
  form.addEventListener('change', announce);
  form.addEventListener('reset', () => {
    requestAnimationFrame(() => {
      update();
      announce();
    });
  });
  window.addEventListener('resize', update);
  update();
  calculator.hidden = false;
})();
