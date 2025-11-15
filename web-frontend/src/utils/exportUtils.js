export function downloadJSON(filename, data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

export function downloadCSV(filename, records) {
  if (!records || !records.length) {
    const blob = new Blob([""], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
    return;
  }

  const keys = ['date','type','method','amount','description','personName','bankName','bankNumber','ifsc','upiId'];
  const rows = [keys.join(',')];
  records.forEach(r => {
    const row = keys.map(k => {
      let v = r[k] === undefined || r[k] === null ? '' : String(r[k]).replace(/"/g, '""');
      if (typeof v === 'string' && v.includes(',')) v = `"${v}"`;
      return v;
    }).join(',');
    rows.push(row);
  });

  const csv = rows.join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}
