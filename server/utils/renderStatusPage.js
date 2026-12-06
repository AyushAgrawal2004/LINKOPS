/**
 * Renders a clean Nothing-inspired dot-matrix HTML status page for 404 or inactive short links.
 */
const renderStatusPage = ({ statusCode, badge, title, description, clientUrl }) => {
  const safeClientUrl = clientUrl || 'http://localhost:5173';
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${statusCode} — ${title} | LinkOps</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Doto:wght@600;700&family=Space+Mono:wght@400;700&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background-color: #08090D;
      background-image: radial-gradient(rgba(219, 224, 235, 0.14) 1px, transparent 1px);
      background-size: 16px 16px;
      color: #DBE0EB;
      font-family: "Space Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
      padding: 24px;
    }
    .card {
      max-width: 460px;
      width: 100%;
      background: rgba(8, 10, 13, 0.94);
      border: 1px solid rgba(219, 224, 235, 0.18);
      border-radius: 20px;
      padding: 40px 32px;
      text-align: center;
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.65);
    }
    .brand {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      font-family: "Doto", "Space Mono", monospace;
      font-weight: 700;
      font-size: 20px;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #DBE0EB;
      margin-bottom: 24px;
    }
    .brand-dot {
      width: 8px;
      height: 8px;
      border-radius: 9999px;
      background: #D71921;
    }
    .badge {
      display: inline-block;
      padding: 5px 14px;
      border-radius: 9999px;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      background: rgba(219, 224, 235, 0.08);
      color: #DBE0EB;
      border: 1px solid rgba(219, 224, 235, 0.22);
      margin-bottom: 18px;
    }
    h1 {
      font-family: "Doto", "Space Mono", monospace;
      font-size: 26px;
      font-weight: 700;
      letter-spacing: 0.02em;
      margin-bottom: 12px;
      color: #DBE0EB;
    }
    p {
      font-size: 13px;
      line-height: 1.7;
      color: rgba(219, 224, 235, 0.68);
      margin-bottom: 28px;
    }
    .btn {
      display: inline-block;
      padding: 11px 24px;
      background: #DBE0EB;
      color: #08090D;
      text-decoration: none;
      border-radius: 9999px;
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      transition: opacity 0.15s ease;
    }
    .btn:hover { opacity: 0.88; }
  </style>
</head>
<body>
  <main class="card">
    <div class="brand">
      <span class="brand-dot"></span>
      <span>LINKOPS</span>
    </div>
    <div><span class="badge">${badge}</span></div>
    <h1>${title}</h1>
    <p>${description}</p>
    <a class="btn" href="${safeClientUrl}">Return to LinkOps</a>
  </main>
</body>
</html>`;
};

module.exports = renderStatusPage;
