// Kredit hisobi: kredit/calc.py bilan bir xil formula. tests/test_miniapp.py ikkalasini solishtiradi.
(function (root) {
  function daysIn(year, month) { // month: 0-11
    return new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  }

  function addMonths(date, count) {
    const total = date.getUTCMonth() + count;
    const year = date.getUTCFullYear() + Math.floor(total / 12);
    const month = ((total % 12) + 12) % 12;
    return new Date(Date.UTC(year, month, Math.min(date.getUTCDate(), daysIn(year, month))));
  }

  function schedule(amount, rate, months, method, start) {
    const i = rate / 1200;
    const payment = i ? amount * i / (1 - Math.pow(1 + i, -months)) : amount / months;
    let balance = amount;
    const rows = [];
    for (let n = 1; n <= months; n++) {
      const interest = balance * i;
      let principal = method === "differensial" ? amount / months : payment - interest;
      if (n === months) principal = balance;
      balance -= principal;
      rows.push({ date: addMonths(start, n), balance, principal, interest, total: principal + interest });
    }
    return rows;
  }

  // 3030-son nizom, 1-ilova: S = sum(P / (1 + r) ^ (kun / 365)). Yillik foiz qaytadi.
  function fullCost(received, payments, start) {
    let low = 0, high = 100;
    for (let k = 0; k < 100; k++) {
      const middle = (low + high) / 2;
      let sum = 0;
      for (const p of payments) sum += p.total / Math.pow(1 + middle, Math.round((p.date - start) / 864e5) / 365);
      if (sum > received) low = middle; else high = middle;
    }
    return Math.round(low * 1000) / 10;
  }

  function calculate({ amount, rate, months, method, insurance = 0, start }) {
    const rows = schedule(amount, rate, months, method, start);
    const interest = rows.reduce((s, r) => s + r.interest, 0);
    const firstYear = rows.slice(0, 12).reduce((s, r) => s + r.interest, 0);
    return {
      rows,
      firstPayment: rows[0].total,
      totalInterest: interest,
      overpay: interest + insurance,
      totalPaid: amount + interest + insurance,
      fullCost: fullCost(amount - insurance, rows, start),
      firstYearShare: (firstYear + insurance) / amount * 100,
    };
  }

  const api = { addMonths, schedule, fullCost, calculate };
  if (typeof module !== "undefined") module.exports = api; else root.Hisob = api;
})(this);
