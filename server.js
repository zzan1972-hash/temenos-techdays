const http = require('http');
const https = require('https');

function fetch(url) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => resolve(data));
    }).on('error', reject);
  });
}

async function getWeather() {
  try {
    const data = await fetch('https://wttr.in/Chennai?format=j1');
    const json = JSON.parse(data);
    const current = json.current_condition[0];
    return {
      temp: current.temp_C,
      desc: current.weatherDesc[0].value,
      humidity: current.humidity,
      wind: current.windspeedKmph,
    };
  } catch {
    return { temp: 'N/A', desc: 'Unavailable', humidity: 'N/A', wind: 'N/A' };
  }
}

async function getSharePrice() {
  try {
    const data = await fetch('https://query1.finance.yahoo.com/v8/finance/chart/TEMN.SW?range=1d&interval=1d');
    const json = JSON.parse(data);
    const meta = json.chart.result[0].meta;
    return {
      price: meta.regularMarketPrice.toFixed(2),
      currency: meta.currency,
      previousClose: meta.chartPreviousClose.toFixed(2),
    };
  } catch {
    return { price: 'N/A', currency: 'CHF', previousClose: 'N/A' };
  }
}

const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Temenos TechDays 2026</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: 'Inter', sans-serif;
      background: #fff;
      color: #1a1a2e;
      min-height: 100vh;
    }

    /* Top nav bar */
    .navbar {
      background: #fff;
      padding: 16px 40px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid #e0e0e0;
      position: sticky;
      top: 0;
      z-index: 100;
    }
    .navbar .logo {
      font-size: 1.6rem;
      font-weight: 700;
      color: #0033a0;
      letter-spacing: -0.5px;
    }
    .navbar .logo span { color: #1a1a2e; }
    .nav-links { display: flex; gap: 28px; align-items: center; }
    .nav-links a {
      text-decoration: none;
      color: #1a1a2e;
      font-size: 0.9rem;
      font-weight: 500;
      transition: color 0.2s;
    }
    .nav-links a:hover { color: #0033a0; }

    /* Hero section */
    .hero {
      background: linear-gradient(135deg, #0033a0 0%, #001a5c 60%, #0d0d2b 100%);
      color: #fff;
      padding: 100px 40px 80px;
      text-align: center;
      position: relative;
      overflow: hidden;
    }
    .hero::before {
      content: '';
      position: absolute;
      top: -50%;
      left: -50%;
      width: 200%;
      height: 200%;
      background: radial-gradient(circle at 30% 50%, rgba(255,255,255,0.05) 0%, transparent 50%),
                  radial-gradient(circle at 70% 80%, rgba(0,100,255,0.1) 0%, transparent 40%);
      animation: float 20s ease-in-out infinite;
    }
    @keyframes float {
      0%, 100% { transform: translateY(0) rotate(0deg); }
      50% { transform: translateY(-20px) rotate(2deg); }
    }
    .hero-content { position: relative; z-index: 1; max-width: 800px; margin: 0 auto; }
    .hero h1 {
      font-size: 3.2rem;
      font-weight: 700;
      margin-bottom: 16px;
      letter-spacing: -1px;
    }
    .hero .subtitle {
      font-size: 1.25rem;
      font-weight: 300;
      opacity: 0.9;
      margin-bottom: 12px;
    }
    .hero .date-badge {
      display: inline-block;
      background: rgba(255,255,255,0.15);
      backdrop-filter: blur(10px);
      padding: 10px 24px;
      border-radius: 50px;
      font-size: 0.95rem;
      font-weight: 500;
      margin-bottom: 40px;
      border: 1px solid rgba(255,255,255,0.2);
    }

    /* Info button */
    .info-btn {
      background: #fff;
      color: #0033a0;
      border: none;
      padding: 16px 48px;
      font-size: 1.1rem;
      font-weight: 600;
      border-radius: 8px;
      cursor: pointer;
      transition: all 0.3s;
      font-family: 'Inter', sans-serif;
      box-shadow: 0 4px 20px rgba(0,0,0,0.2);
    }
    .info-btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 30px rgba(0,0,0,0.3);
      background: #f0f4ff;
    }
    .info-btn:active { transform: translateY(0); }
    .info-btn.loading { opacity: 0.7; cursor: wait; }

    /* Info panel */
    .info-panel {
      max-width: 900px;
      margin: 0 auto;
      padding: 0 40px;
      transition: all 0.5s ease;
    }
    .info-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 20px;
      margin-top: 40px;
    }
    .info-card {
      background: #fff;
      border: 1px solid #e8ecf4;
      border-radius: 12px;
      padding: 28px 24px;
      text-align: center;
      transition: all 0.3s;
      box-shadow: 0 2px 12px rgba(0,0,0,0.04);
    }
    .info-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 30px rgba(0,51,160,0.1);
      border-color: #0033a0;
    }
    .info-card .icon { font-size: 2rem; margin-bottom: 12px; }
    .info-card .label {
      font-size: 0.75rem;
      text-transform: uppercase;
      letter-spacing: 1.5px;
      color: #888;
      font-weight: 600;
      margin-bottom: 8px;
    }
    .info-card .value {
      font-size: 1.5rem;
      font-weight: 700;
      color: #1a1a2e;
    }
    .info-card .detail {
      font-size: 0.85rem;
      color: #666;
      margin-top: 6px;
    }

    /* Features section */
    .features {
      padding: 60px 40px;
      max-width: 900px;
      margin: 0 auto;
    }
    .features h2 {
      text-align: center;
      font-size: 1.8rem;
      margin-bottom: 40px;
      color: #1a1a2e;
    }
    .feature-list {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 24px;
    }
    .feature-item {
      padding: 24px;
      border-radius: 10px;
      background: #f8f9fc;
      text-align: center;
    }
    .feature-item .feat-icon { font-size: 1.8rem; margin-bottom: 10px; }
    .feature-item h3 { font-size: 1rem; margin-bottom: 6px; color: #0033a0; }
    .feature-item p { font-size: 0.85rem; color: #666; line-height: 1.5; }

    /* Footer */
    .footer {
      background: #0d0d2b;
      color: rgba(255,255,255,0.6);
      text-align: center;
      padding: 30px 40px;
      font-size: 0.85rem;
    }
    .footer a { color: #4d8bff; text-decoration: none; }

    .hidden { display: none; }
  </style>
</head>
<body>

  <nav class="navbar">
    <div class="logo">TEMENOS <span>TechDays</span></div>
    <div class="nav-links">
      <a href="#">Home</a>
      <a href="#">Agenda</a>
      <a href="#">Speakers</a>
      <a href="#">Contact</a>
    </div>
  </nav>

  <section class="hero">
    <div class="hero-content">
      <div class="date-badge">Chennai 2026</div>
      <h1>Temenos TechDays 2026</h1>
      <p class="subtitle">Transforming Banking Through Technology & Innovation</p>
      <br><br>
      <button class="info-btn" onclick="fetchInfo()">Info</button>
    </div>
  </section>

  <section class="info-panel">
    <div id="info-grid" class="info-grid hidden"></div>
  </section>

  <section class="features">
    <h2>What to Expect</h2>
    <div class="feature-list">
      <div class="feature-item">
        <div class="feat-icon">&#9729;</div>
        <h3>Cloud Banking</h3>
        <p>Explore the future of cloud-native banking platforms</p>
      </div>
      <div class="feature-item">
        <div class="feat-icon">&#10047;</div>
        <h3>AI & Data</h3>
        <p>Harness AI-driven insights for smarter financial services</p>
      </div>
      <div class="feature-item">
        <div class="feat-icon">&#9889;</div>
        <h3>Innovation Labs</h3>
        <p>Hands-on sessions with cutting-edge fintech solutions</p>
      </div>
    </div>
  </section>

  <footer class="footer">
    &copy; 2026 Temenos TechDays &mdash; Powered by <a href="https://www.temenos.com" target="_blank">Temenos</a>
  </footer>

  <script>
    async function fetchInfo() {
      const btn = document.querySelector('.info-btn');
      btn.classList.add('loading');
      btn.textContent = 'Loading...';

      try {
        const res = await fetch('/api/info');
        const data = await res.json();
        const grid = document.getElementById('info-grid');

        grid.innerHTML = \`
          <div class="info-card">
            <div class="icon">&#128197;</div>
            <div class="label">Today's Date</div>
            <div class="value">\${data.date}</div>
            <div class="detail">\${data.day}</div>
          </div>
          <div class="info-card">
            <div class="icon">&#9748;</div>
            <div class="label">Weather in Chennai</div>
            <div class="value">\${data.weather.temp}&deg;C</div>
            <div class="detail">\${data.weather.desc} &middot; Humidity \${data.weather.humidity}%</div>
          </div>
          <div class="info-card">
            <div class="icon">&#128336;</div>
            <div class="label">Time in Chennai</div>
            <div class="value">\${data.chennaiTime}</div>
            <div class="detail">IST (UTC+5:30)</div>
          </div>
          <div class="info-card">
            <div class="icon">&#128200;</div>
            <div class="label">Temenos Share Price</div>
            <div class="value">\${data.share.currency} \${data.share.price}</div>
            <div class="detail">Prev Close: \${data.share.previousClose}</div>
          </div>
        \`;

        grid.classList.remove('hidden');
      } catch (err) {
        console.error(err);
      }

      btn.textContent = 'Info';
      btn.classList.remove('loading');
    }
  </script>

</body>
</html>`;

const server = http.createServer(async (req, res) => {
  if (req.url === '/api/info') {
    const now = new Date();
    const chennaiTime = now.toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
    const dateStr = now.toLocaleDateString('en-GB', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'long', year: 'numeric' });
    const dayStr = now.toLocaleDateString('en-GB', { timeZone: 'Asia/Kolkata', weekday: 'long' });

    const [weather, share] = await Promise.all([getWeather(), getSharePrice()]);

    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      date: dateStr,
      day: dayStr,
      chennaiTime,
      weather,
      share,
    }));
  } else {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(html);
  }
});

server.listen(5698, () => {
  console.log('Temenos TechDays 2026 running at http://localhost:5698');
});
