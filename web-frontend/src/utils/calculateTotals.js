export default function calculateTotals(records){
  let credit = 0, debit = 0;
  (records || []).forEach(r => {
    const n = Number(r.amount || 0);
    if (r.type === "credit") credit += n;
    else debit += n;
  });
  return { credit, debit, balance: credit - debit };
}
