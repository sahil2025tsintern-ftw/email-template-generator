import "./Auth.css";
import React, { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Link,
  Navigate,
  useNavigate,
} from "react-router-dom";
import { auth } from "./firebase";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";

const API = "http://localhost:5000";

// 🧱 Utility function to render mock client skins
function makeClientFrame(client, innerHtml) {
  const chrome = {
    gmailTop: `
      <div style="background:#f6f7f8;border-bottom:1px solid #e5e7eb;padding:10px 16px;font:500 14px system-ui;">
        <span style="background:#ea4335;color:#fff;border-radius:4px;padding:3px 6px;margin-right:8px;">G</span>
        Gmail • Inbox
      </div>`,
    outlookTop: `
      <div style="background:#0078d4;color:#fff;padding:10px 16px;font:500 14px Segoe UI, Arial;">
        Outlook • Message
      </div>`,
    appleTop: `
      <div style="background:#f2f2f2;padding:8px 16px;font:500 14px -apple-system, BlinkMacSystemFont, Arial;">
         Mail • Message
      </div>`,
  };

  const top =
    client === "outlook"
      ? chrome.outlookTop
      : client === "apple"
      ? chrome.appleTop
      : chrome.gmailTop;

  return `
  <html>
    <head><meta charset="utf-8" /></head>
    <body style="margin:0;background:#eef1f5;">
      ${top}
      <div style="max-width:720px;margin:24px auto;background:#fff;border:1px solid #e5e7eb;border-radius:8px;overflow:hidden;box-shadow:0 6px 24px rgba(0,0,0,0.06);">
        ${innerHtml}
      </div>
    </body>
  </html>`;
}

// 🔒 Admin Registration
function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      await createUserWithEmailAndPassword(auth, email, password);
      setMessage("✅ Admin registered successfully!");
    } catch (error) {
      setMessage("❌ " + error.message);
    }
  };

  return (
    <div className="auth-container">
      <h2>Admin Registration</h2>
      <form onSubmit={handleRegister}>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button type="submit">Register</button>
      </form>
      <p>{message}</p>
      <Link to="/login">Already registered? Login</Link>
    </div>
  );
}

// 🔐 Login
function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      await signInWithEmailAndPassword(auth, email, password);
      setMessage("✅ Login successful!");
      onLogin(true);

      // Redirect to home (EmailGenerator)
      setTimeout(() => {
        navigate("/");
      }, 1000);
    } catch (error) {
      setMessage("❌ " + error.message);
    }
  };

  return (
    <div className="auth-container">
      <h2>Admin Login</h2>
      <form onSubmit={handleLogin}>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button type="submit">Login</button>
      </form>
      <p>{message}</p>
      <Link to="/register">New here? Register</Link>
    </div>
  );
}

