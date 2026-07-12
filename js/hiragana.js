// 1. State Aplikasi
let daftarHuruf = [];
let hurufSaatIni = null;
let skor = WebStorage.ambil("skor_hiragana") || 0;
let comboHiragana = 0;
let totalSoalHiragana = 0;
let benarSoalHiragana = 0;
let riwayatHurufTerakhir = [];

// 2. DOM Elements
const displayHuruf = document.getElementById("display-huruf");
const inputRomaji = document.getElementById("input-romaji");
const btnCek = document.getElementById("btn-cek");
const pesanFeedback = document.getElementById("pesan-feedback");
const skorValue = document.getElementById("skor-value");
const comboHiraganaEl = document.getElementById("combo-hiragana");
const akurasiHiraganaEl = document.getElementById("akurasi-hiragana");

// 3. Fungsi Load Data JSON
function muatDataHiragana() {
    fetch('data/hiragana.json')
        .then(response => response.json())
        .then(data => {
            daftarHuruf = data;
            skorValue.innerText = skor;
            pilihHurufAcak();
        })
        .catch(error => {
            console.error("Gagal memuat data Hiragana:", error);
            displayHuruf.innerText = "❌";
        });
}

// 4. Fungsi Acak Huruf (menghindari 3 huruf terakhir supaya tidak berulang terus)
function pilihHurufAcak() {
    let kandidat;
    let percobaan = 0;
    do {
        const indeksAcak = Math.floor(Math.random() * daftarHuruf.length);
        kandidat = daftarHuruf[indeksAcak];
        percobaan++;
    } while (riwayatHurufTerakhir.includes(kandidat.huruf) && percobaan < 10 && daftarHuruf.length > 5);

    hurufSaatIni = kandidat;
    riwayatHurufTerakhir.push(kandidat.huruf);
    if (riwayatHurufTerakhir.length > 4) riwayatHurufTerakhir.shift();

    displayHuruf.innerText = hurufSaatIni.huruf;
    inputRomaji.value = "";
    pesanFeedback.innerText = "";
    pesanFeedback.className = "";
    inputRomaji.focus();
}

function perbaruiStatistikSesi() {
    if (comboHiraganaEl) comboHiraganaEl.innerText = comboHiragana;
    if (akurasiHiraganaEl) {
        const akurasi = totalSoalHiragana === 0 ? 100 : Math.round((benarSoalHiragana / totalSoalHiragana) * 100);
        akurasiHiraganaEl.innerText = akurasi + "%";
    }
}

// 5. Logika Validasi
function cekJawaban() {
    const jawabanUser = inputRomaji.value.toLowerCase().trim();

    if (jawabanUser === "") {
        pesanFeedback.innerText = "Ketik dulu jawabanmu, Fuad! 🔥";
        pesanFeedback.className = "feedback-warning";
        return;
    }

    totalSoalHiragana++;

    if (jawabanUser === hurufSaatIni.romaji) {
        comboHiragana++;
        benarSoalHiragana++;
        pesanFeedback.innerText = comboHiragana >= 5 ? `🔥 Benar! Combo x${comboHiragana}!` : "🎉 Benar! Sugoi!";
        pesanFeedback.className = "feedback-success";

        const bonus = comboHiragana >= 5 ? 15 : 10;
        skor += bonus;
        skorValue.innerText = skor;
        WebStorage.simpan("skor_hiragana", skor);
        perbaruiStatistikSesi();

        setTimeout(pilihHurufAcak, 700);
    } else {
        comboHiragana = 0;
        pesanFeedback.innerText = `❌ Salah! Harusnya "${hurufSaatIni.romaji}"`;
        pesanFeedback.className = "feedback-error";
        perbaruiStatistikSesi();
    }
}

// 6. Event Listeners
btnCek.addEventListener("click", cekJawaban);
inputRomaji.addEventListener("keypress", function(event) {
    if (event.key === "Enter") {
        cekJawaban();
    }
});
