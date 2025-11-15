import React, { useState } from "react";
import backend from "../api/backend";
import { downloadCSV, downloadJSON } from "../utils/exportUtils";

export default function Header({ session, onSignOut }){
  const [open, setOpen] = useState(false);

  const handleExport = async (type) => {
    if (!session?.email) return alert("Login required");
    try {
      const res = await backend.post("/sync", { email: session.email });
      const records = res.data.records || [];
      if (type==='csv') downloadCSV(`report-${session.email}.csv`, records);
      else downloadJSON(`jama-kharch-${session.email}.json`, { email: session.email, records });
    } catch (e) {
      console.error(e);
      alert("Export failed");
    }
    setOpen(false);
  };

  const sendReport = async () => {
    const to = prompt("Send report to (email):");
    if (!to || !session?.email) return;
    try {
      await backend.post("/report", { email: session.email, toEmail: to });
      alert("Report sent (if backend configured)");
    } catch (e) { console.error(e); alert("Send failed"); }
    setOpen(false);
  };

  return (
    <div className="header">
      <div className="brand">
        <div className="logo">JK</div>
        <div>
          <div className="title">Jama-Kharch</div>
          <div className="sub">Local-first personal ledger</div>
        </div>
      </div>

      <div style={{display:'flex',alignItems:'center',gap:12}}>
        <div className="profile-wrap">
          <button className="profile-btn" onClick={() => { setOpen(v=>!v); window.dispatchEvent(new Event('closeOverlays')); }}>
            {session?.email ? session.email.split('@')[0] : 'Profile'}
          </button>

          {open && (
            <div className="profile-dropdown" role="menu">
              <div style={{paddingBottom:8,borderBottom:'1px solid rgba(255,255,255,0.02)',marginBottom:8}}>
                <div style={{fontWeight:800,color:"var(--accent1)"}}>{session?.email ? session.email.split('@')[0] : 'Guest'}</div>
                <div style={{fontSize:12,color:"var(--muted)"}}>{session?.email || ''}</div>
              </div>

              <button onClick={() => handleExport('csv')}>Download CSV</button>
              <button onClick={() => handleExport('json')}>Download JSON</button>
              <button onClick={sendReport}>Send report</button>
              <button onClick={() => { alert('Save to Google Drive coming soon'); }}>Save to Drive</button>
              <button onClick={() => { setOpen(false); onSignOut?.(); }}>Sign out</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
