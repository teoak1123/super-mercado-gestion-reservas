const defaultProducts = [
    { sku: "SKU-9081", name: "Cereal Integral Avena 500g", category: "Abarrotes", qty: 140, price: 4.50, min: 20 },
    { sku: "SKU-2311", name: "Leche Entera Ultra Pasteurizada 1L", category: "Lácteos", qty: 12, price: 1.20, min: 30 },
    { sku: "SKU-5432", name: "Filete de Salmón Premium 1kg", category: "Perecederos", qty: 25, price: 22.00, min: 8 },
    { sku: "SKU-7761", name: "Shampoo Purificante Control Grasa", category: "Cuidado Personal", qty: 65, price: 6.80, min: 15 }
];

const defaultAllocations = [
    { id: "ALC-102", client: "Distribuciones Exclusivas S.A.", productSku: "SKU-9081", qty: 40, date: "2026-06-30", status: "active" },
    { id: "ALC-105", client: "Hoteles del Valle Corp", productSku: "SKU-5432", qty: 10, date: "2026-06-25", status: "pending" }
];

let products = JSON.parse(localStorage.getItem("sami_products")) || defaultProducts;
let allocations = JSON.parse(localStorage.getItem("sami_allocations")) || defaultAllocations;

document.addEventListener("DOMContentLoaded", () => {
    initNavigation();
    initModals();
    initForms();
    renderAll();
});

function initNavigation() {
    document.querySelectorAll(".nav-btn").forEach(btn => {
        btn.addEventListener("click", (e) => {
            document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));
            document.querySelectorAll(".app-section").forEach(s => s.classList.remove("active"));
            
            e.target.classList.add("active");
            document.getElementById(e.target.dataset.target).classList.add("active");
        });
    });
}

function initModals() {
    const prodModal = document.getElementById("product-modal");
    document.getElementById("open-product-modal").addEventListener("click", () => {
        document.getElementById("product-form").reset();
        document.getElementById("product-idx").value = "";
        document.getElementById("modal-title").innerText = "Registrar Item";
        prodModal.classList.add("active");
    });
    document.getElementById("close-product-modal").addEventListener("click", () => prodModal.classList.remove("active"));

    const allocModal = document.getElementById("allocation-modal");
    document.getElementById("open-allocation-modal").addEventListener("click", () => {
        document.getElementById("allocation-form").reset();
        populateProductDropdown();
        allocModal.classList.add("active");
    });
    document.getElementById("close-allocation-modal").addEventListener("click", () => allocModal.classList.remove("active"));
}

function initForms() {
    document.getElementById("product-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const idx = document.getElementById("product-idx").value;
        const pData = {
            sku: document.getElementById("prod-sku").value,
            name: document.getElementById("prod-name").value,
            category: document.getElementById("prod-category").value,
            qty: parseInt(document.getElementById("prod-qty").value),
            price: parseFloat(document.getElementById("prod-price").value),
            min: parseInt(document.getElementById("prod-min").value)
        };

        if (idx === "") {
            products.push(pData);
        } else {
            products[parseInt(idx)] = pData;
        }

        saveToStorage();
        renderAll();
        document.getElementById("product-modal").classList.remove("active");
    });

    document.getElementById("allocation-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const aData = {
            id: "ALC-" + Math.floor(100 + Math.random() * 900),
            client: document.getElementById("alloc-client").value,
            productSku: document.getElementById("alloc-product").value,
            qty: parseInt(document.getElementById("alloc-qty").value),
            date: document.getElementById("alloc-date").value,
            status: "pending"
        };

        allocations.push(aData);
        saveToStorage();
        renderAll();
        document.getElementById("allocation-modal").classList.remove("active");
    });
}

function populateProductDropdown() {
    const dropdown = document.getElementById("alloc-product");
    dropdown.innerHTML = "";
    products.forEach(p => {
        const opt = document.createElement("option");
        opt.value = p.sku;
        opt.innerText = `${p.name} (${p.sku})`;
        dropdown.appendChild(opt);
    });
}

function renderAll() {
    renderDashboard();
    renderInventory();
    renderAllocations();
}

function renderDashboard() {
    let totalVal = 0;
    let alertCount = 0;

    products.forEach(p => {
        totalVal += p.qty * p.price;
        if (p.qty <= p.min) alertCount++;
    });

    document.getElementById("kpi-total-value").innerText = "$" + totalVal.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    document.getElementById("kpi-alerts-count").innerText = alertCount;
    document.getElementById("kpi-allocations-count").innerText = allocations.length;
}

function renderInventory() {
    const tbody = document.getElementById("products-tbody");
    tbody.innerHTML = "";

    products.forEach((p, idx) => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${p.sku}</td>
            <td>${p.name}</td>
            <td>${p.category}</td>
            <td style="${p.qty <= p.min ? 'color: #ffbe0b; font-weight: bold;' : ''}">${p.qty}</td>
            <td>$${p.price.toFixed(2)}</td>
            <td>${p.min}</td>
            <td>
                <button class="btn-icon edit" onclick="editProduct(${idx})">⚡</button>
                <button class="btn-icon delete" onclick="deleteProduct(${idx})">✖</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function renderAllocations() {
    const tbody = document.getElementById("allocations-tbody");
    tbody.innerHTML = "";

    allocations.forEach((a, idx) => {
        const p = products.find(prod => prod.sku === a.productSku);
        const pName = p ? p.name : a.productSku;
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${a.id}</td>
            <td>${pName}</td>
            <td>${a.client}</td>
            <td>${a.qty} u</td>
            <td>${a.date}</td>
            <td><span class="status-badge ${a.status}">${a.status === 'active' ? 'consolidado' : 'reserva'}</span></td>
            <td>
                ${a.status === 'pending' ? `<button class="btn-icon edit" onclick="consolidateAlloc(${idx})">✔</button>` : ''}
                <button class="btn-icon delete" onclick="deleteAlloc(${idx})">✖</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function editProduct(idx) {
    const p = products[idx];
    document.getElementById("product-idx").value = idx;
    document.getElementById("prod-sku").value = p.sku;
    document.getElementById("prod-name").value = p.name;
    document.getElementById("prod-category").value = p.category;
    document.getElementById("prod-qty").value = p.qty;
    document.getElementById("prod-price").value = p.price;
    document.getElementById("prod-min").value = p.min;
    
    document.getElementById("modal-title").innerText = "Modificar Registro Técnico";
    document.getElementById("product-modal").classList.add("active");
}

function deleteProduct(idx) {
    products.splice(idx, 1);
    saveToStorage();
    renderAll();
}

function consolidateAlloc(idx) {
    const a = allocations[idx];
    const p = products.find(prod => prod.sku === a.productSku);
    if (p && p.qty >= a.qty) {
        p.qty -= a.qty;
        a.status = "active";
        saveToStorage();
        renderAll();
    } else {
        alert("Existencias insuficientes para consolidar el lote.");
    }
}

function deleteAlloc(idx) {
    allocations.splice(idx, 1);
    saveToStorage();
    renderAll();
}

function saveToStorage() {
    localStorage.setItem("sami_products", JSON.stringify(products));
    localStorage.setItem("sami_allocations", JSON.stringify(allocations));
}
