import React from "react";

export default function RecordRow({ rec, onEdit, onDelete }) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        width: "100%",
      }}
    >
      {/* LEFT */}
      <div style={{ maxWidth: "70%" }}>
        <div className="rec-title">{rec.description || "—"}</div>

        <div className="rec-meta">
          {rec.personName || "—"} •{" "}
          {rec.date ? new Date(rec.date).toLocaleString() : ""}
        </div>

        {rec.method === "bank" && (
          <div className="rec-meta">
            Bank: {rec.bankName} • {rec.bankNumber}
          </div>
        )}
        {rec.method === "upi" && (
          <div className="rec-meta">UPI: {rec.upiId}</div>
        )}
      </div>

      {/* RIGHT */}
      <div className="rec-right">
        <div
          className={`rec-amount ${
            rec.type === "credit" ? "credit" : "debit"
          }`}
        >
          {rec.amount}
        </div>

        <div className="actions">
          <button
            className="action-btn"
            onClick={() =>
              navigator.clipboard.writeText(JSON.stringify(rec))
            }
          >
            Copy
          </button>

          <button className="action-btn" onClick={() => onEdit(rec)}>
            Edit
          </button>

          <button
            className="action-btn delete"
            onClick={() => onDelete(rec.id)}
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}



// import React from "react";
//
// export default function RecordRow({ rec, onEdit, onDelete, minimal }) {
//   // minimal: when record wrapped by gradient container; we still show actions.
//   return (
//     <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',width:'100%'}}>
//       <div style={{maxWidth:'68%'}}>
//         <div className="rec-title" style={{fontWeight:800}}>{rec.description}</div>
//         <div className="rec-meta">{rec.personName || '—'} • {rec.date ? new Date(rec.date).toLocaleString() : ''}</div>
//         {rec.method === 'bank' && <div className="rec-meta">Bank: {rec.bankName || ''} • {rec.bankNumber || ''}</div>}
//         {rec.method === 'upi' && <div className="rec-meta">UPI: {rec.upiId || ''}</div>}
//       </div>
//
//       <div className="rec-right">
//         <div className={`rec-amount ${rec.type==='credit' ? 'credit' : 'debit'}`} style={{marginBottom:6, color: rec.type==='credit' ? 'var(--accent1)' : 'var(--danger)'}}>{rec.amount}</div>
//         <div className="actions">
//           <button className="action-btn" onClick={() => { navigator.clipboard && navigator.clipboard.writeText(JSON.stringify(rec)); }}>Copy</button>
//           <button className="action-btn" onClick={() => onEdit(rec)}>Edit</button>
//           <button className="action-btn delete" onClick={() => onDelete(rec.id)}>Delete</button>
//         </div>
//       </div>
//     </div>
//   );
// }
