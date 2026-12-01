
let keranjang = [];

const formatRupiah = angka =>
    "Rp" + angka.toLocaleString("id-ID");

// TAMBAH PRODUK
function tambahKeranjang(nama, harga) {

    let produkAda = keranjang.find(
        item => item.nama === nama
    );

    if (produkAda) {
        produkAda.jumlah++;
    } else {
        keranjang.push({
            nama: nama,
            harga: harga,
            jumlah: 1
        });
    }

    updateKeranjang();

    alert(nama + " berhasil ditambahkan!");
}

// UPDATE KERANJANG DAN CHECKOUT
function updateKeranjang() {

    let totalBarang = keranjang.reduce(
        (total, item) => total + item.jumlah, 0
    );

    document.getElementById("jumlah-cart").innerText =
        totalBarang;

    tampilkanRingkasan();
}

// HITUNG TOTAL
function hitungTotal() {

    return keranjang.reduce(
        (total, item) =>
            total + (item.harga * item.jumlah), 0
    );
}

// TAMPILKAN RINGKASAN
function tampilkanRingkasan() {

    const tempat = document.getElementById("ringkasanProduk");
    const total = document.getElementById("totalCheckout");

    if (keranjang.length === 0) {
        tempat.innerHTML = "<p>Belum ada produk dipilih.</p>";
        total.innerText = "Rp0";
        return;
    }

    tempat.innerHTML = keranjang.map(item => `
        <div class="checkout-item">
            <span>${item.nama} x ${item.jumlah}</span>
            <strong>${formatRupiah(item.harga * item.jumlah)}</strong>
        </div>
    `).join("");

    total.innerText = formatRupiah(hitungTotal());
}

// LIHAT KERANJANG
function lihatKeranjang() {

    document.getElementById("checkout").scrollIntoView({
        behavior: "smooth"
    });

    if (keranjang.length === 0) {
        alert("Keranjang belanja masih kosong!");
    }
}

// PENCARIAN PRODUK
function cariProduk() {

    let keyword = document.getElementById("search")
        .value.toLowerCase();

    let produk = document.querySelectorAll(".product-card");
    let ditemukan = 0;

    produk.forEach(item => {

        let nama = item.querySelector("h3")
            .innerText.toLowerCase();

        if (nama.includes(keyword)) {
            item.style.display = "block";
            ditemukan++;
        } else {
            item.style.display = "none";
        }
    });

    if (ditemukan === 0) {
        alert("Produk tidak ditemukan!");
    }
}

// CHECKOUT WHATSAPP

