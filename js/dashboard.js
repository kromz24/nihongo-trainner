function perbaruiDashboard() {
    // 1. Ambil data dari localStorage
    const skorHiragana = WebStorage.ambil("skor_hiragana") || 0;
    const skorKatakana = WebStorage.ambil("skor_katakana") || 0;
    const progressSRS = WebStorage.ambil("srs_progress") || {};
    const progressKanji = WebStorage.ambil("kanji_progress") || {};
    const progressGrammar = WebStorage.ambil("grammar_progress") || {};

    // 2. Hitung jumlah item
    const totalVocabDiulas = Object.keys(progressSRS).length;
    const totalKanjiHafal = Object.keys(progressKanji).length;
    const totalGrammarPaham = Object.keys(progressGrammar).length;
    const totalXP = skorHiragana + skorKatakana;

    // 3. Render ke elemen HTML Dashboard
    const elSkor = document.getElementById("stat-score");
    const elVocab = document.getElementById("stat-vocab");
    const elKanji = document.getElementById("stat-kanji");
    const elGrammar = document.getElementById("stat-grammar");

    if (elSkor) elSkor.innerText = totalXP;
    if (elVocab) elVocab.innerText = totalVocabDiulas;
    if (elKanji) elKanji.innerText = totalKanjiHafal;
    if (elGrammar) elGrammar.innerText = totalGrammarPaham;

    // Total kanji & grammar (untuk keterangan "dari X")
    fetch('data/kanji-n5.json').then(r => r.json()).then(data => {
        const el = document.getElementById("stat-kanji-total");
        if (el) el.innerText = "dari " + data.length;
    }).catch(() => {});

    fetch('data/grammar-n5.json').then(r => r.json()).then(data => {
        const el = document.getElementById("stat-grammar-total");
        if (el) el.innerText = "dari " + data.length;
    }).catch(() => {});

    // 4. Hitung Streak Harian
    hitungStreakBelajar();
}

function hitungStreakBelajar() {
    const statusStreak = WebStorage.ambil("streak_data") || { count: 0, lastDate: null };
    const hariIni = new Date().toDateString();

    if (statusStreak.lastDate) {
        const tanggalTerakhir = new Date(statusStreak.lastDate);
        const tanggalSekarang = new Date();

        const selisihWaktu = tanggalSekarang.getTime() - tanggalTerakhir.getTime();
        const selisihHari = Math.floor(selisihWaktu / (1000 * 3600 * 24));

        if (selisihHari === 1) {
            statusStreak.count += 1;
            statusStreak.lastDate = hariIni;
            WebStorage.simpan("streak_data", statusStreak);
        } else if (selisihHari > 1) {
            statusStreak.count = 1;
            statusStreak.lastDate = hariIni;
            WebStorage.simpan("streak_data", statusStreak);
        }
    } else {
        statusStreak.count = 1;
        statusStreak.lastDate = hariIni;
        WebStorage.simpan("streak_data", statusStreak);
    }

    const elStreak = document.getElementById("stat-streak");
    if (elStreak) elStreak.innerText = statusStreak.count;
}

// Fungsi pembantu pemicu update streak saat user aktif belajar di web
function picuAktivitasBelajar() {
    const statusStreak = WebStorage.ambil("streak_data") || { count: 0, lastDate: null };
    const hariIni = new Date().toDateString();

    if (statusStreak.lastDate !== hariIni) {
        statusStreak.lastDate = hariIni;
        if (statusStreak.count === 0) statusStreak.count = 1;
        WebStorage.simpan("streak_data", statusStreak);
    }
}
