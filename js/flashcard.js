let bankKosakata = [];
let antreanKartu = [];
let kartuSaatIni = null;
let filterKategoriAktif = "semua";
let kataKunciPencarian = "";

// DOM Elements Modul Flashcard
const elFlashcard = document.getElementById("flashcard");
const elCardBack = document.getElementById("card-back-content");
const elSrsButtons = document.getElementById("srs-buttons");
const elCardKata = document.getElementById("card-kata");
const elCardArti = document.getElementById("card-arti");
const elCardContoh = document.getElementById("card-contoh");
const elCardTerjemahan = document.getElementById("card-terjemahan");
const elEmptyMsg = document.getElementById("flashcard-empty-msg");
const elFilterKategori = document.getElementById("filter-kategori-vocab");
const elCariVocab = document.getElementById("cari-vocab");
const elSisaKartu = document.getElementById("sisa-kartu-count");

function muatDataFlashcard() {
    fetch('data/kosakata-n5.json')
        .then(response => response.json())
        .then(data => {
            bankKosakata = data;
            isiOpsiKategori();
            prosesAntreanSRS();
        })
        .catch(err => console.error("Gagal memuat database kosakata:", err));
}

function isiOpsiKategori() {
    if (!elFilterKategori) return;
    const kategoriUnik = [...new Set(bankKosakata.map(item => item.kategori))].sort();
    elFilterKategori.innerHTML = '<option value="semua">Semua Kategori</option>';
    kategoriUnik.forEach(kat => {
        const opt = document.createElement("option");
        opt.value = kat;
        opt.innerText = kat;
        elFilterKategori.appendChild(opt);
    });
}

function prosesAntreanSRS() {
    // Ambil riwayat SRS dari localStorage
    const riwayatSRS = WebStorage.ambil("srs_progress") || {};
    const hariIni = new Date();

    let sumberData = bankKosakata;

    if (filterKategoriAktif !== "semua") {
        sumberData = sumberData.filter(item => item.kategori === filterKategoriAktif);
    }
    if (kataKunciPencarian.trim() !== "") {
        const kk = kataKunciPencarian.toLowerCase();
        sumberData = sumberData.filter(item =>
            item.kata.toLowerCase().includes(kk) ||
            item.arti.toLowerCase().includes(kk) ||
            item.furigana.toLowerCase().includes(kk)
        );
    }

    // Filter kartu: Tampilkan kartu baru ATAU yang tanggal ulasannya sudah jatuh tempo (<= hari ini)
    antreanKartu = sumberData.filter(item => {
        const dataUser = riwayatSRS[item.id];
        if (!dataUser) return true; // Kartu baru belum pernah dipelajari

        const tanggalUlasan = new Date(dataUser.nextReview);
        return tanggalUlasan <= hariIni; // Sudah waktunya diulang
    });

    tampilkanKartuBerikutnya();
}

function tampilkanKartuBerikutnya() {
    // Reset tampilan kartu ke kondisi tertutup (front side)
    elCardBack.classList.add("hidden");
    elSrsButtons.classList.add("hidden");

    if (elSisaKartu) elSisaKartu.innerText = antreanKartu.length;

    if (antreanKartu.length === 0) {
        elFlashcard.classList.add("hidden");
        elEmptyMsg.classList.remove("hidden");
        kartuSaatIni = null;
        return;
    }

    elFlashcard.classList.remove("hidden");
    elEmptyMsg.classList.add("hidden");

    // Ambil kartu pertama dari antrean
    kartuSaatIni = antreanKartu[0];
    elCardKata.innerHTML = `<ruby>${kartuSaatIni.kata}<rt>${kartuSaatIni.furigana}</rt></ruby>`;
    elCardArti.innerText = kartuSaatIni.arti;
    elCardContoh.innerHTML = kartuSaatIni.contohKalimat;
    if (elCardTerjemahan) elCardTerjemahan.innerText = kartuSaatIni.terjemahan;
}

// Efek Flip Kartu saat diklik
elFlashcard.addEventListener("click", () => {
    if (!kartuSaatIni || !elCardBack.classList.contains("hidden")) return;
    elCardBack.classList.remove("hidden");
    elSrsButtons.classList.remove("hidden");
});

// Logika Algoritma SRS saat tombol status ditekan
document.querySelectorAll(".btn-srs").forEach(button => {
    button.addEventListener("click", (e) => {
        e.stopPropagation(); // Mencegah efek trigger klik card container

        const statusPilihan = button.getAttribute("data-status");
        let tambahHari = 1;

        if (statusPilihan === "ragu") tambahHari = 3;
        if (statusPilihan === "hafal") tambahHari = 7;
        // Hitung tanggal ulasan berikutnya
        const nextReviewDate = new Date();
        nextReviewDate.setDate(nextReviewDate.getDate() + tambahHari);

        // Update record ke localStorage
        const riwayatSRS = WebStorage.ambil("srs_progress") || {};
        riwayatSRS[kartuSaatIni.id] = {
            status: statusPilihan,
            nextReview: nextReviewDate.toISOString()
        };
        WebStorage.simpan("srs_progress", riwayatSRS);

        // Buang kartu yang sudah dijawab dari antrean aplikasi saat ini
        antreanKartu.shift();
        tampilkanKartuBerikutnya();
    });
});

if (elFilterKategori) {
    elFilterKategori.addEventListener("change", (e) => {
        filterKategoriAktif = e.target.value;
        prosesAntreanSRS();
    });
}

if (elCariVocab) {
    elCariVocab.addEventListener("input", (e) => {
        kataKunciPencarian = e.target.value;
        prosesAntreanSRS();
    });
}