// ✉️ Email Generator
function EmailGenerator({ onLogout }) {
  const [templates, setTemplates] = useState([]);
  const [userId, setUserId] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [preheader, setPreheader] = useState("Short preview line.");
  const [ctaText, setCtaText] = useState("View Details");
  const [ctaUrl, setCtaUrl] = useState("https://example.com");
  const [brandColor, setBrandColor] = useState("#0a66c2");
  const [backgroundColor, setBackgroundColor] = useState("#f6f7fb");
  const [fontFamily, setFontFamily] = useState("Arial");
  const [theme, setTheme] = useState("professional");
  const [clientSkin, setClientSkin] = useState("gmail");
  const [previewHtml, setPreviewHtml] = useState("");

  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    try {
      const res = await axios.get(`${API}/templates`);
      setTemplates(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!userId || !title || !body)
      return alert("Please fill User ID, Title and Body");

    try {
      if (editingId) {
        await axios.put(`${API}/update-template/${editingId}`, { title, body });
        setEditingId(null);
      } else {
        await axios.post(`${API}/save-template`, { user_id: userId, title, body });
      }
      setUserId("");
      setTitle("");
      setBody("");
      fetchTemplates();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this template?")) return;
    await axios.delete(`${API}/delete-template/${id}`);
    fetchTemplates();
  };

  const handleEdit = (t) => {
    setUserId(t.user_id);
    setTitle(t.title);
    setBody(t.body);
    setEditingId(t.id);
  };

  const renderPreview = async () => {
    const res = await axios.post(`${API}/render-email`, {
      theme,
      title,
      preheader,
      body,
      ctaText,
      ctaUrl,
      brandColor,
      backgroundColor,
      fontFamily,
    });
    const html = makeClientFrame(clientSkin, res.data.html);
    setPreviewHtml(html);
  };

  return (
    <div className="shell">
      <header className="topbar">
        <h1>📧 Email Template Generator</h1>
        <button onClick={onLogout} style={{ marginLeft: "auto" }}>
          Logout
        </button>
      </header>

      <div className="grid">
        <div className="left">
          <section className="card">
            <h2>✍️ Content</h2>
            <form onSubmit={handleSubmit} className="form">
              <div className="row">
                <label>User ID</label>
                <input
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  placeholder="e.g. sahil123"
                />
              </div>
              <div className="row">
                <label>Subject / Title</label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Welcome!"
                />
              </div>
              <div className="row">
                <label>Body</label>
                <textarea
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  rows={6}
                  placeholder="Write your email body..."
                />
              </div>
              <button type="submit">
                {editingId ? "Update Template" : "Save Template"}
              </button>
            </form>
          </section>

          <section className="card">
            <h2>🎨 Designer</h2>
            <div className="form">
              <div className="row">
                <label>Preheader</label>
                <input
                  value={preheader}
                  onChange={(e) => setPreheader(e.target.value)}
                />
              </div>
              <div className="row two">
                <div>
                  <label>CTA Text</label>
                  <input
                    value={ctaText}
                    onChange={(e) => setCtaText(e.target.value)}
                  />
                </div>
                <div>
                  <label>CTA URL</label>
                  <input
                    value={ctaUrl}
                    onChange={(e) => setCtaUrl(e.target.value)}
                  />
                </div>
              </div>
              <div className="row two">
                <div>
                  <label>Brand Color</label>
                  <input
                    type="color"
                    value={brandColor}
                    onChange={(e) => setBrandColor(e.target.value)}
                  />
                </div>
                <div>
                  <label>Background</label>
                  <input
                    type="color"
                    value={backgroundColor}
                    onChange={(e) => setBackgroundColor(e.target.value)}
                  />
                </div>
              </div>
              <div className="row two">
                <div>
                  <label>Font</label>
                  <select
                    value={fontFamily}
                    onChange={(e) => setFontFamily(e.target.value)}
                  >
                    <option>Arial</option>
                    <option>Helvetica</option>
                    <option>Verdana</option>
                    <option>Georgia</option>
                  </select>
                </div>
                <div>
                  <label>Theme</label>
                  <select
                    value={theme}
                    onChange={(e) => setTheme(e.target.value)}
                  >
                    <option value="professional">Professional</option>
                    <option value="gradient">Gradient</option>
                    <option value="minimal">Minimal</option>
                  </select>
                </div>
              </div>
              <div className="row two">
                <div>
                  <label>Preview Client</label>
                  <select
                    value={clientSkin}
                    onChange={(e) => setClientSkin(e.target.value)}
                  >
                    <option value="gmail">Gmail</option>
                    <option value="outlook">Outlook</option>
                    <option value="apple">Apple Mail</option>
                  </select>
                </div>
                <div>
                  <button type="button" onClick={renderPreview}>
                    Render Preview
                  </button>
                </div>
              </div>
            </div>
          </section>
        </div>

        <div className="right">
          <section className="card">
            <h2>🔍 Live Preview</h2>
            {previewHtml ? (
              <iframe
                title="preview"
                style={{ width: "100%", height: "700px", border: "1px solid #ccc" }}
                srcDoc={previewHtml}
              />
            ) : (
              <div className="placeholder">
                Click “Render Preview” to see your design
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

// 🚀 Main App Router
function App() {
  const [loggedIn, setLoggedIn] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setLoggedIn(!!user);
    });
    return unsubscribe;
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    setLoggedIn(false);
  };

  if (loggedIn === null) {
    return (
      <div style={{ textAlign: "center", marginTop: "50px" }}>
        ⏳ Checking login...
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login onLogin={setLoggedIn} />} />
        <Route
          path="/"
          element={
            loggedIn ? (
              <EmailGenerator onLogout={handleLogout} />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
      </Routes>
    </Router>
  );
}

export default App;
