UI.init();

function startGame() {
  window.GAME = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    backgroundColor: '#7ec850',
    pixelArt: true,
    scale: { mode: Phaser.Scale.RESIZE, width: '100%', height: '100%' },
    physics: { default: 'arcade', arcade: { debug: false } },
    scene: [WalkScene],
  });
}

// Phaser 텍스트는 만들 때 폰트가 정해지므로, Noto Sans가 로드된 뒤(최대 2.5초) 게임을 시작합니다.
const fontsReady = document.fonts
  ? Promise.all(['400 12px "Noto Sans"', '700 12px "Noto Sans KR"', '700 12px "Noto Sans JP"', '12px "Noto Color Emoji"']
      .map((f) => document.fonts.load(f, '가あA🎟').catch(() => null)))
  : Promise.resolve();
Promise.race([Promise.all([fontsReady, Api.init()]), new Promise((r) => setTimeout(r, 3000))]).then(startGame);

// 언어 전환 시 지도 라벨 갱신
document.getElementById('btnLang').addEventListener('click', () => {
  const s = window.GAME && GAME.scene.getScene('walk');
  if (s && s.spotUI) s.refreshLabels();
});
