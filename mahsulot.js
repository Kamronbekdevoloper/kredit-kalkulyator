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

  // Shu muddat jadvalning qaysi qatorlariga tushadi (muddat kiritilmasa: hamma qator). Jadvalda yo'q bo'lsa: [].
  function termRows(product, months) {
    if (!months) return product.foiz;
    const longer = product.foiz.filter(([m]) => term(m) >= months);
    if (!longer.length) return [];
    const shortest = Math.min(...longer.map(([m]) => term(m)));
    return longer.filter(([m]) => term(m) === shortest);
  }

  // Saralash qiymati. null: noma'lum, ro'yxat oxirida turadi (taxmin qilinmaydi).
  // "foiz": shu muddatga eng past foiz (eng katta boshlang'ich to'lov bilan bo'lishi mumkin).
  function sortValue(product, sort, months) {
    if (sort === "summa") return product.summa || null;
    if (sort === "muddat") return product.muddat || null;
    if (sort === "boshlangich") return typeof product.boshlangich === "number" ? product.boshlangich : null;
    const rows = termRows(product, months);
    return rows.length ? Math.min(...rows.map(([, , rate]) => rate)) : null;
  }

  // Kiritilgan summa va muddatni beradimi. Chegarasi yozilmagan bo'lsa: yo'q (taxmin qilinmaydi).
  // Foiz jadvali bo'lsa, u shu muddatni ham qamrashi kerak; jadvali yo'q (foizi o'qilmagan) mahsulot
  // muddat bo'yicha chiqarilmaydi, ro'yxatda "foiz ?" bo'lib turadi.
  function suits(product, amount, months) {
    return (!amount || (product.summa > 0 && amount <= product.summa)) &&
           (!months || (product.muddat > 0 && months <= product.muddat &&
                        (!product.foiz.length || termRows(product, months).length > 0)));
  }

  // Ro'yxat: saralangan, teng bo'lsa avvalgi tartib. fit bo'lsa, faqat suits() dagilar va keep (tanlangan mahsulot
  // ro'yxatdan tushib qolmasin).
  function arrange(products, { sort = "foiz", months = 0, amount = 0, fit = false, keep = null } = {}) {
    const up = sort === "foiz" || sort === "boshlangich";
    return products
      .filter(p => !fit || p === keep || suits(p, amount, months))
      .map((p, i) => ({ p, i, v: sortValue(p, sort, months) }))
      .sort((a, b) => (a.v === null) - (b.v === null) || (a.v === null ? 0 : up ? a.v - b.v : b.v - a.v) || a.i - b.i)
      .map(x => x.p);
  }

  const api = { rateFor, downOptions, termRows, sortValue, suits, arrange };
  if (typeof module !== "undefined") module.exports = api; else root.Mahsulot = api;
})(this);
