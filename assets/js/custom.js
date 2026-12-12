// custom.js – kontaktų formos logika (įkelti PO main.js)
document.addEventListener('DOMContentLoaded', function () {
  const forma = document.getElementById('kontaktu-forma');
  if (!forma) return; // jei puslapyje formos nėra – nieko nedarome

  const siusti = document.getElementById('siusti');
  const isvalyti = document.getElementById('isvalyti');
  const rezultatas = document.getElementById('rezultatas');
  const telefonas = document.getElementById('telefonas');
  const laukai = Array.from(forma.querySelectorAll('.form-control'));

  // ---------- Validacijos taisyklės (grąžina klaidos tekstą arba '' jei viskas gerai) ----------
  const vertinimas = v => {
    const n = Number(v);
    if (v === '') return 'Įveskite vertinimą';
    if (!Number.isInteger(n) || n < 1 || n > 10) return 'Vertinimas turi būti sveikas skaičius nuo 1 iki 10';
    return '';
  };

  const taisykles = {
    vardas: v => !v ? 'Įveskite vardą' : !/^\p{L}+$/u.test(v) ? 'Vardą gali sudaryti tik raidės' : '',
    pavarde: v => !v ? 'Įveskite pavardę' : !/^\p{L}+$/u.test(v) ? 'Pavardę gali sudaryti tik raidės' : '',
    epastas: v => !v ? 'Įveskite el. paštą' : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? 'Neteisingas el. pašto formatas' : '',
    telefonas: v => !v ? 'Įveskite telefono numerį' : !/^\+370 6\d{2} \d{5}$/.test(v) ? 'Formatas: +370 6xx xxxxx' : '',
    adresas: v => !v ? 'Įveskite adresą' : '',
    vert1: vertinimas,
    vert2: vertinimas,
    vert3: vertinimas
  };

  // ---------- Vieno lauko tikrinimas realiu laiku ----------
  function tikrinti(laukas) {
    const klaida = taisykles[laukas.id](laukas.value.trim());
    laukas.nextElementSibling.textContent = klaida;       // klaidos tekstas po lauku
    laukas.classList.toggle('klaida', klaida !== '');     // raudonas rėmelis
    laukas.classList.toggle('tinka', klaida === '');      // žalias rėmelis
    return klaida === '';
  }

  // „Siųsti“ aktyvus tik kai VISI laukai teisingi
  function atnaujintiMygtuka() {
    siusti.disabled = !laukai.every(l => taisykles[l.id](l.value.trim()) === '');
  }

  // ---------- Telefono formatavimas: +370 6xx xxxxx ----------
  function formatuoti(reiksme) {
    let d = reiksme.replace(/\D/g, '');         // paliekame tik skaitmenis
    if (d.startsWith('370')) d = d.slice(3);    // nuimame šalies kodą
    else if (d.startsWith('8')) d = d.slice(1); // 8 6xx -> 6xx
    d = d.slice(0, 8);                          // max 8 skaitmenys
    if (!d) return '';
    return '+370 ' + d.slice(0, 3) + (d.length > 3 ? ' ' + d.slice(3) : '');
  }
  telefonas.addEventListener('input', function () {
    telefonas.value = formatuoti(telefonas.value);
  });

  // ---------- Įvykiai laukams ----------
  laukai.forEach(function (laukas) {
    laukas.addEventListener('input', function () { tikrinti(laukas); atnaujintiMygtuka(); });
    laukas.addEventListener('blur', function () { tikrinti(laukas); });
  });

  // ---------- Siųsti: duomenys į objektą, konsolę ir puslapį ----------
  forma.addEventListener('submit', function (e) {
    e.preventDefault(); // puslapis nebus perkraunamas
    if (!laukai.map(tikrinti).every(Boolean)) return;

    const v1 = Number(document.getElementById('vert1').value);
    const v2 = Number(document.getElementById('vert2').value);
    const v3 = Number(document.getElementById('vert3').value);
    const vidurkis = (v1 + v2 + v3) / 3;

    const duomenys = {
      vardas: document.getElementById('vardas').value.trim(),
      pavarde: document.getElementById('pavarde').value.trim(),
      epastas: document.getElementById('epastas').value.trim(),
      telefonas: telefonas.value,
      adresas: document.getElementById('adresas').value.trim(),
      vertinimai: [v1, v2, v3],
      vidurkis: vidurkis
    };
    console.log(duomenys);

    const eilutes = [
      'Vardas: ' + duomenys.vardas,
      'Pavardė: ' + duomenys.pavarde,
      'El. paštas: ' + duomenys.epastas,
      'Tel. Numeris: ' + duomenys.telefonas,
      'Adresas: ' + duomenys.adresas,
      'Vertinimai: ' + duomenys.vertinimai.join(', '),
      duomenys.vardas + ' ' + duomenys.pavarde + ': ' + vidurkis.toFixed(2)
    ];
    rezultatas.innerHTML = '';
    eilutes.forEach(function (tekstas) {
      const p = document.createElement('p');
      p.textContent = tekstas; // textContent – saugu, nevykdo HTML
      rezultatas.appendChild(p);
    });
  });

  // ---------- Išvalyti ----------
  isvalyti.addEventListener('click', function () {
    forma.reset();
    laukai.forEach(function (l) {
      l.classList.remove('klaida', 'tinka');
      l.nextElementSibling.textContent = '';
    });
    rezultatas.innerHTML = '';
    siusti.disabled = true;
  });
});
