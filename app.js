const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwE8RqE0apZA2lt1z-bMI1ceTgW7E9qNKoWdKnNRv6QPAug47OM5CNbcmmjMr3mpy0f/exec";

const DATA = {
  Laptop: ["Asus", "Acer", "Lenovo", "HP", "Dell"],
  CCTV: ["Hikvision", "Dahua"],
  DVR: ["Hilook", "Hikvision"],
  Processor: ["Intel", "AMD"],
  SSD: ["Seagate", "Samsumg", "Gigabyte", "MSI", "XT"],
  HDD: ["Seagate", "Samsung"],
  RAM: ["Gigabyte", "Samsung"],
  VGA: ["MSI", "Asus", "Nvidia"],
  Monitor: ["Lenovo", "Asus"],
  Keyboard: ["Logitech"],
  Server: ["Intel", "Amd"],
  OS: ["Windows", "Mac OS"],
};


let state = { category: null, brand: null, cart: [] };

const rupiah = n => "Rp " + new Intl.NumberFormat("id-ID").format(n);

price.addEventListener("input", () => {
  price.value = new Intl.NumberFormat("id-ID")
    .format(price.value.replace(/\D/g, ""));
});

function renderKategori() {
  kategori.innerHTML = "";
  Object.keys(DATA).forEach(k => {
    kategori.innerHTML += `
    <div class="card" onclick="pickKategori(this,'${k}')">${k}</div>`;
  });
}

function pickKategori(el, k) {
  document.querySelectorAll(".card").forEach(x => x.classList.remove("active"));
  el.classList.add("active");
  state.category = k;
  brandBox.classList.remove("hidden");
  brand.innerHTML = "";
  DATA[k].forEach(b => {
    brand.innerHTML += `
    <div class="card" onclick="pickBrand(this,'${b}')">${b}</div>`;
  });
}

function pickBrand(el, b) {
  document.querySelectorAll("#brand .card").forEach(x => x.classList.remove("active"));
  el.classList.add("active");
  state.brand = b;
  inputBox.classList.remove("hidden");
}

function addCart() {
  if (!productId.value || !qty.value || !price.value) return alert("Lengkapi");
  const harga = Number(price.value.replace(/\D/g, ""));
  state.cart.push({
    id: productId.value,
    category: state.category,
    brand: state.brand,
    qty: +qty.value,
    price: harga
  });
  productId.value = qty.value = price.value = "";
  renderCart();
}

function renderCart() {
  cart.innerHTML = "";
  let sub = 0;

  state.cart.forEach((i, index) => {
    const t = i.qty * i.price;
    sub += t;

    cart.innerHTML += `
      <tr>
        <td>${i.category}-${i.brand}</td>
        <td>${i.qty}</td>
        <td>${rupiah(t)}</td>
        <td class="action">
          <button onclick="editItem(${index})">✏️</button>
          <button onclick="deleteItem(${index})">🗑️</button>
        </td>
      </tr>
    `;
  });

  const ppnVal = sub * 0.11;
  document.getElementById("sub").innerText = "Subtotal: " + rupiah(sub);
  document.getElementById("ppn").innerText = "PPN 11%: " + rupiah(ppnVal);
  document.getElementById("grand").innerText = "Total: " + rupiah(sub + ppnVal);
}


function checkout() {
  if (state.cart.length === 0) {
    alert("Keranjang kosong");
    return;
  }

  const sub = state.cart.reduce(
    (a, b) => a + b.qty * b.price, 0
  );

  const ppnVal = sub * 0.11;
  const total = sub + ppnVal;

  // render struk dulu
  renderReceipt();

  //  KIRIM KE SPREADSHEET (FORM – AMAN DARI CORS)
  const form = document.createElement("form");
  form.method = "POST";
  form.action = SCRIPT_URL;
  form.style.display = "none";

  const input = document.createElement("input");
  input.type = "hidden";
  input.name = "data";
  input.value = JSON.stringify({
    items: state.cart,
    ppn: ppnVal,
    total: total
  });

  form.appendChild(input);
  document.body.appendChild(form);
  form.submit();

  // 🔹 PRINT
  setTimeout(() => {
    window.print();
    state.cart = [];
    renderCart();
    form.remove();
  }, 300);
}

