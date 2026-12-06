// 배경 음악: 파일 없이 WebAudio로 만든 잔잔한 8마디 반복곡(오르골 같은 소리 + 부드러운 화음 + 긴 울림). 🔊 버튼(Store.sound)으로 켜고 끈다.
// 코드 진행 Cmaj7-Am7-Fmaj7-G6 ×2. 브라우저는 사용자가 한 번 누른 뒤에야 소리를 허용하므로 첫 터치에서 시작한다. 탭이 가려지면 멈춘다.
(function () {
  const BPM = 72, EIGHTH = 60 / BPM / 2, VOL = 0.13;
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  // 마디마다 root=낮은 음(미디 번호), arp=오르골 아르페지오 4음, pad=길게 깔리는 화음 3음, mel=4분음표 4칸 멜로디(0=쉼)
  const BARS = [
    { root: 36, arp: [60, 64, 67, 71], pad: [48, 55, 59], mel: [79, 0, 0, 76] },
    { root: 33, arp: [57, 60, 64, 67], pad: [45, 55, 60], mel: [72, 0, 76, 0] },
    { root: 41, arp: [60, 65, 69, 72], pad: [53, 57, 64], mel: [77, 0, 0, 76] },
    { root: 43, arp: [59, 62, 67, 69], pad: [50, 55, 59], mel: [74, 0, 0, 0] },
    { root: 36, arp: [60, 64, 67, 71], pad: [48, 55, 59], mel: [79, 0, 81, 0] },
    { root: 33, arp: [57, 60, 64, 67], pad: [45, 55, 60], mel: [84, 0, 79, 0] },
    { root: 41, arp: [60, 65, 69, 72], pad: [53, 57, 64], mel: [81, 0, 77, 0] },
    { root: 43, arp: [59, 62, 67, 69], pad: [50, 55, 59], mel: [79, 0, 74, 0] },
  ];
  const ARP = [0, 1, 2, 3, 2, 1, 2, 1];
  let ctx = null, master = null, timer = null, nextT = 0, step = 0, on = false;

  function tone(m, t, dur, vol, atk, harm) { // 부드러운 사인파(harm=오르골 같은 배음을 섞는 비율)
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = hz(m);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + atk); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
    if (harm) { const o2 = ctx.createOscillator(), g2 = ctx.createGain(); o2.type = 'sine'; o2.frequency.value = hz(m) * 3; g2.gain.setValueAtTime(0.0001, t); g2.gain.exponentialRampToValueAtTime(vol * harm, t + 0.004); g2.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.35); o2.connect(g2); g2.connect(master); o2.start(t); o2.stop(t + dur); }
  }
  function schedule() {
    while (nextT < ctx.currentTime + 0.5) {
      const bar = BARS[Math.floor(step / 8) % BARS.length], i = step % 8;
      tone(bar.arp[ARP[i]], nextT, 1.4, 0.13, 0.006, 0.5);
      if (i === 0) { tone(bar.root, nextT, 3.2, 0.3, 0.05, 0); bar.pad.forEach((m) => tone(m, nextT, 3.6, 0.05, 0.5, 0)); }
      if (i % 2 === 0 && bar.mel[i / 2]) tone(bar.mel[i / 2], nextT, 1.8, 0.2, 0.01, 0.35);
      nextT += EIGHTH; step++;
    }
  }
  function start() {
    if (on) return;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    if (!ctx) {
      ctx = new AC(); master = ctx.createGain(); master.gain.value = VOL;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3600;
      const dly = ctx.createDelay(0.8), fb = ctx.createGain(), wet = ctx.createGain(); dly.delayTime.value = 0.42; fb.gain.value = 0.42; wet.gain.value = 0.35;
      master.connect(lp); lp.connect(ctx.destination); lp.connect(dly); dly.connect(fb); fb.connect(dly); dly.connect(wet); wet.connect(ctx.destination);
    }
    on = true; ctx.resume(); nextT = ctx.currentTime + 0.1; step = 0;
    timer = setInterval(schedule, 150); schedule();
  }
  function stop() { on = false; clearInterval(timer); timer = null; if (ctx) ctx.suspend(); }
  function sync() { const want = !!Store.get().sound && !document.hidden; if (want) start(); else if (on) stop(); }

  window.BGM = { sync, state: () => (ctx ? ctx.state + (on ? '/on' : '/off') : 'none') };
  const firstTouch = () => { sync(); if (on) { removeEventListener('pointerdown', firstTouch); removeEventListener('keydown', firstTouch); } };
  addEventListener('pointerdown', firstTouch); addEventListener('keydown', firstTouch);
  document.addEventListener('visibilitychange', sync);
})();
