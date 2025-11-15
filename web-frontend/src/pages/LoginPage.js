import React, { useState } from "react";
import backend from "../api/backend";

export default function LoginPage({ onSignedIn }) {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!email || !password) return alert("Please enter email and password");
    setLoading(true);

    try {
      const url = mode === "login" ? "/login" : "/register";
      const res = await backend.post(url, { email, password });

      if (mode === "register") {
        alert("Registered. Please login.");
        setMode("login");
      } else {
        if (res.data.status === "ok") {

          // store session
          localStorage.setItem(
            "session",
            JSON.stringify({ email: res.data.email || email })
          );

          onSignedIn?.(res.data.email || email);

          // ⭐ REDIRECT FIX ⭐
          window.location.href = "/home";
          return;
        } else {
          alert(res.data.error || "Login failed");
        }
      }
    } catch (e) {
      console.error(e);
      alert(e?.response?.data?.error || "Request failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 520, margin: "80px auto" }}>
      <div
        style={{
          background:
            "linear-gradient(180deg, rgba(255,255,255,0.02), rgba(255,255,255,0.01))",
          padding: 22,
          borderRadius: 12,
          border: "1px solid rgba(255,255,255,0.03)"
        }}
      >
        <h2 style={{ color: "var(--accent1)", margin: 0 }}>Jama-Kharch</h2>
        <p style={{ color: "var(--muted)" }}>
          Local-first ledger — register or login
        </p>

        <label className="label">Email</label>
        <input
          className="input"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <label className="label">Password</label>
        <input
          type="password"
          className="input"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
          <button className="save-btn" onClick={submit} disabled={loading}>
            {loading
              ? "Please wait..."
              : mode === "login"
              ? "Login"
              : "Register"}
          </button>

          <button
            className="action-btn"
            style={{ padding: "10px 12px" }}
            onClick={() =>
              setMode(mode === "login" ? "register" : "login")
            }
          >
            {mode === "login" ? "Create account" : "Back to login"}
          </button>
        </div>
      </div>
    </div>
  );
}

//import React, { useState } from "react";
//import backend from "../api/backend";
//
//export default function LoginPage({ onSignedIn }) {
//  const [mode, setMode] = useState("login");
//  const [email, setEmail] = useState("");
//  const [password, setPassword] = useState("");
//  const [loading, setLoading] = useState(false);
//
//  const submit = async () => {
//    if (!email || !password) return alert("Please enter email and password");
//    setLoading(true);
//    try {
//      const url = mode === "login" ? "/login" : "/register";
//      const res = await backend.post(url, { email, password });
//      if (mode === "register") {
//        alert("Registered. Please login.");
//        setMode("login");
//      } else {
//        if (res.data.status === "ok") {
//          localStorage.setItem("session", JSON.stringify({ email: res.data.email || email }));
//          onSignedIn?.(res.data.email || email);
//        } else {
//          alert(res.data.error || "Login failed");
//        }
//      }
//    } catch (e) {
//      console.error(e);
//      alert(e?.response?.data?.error || "Request failed");
//    } finally { setLoading(false); }
//  };
//
//  return (
//    <div style={{maxWidth:520, margin:"80px auto"}}>
//      <div style={{background:"linear-gradient(180deg, rgba(255,255,255,0.02), rgba(255,255,255,0.01))",padding:22,borderRadius:12,border:"1px solid rgba(255,255,255,0.03)"}}>
//        <h2 style={{color:"var(--accent1)",margin:0}}>Jama-Kharch</h2>
//        <p style={{color:"var(--muted)"}}>Local-first ledger — register or login</p>
//
//        <label className="label">Email</label>
//        <input className="input" value={email} onChange={e=>setEmail(e.target.value)} />
//
//        <label className="label">Password</label>
//        <input type="password" className="input" value={password} onChange={e=>setPassword(e.target.value)} />
//
//        <div style={{display:'flex',gap:8, marginTop:12}}>
//          <button className="save-btn" onClick={submit} disabled={loading}>{loading ? "Please wait..." : mode === "login" ? "Login" : "Register"}</button>
//          <button className="action-btn" style={{padding:'10px 12px'}} onClick={() => setMode(mode==="login"?"register":"login")}>
//            {mode==="login"?"Create account":"Back to login"}
//          </button>
//        </div>
//      </div>
//    </div>
//  );
//}
