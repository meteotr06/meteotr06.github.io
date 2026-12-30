

export const BASAMAK = [['boy', .85], ['boy', .72], ['ot', false], ['golge', 2], ['boy', .61], ['temas', false], ['tasma', false], ['boy', .52], ['boy', .44]];
export function hafifKur({ tel = false, uygula, yaz = () => {}, yavas = () => {}, bas = 0 }) {
  const SINIR = tel ? .038 : .026; let n = 0, sure = 0, say = 0, soyledi = false;
  const in_ = () => { const [a, d] = BASAMAK[n++]; uygula(a, d); yaz(n); };
  while (n < Math.min(BASAMAK.length, bas)) in_();
  return { kademe: () => n, kare(sn) {
    if (!(sn > 0 && sn < .5)) return;   sure += sn; say++; if (say < 50 && sure < 2) return;
    const m = sure / say; sure = say = 0; if (m <= SINIR) return; if (n < BASAMAK.length) in_(); else if (m > 1 / 24 && !soyledi) { soyledi = true; yavas(); }
  } };
}
