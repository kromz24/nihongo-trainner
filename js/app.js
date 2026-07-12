document.addEventListener("DOMContentLoaded", () => {
    console.log("NihonGo Trainer Berhasil Dijalankan! 🇯🇵");

    // 1. Inisialisasi memuat data awal untuk seluruh modul aplikasi
    muatDataHiragana();
    muatDataKatakana();
    muatDataFlashcard();
    muatDataKanji();
    muatDataGrammar();
    perbaruiDashboard(); // Menampilkan akumulasi statistik terbaru di awal

    // 2. DOM Elemen untuk tombol-tombol navigasi menu utama
    const btnDashboard = document.getElementById("nav-dashboard");
    const btnHiragana = document.getElementById("nav-hiragana");
    const btnKatakana = document.getElementById("nav-katakana");
    const btnFlashcard = document.getElementById("nav-flashcard");
    const btnKanji = document.getElementById("nav-kanji");
    const btnGrammar = document.getElementById("nav-grammar");

    // 3. DOM Elemen untuk masing-masing kontainer halaman modul
    const modDashboard = document.getElementById("dashboard-module");
    const modHiragana = document.getElementById("hiragana-module");
    const modKatakana = document.getElementById("katakana-module");
    const modFlashcard = document.getElementById("flashcard-module");
    const modKanji = document.getElementById("kanji-module");
    const modGrammar = document.getElementById("grammar-module");

    const semuaTombol = [btnDashboard, btnHiragana, btnKatakana, btnFlashcard, btnKanji, btnGrammar];
    const semuaModul = [modDashboard, modHiragana, modKatakana, modFlashcard, modKanji, modGrammar];

    // 4. Event Listener untuk aksi klik pada setiap tombol menu navigasi
    btnDashboard.addEventListener("click", () => {
        setAktif(btnDashboard, modDashboard);
        perbaruiDashboard();
    });

    btnHiragana.addEventListener("click", () => {
        setAktif(btnHiragana, modHiragana);
        picuAktivitasBelajar();
    });

    btnKatakana.addEventListener("click", () => {
        setAktif(btnKatakana, modKatakana);
        picuAktivitasBelajar();
    });

    btnFlashcard.addEventListener("click", () => {
        setAktif(btnFlashcard, modFlashcard);
        prosesAntreanSRS();
        picuAktivitasBelajar();
    });

    btnKanji.addEventListener("click", () => {
        setAktif(btnKanji, modKanji);
        renderKanjiGrid();
        picuAktivitasBelajar();
    });

    btnGrammar.addEventListener("click", () => {
        setAktif(btnGrammar, modGrammar);
        renderGrammarList();
        picuAktivitasBelajar();
    });

    /**
     * Helper fungsi untuk mengatur kelas aktif pada tombol menu
     * dan menyembunyikan/menampilkan modul halaman secara efisien.
     */
    function setAktif(tombolAktif, modulAktif) {
        semuaTombol.forEach(b => b.classList.remove("active"));
        semuaModul.forEach(m => m.classList.add("hidden"));

        tombolAktif.classList.add("active");
        modulAktif.classList.remove("hidden");
    }
});
