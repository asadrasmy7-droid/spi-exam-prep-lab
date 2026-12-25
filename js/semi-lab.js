(function() {
  const lbEl = document.getElementById('lb');
  const hmEl = document.getElementById('hm');
  const qzEl = document.getElementById('qz');
  const mkEl = document.getElementById('mk');
  const lbBk = document.getElementById('lb-bk');
  const hdrActions = document.querySelector('.hdr-actions');

  if (!lbEl || !hdrActions) return;

  const labBtn = document.createElement('button');
  labBtn.className = 'icon-btn';
  labBtn.id = 'lb-open';
  labBtn.type = 'button';
  labBtn.title = 'Open interactive SPI physics sandbox';
  labBtn.textContent = 'Physics lab';
  hdrActions.insertBefore(labBtn, hdrActions.firstChild);

  function showLab() {
    if (hmEl) hmEl.style.display = 'none';
    if (qzEl) qzEl.style.display = 'none';
    if (mkEl) mkEl.style.display = 'none';
    lbEl.style.display = 'block';
    updateLab();
  }

  function hideLab() {
    lbEl.style.display = 'none';
    if (hmEl) hmEl.style.display = '';
  }

  labBtn.addEventListener('click', showLab);
  if (lbBk) lbBk.addEventListener('click', hideLab);

  // Also inject a compact banner at top of home view when rendered
  const origRenderHome = window.renderHome;
  if (typeof origRenderHome === 'function') {
    window.renderHome = function() {
      origRenderHome.apply(this, arguments);
      if (hmEl && !hmEl.querySelector('.lab-entry-banner')) {
        const banner = document.createElement('div');
        banner.className = 'lab-entry-banner';
        banner.innerHTML = '<div><strong>SPI Physics Interactive Lab</strong><p>Test pulse length, axial resolution, depth timing, and Doppler Nyquist/baseline behavior live.</p></div>';
        const btn = document.createElement('button');
        btn.className = 'chip';
        btn.type = 'button';
        btn.textContent = 'Open Physics Lab';
        btn.addEventListener('click', showLab);
        banner.appendChild(btn);
        hmEl.insertBefore(banner, hmEl.firstChild);
      }
    };
  }

  const cFreq = document.getElementById('c-freq');
  const cCyc = document.getElementById('c-cyc');
  const cDep = document.getElementById('c-dep');
  const cPrf = document.getElementById('c-prf');
  const cBase = document.getElementById('c-base');
  const svg = document.getElementById('lb-svg');
  const noteEl = document.getElementById('lb-note');

  const presets = {
    'default': { freq: 5.0, cyc: 3, dep: 10, prf: 6.0, base: 0, msg: 'Baseline standard soft-tissue setup (1.54 mm/μs): moderate resolution, 130 μs round-trip at 10 cm, and ±3.0 kHz Nyquist limit.' },
    'shallow-high': { freq: 10.0, cyc: 2, dep: 4, prf: 10.0, base: 0, msg: 'High-frequency shallow setup: shorter wavelength (0.15 mm) and fewer cycles (2) yield very fine axial resolution (0.15 mm), but attenuation per cm doubles.' },
    'deep-alias': { freq: 5.0, cyc: 4, dep: 18, prf: 3.0, base: 0, msg: 'Deep gate with low PRF (3.0 kHz): Nyquist drops to 1.5 kHz, making high-velocity flow prone to aliasing while deep round-trip time reaches 234 μs.' },
    'low-base': { freq: 4.0, cyc: 3, dep: 12, prf: 5.0, base: -50, msg: 'Shifting baseline down (-50%) expands available positive Doppler shift scale above zero for high-velocity flow toward the transducer.' }
  };

  document.querySelectorAll('#lb-presets [data-preset]').forEach(b => {
    b.addEventListener('click', () => {
      const p = presets[b.dataset.preset];
      if (!p) return;
      cFreq.value = p.freq;
      cCyc.value = p.cyc;
      cDep.value = p.dep;
      cPrf.value = p.prf;
      cBase.value = p.base;
      noteEl.textContent = p.msg;
      updateLab();
    });
  });

  function updateLab() {
    if (!cFreq || !svg) return;
    const f = parseFloat(cFreq.value);
    const n = parseInt(cCyc.value, 10);
    const d = parseFloat(cDep.value);
    const prfK = parseFloat(cPrf.value);
    const basePct = parseInt(cBase.value, 10);

    document.getElementById('v-freq').textContent = f.toFixed(1) + ' MHz';
    document.getElementById('v-cyc').textContent = n + (n === 1 ? ' cycle' : ' cycles');
    document.getElementById('v-dep').textContent = d.toFixed(0) + ' cm';
    document.getElementById('v-prf').textContent = prfK.toFixed(1) + ' kHz';
    document.getElementById('v-base').textContent = (basePct > 0 ? '+' : '') + basePct + '% ' + (basePct < 0 ? '(Low)' : basePct > 0 ? '(High)' : '(Center)');

    const c = 1.54; // mm/us
    const periodUs = 1 / f;
    const wlMm = c / f;
    const splMm = n * wlMm;
    const arMm = splMm / 2;
    const nyqKhz = prfK / 2;
    // Doppler equation: df = 2 * f0 * v * cos(0) / c_m_s; v_cm_s = (df_hz * 1540) / (2 * f0_hz) * 100
    const maxVelCmS = ((nyqKhz * 1000) * 1540) / (2 * f * 1e6) * 100;
    const goReturnUs = 13 * d;
    const attDb = 0.5 * f * d;

    document.getElementById('r-wl').textContent = wlMm.toFixed(2) + ' mm';
    document.getElementById('r-per').textContent = 'Period: ' + periodUs.toFixed(2) + ' μs';
    document.getElementById('r-ar').textContent = arMm.toFixed(2) + ' mm';
    document.getElementById('r-spl').textContent = 'SPL: ' + splMm.toFixed(2) + ' mm';
    document.getElementById('r-nyq').textContent = nyqKhz.toFixed(2) + ' kHz';
    document.getElementById('r-maxv').textContent = 'Max v (θ=0°): ~' + maxVelCmS.toFixed(1) + ' cm/s';
    document.getElementById('r-att').textContent = attDb.toFixed(1) + ' dB';
    document.getElementById('r-grt').textContent = 'Go-return: ' + goReturnUs.toFixed(0) + ' μs (0.5 dB/cm/MHz)';

    // Max unaliased depth in soft tissue for a given PRF: d_max_cm = 77000 / prf_hz
    const maxDepthCm = 77000 / (prfK * 1000);
    const aliasTag = document.getElementById('r-alias-tag');
    if (d > maxDepthCm) {
      aliasTag.textContent = 'Range Ambiguity / Depth Limit (' + maxDepthCm.toFixed(1) + ' cm)';
      aliasTag.style.color = 'var(--bad)';
    } else {
      aliasTag.textContent = 'Nyquist ±' + nyqKhz.toFixed(1) + ' kHz';
      aliasTag.style.color = 'var(--acc)';
    }

    if (!noteEl.textContent) {
      noteEl.textContent = 'At ' + f.toFixed(1) + ' MHz and ' + n + ' cycles, axial resolution is ' + arMm.toFixed(2) + ' mm; total attenuation at ' + d + ' cm is ' + attDb.toFixed(1) + ' dB.';
    }

    // Draw SVG: Left half = Pulse train (n cycles at frequency f), Right half = Doppler scale with shifted baseline
    const strokeMain = getComputedStyle(document.body).getPropertyValue('--acc').trim() || '#0284C7';
    const strokeSec = getComputedStyle(document.body).getPropertyValue('--sec').trim() || '#2563EB';
    const strokeInk = getComputedStyle(document.body).getPropertyValue('--ink').trim() || '#0B2545';
    const strokeMute = getComputedStyle(document.body).getPropertyValue('--mute').trim() || '#3B6082';

    let pulsePath = '';
    const startX = 16;
    const pulseSpan = Math.min(165, Math.max(45, n * (140 / f)));
    const cyclesToDraw = Math.min(n, 8);
    const stepPx = pulseSpan / cyclesToDraw;
    const midY = 74;
    const amp = 32;

    for (let i = 0; i < cyclesToDraw; i++) {
      const x0 = startX + i * stepPx;
      const xMid = x0 + stepPx / 2;
      const x1 = x0 + stepPx;
      pulsePath += (i === 0 ? `M ${x0.toFixed(1)} ${midY} ` : '') +
                   `Q ${(x0 + stepPx * 0.25).toFixed(1)} ${midY - amp}, ${xMid.toFixed(1)} ${midY} ` +
                   `Q ${(xMid + stepPx * 0.25).toFixed(1)} ${midY + amp}, ${x1.toFixed(1)} ${midY} `;
    }

    const baseY = 74 - (basePct / 100) * 44;
    const posRoom = Math.max(6, baseY - 18);
    const negRoom = Math.max(6, 130 - baseY);
    const posNyq = (nyqKhz * (posRoom / 56)).toFixed(1);
    const negNyq = (nyqKhz * (negRoom / 56)).toFixed(1);

    svg.innerHTML = `
      <line x1="12" y1="${midY}" x2="195" y2="${midY}" stroke="${strokeMute}" stroke-dasharray="3,3" stroke-width="1"/>
      <text x="14" y="18" fill="${strokeMute}" font-size="11.5" font-weight="600">PULSE TRAIN (SPL = ${splMm.toFixed(2)} mm)</text>
      <path d="${pulsePath}" fill="none" stroke="${strokeMain}" stroke-width="2.4" stroke-linecap="round"/>
      <text x="14" y="136" fill="${strokeMute}" font-size="11.5">AR = ${arMm.toFixed(2)} mm | t = ${goReturnUs.toFixed(0)} μs</text>

      <line x1="210" y1="14" x2="210" y2="136" stroke="${strokeMute}" stroke-opacity="0.35" stroke-width="1"/>
      <text x="220" y="18" fill="${strokeMute}" font-size="11.5" font-weight="600">DOPPLER BASELINE &amp; NYQUIST</text>
      <line x1="220" y1="${baseY.toFixed(1)}" x2="406" y2="${baseY.toFixed(1)}" stroke="${strokeInk}" stroke-width="1.8"/>
      <rect x="245" y="${Math.max(24, baseY - 26).toFixed(1)}" width="130" height="22" rx="4" fill="${strokeSec}" fill-opacity="0.18" stroke="${strokeSec}" stroke-width="1"/>
      <text x="252" y="${(Math.max(24, baseY - 26) + 14).toFixed(1)}" fill="${strokeSec}" font-size="11.5" font-weight="700">+Nyq ≈ +${posNyq} kHz</text>
      <rect x="245" y="${Math.min(104, baseY + 6).toFixed(1)}" width="130" height="22" rx="4" fill="${strokeMain}" fill-opacity="0.18" stroke="${strokeMain}" stroke-width="1"/>
      <text x="252" y="${(Math.min(104, baseY + 6) + 14).toFixed(1)}" fill="${strokeMain}" font-size="11.5" font-weight="700">−Nyq ≈ −${negNyq} kHz</text>
    `;
  }

  [cFreq, cCyc, cDep, cPrf, cBase].forEach(el => {
    if (el) el.addEventListener('input', () => {
      noteEl.textContent = '';
      updateLab();
    });
  });
})();
