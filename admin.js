
// ==================================
// 1. CEK LOGIN ADMIN
// ==================================

if (sessionStorage.getItem("ohmymart_login") !== "true") {
    window.location.replace("login.html");
}

// ==================================
// 2. DATA PRODUK
// ==================================

let produk = JSON.parse(localStorage.getItem("ohmymart_produk")) || [
    { id: 1, nama: "Indomie Goreng", harga: 3500, stok: 20 },
    { id: 2, nama: "Teh Pucuk", harga: 4000, stok: 20 },
    { id: 3, nama: "Biskuit Cokelat", harga: 8000, stok: 20 },
    { id: 4, nama: "Sabun Mandi", harga: 6000, stok: 20 }
];

function simpanKeStorage() {
    localStorage.setItem("ohmymart_produk", JSON.stringify(produk));
}

// Simpan data awal jika belum ada
if (!localStorage.getItem("ohmymart_produk")) {
    simpanKeStorage();
}

// ==================================
// 3. MENAMPILKAN PRODUK
// ==================================

function escapeHTML(teks) {
    return String(teks).replace(/[&<>"']/g, function (karakter) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        }[karakter];
    });
}

function tampilkanProdukAdmin() {
    const daftar = document.getElementById("daftarProdukAdmin");

    daftar.innerHTML = "";

    produk.forEach(function (item) {
        daftar.innerHTML += `
            <tr>
                <td>${escapeHTML(item.nama)}</td>
                <td>Rp${Number(item.harga).toLocaleString("id-ID")}</td>
                <td>${Number(item.stok)}</td>
                <td>
                    <button class="btn-edit"
                        onclick="editProduk(${Number(item.id)})">
                        Edit
                    </button>

                    <button class="btn-hapus"
                        onclick="hapusProduk(${Number(item.id)})">
                        Hapus
                    </button>
                </td>
            </tr>
        `;
    });

    document.getElementById("totalProduk").textContent = produk.length;
}

// ==================================
// 4. TAMBAH DAN EDIT PRODUK
// ==================================

function simpanProduk() {
    const id = document.getElementById("editId").value;
    const nama = document.getElementById("namaProduk").value.trim();
    const harga = Number(document.getElementById("hargaProduk").value);
    const stok = Number(document.getElementById("stokProduk").value);

    if (nama === "" || harga <= 0 || stok < 0 ||
        document.getElementById("hargaProduk").value === "" ||
        document.getElementById("stokProduk").value === "") {
        alert("Mohon isi data produk dengan benar!");
        return;
    }

    if (id !== "") {
        const index = produk.findIndex(item => item.id === Number(id));

        if (index !== -1) {
            produk[index] = {
                id: Number(id),
                nama: nama,
                harga: harga,
                stok: stok
            };
        }

        alert("Produk berhasil diperbarui!");
    } else {
        produk.push({
            id: Date.now(),
            nama: nama,
            harga: harga,
            stok: stok
        });

        alert("Produk berhasil ditambahkan!");
    }

    simpanKeStorage();
    tampilkanProdukAdmin();
    resetFormProduk();
}

// ==================================
// 5. EDIT PRODUK
// ==================================

function editProduk(id) {
    const item = produk.find(p => p.id === id);

    if (!item) return;

    document.getElementById("editId").value = item.id;
    document.getElementById("namaProduk").value = item.nama;
    document.getElementById("hargaProduk").value = item.harga;
    document.getElementById("stokProduk").value = item.stok;

    document.getElementById("judulForm").textContent = "Edit Produk";

    document.getElementById("produk").scrollIntoView({
        behavior: "smooth"
    });
}

// ==================================
// 6. HAPUS PRODUK
// ==================================

function hapusProduk(id) {
    const yakin = confirm("Yakin ingin menghapus produk ini?");

    if (!yakin) return;

    produk = produk.filter(item => item.id !== id);

    simpanKeStorage();
    tampilkanProdukAdmin();
    resetFormProduk();

    alert("Produk berhasil dihapus!");
}

// ==================================
// 7. RESET FORM
// ==================================

function resetFormProduk() {
    document.getElementById("editId").value = "";
    document.getElementById("namaProduk").value = "";
    document.getElementById("hargaProduk").value = "";
    document.getElementById("stokProduk").value = "";

    document.getElementById("judulForm").textContent = "Tambah Produk Baru";
}

// ==================================
// 8. MENAMPILKAN PESANAN
// ==================================

function tampilkanPesanan() {
    let pesanan = JSON.parse(
        localStorage.getItem("ohmymart_pesanan") || "[]"
    );

    const daftar = document.getElementById("daftarPesanan");

    daftar.innerHTML = "";

    let pendapatan = 0;

    pesanan.forEach(function (item, index) {

        if (!item.status) {
            item.status = "Menunggu Konfirmasi";
        }

        pendapatan += Number(item.total || 0);

        daftar.innerHTML += `
            <tr>
                <td>${escapeHTML(item.nama || "-")}</td>
                <td>${escapeHTML(item.nomor || "-")}</td>
                <td>${escapeHTML(item.alamat || "-")}</td>
                <td>${escapeHTML(item.produk || "-")}</td>
                <td>Rp${Number(item.total || 0).toLocaleString("id-ID")}</td>
                <td>${escapeHTML(item.tanggal || "-")}</td>
                <td>
                    <select onchange="ubahStatusPesanan(${index}, this.value)">
                        <option value="Menunggu Konfirmasi" ${item.status === "Menunggu Konfirmasi" ? "selected" : ""}>Menunggu Konfirmasi</option>
                        <option value="Diproses" ${item.status === "Diproses" ? "selected" : ""}>Diproses</option>
                        <option value="Sedang Dikirim" ${item.status === "Sedang Dikirim" ? "selected" : ""}>Sedang Dikirim</option>
                        <option value="Selesai" ${item.status === "Selesai" ? "selected" : ""}>Selesai</option>
                    </select>
                </td>
            </tr>
        `;
    });

    localStorage.setItem(
        "ohmymart_pesanan",
        JSON.stringify(pesanan)
    );

    document.getElementById("totalPesanan").textContent = pesanan.length;

    document.getElementById("pendapatan").textContent =
        "Rp" + pendapatan.toLocaleString("id-ID");
}

// FUNGSI MENGUBAH STATUS PESANAN
function ubahStatusPesanan(index, statusBaru) {

    let pesanan = JSON.parse(
        localStorage.getItem("ohmymart_pesanan") || "[]"
    );

    const daftarStatus = [
        "Menunggu Konfirmasi",
        "Diproses",
        "Sedang Dikirim",
        "Selesai"
    ];

    if (!pesanan[index] || !daftarStatus.includes(statusBaru)) {
        return;
    }

    pesanan[index].status = statusBaru;

    localStorage.setItem(
        "ohmymart_pesanan",
        JSON.stringify(pesanan)
    );

    tampilkanPesanan();

    alert("Status pesanan berhasil diperbarui!");
}

// ==================================
// 9. LOGOUT ADMIN
// ==================================

function logoutAdmin() {
    sessionStorage.removeItem("ohmymart_login");
    window.location.replace("login.html");
}

// ==================================
// 10. JALANKAN DASHBOARD
// ==================================

tampilkanProdukAdmin();
tampilkanPesanan();