import React, { useState, useEffect } from "react";

export default function RecordForm({ open, initial, onSave, onClose }) {
  const empty = {
    date: "",
    personName: "",
    description: "",
    amount: "",
    type: "credit",
    method: "cash",
    bankName: "",
    bankNumber: "",
    upiId: "",
  };

  const [form, setForm] = useState(empty);

  useEffect(() => {
    setForm({ ...empty, ...initial });
  }, [initial]);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function submit() {
    if (!form.personName || !form.amount) {
      alert("Name and Amount are required");
      return;
    }
    onSave({
      ...form,
      id: form.id || Date.now().toString(),
      amount: Number(form.amount),
    });
  }

  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <h2 className="modal-title">Add / Edit Record</h2>

        {/* TYPE (CREDIT/DEBIT) */}
        <div className="btn-group">
          <button
            className={`btn-option ${form.type === "credit" ? "active" : ""}`}
            onClick={() => setForm({ ...form, type: "credit" })}
          >
            Credit
          </button>
          <button
            className={`btn-option ${form.type === "debit" ? "active" : ""}`}
            onClick={() => setForm({ ...form, type: "debit" })}
          >
            Debit
          </button>
        </div>

        {/* METHOD (CASH/BANK/UPI) */}
        <div className="btn-group">
          <button
            className={`btn-option ${form.method === "cash" ? "active" : ""}`}
            onClick={() => setForm({ ...form, method: "cash" })}
          >
            Cash
          </button>
          <button
            className={`btn-option ${form.method === "bank" ? "active" : ""}`}
            onClick={() => setForm({ ...form, method: "bank" })}
          >
            Bank
          </button>
          <button
            className={`btn-option ${form.method === "upi" ? "active" : ""}`}
            onClick={() => setForm({ ...form, method: "upi" })}
          >
            UPI
          </button>
        </div>

        {/* FORM FIELDS */}
        <label className="label">Date</label>
        <input className="input" type="date" name="date" value={form.date} onChange={handleChange} />

        <label className="label">Name</label>
        <input className="input" name="personName" value={form.personName} onChange={handleChange} />

        <label className="label">Description</label>
        <input className="input" name="description" value={form.description} onChange={handleChange} />

        <label className="label">Amount</label>
        <input className="input" type="number" name="amount" value={form.amount} onChange={handleChange} />

        {/* BANK FIELDS */}
        {form.method === "bank" && (
          <>
            <label className="label">Bank Name</label>
            <input className="input" name="bankName" value={form.bankName} onChange={handleChange} />

            <label className="label">Bank Number</label>
            <input className="input" name="bankNumber" value={form.bankNumber} onChange={handleChange} />
          </>
        )}

        {/* UPI FIELDS */}
        {form.method === "upi" && (
          <>
            <label className="label">UPI ID</label>
            <input className="input" name="upiId" value={form.upiId} onChange={handleChange} />
          </>
        )}

        <button className="save-btn" onClick={submit}>Save</button>
      </div>
    </div>
  );
}

