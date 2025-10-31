// server.js
const mjml = require("mjml");
const express = require("express");
const cors = require("cors");
const db = require("./database");
const fetch = require("node-fetch");

const app = express();
app.use(cors());
app.use(express.json());

// MJML builder
function buildMjml({
  theme = "professional",
  title = "Your Subject",
  preheader = "This is the preview text that appears next to the subject",
  body = "Write your message here…",
  ctaText = "View Details",
  ctaUrl = "https://example.com",
  brandColor = "#0a66c2",
  backgroundColor = "#f6f7fb",
  fontFamily = "Arial",
} = {}) {
  const headerBg =
    theme === "gradient"
      ? "linear-gradient(135deg, #7c3aed, #2563eb)"
      : theme === "minimal"
      ? "#ffffff"
      : "#0a2540";
  const headerTextColor = theme === "minimal" ? "#111111" : "#ffffff";
  const textColor = "#333333";

  return `
  <mjml>
    <mj-head>
      <mj-attributes>
        <mj-all font-family="${fontFamily}, Helvetica, Arial, sans-serif"></mj-all>
        <mj-text font-size="16px" color="${textColor}" line-height="1.6"></mj-text>
        <mj-section padding="0px"></mj-section>
      </mj-attributes>
      <mj-preview>${preheader}</mj-preview>
      <mj-style inline="inline">
        .btn a { text-decoration:none !important; }
      </mj-style>
    </mj-head>

    <mj-body background-color="${backgroundColor}">
      <mj-section background-color="${headerBg}" padding="24px 0">
        <mj-column>
          <mj-text align="center" color="${headerTextColor}" font-size="22px" font-weight="700">
            ${title}
          </mj-text>
          ${
            theme === "gradient"
              ? `<mj-text align="center" color="#ffffff" font-size="13px">${preheader}</mj-text>`
              : ``
          }
        </mj-column>
      </mj-section>

      <mj-section background-color="#ffffff" padding="24px 0">
        <mj-column width="600px">
          <mj-text padding="24px" font-size="16px">
            ${body.replace(/\n/g, "<br/>")}
          </mj-text>
          <mj-button padding="0 24px 24px" background-color="${brandColor}" color="#ffffff" border-radius="8px" href="${ctaUrl}" css-class="btn">
            ${ctaText}
          </mj-button>
          <mj-divider border-color="#e5e7eb" padding="0 24px 24px" />
          <mj-text padding="0 24px 24px" font-size="12px" color="#6b7280">
            You’re receiving this email because you signed up for updates. <br/>
            © ${new Date().getFullYear()} Your Company
          </mj-text>
        </mj-column>
      </mj-section>
    </mj-body>
  </mjml>
  `;
}

// Template CRUD routes
app.post("/save-template", (req, res) => {
  const { user_id, title, body } = req.body;
  const query = `INSERT INTO templates (user_id, title, body) VALUES (?, ?, ?)`;
  db.run(query, [user_id, title, body], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true, template_id: this.lastID });
  });
});
app.get("/templates", (req, res) => {
  db.all("SELECT * FROM templates ORDER BY id DESC", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});
app.put("/update-template/:id", (req, res) => {
  const { id } = req.params;
  const { title, body } = req.body;
  const query = `UPDATE templates SET title = ?, body = ? WHERE id = ?`;
  db.run(query, [title, body, id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});
app.delete("/delete-template/:id", (req, res) => {
  const { id } = req.params;
  const query = `DELETE FROM templates WHERE id = ?`;
  db.run(query, [id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true, deleted_id: id });
  });
});
app.get("/search/:title", (req, res) => {
  const { title } = req.params;
  const query = `SELECT * FROM templates WHERE title LIKE ?`;
  db.all(query, [`%${title}%`], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post("/render-email", (req, res) => {
  try {
    const mjmlString = buildMjml(req.body || {});
    const { html, errors } = mjml(mjmlString, { minify: true });
    if (errors && errors.length) console.warn("MJML errors:", errors);
    res.json({ html });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Failed to render email" });
  }
});

// AI route
app.post("/generate-ai", async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt) return res.status(400).json({ error: "Prompt is required" });
    const aiRes = await fetch("http://127.0.0.1:5001/generate-template", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt }),
    });
    const data = await aiRes.json();
    res.json({ aiText: data.generated_text });
  } catch (err) {
    console.error("AI model error:", err);
    res.status(500).json({ error: "Failed to connect to AI model" });
  }
});

// Test route
app.get("/", (req, res) => {
  res.send("✅ Backend (Node + AI) is running!");
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
