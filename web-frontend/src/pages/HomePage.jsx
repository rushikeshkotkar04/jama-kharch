import React, { useEffect, useState, useRef } from "react";
import backend from "../api/backend";
import RecordForm from "../components/RecordForm";
import RecordRow from "../components/RecordRow";
import { downloadJSON, downloadCSV } from "../utils/exportUtils";
import calculateTotals from "../utils/calculateTotals";

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export default function HomePage() {
  const session = JSON.parse(localStorage.getItem("session") || "null");
  const email = session?.email;

  const [allRecords, setAllRecords] = useState([]);
  const [displayRecords, setDisplayRecords] = useState([]);
  const [date, setDate] = useState(todayISO());
  const [query, setQuery] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const mountedRef = useRef(true);

  /* LOAD RECORDS */
  useEffect(() => {
    mountedRef.current = true;
    load();

    const closeHandler = () => {
      setFormOpen(false);
      setEditing(null);
    };
    window.addEventListener("closeOverlays", closeHandler);

    return () => {
      mountedRef.current = false;
      window.removeEventListener("closeOverlays", closeHandler);
    };
  }, []);

  /* FILTER RECORDS */
  useEffect(() => {
    applyFilter();
  }, [allRecords, date, query]);

  async function load() {
    if (!email) return (window.location.href = "/");

    try {
      const res = await backend.post("/sync", { email });
      const recs = res.data.records || [];

      const normalized = recs.map((r) => ({
        ...r,
        date:
          r.date && r.date.length === 10
            ? r.date + "T00:00:00.000Z"
            : r.date,
      }));

      if (mountedRef.current) setAllRecords(normalized);
    } catch (e) {
      console.error(e);
      alert("Load failed");
    }
  }

  /* APPLY SEARCH + DATE FILTER */
  function applyFilter() {
    const q = query.toLowerCase().trim();
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);
    const end = new Date(date);
    end.setHours(23, 59, 59, 999);

    const out = allRecords
      .filter((r) => {
        const d = r.date ? new Date(r.date) : null;
        if (d && (d < start || d > end)) return false;

        if (q) {
          const text = (
            (r.description || "") +
            " " +
            (r.personName || "")
          ).toLowerCase();
          if (!text.includes(q)) return false;
        }

        return true;
      })
      .sort((a, b) => new Date(b.date) - new Date(a.date));

    setDisplayRecords(out);
  }

  /* SAVE */
  async function saveAll(newAll) {
    setAllRecords(newAll);
    try {
      await backend.post("/save", { email, records: newAll });
    } catch (e) {
      console.error(e);
      alert("Save failed");
    }
  }

  function openAdd() {
    window.dispatchEvent(new Event("closeOverlays"));
    setEditing(null);
    setFormOpen(true);
  }

  function openEdit(rec) {
    window.dispatchEvent(new Event("closeOverlays"));
    setEditing(rec);
    setFormOpen(true);
  }

  function prevDay() {
    const d = new Date(date);
    d.setDate(d.getDate() - 1);
    setDate(d.toISOString().slice(0, 10));
  }
  function nextDay() {
    const d = new Date(date);
    d.setDate(d.getDate() + 1);
    setDate(d.toISOString().slice(0, 10));
  }
  function goToday() {
    setDate(todayISO());
  }

  function addRecord(rec) {
    const r = {
      ...rec,
      date:
        rec.date && rec.date.length === 10
          ? rec.date + "T00:00:00.000Z"
          : rec.date,
    };
    saveAll([r, ...allRecords]);
    setFormOpen(false);
  }

  function editRecord(rec) {
    const r = {
      ...rec,
      date:
        rec.date && rec.date.length === 10
          ? rec.date + "T00:00:00.000Z"
          : rec.date,
    };

    const updated = allRecords.map((x) => (x.id === r.id ? r : x));
    saveAll(updated);
    setFormOpen(false);
    setEditing(null);
  }

  function deleteRecord(id) {
    if (!window.confirm("Delete this record?")) return;
    const updated = allRecords.filter((r) => r.id !== id);
    saveAll(updated);
  }

  const totals = calculateTotals(displayRecords);

  return (
    <div style={{ padding: "120px 12px 140px" }}>
      {/* FILTER BAR */}
      <div className="filter-bar">
        <div className="controls">
          <button className="arrow-btn" onClick={prevDay}>◀</button>
          <div className="date-box">{new Date(date).toDateString()}</div>
          <button className="arrow-btn" onClick={goToday}>Today</button>
          <button className="arrow-btn" onClick={nextDay}>▶</button>

          <input
            className="search"
            placeholder="Search name or description..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div style={{ display: "flex", gap: 8 }}>
          <button
            className="action-btn"
            onClick={() => downloadCSV(`report-${email}.csv`, allRecords)}
          >
            Export CSV
          </button>

          <button
            className="action-btn"
            onClick={() =>
              downloadJSON(`jama-kharch-${email}.json`, {
                email,
                records: allRecords,
              })
            }
          >
            Export JSON
          </button>

          <button className="save-btn" onClick={openAdd}>
            Add Record
          </button>
        </div>
      </div>

      {/* CREDIT / DEBIT COLUMNS */}
      <div className="records-container">
        <div className="glass-col">
          <div className="col-header">
            <div>
              <div className="col-title">Credits</div>
              <div className="col-sub">Left column — credits</div>
            </div>
          </div>

          {displayRecords
            .filter((r) => r.type === "credit")
            .map((r) => (
              <div key={r.id} className="record-card record-credit">
                <RecordRow
                  rec={r}
                  onEdit={openEdit}
                  onDelete={deleteRecord}
                  minimal
                />
              </div>
            ))}
        </div>

        <div className="glass-col">
          <div className="col-header">
            <div>
              <div className="col-title">Debits</div>
              <div className="col-sub">Right column — debits</div>
            </div>
          </div>

          {displayRecords
            .filter((r) => r.type === "debit")
            .map((r) => (
              <div key={r.id} className="record-card record-debit">
                <RecordRow
                  rec={r}
                  onEdit={openEdit}
                  onDelete={deleteRecord}
                  minimal
                />
              </div>
            ))}
        </div>
      </div>

      {/* TOTAL BAR */}
      <div className="total-bar">
        <div className="total-block">
          <div className="total-title">Credit</div>
          <div className="total-value" style={{ color: "var(--accent1)" }}>
            {totals.credit}
          </div>
        </div>

        <div className="total-block">
          <div className="total-title">Debit</div>
          <div className="total-value" style={{ color: "var(--danger)" }}>
            {totals.debit}
          </div>
        </div>

        <div className="total-block">
          <div className="total-title">Net</div>
          <div
            className="total-value"
            style={{
              color: totals.balance >= 0
                ? "var(--accent2)"
                : "var(--danger)",
            }}
          >
            {totals.balance}
          </div>
        </div>
      </div>

      {/* MODAL */}
      {formOpen && (
        <RecordForm
          open={formOpen}
          initial={
            editing
              ? { ...editing, date: editing.date.slice(0, 10) }
              : { date }
          }
          onClose={() => {
            setFormOpen(false);
            setEditing(null);
          }}
          onSave={(rec) => {
            editing ? editRecord(rec) : addRecord(rec);
          }}
        />
      )}
    </div>
  );
}