function checkoutWhatsApp() {

    if (keranjang.length === 0) {
        alert("Keranjang masih kosong!");
        return;
    }

    const nama = document.getElementById("namaPembeli").value.trim();
    const nomor = document.getElementById("nomorPembeli").value.trim();
    const alamat = document.getElementById("alamatPembeli").value.trim();

    if (!nama || !nomor || !alamat) {
        alert("Mohon lengkapi semua data pembeli!");
        return;
    }

    if (!/^[0-9+\-\s]{9,16}$/.test(nomor)) {
        alert("Nomor WhatsApp tidak valid!");
        return;
    }

    // AMBIL DATA PRODUK
    let daftarProduk = JSON.parse(
        localStorage.getItem("ohmymart_produk") || "null"
    );

    if (!Array.isArray(daftarProduk)) {
        daftarProduk = [
            { id: 1, nama: "Indomie Goreng", harga: 3500, stok: 20 },
            { id: 2, nama: "Teh Pucuk", harga: 4000, stok: 20 },
            { id: 3, nama: "Biskuit Cokelat", harga: 8000, stok: 20 },
            { id: 4, nama: "Sabun Mandi", harga: 6000, stok: 20 }
        ];
    }

    // HITUNG JUMLAH PRODUK YANG DIPESAN
    const jumlahDipesan = {};

    keranjang.forEach(item => {
        jumlahDipesan[item.nama] =
            (jumlahDipesan[item.nama] || 0) + item.jumlah;
    });

    // CEK KETERSEDIAAN STOK
    for (const namaProduk in jumlahDipesan) {
        const produk = daftarProduk.find(
            item => item.nama === namaProduk
        );

        if (!produk) {
            alert("Produk " + namaProduk + " tidak ditemukan!");
            return;
        }

        if (Number(produk.stok) < jumlahDipesan[namaProduk]) {
            alert(
                "Stok " + namaProduk + " tidak mencukupi! " +
                "Stok tersedia: " + produk.stok
            );
            return;
        }
    }

    // KURANGI STOK
    for (const namaProduk in jumlahDipesan) {
        const produk = daftarProduk.find(
            item => item.nama === namaProduk
        );

        produk.stok =
            Number(produk.stok) - jumlahDipesan[namaProduk];
    }

    localStorage.setItem(
        "ohmymart_produk",
        JSON.stringify(daftarProduk)
    );

    // BUAT PESAN WHATSAPP
    let pesan = "HALO OHMYMART!\n";
    pesan += "Saya ingin memesan produk:\n\n";

    keranjang.forEach(item => {
        pesan += `${item.nama} x ${item.jumlah} = ${formatRupiah(item.harga * item.jumlah)}\n`;
    });

    pesan += `\nTotal: ${formatRupiah(hitungTotal())}`;
    pesan += `\n\nNama: ${nama}`;
    pesan += `\nNomor Pembeli: ${nomor}`;
    pesan += `\nAlamat: ${alamat}`;

    const nomorToko = "6281584972124";

    const url = "https://wa.me/" + nomorToko +
        "?text=" + encodeURIComponent(pesan);

    // SIMPAN RIWAYAT PESANAN
    const pesananBaru = {
        nama: nama,
        nomor: nomor,
        alamat: alamat,
        produk: keranjang.map(item =>
            `${item.nama} (${item.jumlah})`
        ).join(", "),
        total: hitungTotal(),
        tanggal: new Date().toLocaleString("id-ID")
    };

    let riwayat = JSON.parse(
        localStorage.getItem("ohmymart_pesanan") || "[]"
    );

    riwayat.push(pesananBaru);

    localStorage.setItem(
        "ohmymart_pesanan",
        JSON.stringify(riwayat)
    );

    // PERBARUI TAMPILAN PRODUK
    if (typeof tampilkanProdukToko === "function") {
        tampilkanProdukToko();
    }

    // BUKA WHATSAPP
    window.open(url, "_blank");
}


// ENTER UNTUK MENCARI
document.getElementById("search").addEventListener(
    "keypress", function(event) {
        if (event.key === "Enter") {
            cariProduk();
        }
    }
);

console.log("OhMyMart berhasil dijalankan!");

// ==================================
// KATALOG PRODUK DINAMIS OHMYMART
// ==================================
function getGambarProduk(nama) {
    const gambar = {
        "Indomie Goreng": "🍜",
        "Teh Pucuk": "🥤",
        "Biskuit Cokelat": "🍪",
        "Sabun Mandi": "🧴"
    };

    return gambar[nama] || "🛍️";
}
function tampilkanProdukToko() {
    const daftar = document.getElementById("daftarProduk");

    if (!daftar) return;

    const produk = JSON.parse(
        localStorage.getItem("ohmymart_produk")
    ) || [
        { id: 1, nama: "Indomie Goreng", harga: 3500, stok: 20 },
        { id: 2, nama: "Teh Pucuk", harga: 4000, stok: 20 },
        { id: 3, nama: "Biskuit Cokelat", harga: 8000, stok: 20 },
        { id: 4, nama: "Sabun Mandi", harga: 6000, stok: 20 }
    ];

    daftar.innerHTML = "";

    if (produk.length === 0) {
        daftar.innerHTML = "<p>Belum ada produk tersedia.</p>";
        return;
    }

    produk.forEach(function(item) {
        const namaAman = String(item.nama).replace(/[&<>"']/g, function(karakter) {
            return {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            }[karakter];
        });

        const namaUntukTombol = JSON.stringify(String(item.nama));

        daftar.innerHTML += `
            <div class="product-card">
                <div class="product-image">
    ${getGambarProduk(item.nama)}
</div>
                <h3>${namaAman}</h3>
                <p class="price">
                    Rp${Number(item.harga).toLocaleString("id-ID")}
                </p>
                <p>Stok: ${Number(item.stok)}</p>

                <button
                    onclick='tambahKeranjang(${namaUntukTombol}, ${Number(item.harga)})'
                    ${Number(item.stok) <= 0 ? "disabled" : ""}>
                    ${Number(item.stok) <= 0 ? "Stok Habis" : "+ Keranjang"}
                </button>
            </div>
        `;
    });
}

// Jalankan katalog ketika halaman dibuka
tampilkanProdukToko();