// import React, { useState, useEffect } from "react";
//
// export default function RecordForm({ open, initial, onSave, onClose }) {
//   const [form, setForm] = useState({
//     date: "",
//     personName: "",
//     description: "",
//     amount: "",
//     type: "credit",
//     method: "cash",
//     bankName: "",
//     bankNumber: "",
//     upiId: "",
//     ...initial
//   });
//
//   useEffect(() => {
//     setForm({
//       date: "",
//       personName: "",
//       description: "",
//       amount: "",
//       type: "credit",
//       method: "cash",
//       bankName: "",
//       bankNumber: "",
//       upiId: "",
//       ...initial
//     });
//   }, [initial]);
//
//   function handleChange(e) {
//     setForm({ ...form, [e.target.name]: e.target.value });
//   }
//
//   function submit() {
//     if (!form.personName || !form.amount) {
//       alert("Name and Amount are required");
//       return;
//     }
//
//     onSave({
//       ...form,
//       id: form.id || Date.now().toString(),
//       amount: Number(form.amount),
//     });
//   }
//
//   return (
//     <div className="modal-bg" onClick={onClose}>
//       <div className="modal-card" onClick={(e) => e.stopPropagation()}>
//         <h2 style={{ marginTop: 0 }}>Add / Edit Record</h2>
//
//         <label className="label">Date</label>
//         <input className="input" type="date" name="date" value={form.date} onChange={handleChange} />
//
//         <label className="label">Name / Person</label>
//         <input className="input" name="personName" value={form.personName} onChange={handleChange} />
//
//         <label className="label">Description</label>
//         <input className="input" name="description" value={form.description} onChange={handleChange} />
//
//         <label className="label">Amount</label>
//         <input className="input" type="number" name="amount" value={form.amount} onChange={handleChange} />
//
//         {/* CREDIT / DEBIT */}
//         <label className="label">Type</label>
//         <select name="type" className="input" value={form.type} onChange={handleChange}>
//           <option value="credit">Credit</option>
//           <option value="debit">Debit</option>
//         </select>
//
//         {/* CASH / BANK / UPI */}
//         <label className="label">Method</label>
//         <select name="method" className="input" value={form.method} onChange={handleChange}>
//           <option value="cash">Cash</option>
//           <option value="bank">Bank</option>
//           <option value="upi">UPI</option>
//         </select>
//
//         {/* BANK FIELDS */}
//         {form.method === "bank" && (
//           <>
//             <label className="label">Bank Name</label>
//             <input className="input" name="bankName" value={form.bankName} onChange={handleChange} />
//
//             <label className="label">Bank Number</label>
//             <input className="input" name="bankNumber" value={form.bankNumber} onChange={handleChange} />
//           </>
//         )}
//
//         {/* UPI FIELD */}
//         {form.method === "upi" && (
//           <>
//             <label className="label">UPI ID</label>
//             <input className="input" name="upiId" value={form.upiId} onChange={handleChange} />
//           </>
//         )}
//
//         <button className="save-btn" onClick={submit}>Save</button>
//       </div>
//     </div>
//   );
// }