// import React, { useEffect, useState, useRef } from "react";
// import backend from "../api/backend";
// import RecordForm from "../components/RecordForm";
// import RecordRow from "../components/RecordRow";
// import { downloadJSON, downloadCSV } from "../utils/exportUtils";
// import calculateTotals from "../utils/calculateTotals";
//
// function todayISO() {
//   return new Date().toISOString().slice(0, 10);
// }
//
// export default function HomePage() {
//   const session = JSON.parse(localStorage.getItem("session") || "null");
//   const email = session?.email;
//
//   const [allRecords, setAllRecords] = useState([]);
//   const [displayRecords, setDisplayRecords] = useState([]);
//   const [date, setDate] = useState(todayISO());
//   const [query, setQuery] = useState("");
//   const [formOpen, setFormOpen] = useState(false);
//   const [editing, setEditing] = useState(null);
//
//   const mountedRef = useRef(true);
//
//   /* LOAD FROM SERVER */
//   useEffect(() => {
//     mountedRef.current = true;
//     load();
//     const closeHandler = () => {
//       setFormOpen(false);
//       setEditing(null);
//     };
//     window.addEventListener("closeOverlays", closeHandler);
//
//     return () => {
//       mountedRef.current = false;
//       window.removeEventListener("closeOverlays", closeHandler);
//     };
//   }, []);
//
//   /* FILTER WHEN date/search/records CHANGE */
//   useEffect(() => {
//     applyFilter();
//   }, [allRecords, date, query]);
//
//   async function load() {
//     if (!email) return (window.location.href = "/");
//
//     try {
//       const res = await backend.post("/sync", { email });
//       const recs = res.data.records || [];
//
//       const normalized = recs.map((r) => ({
//         ...r,
//         date:
//           r.date && r.date.length === 10
//             ? r.date + "T00:00:00.000Z"
//             : r.date,
//       }));
//
//       if (mountedRef.current) setAllRecords(normalized);
//     } catch (e) {
//       console.error(e);
//       alert("Load failed");
//     }
//   }
//
//   /* APPLY SEARCH + DATE FILTER */
//   function applyFilter() {
//     const q = query.toLowerCase().trim();
//     const start = new Date(date);
//     start.setHours(0, 0, 0, 0);
//     const end = new Date(date);
//     end.setHours(23, 59, 59, 999);
//
//     const out = allRecords
//       .filter((r) => {
//         const d = r.date ? new Date(r.date) : null;
//         if (d && (d < start || d > end)) return false;
//
//         if (q) {
//           const text = (
//             (r.description || "") +
//             " " +
//             (r.personName || "")
//           ).toLowerCase();
//           if (!text.includes(q)) return false;
//         }
//
//         return true;
//       })
//       .sort((a, b) => new Date(b.date) - new Date(a.date));
//
//     setDisplayRecords(out);
//   }
//
//   /* SAVE TO DB */
//   async function saveAll(newAll) {
//     setAllRecords(newAll);
//     try {
//       await backend.post("/save", { email, records: newAll });
//     } catch (e) {
//       console.error(e);
//       alert("Save failed");
//     }
//   }
//
//   function openAdd() {
//     window.dispatchEvent(new Event("closeOverlays"));
//     setEditing(null);
//     setFormOpen(true);
//   }
//   function openEdit(rec) {
//     window.dispatchEvent(new Event("closeOverlays"));
//     setEditing(rec);
//     setFormOpen(true);
//   }
//
//   function prevDay() {
//     const d = new Date(date);
//     d.setDate(d.getDate() - 1);
//     setDate(d.toISOString().slice(0, 10));
//   }
//   function nextDay() {
//     const d = new Date(date);
//     d.setDate(d.getDate() + 1);
//     setDate(d.toISOString().slice(0, 10));
//   }
//   function goToday() {
//     setDate(todayISO());
//   }
//
//   /* ADD */
//   function addRecord(rec) {
//     const r = {
//       ...rec,
//       date:
//         rec.date && rec.date.length === 10
//           ? rec.date + "T00:00:00.000Z"
//           : rec.date,
//     };
//     saveAll([r, ...allRecords]);
//     setFormOpen(false);
//   }
//
//   /* EDIT */
//   function editRecord(rec) {
//     const r = {
//       ...rec,
//       date:
//         rec.date && rec.date.length === 10
//           ? rec.date + "T00:00:00.000Z"
//           : rec.date,
//     };
//
//     const updated = allRecords.map((x) => (x.id === r.id ? r : x));
//     saveAll(updated);
//     setFormOpen(false);
//     setEditing(null);
//   }
//
//   /* DELETE */
//   function deleteRecord(id) {
//     if (!window.confirm("Delete this record?")) return;
//     const updated = allRecords.filter((r) => r.id !== id);
//     saveAll(updated);
//   }
//
//   const totals = calculateTotals(displayRecords);
//
//   return (
//     <div style={{ padding: "120px 12px 140px" }}>
//       {/* FILTER BAR FIXED */}
//       <div className="filter-bar">
//         <div className="controls">
//           <button className="arrow-btn" onClick={prevDay}>◀</button>
//           <div className="date-box">{new Date(date).toDateString()}</div>
//           <button className="arrow-btn" onClick={goToday}>Today</button>
//           <button className="arrow-btn" onClick={nextDay}>▶</button>
//
//           <input
//             className="search"
//             placeholder="Search name or description..."
//             value={query}
//             onChange={(e) => setQuery(e.target.value)}
//           />
//         </div>
//
//         <div style={{ display: "flex", gap: 8 }}>
//           <button className="action-btn"
//             onClick={() => downloadCSV(`report-${email}.csv`, allRecords)}>
//             Export CSV
//           </button>
//
//           <button className="action-btn"
//             onClick={() =>
//               downloadJSON(`jama-kharch-${email}.json`, {
//                 email,
//                 records: allRecords,
//               })
//             }>
//             Export JSON
//           </button>
//
//           <button className="save-btn" onClick={openAdd}>
//             Add Record
//           </button>
//         </div>
//       </div>
//
//       {/* COLUMNS */}
//       <div className="records-container">
//         <div className="glass-col">
//           <div className="col-header">
//             <div>
//               <div className="col-title">Credits</div>
//               <div className="col-sub">Left column — credits</div>
//             </div>
//           </div>
//
//           {displayRecords
//             .filter((r) => r.type === "credit")
//             .map((r) => (
//               <div key={r.id} className="record-card record-credit">
//                 <RecordRow
//                   rec={r}
//                   onEdit={openEdit}
//                   onDelete={deleteRecord}
//                   minimal
//                 />
//               </div>
//             ))}
//         </div>
//
//         <div className="glass-col">
//           <div className="col-header">
//             <div>
//               <div className="col-title">Debits</div>
//               <div className="col-sub">Right column — debits</div>
//             </div>
//           </div>
//
//           {displayRecords
//             .filter((r) => r.type === "debit")
//             .map((r) => (
//               <div key={r.id} className="record-card record-debit">
//                 <RecordRow
//                   rec={r}
//                   onEdit={openEdit}
//                   onDelete={deleteRecord}
//                   minimal
//                 />
//               </div>
//             ))}
//         </div>
//       </div>
//
//       {/* TOTAL BAR */}
//       <div className="total-bar">
//         <div className="total-block">
//           <div className="total-title">Credit</div>
//           <div className="total-value" style={{ color: "var(--accent1)" }}>
//             {totals.credit}
//           </div>
//         </div>
//
//         <div className="total-block">
//           <div className="total-title">Debit</div>
//           <div className="total-value" style={{ color: "var(--danger)" }}>
//             {totals.debit}
//           </div>
//         </div>
//
//         <div className="total-block">
//           <div className="total-title">Net</div>
//           <div
//             className="total-value"
//             style={{ color: totals.balance >= 0 ? "var(--accent2)" : "var(--danger)" }}
//           >
//             {totals.balance}
//           </div>
//         </div>
//       </div>
//
//       {formOpen && (
//         <RecordForm
//           open={formOpen}
//           initial={
//             editing
//               ? { ...editing, date: editing.date.slice(0, 10) }
//               : { date }
//           }
//           onClose={() => {
//             setFormOpen(false);
//             setEditing(null);
//           }}
//           onSave={(rec) => {
//             editing ? editRecord(rec) : addRecord(rec);
//           }}
//         />
//       )}
//     </div>
//   );
// }


