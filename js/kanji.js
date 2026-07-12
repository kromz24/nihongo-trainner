let daftarKanji = [];
let statusHafalKanji = WebStorage.ambil("kanji_progress") || {};
let kanjiTerpilih = null;
let kataKunciKanji = "";

// DOM Elements Modul Kanji
const elKanjiGrid = document.getElementById("kanji-grid");
const elKanjiModal = document.getElementById("kanji-modal");
const elCloseModal = document.getElementById("close-modal");
const elBtnToggleHafal = document.getElementById("btn-toggle-hafal");
const elCariKanji = document.getElementById("cari-kanji");

// DOM Detail Modal
const mKanjiChar = document.getElementById("modal-kanji-char");
const mKanjiArti = document.getElementById("modal-kanji-arti");
const mKanjiOnyomi = document.getElementById("modal-kanji-onyomi");
const mKanjiKunyomi = document.getElementById("modal-kanji-kunyomi");

function muatDataKanji() {
    fetch('data/kanji-n5.json')
        .then(res => res.json())
        .then(data => {
            daftarKanji = data;
            renderKanjiGrid();
        })
        .catch(err => console.error("Gagal memuat database kanji:", err));
}

function renderKanjiGrid() {
    elKanjiGrid.innerHTML = "";
    let jumlahHafal = 0;

    let dataTampil = daftarKanji;
    if (kataKunciKanji.trim() !== "") {
        const kk = kataKunciKanji.toLowerCase();
        dataTampil = dataTampil.filter(item =>
            item.kanji.includes(kataKunciKanji) ||
            item.arti.toLowerCase().includes(kk) ||
            item.onyomi.toLowerCase().includes(kk) ||
            item.kunyomi.toLowerCase().includes(kk)
        );
    }

    daftarKanji.forEach(item => {
        if (statusHafalKanji[item.id]) jumlahHafal++;
    });

    if (dataTampil.length === 0) {
        elKanjiGrid.innerHTML = '<p class="kanji-empty-search">Tidak ada kanji yang cocok dengan pencarian.</p>';
    }

    dataTampil.forEach(item => {
        const kotakKanji = document.createElement("div");
        kotakKanji.classList.add("kanji-item");
        kotakKanji.innerText = item.kanji;

        // Jika statusnya sudah dihafal, beri warna hijau
        if (statusHafalKanji[item.id]) {
            kotakKanji.classList.add("hafal-status");
        }

        // Klik kotak kanji untuk buka detail modal pop-up
        kotakKanji.addEventListener("click", () => bukaDetailKanji(item));
        elKanjiGrid.appendChild(kotakKanji);
    });

    // Update Progress Bar
    const elProgressText = document.getElementById("kanji-progress-text");
    const elProgressFill = document.getElementById("kanji-progress-fill");

    elProgressText.innerText = `${jumlahHafal} dari ${daftarKanji.length} Kanji Hafal`;
    const persentase = (jumlahHafal / daftarKanji.length) * 100 || 0;
    elProgressFill.style.width = `${persentase}%`;
}

function bukaDetailKanji(kanjiObj) {
    kanjiTerpilih = kanjiObj;
    mKanjiChar.innerText = kanjiObj.kanji;
    mKanjiArti.innerText = kanjiObj.arti;
    mKanjiOnyomi.innerText = kanjiObj.onyomi;
    mKanjiKunyomi.innerText = kanjiObj.kunyomi;

    // Sesuaikan teks tombol modal
    if (statusHafalKanji[kanjiObj.id]) {
        elBtnToggleHafal.innerText = "Belum Hafal ❌";
        elBtnToggleHafal.classList.add("btn-hafal-aktif");
    } else {
        elBtnToggleHafal.innerText = "Tandai Hafal ✅";
        elBtnToggleHafal.classList.remove("btn-hafal-aktif");
    }

    elKanjiModal.classList.remove("hidden");
}

// Event untuk menutup modal
elCloseModal.addEventListener("click", () => elKanjiModal.classList.add("hidden"));
elKanjiModal.addEventListener("click", (e) => {
    if (e.target === elKanjiModal) elKanjiModal.classList.add("hidden");
});

// Aksi tombol ganti status hafal di dalam modal
elBtnToggleHafal.addEventListener("click", () => {
    if (!kanjiTerpilih) return;

    if (statusHafalKanji[kanjiTerpilih.id]) {
        delete statusHafalKanji[kanjiTerpilih.id]; // Hapus status hafal
    } else {
        statusHafalKanji[kanjiTerpilih.id] = true; // Setel jadi hafal
    }

    WebStorage.simpan("kanji_progress", statusHafalKanji);
    renderKanjiGrid();
    elKanjiModal.classList.add("hidden");
});

if (elCariKanji) {
    elCariKanji.addEventListener("input", (e) => {
        kataKunciKanji = e.target.value;
        renderKanjiGrid();
    });
}