// import React, { useState, useEffect } from "react";
//
// export default function RecordForm({ open, initial, onSave, onClose }) {
//   const [form, setForm] = useState(initial);
//
//   useEffect(() => {
//     setForm(initial);
//   }, [initial]);
//
//   function handleChange(e) {
//     setForm({ ...form, [e.target.name]: e.target.value });
//   }
//
//   function submit() {
//     if (!form.personName || !form.amount) {
//       alert("Name and Amount are required");
//       return;
//     }
//
//     const final = {
//       ...form,
//       id: form.id || Date.now().toString(),
//       amount: Number(form.amount),
//       type: form.type || "credit",
//       method: form.method || "cash",
//       bankName: form.bankName || "",
//       bankNumber: form.bankNumber || "",
//       upiId: form.upiId || "",
//     };
//
//     onSave(final);
//   }
//
//   return (
//     <div className="modal-bg" onClick={onClose}>
//       <div className="modal-card" onClick={(e) => e.stopPropagation()}>
//         <h2 style={{ marginTop: 0 }}>Add / Edit Record</h2>
//
//         {/* DATE */}
//         <label className="label">Date</label>
//         <input
//           className="input"
//           type="date"
//           name="date"
//           value={form.date}
//           onChange={handleChange}
//         />
//
//         {/* PERSON */}
//         <label className="label">Person Name</label>
//         <input
//           className="input"
//           name="personName"
//           value={form.personName || ""}
//           onChange={handleChange}
//         />
//
//         {/* DESCRIPTION */}
//         <label className="label">Description</label>
//         <input
//           className="input"
//           name="description"
//           value={form.description || ""}
//           onChange={handleChange}
//         />
//
//         {/* AMOUNT */}
//         <label className="label">Amount</label>
//         <input
//           className="input"
//           type="number"
//           name="amount"
//           value={form.amount || ""}
//           onChange={handleChange}
//         />
//
//         {/* CREDIT / DEBIT */}
//         <label className="label">Type</label>
//         <select
//           name="type"
//           className="input"
//           value={form.type || "credit"}
//           onChange={handleChange}
//         >
//           <option value="credit">Credit</option>
//           <option value="debit">Debit</option>
//         </select>
//
//         {/* CASH / BANK / UPI */}
//         <label className="label">Method</label>
//         <select
//           name="method"
//           className="input"
//           value={form.method || "cash"}
//           onChange={handleChange}
//         >
//           <option value="cash">Cash</option>
//           <option value="bank">Bank</option>
//           <option value="upi">UPI</option>
//         </select>
//
//         {/* BANK FIELDS */}
//         {form.method === "bank" && (
//           <>
//             <label className="label">Bank Name</label>
//             <input
//               className="input"
//               name="bankName"
//               value={form.bankName || ""}
//               onChange={handleChange}
//             />
//
//             <label className="label">Bank Number</label>
//             <input
//               className="input"
//               name="bankNumber"
//               value={form.bankNumber || ""}
//               onChange={handleChange}
//             />
//           </>
//         )}
//
//         {/* UPI FIELDS */}
//         {form.method === "upi" && (
//           <>
//             <label className="label">UPI ID</label>
//             <input
//               className="input"
//               name="upiId"
//               value={form.upiId || ""}
//               onChange={handleChange}
//             />
//           </>
//         )}
//
//         <button className="save-btn" onClick={submit}>
//           Save
//         </button>
//       </div>
//     </div>
//   );
// }
//
//
// // import React, { useState, useEffect } from "react";
// //
// // export default function RecordForm({ open, initial, onSave, onClose }) {
// //   const [form, setForm] = useState(initial);
// //
// //   useEffect(() => {
// //     setForm(initial);
// //   }, [initial]);
// //
// //   function handleChange(e) {
// //     setForm({ ...form, [e.target.name]: e.target.value });
// //   }
// //
// //   function submit() {
// //     if (!form.personName || !form.amount) {
// //       alert("Name and Amount are required");
// //       return;
// //     }
// //
// //     onSave({
// //       ...form,
// //       id: form.id || Date.now().toString(),
// //       amount: Number(form.amount),
// //     });
// //   }
// //
// //   return (
// //     <div className="modal-bg" onClick={onClose}>
// //       <div
// //         className="modal-card"
// //         onClick={(e) => e.stopPropagation()}
// //       >
// //         <h2 style={{ marginTop: 0 }}>Add / Edit Record</h2>
// //
// //         <label className="label">Date</label>
// //         <input
// //           className="input"
// //           type="date"
// //           name="date"
// //           value={form.date}
// //           onChange={handleChange}
// //         />
// //
// //         <label className="label">Name / Person</label>
// //         <input
// //           className="input"
// //           name="personName"
// //           value={form.personName || ""}
// //           onChange={handleChange}
// //         />
// //
// //         <label className="label">Description</label>
// //         <input
// //           className="input"
// //           name="description"
// //           value={form.description || ""}
// //           onChange={handleChange}
// //         />
// //
// //         <label className="label">Amount</label>
// //         <input
// //           className="input"
// //           type="number"
// //           name="amount"
// //           value={form.amount || ""}
// //           onChange={handleChange}
// //         />
// //
// //         <label className="label">Type</label>
// //         <select
// //           name="type"
// //           className="input"
// //           value={form.type || "credit"}
// //           onChange={handleChange}
// //         >
// //           <option value="credit">Credit</option>
// //           <option value="debit">Debit</option>
// //         </select>
// //
// //         <button className="save-btn" onClick={submit}>
// //           Save
// //         </button>
// //       </div>
// //     </div>
// //   );
// // }
// //
// // // import React, { useEffect, useState } from "react";
// // //
// // // function todayISO() { return new Date().toISOString().slice(0,10); }
// // //
// // // export default function RecordForm({ open, initial, onClose, onSave }) {
// // //   const [type, setType] = useState(initial?.type || "credit");
// // //   const [method, setMethod] = useState(initial?.method || "cash");
// // //   const [amount, setAmount] = useState(initial?.amount || "");
// // //   const [description, setDescription] = useState(initial?.description || "");
// // //   const [personName, setPersonName] = useState(initial?.personName || "");
// // //   const [bankName, setBankName] = useState(initial?.bankName || "");
// // //   const [bankNumber, setBankNumber] = useState(initial?.bankNumber || "");
// // //   const [ifsc, setIfsc] = useState(initial?.ifsc || "");
// // //   const [upiId, setUpiId] = useState(initial?.upiId || "");
// // //   const [date, setDate] = useState(initial?.date || todayISO());
// // //
// // //   useEffect(() => {
// // //     if (initial) {
// // //       setType(initial.type || 'credit');
// // //       setMethod(initial.method || 'cash');
// // //       setAmount(initial.amount || '');
// // //       setDescription(initial.description || '');
// // //       setPersonName(initial.personName || '');
// // //       setBankName(initial.bankName || '');
// // //       setBankNumber(initial.bankNumber || '');
// // //       setIfsc(initial.ifsc || '');
// // //       setUpiId(initial.upiId || '');
// // //       setDate(initial.date || todayISO());
// // //     } else if (open) {
// // //       setType('credit'); setMethod('cash'); setAmount(''); setDescription(''); setPersonName(''); setBankName(''); setBankNumber(''); setIfsc(''); setUpiId(''); setDate(todayISO());
// // //     }
// // //     if (open) window.dispatchEvent(new Event('closeOverlays'));
// // //   }, [initial, open]);
// // //
// // //   if (!open) return null;
// // //
// // //   const submit = () => {
// // //     const n = Number(amount);
// // //     if (!description || !n || isNaN(n)) return alert("Enter valid amount & description");
// // //     const rec = {
// // //       id: initial?.id || (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())),
// // //       date,
// // //       type, method, amount: n, description, personName,
// // //       bankName: method === 'bank' ? bankName : undefined,
// // //       bankNumber: method === 'bank' ? bankNumber : undefined,
// // //       ifsc: method === 'bank' ? ifsc : undefined,
// // //       upiId: method === 'upi' ? upiId : undefined
// // //     };
// // //     onSave(rec);
// // //   };
// // //
// // //   const shiftDate = (days) => {
// // //     const d = new Date(date);
// // //     d.setDate(d.getDate() + days);
// // //     setDate(d.toISOString().slice(0,10));
// // //   };
// // //
// // //   return (
// // //     <div className="modal-bg">
// // //       <div className="modal-card">
// // //         <h3 style={{color:"var(--accent1)"}}>{initial ? 'Edit Record' : 'Add Record'}</h3>
// // //
// // //         <div style={{display:'flex',gap:8,marginBottom:12}}>
// // //           <button className={`action-btn ${type==='credit' ? 'active':''}`} onClick={()=>setType('credit')}>Credit</button>
// // //           <button className={`action-btn ${type==='debit' ? 'active':''}`} onClick={()=>setType('debit')}>Debit</button>
// // //         </div>
// // //
// // //         <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:12}}>
// // //           <button className="arrow-btn" onClick={()=>shiftDate(-1)}>← Prev</button>
// // //           <div className="date-box">{new Date(date).toDateString()}</div>
// // //           <button className="arrow-btn" onClick={()=>setDate(todayISO())}>Today</button>
// // //           <button className="arrow-btn" onClick={()=>shiftDate(1)}>Next →</button>
// // //         </div>
// // //
// // //         <label className="label">Amount</label>
// // //         <input className="input" value={amount} onChange={e=>setAmount(e.target.value)} inputMode="numeric" />
// // //
// // //         <label className="label">Description</label>
// // //         <input className="input" value={description} onChange={e=>setDescription(e.target.value)} />
// // //
// // //         <label className="label">Person name</label>
// // //         <input className="input" value={personName} onChange={e=>setPersonName(e.target.value)} />
// // //
// // //         <div style={{display:'flex',gap:8,marginTop:12}}>
// // //           <button className="action-btn" onClick={()=>setMethod('cash')}>Cash</button>
// // //           <button className="action-btn" onClick={()=>setMethod('bank')}>Bank</button>
// // //           <button className="action-btn" onClick={()=>setMethod('upi')}>UPI</button>
// // //         </div>
// // //
// // //         {method === 'bank' && <>
// // //           <label className="label">Bank name</label>
// // //           <input className="input" value={bankName} onChange={e=>setBankName(e.target.value)} />
// // //           <label className="label">Account number</label>
// // //           <input className="input" value={bankNumber} onChange={e=>setBankNumber(e.target.value)} />
// // //           <label className="label">IFSC</label>
// // //           <input className="input" value={ifsc} onChange={e=>setIfsc(e.target.value)} />
// // //         </>}
// // //
// // //         {method === 'upi' && <>
// // //           <label className="label">UPI ID</label>
// // //           <input className="input" value={upiId} onChange={e=>setUpiId(e.target.value)} />
// // //         </>}
// // //
// // //         <div style={{display:'flex',gap:10,marginTop:14}}>
// // //           <button className="action-btn" onClick={()=>onClose()}>Cancel</button>
// // //           <button className="save-btn" onClick={submit}>Save record</button>
// // //         </div>
// // //       </div>
// // //     </div>
// // //   );
// // // }
