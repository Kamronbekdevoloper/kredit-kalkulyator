// Kalkulyatordagi bank mahsuloti: foiz jadvalidan qator tanlash. tests/test_kalkulyator.py node bilan sinaydi.
// Jadval qatori [muddat oy yoki null, boshlang'ich to'lov %, foiz]: "shu muddatgacha, boshlang'ich to'lov kamida
// shuncha bo'lsa, shu foiz". null muddat: mahsulotning har qanday muddati.
(function (root) {
  const term = m => (m === null ? Infinity : m);

  // Tanlangan muddatga mos eng qisqa muddat qatorlari, ulardan boshlang'ich to'lovga mos eng katta chegara.
  // Mos qator yo'q bo'lsa null: foizni foydalanuvchi o'zi kiritadi (taxmin qilinmaydi).
  function rateFor(product, months, down) {
    const fits = product.foiz.filter(([m]) => term(m) >= months);
    if (!fits.length) return null;
    const shortest = Math.min(...fits.map(([m]) => term(m)));
    const tier = fits.filter(([m, d]) => term(m) === shortest && d <= down);
    if (!tier.length) return null;
    const best = Math.max(...tier.map(([, d]) => d));
    const [m, d, rate] = tier.find(([, x]) => x === best);
    return { rate, months: m, down: d };
  }

  // Foizni o'zgartiradigan boshlang'ich to'lov chegaralari, kichigidan. Foiz unga bog'liq bo'lmasa bo'sh ro'yxat.
  function downOptions(product) {
    const values = [...new Set(product.foiz.map(([, d]) => d))].sort((a, b) => a - b);
    return values.length > 1 || values[0] > 0 ? values : [];
  }

  const api = { rateFor, downOptions };
  if (typeof module !== "undefined") module.exports = api; else root.Mahsulot = api;
})(this);