function generateReceipt() {
  const items = document.getElementById("receipt-items");
  items.innerHTML = "";

  let sub = 0;

  state.cart.forEach(i => {
    const t = i.qty * i.price;
    sub += t;

    items.innerHTML += `
      <tr>
        <td>${i.category}-${i.brand}</td>
        <td>${i.qty}</td>
        <td>${rupiah(t)}</td>
      </tr>
    `;
  });

  const ppn = sub * 0.11;

  document.getElementById("receipt-sub").innerText =
    "Subtotal : " + rupiah(sub);

  document.getElementById("receipt-ppn").innerText =
    "PPN 11% : " + rupiah(ppn);

  document.getElementById("receipt-total").innerText =
    "TOTAL : " + rupiah(sub + ppn);
}

function printReceipt() {
  if (state.cart.length === 0) {
    alert("Keranjang kosong");
    return;
  }
  document.getElementById("receipt-date").innerText =
    new Date().toLocaleString("id-ID");


  const box = document.getElementById("receipt-items");
  box.innerHTML = "";

  let sub = 0;

  state.cart.forEach(i => {
    const total = i.qty * i.price;
    sub += total;

    box.innerHTML += `
      <tr>
        <td>${i.category}-${i.brand}</td>
        <td>${i.qty}</td>
        <td>${rupiah(total)}</td>
      </tr>
    `;
  });

  const ppn = sub * 0.11;

  document.getElementById("receipt-sub").innerText =
    "Subtotal : " + rupiah(sub);

  document.getElementById("receipt-ppn").innerText =
    "PPN 11% : " + rupiah(ppn);

  document.getElementById("receipt-total").innerText =
    "TOTAL : " + rupiah(sub + ppn);

  window.print();
}



renderKategori();
// ===== DARK MODE =====
const toggle = document.getElementById("darkToggle");
const label = document.getElementById("modeLabel");

function setMode(isDark) {
  document.body.classList.toggle("dark", isDark);
  label.innerText = isDark ? "Dark Mode" : "Light Mode";
  localStorage.setItem("dark", isDark);
}

if (localStorage.getItem("dark") === "true") {
  toggle.checked = true;
  setMode(true);
} else {
  setMode(false);
}

toggle.addEventListener("change", () => {
  setMode(toggle.checked);
});
function deleteItem(index) {
  if (!confirm("Hapus item ini?")) return;
  state.cart.splice(index, 1);
  renderCart();
}

function editItem(index) {
  const item = state.cart[index];

  productId.value = item.id;
  qty.value = item.qty;
  price.value = new Intl.NumberFormat("id-ID").format(item.price);

  state.cart.splice(index, 1);
  renderCart();
}
function renderReceipt() {
  const itemsBox = document.getElementById("receipt-items");
  itemsBox.innerHTML = "";

  let sub = 0;

  state.cart.forEach(item => {
    const total = item.qty * item.price;
    sub += total;

    itemsBox.innerHTML += `
      <tr>
        <td>${item.category}-${item.brand}</td>
        <td>${item.qty}</td>
        <td>${rupiah(total)}</td>
      </tr>
    `;
  });

  const ppnVal = sub * 0.11;

  document.getElementById("receipt-sub").innerText =
    "Subtotal : " + rupiah(sub);

  document.getElementById("receipt-ppn").innerText =
    "PPN 11% : " + rupiah(ppnVal);

  document.getElementById("receipt-total").innerText =
    "TOTAL : " + rupiah(sub + ppnVal);
}
function renderAnalysis(transactions) {
  let totalSales = 0;
  let totalItems = 0;

  transactions.forEach(tx => {
    totalSales += tx.total;
    tx.items.forEach(item => {
      totalItems += item.qty;
    });
  });

  document.getElementById("total-sales").innerText =
    formatRupiah(totalSales);

  document.getElementById("total-items").innerText =
    totalItems;

  document.getElementById("total-tx").innerText =
    transactions.length;
}

function showPage(pageId) {
  document.querySelectorAll(".page").forEach(p =>
    p.classList.add("hidden")
  );

  document.getElementById(pageId).classList.remove("hidden");

  if (pageId === "analysis") {
    loadAnalysis();
  }
}

function loadAnalysis() {
  fetch(SCRIPT_URL)
    .then(res => res.json())
    .then(data => {
      document.getElementById("total-sales").innerText =
        rupiah(data.totalSales);

      document.getElementById("total-items").innerText =
        data.totalItems;

      document.getElementById("total-tx").innerText =
        data.totalTx;
    })
    .catch(err => {
      console.error("Analisis error:", err);
      alert("Gagal mengambil data analisis");
    });
}
