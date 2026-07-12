let daftarKatakana = [];
let katakanaSaatIni = null;
let skorKata = WebStorage.ambil("skor_katakana") || 0;
let comboKatakana = 0;
let totalSoalKatakana = 0;
let benarSoalKatakana = 0;
let riwayatKatakanaTerakhir = [];

const displayKatakana = document.getElementById("display-katakana");
const inputRomajiKata = document.getElementById("input-romaji-kata");
const btnCekKata = document.getElementById("btn-cek-kata");
const pesanFeedbackKata = document.getElementById("pesan-feedback-kata");
const skorValueKata = document.getElementById("skor-value-kata");
const comboKatakanaEl = document.getElementById("combo-katakana");
const akurasiKatakanaEl = document.getElementById("akurasi-katakana");

function muatDataKatakana() {
    fetch('data/katakana.json')
        .then(res => res.json())
        .then(data => {
            daftarKatakana = data;
            skorValueKata.innerText = skorKata;
            pilihKatakanaAcak();
        })
        .catch(error => {
            console.error("Gagal memuat data Katakana:", error);
            displayKatakana.innerText = "❌";
        });
}

function pilihKatakanaAcak() {
    let kandidat;
    let percobaan = 0;
    do {
        const indeks = Math.floor(Math.random() * daftarKatakana.length);
        kandidat = daftarKatakana[indeks];
        percobaan++;
    } while (riwayatKatakanaTerakhir.includes(kandidat.huruf) && percobaan < 10 && daftarKatakana.length > 5);

    katakanaSaatIni = kandidat;
    riwayatKatakanaTerakhir.push(kandidat.huruf);
    if (riwayatKatakanaTerakhir.length > 4) riwayatKatakanaTerakhir.shift();

    displayKatakana.innerText = katakanaSaatIni.huruf;
    inputRomajiKata.value = "";
    pesanFeedbackKata.innerText = "";
    pesanFeedbackKata.className = "";
    inputRomajiKata.focus();
}

function perbaruiStatistikSesiKatakana() {
    if (comboKatakanaEl) comboKatakanaEl.innerText = comboKatakana;
    if (akurasiKatakanaEl) {
        const akurasi = totalSoalKatakana === 0 ? 100 : Math.round((benarSoalKatakana / totalSoalKatakana) * 100);
        akurasiKatakanaEl.innerText = akurasi + "%";
    }
}

function cekJawabanKatakana() {
    const jawaban = inputRomajiKata.value.toLowerCase().trim();

    if (jawaban === "") {
        pesanFeedbackKata.innerText = "Ketik dulu jawabanmu, Fuad! 🔥";
        pesanFeedbackKata.className = "feedback-warning";
        return;
    }

    totalSoalKatakana++;

    if (jawaban === katakanaSaatIni.romaji) {
        comboKatakana++;
        benarSoalKatakana++;
        pesanFeedbackKata.innerText = comboKatakana >= 5 ? `🔥 正解！Combo x${comboKatakana}!` : "🎉 正解 (Benar)!";
        pesanFeedbackKata.className = "feedback-success";

        const bonus = comboKatakana >= 5 ? 15 : 10;
        skorKata += bonus;
        skorValueKata.innerText = skorKata;
        WebStorage.simpan("skor_katakana", skorKata);
        perbaruiStatistikSesiKatakana();

        setTimeout(pilihKatakanaAcak, 700);
    } else {
        comboKatakana = 0;
        pesanFeedbackKata.innerText = `❌ Salah! Harusnya "${katakanaSaatIni.romaji}"`;
        pesanFeedbackKata.className = "feedback-error";
        perbaruiStatistikSesiKatakana();
    }
}

btnCekKata.addEventListener("click", cekJawabanKatakana);
inputRomajiKata.addEventListener("keypress", (e) => { if (e.key === "Enter") cekJawabanKatakana(); });
