// Disegna banner e icona dell'app per la TV: node immagini.cjs <file font Fredoka woff2>
const {chromium} = require("playwright"), fs = require("fs"), path = require("path"), res = path.join(__dirname, "../res");
const font = "data:font/woff2;base64," + fs.readFileSync(process.argv[2]).toString("base64");
const css = `@font-face{font-family:F;src:url(${font});font-weight:300 700}*{margin:0;box-sizing:border-box}
body{background:radial-gradient(75% 90% at 10% -5%,#2b2465 0%,rgba(43,36,101,0) 100%),radial-gradient(70% 90% at 95% 110%,#123a52 0%,rgba(18,58,82,0) 100%),#0b0d2b;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;width:100vw;height:100vh}
p{display:flex}i{border-radius:50%;margin:0 var(--m)}i:nth-child(1){background:#ffa41b}i:nth-child(2){background:#ff3d72}i:nth-child(3){background:#14d494}
i{width:var(--d);height:var(--d)}h1{font:600 50px/1 F;color:#fff6e5;letter-spacing:-.5px;margin-top:16px}b{font-weight:600;color:#ffa41b}`;
(async () => {
  const b = await chromium.launch();
  const fai = async (w, h, s, html, f) => { const p = await b.newPage({viewport:{width:w, height:h}, deviceScaleFactor:s}); await p.setContent(`<style>${css}</style>${html}`); await p.evaluate(() => document.fonts.load("600 50px F")); await p.screenshot({path:path.join(res, f)}); await p.close(); };
  const banner = '<p style="--d:30px;--m:5px"><i></i><i></i><i></i></p><h1>After<b>D</b>inner</h1>', icona = '<p style="--d:24px;--m:-1.5px"><i></i><i></i><i></i></p>';
  await fai(320, 180, 1, banner, "drawable-xhdpi/banner.png"); await fai(320, 180, 2, banner, "drawable-xxxhdpi/banner.png");
  await fai(96, 96, 1, icona, "mipmap-xhdpi/icona.png"); await fai(96, 96, 2, icona, "mipmap-xxxhdpi/icona.png");
  await b.close();
})();