// import React, { useEffect, useState, useRef } from "react";
// import backend from "../api/backend";
// import RecordForm from "../components/RecordForm";
// import RecordRow from "../components/RecordRow";
// import { downloadJSON, downloadCSV } from "../utils/exportUtils";
// import calculateTotals from "../utils/calculateTotals";
//
// function todayISO(){ return new Date().toISOString().slice(0,10); }
//
// export default function HomePage(){
//   const session = JSON.parse(localStorage.getItem("session") || "null");
//   const email = session?.email;
//   const [allRecords, setAllRecords] = useState([]);
//   const [displayRecords, setDisplayRecords] = useState([]);
//   const [date, setDate] = useState(todayISO());
//   const [query, setQuery] = useState("");
//   const [formOpen, setFormOpen] = useState(false);
//   const [editing, setEditing] = useState(null);
//   const mountedRef = useRef(true);
//
//   useEffect(()=> {
//     mountedRef.current = true;
//     load();
//     const closeHandler = () => { setFormOpen(false); setEditing(null); };
//     window.addEventListener('closeOverlays', closeHandler);
//     return ()=> { mountedRef.current = false; window.removeEventListener('closeOverlays', closeHandler); };
//   }, []); // eslint-disable-line
//
//   useEffect(()=> applyFilter(), [allRecords, date, query]); // eslint-disable-line
//
//   async function load(){
//     if (!email) return window.location.href = "/";
//     try {
//       const res = await backend.post("/sync", { email });
//       const recs = res.data.records || [];
//       const normalized = recs.map(r=> ({ ...r, date: r.date && r.date.length===10 ? r.date+"T00:00:00.000Z" : r.date }));
//       if (mountedRef.current) setAllRecords(normalized);
//     } catch (e) { console.error(e); alert("Load failed"); }
//   }
//
//   function applyFilter(){
//     const q = (query || "").toLowerCase().trim();
//     const start = new Date(date); start.setHours(0,0,0,0);
//     const end = new Date(date); end.setHours(23,59,59,999);
//     const out = (allRecords || []).filter(r=>{
//       const d = r.date ? new Date(r.date) : null;
//       if (d && (d < start || d > end)) return false;
//       if (q) { const text = ((r.description||"")+" "+(r.personName||"")).toLowerCase(); if (!text.includes(q)) return false; }
//       return true;
//     }).sort((a,b)=> new Date(b.date) - new Date(a.date));
//     setDisplayRecords(out);
//   }
//
//   async function saveAll(newAll){
//     setAllRecords(newAll);
//     try { await backend.post("/save", { email, records: newAll }); } catch(e){ console.error(e); alert("Save failed"); }
//   }
//
//   function openAdd(){ window.dispatchEvent(new Event('closeOverlays')); setEditing(null); setFormOpen(true); }
//   function openEdit(rec){ window.dispatchEvent(new Event('closeOverlays')); setEditing(rec); setFormOpen(true); }
//
//   function prevDay(){ const d = new Date(date); d.setDate(d.getDate()-1); setDate(d.toISOString().slice(0,10)); }
//   function nextDay(){ const d = new Date(date); d.setDate(d.getDate()+1); setDate(d.toISOString().slice(0,10)); }
//   function goToday(){ setDate(todayISO()); }
//
//   function addRecord(rec){
//     const r = { ...rec, date: rec.date && rec.date.length===10 ? rec.date+"T00:00:00.000Z" : rec.date };
//     const updated = [r, ...allRecords];
//     saveAll(updated);
//     setFormOpen(false);
//   }
//   function editRecord(rec){
//     const r = { ...rec, date: rec.date && rec.date.length===10 ? rec.date+"T00:00:00.000Z" : rec.date };
//     const updated = allRecords.map(x => x.id === r.id ? r : x);
//     saveAll(updated);
//     setFormOpen(false); setEditing(null);
//   }
//   function deleteRecord(id){
//     if (!window.confirm("Delete this record?")) return;
//     const updated = allRecords.filter(r=> r.id !== id);
//     saveAll(updated);
//   }
//
//   const totals = calculateTotals(displayRecords);
//
//   return (
//     <div style={{padding:"20px 12px 140px"}}>
//       <div className="filter-bar">
//         <div className="controls">
//           <button className="arrow-btn" onClick={prevDay}>◀</button>
//           <div className="date-box">{new Date(date).toDateString()}</div>
//           <button className="arrow-btn" onClick={goToday}>Today</button>
//           <button className="arrow-btn" onClick={nextDay}>▶</button>
//
//           <input className="search" placeholder="Search name or description..." value={query} onChange={e=>setQuery(e.target.value)} />
//         </div>
//
//         <div style={{display:'flex',gap:8}}>
//           <button className="action-btn" onClick={() => downloadCSV(`report-${email}.csv`, allRecords)}>Export CSV</button>
//           <button className="action-btn" onClick={() => downloadJSON(`jama-kharch-${email}.json`, { email, records: allRecords })}>Export JSON</button>
//           <button className="save-btn" onClick={openAdd}>Add Record</button>
//         </div>
//       </div>
//
//       <div className="records-container">
//         <div className="glass-col" aria-label="credits">
//           <div className="col-header"><div><div className="col-title">Credits</div><div className="col-sub">Left column — credits</div></div></div>
//           {displayRecords.filter(r=>r.type==='credit').length===0 && <div style={{color:"var(--muted)"}}>No credits for selected date</div>}
//           {displayRecords.filter(r=>r.type==='credit').map(r=> <div key={r.id} className={`record-card record-credit`}><RecordRow rec={r} onEdit={openEdit} onDelete={deleteRecord} minimal /></div>)}
//         </div>
//
//         <div className="glass-col" aria-label="debits">
//           <div className="col-header"><div><div className="col-title">Debits</div><div className="col-sub">Right column — debits</div></div></div>
//           {displayRecords.filter(r=>r.type==='debit').length===0 && <div style={{color:"var(--muted)"}}>No debits for selected date</div>}
//           {displayRecords.filter(r=>r.type==='debit').map(r=> <div key={r.id} className={`record-card record-debit`}><RecordRow rec={r} onEdit={openEdit} onDelete={deleteRecord} minimal /></div>)}
//         </div>
//       </div>
//
//       <div className="total-bar">
//         <div className="total-block">
//           <div className="total-title">Credit total</div>
//           <div className="total-value" style={{color:"var(--accent1)"}}>{totals.credit}</div>
//         </div>
//         <div className="total-block">
//           <div className="total-title">Debit total</div>
//           <div className="total-value" style={{color:"var(--danger)"}}>{totals.debit}</div>
//         </div>
//         <div className="total-block">
//           <div className="total-title">Net</div>
//           <div className="total-value" style={{color: totals.balance>=0 ? "var(--accent2)" : "var(--danger)"}}>{totals.balance}</div>
//         </div>
//       </div>
//
//       {formOpen && <RecordForm open={formOpen} initial={editing ? { ...editing, date: (editing.date||"").slice(0,10) } : { date }} onClose={()=>{ setFormOpen(false); setEditing(null); }} onSave={(rec)=>{ editing ? editRecord(rec) : addRecord(rec); }} />}
//     </div>
//   );
// }
