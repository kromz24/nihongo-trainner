// Wrapper khusus untuk mempermudah keluar masuk data ke localStorage
const WebStorage = {
    simpan(kunci, nilai) {
        try {
            localStorage.setItem(kunci, JSON.stringify(nilai));
        } catch (e) {
            console.error("Gagal menyimpan data:", e);
        }
    },

    ambil(kunci) {
        try {
            const data = localStorage.getItem(kunci);
            return data ? JSON.parse(data) : null;
        } catch (e) {
            console.error("Gagal membaca data:", e);
            return null;
        }
    }
};
