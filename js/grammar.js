let daftarGrammar = [];
let statusPahamGrammar = WebStorage.ambil("grammar_progress") || {};
let grammarTerpilih = null;
let kataKunciGrammar = "";

const elGrammarList = document.getElementById("grammar-list");
const elGrammarModal = document.getElementById("grammar-modal");
const elCloseGrammarModal = document.getElementById("close-grammar-modal");
const elBtnTogglePaham = document.getElementById("btn-toggle-paham");
const elCariGrammar = document.getElementById("cari-grammar");

const mGrammarPola = document.getElementById("modal-grammar-pola");
const mGrammarPenjelasan = document.getElementById("modal-grammar-penjelasan");
const mGrammarContoh = document.getElementById("modal-grammar-contoh");
const mGrammarTerjemahan = document.getElementById("modal-grammar-terjemahan");

function muatDataGrammar() {
    fetch('data/grammar-n5.json')
        .then(res => res.json())
        .then(data => {
            daftarGrammar = data;
            renderGrammarList();
        })
        .catch(err => console.error("Gagal memuat database grammar:", err));
}

function renderGrammarList() {
    if (!elGrammarList) return;
    elGrammarList.innerHTML = "";
    let jumlahPaham = 0;

    daftarGrammar.forEach(item => {
        if (statusPahamGrammar[item.id]) jumlahPaham++;
    });

    let dataTampil = daftarGrammar;
    if (kataKunciGrammar.trim() !== "") {
        const kk = kataKunciGrammar.toLowerCase();
        dataTampil = dataTampil.filter(item =>
            item.pola.toLowerCase().includes(kk) ||
            item.penjelasan.toLowerCase().includes(kk)
        );
    }

    if (dataTampil.length === 0) {
        elGrammarList.innerHTML = '<p class="kanji-empty-search">Tidak ada pola grammar yang cocok.</p>';
    }

    dataTampil.forEach(item => {
        const kartu = document.createElement("div");
        kartu.classList.add("grammar-card");
        if (statusPahamGrammar[item.id]) kartu.classList.add("paham-status");

        kartu.innerHTML = `
            <div class="grammar-pola">${item.pola}</div>
            <div class="grammar-preview">${item.penjelasan}</div>
            ${statusPahamGrammar[item.id] ? '<span class="badge-paham">✅ Dipahami</span>' : ''}
        `;
        kartu.addEventListener("click", () => bukaDetailGrammar(item));
        elGrammarList.appendChild(kartu);
    });

    const elProgressText = document.getElementById("grammar-progress-text");
    const elProgressFill = document.getElementById("grammar-progress-fill");
    if (elProgressText && elProgressFill) {
        elProgressText.innerText = `${jumlahPaham} dari ${daftarGrammar.length} Pola Dipahami`;
        const persentase = (jumlahPaham / daftarGrammar.length) * 100 || 0;
        elProgressFill.style.width = `${persentase}%`;
    }
}

function bukaDetailGrammar(item) {
    grammarTerpilih = item;
    mGrammarPola.innerText = item.pola;
    mGrammarPenjelasan.innerText = item.penjelasan;
    mGrammarContoh.innerHTML = item.contohKalimat;
    mGrammarTerjemahan.innerText = item.terjemahan;

    if (statusPahamGrammar[item.id]) {
        elBtnTogglePaham.innerText = "Belum Paham ❌";
        elBtnTogglePaham.classList.add("btn-hafal-aktif");
    } else {
        elBtnTogglePaham.innerText = "Tandai Paham ✅";
        elBtnTogglePaham.classList.remove("btn-hafal-aktif");
    }

    elGrammarModal.classList.remove("hidden");
}

if (elCloseGrammarModal) {
    elCloseGrammarModal.addEventListener("click", () => elGrammarModal.classList.add("hidden"));
}
if (elGrammarModal) {
    elGrammarModal.addEventListener("click", (e) => {
        if (e.target === elGrammarModal) elGrammarModal.classList.add("hidden");
    });
}

if (elBtnTogglePaham) {
    elBtnTogglePaham.addEventListener("click", () => {
        if (!grammarTerpilih) return;

        if (statusPahamGrammar[grammarTerpilih.id]) {
            delete statusPahamGrammar[grammarTerpilih.id];
        } else {
            statusPahamGrammar[grammarTerpilih.id] = true;
        }

        WebStorage.simpan("grammar_progress", statusPahamGrammar);
        renderGrammarList();
        elGrammarModal.classList.add("hidden");
    });
}

if (elCariGrammar) {
    elCariGrammar.addEventListener("input", (e) => {
        kataKunciGrammar = e.target.value;
        renderGrammarList();
    });
}
