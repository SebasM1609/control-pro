const money = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
});

const storageKey = "control-pro-state";
const today = new Date().toISOString().slice(0, 10);

const defaultState = {
  products: [
    { name: "Arroz Diana 500g", category: "Granos", stock: 8, minStock: 12, cost: 2100, price: 2800, sold: 42 },
    { name: "Aceite 900ml", category: "Despensa", stock: 5, minStock: 10, cost: 9300, price: 11800, sold: 31 },
    { name: "Pan tajado", category: "Panaderia", stock: 18, minStock: 8, cost: 3900, price: 5600, sold: 28 },
    { name: "Leche entera 1L", category: "Lacteos", stock: 11, minStock: 16, cost: 3300, price: 4300, sold: 37 },
    { name: "Cafe molido 250g", category: "Bebidas", stock: 22, minStock: 7, cost: 7200, price: 9600, sold: 24 },
  ],
  sales: [
    {
      date: today,
      total: 68400,
      profit: 18400,
      paymentMethod: "Efectivo",
      customerId: "",
      customerName: "",
      items: [
        { name: "Aceite 900ml", quantity: 3, price: 11800, cost: 9300 },
        { name: "Leche entera 1L", quantity: 6, price: 4300, cost: 3300 },
      ],
    },
  ],
  expenses: [
    { category: "Fijo", note: "Arriendo local", amount: 1250000, date: today },
    { category: "Compra", note: "Proveedor lacteos", amount: 420000, date: today },
    { category: "Fijo", note: "Servicios publicos", amount: 310000, date: today },
    { category: "Operacion", note: "Transporte", amount: 85000, date: today },
  ],
  customers: [
    { name: "Maria Gomez", phone: "300 555 1920", balance: 142000, payments: [] },
    { name: "Carlos Ruiz", phone: "311 800 4410", balance: 98000, payments: [] },
    { name: "Restaurante El Punto", phone: "604 222 9011", balance: 276000, payments: [] },
  ],
};

let state = loadState();
let saleItems = [];

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function loadState() {
  const savedState = localStorage.getItem(storageKey);
  if (!savedState) return clone(defaultState);

  const parsed = JSON.parse(savedState);
  return {
    products: parsed.products || clone(defaultState.products),
    sales: parsed.sales || [],
    expenses: parsed.expenses || [],
    customers: parsed.customers || [],
  };
}

function saveState() {
  localStorage.setItem(storageKey, JSON.stringify(state));
}

function isCurrentMonth(date) {
  return date?.slice(0, 7) === today.slice(0, 7);
}

function paymentLabel(method) {
  return method === "Fiado" ? "Credito" : method || "Efectivo";
}

function renderAll() {
  renderDashboard();
  renderProducts();
  renderSaleControls();
  renderSaleItems();
  renderSaleCustomerOptions();
  renderSalesHistory();
  renderExpenses();
  renderCustomers();
  renderReports();
}

function renderDashboard() {
  const todaySales = state.sales.filter((sale) => sale.date === today);
  const salesTotal = todaySales.reduce((sum, sale) => sum + sale.total, 0);
  const profitTotal = todaySales.reduce((sum, sale) => sum + sale.profit, 0);
  const monthExpenses = state.expenses.filter((expense) => isCurrentMonth(expense.date));
  const expensesTotal = monthExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  const debtTotal = state.customers.reduce((sum, customer) => sum + customer.balance, 0);
  const debtors = state.customers.filter((customer) => customer.balance > 0).length;
  const margin = salesTotal ? Math.round((profitTotal / salesTotal) * 100) : 0;
  const alerts = state.products.filter((product) => product.stock <= product.minStock);

  document.querySelector("#metric-sales").textContent = money.format(salesTotal);
  document.querySelector("#metric-sales-detail").textContent = `${todaySales.length} ventas hoy`;
  document.querySelector("#metric-profit").textContent = money.format(profitTotal);
  document.querySelector("#metric-profit-detail").textContent = `Margen ${margin}%`;
  document.querySelector("#metric-expenses").textContent = money.format(expensesTotal);
  document.querySelector("#metric-expenses-detail").textContent = `${monthExpenses.length} gastos este mes`;
  document.querySelector("#metric-debt").textContent = money.format(debtTotal);
  document.querySelector("#metric-debt-detail").textContent = `${debtors} clientes en cartera`;

  document.querySelector("#stock-alerts").innerHTML =
    alerts
      .map(
        (product) => `
          <tr>
            <td>${product.name}</td>
            <td>${product.stock}</td>
            <td>${product.minStock}</td>
          </tr>
        `,
      )
      .join("") ||
    `
      <tr>
        <td colspan="3">No hay productos por debajo del minimo.</td>
      </tr>
    `;

  document.querySelector("#ranking").innerHTML =
    [...state.products]
      .sort((a, b) => b.sold - a.sold)
      .slice(0, 4)
      .map(
        (product, index) => `
          <div class="rank-row">
            <div>
              <strong>${index + 1}. ${product.name}</strong>
              <span>${product.sold} unidades vendidas</span>
            </div>
            <strong>${money.format(product.price * product.sold)}</strong>
          </div>
        `,
      )
      .join("") || `<p class="empty-state">Aun no hay productos.</p>`;

  document.querySelector("#insight-text").textContent = alerts.length
    ? `Tienes ${alerts.length} productos con pocas existencias. Prioriza ${alerts
        .slice(0, 3)
        .map((product) => product.name)
        .join(", ")} para no perder ventas.`
    : "Tu inventario esta sano. Revisa el ranking para planear la proxima compra.";
}

function renderProducts() {
  document.querySelector("#products-table").innerHTML =
    state.products
      .map((product, index) => {
        const low = product.stock <= product.minStock;
        return `
          <tr>
            <td>${product.name}</td>
            <td>${product.category}</td>
            <td>${product.stock}</td>
            <td>${money.format(product.price)}</td>
            <td><span class="badge ${low ? "warn" : ""}">${low ? "Bajo" : "Bien"}</span></td>
            <td>
              <div class="row-actions">
                <button class="small-button" data-edit-product="${index}">Editar</button>
                <button class="small-button danger" data-delete-product="${index}">Borrar</button>
              </div>
            </td>
          </tr>
        `;
      })
      .join("") ||
    `
      <tr>
        <td colspan="6">No hay productos registrados.</td>
      </tr>
    `;
}

function renderSaleControls() {
  document.querySelector("#sale-product").innerHTML =
    state.products
      .map((product, index) => `<option value="${index}">${product.name} - ${money.format(product.price)} (${product.stock})</option>`)
      .join("") || `<option value="">Sin productos</option>`;
}

function renderSaleCustomerOptions() {
  document.querySelector("#sale-customer").innerHTML =
    state.customers
      .map((customer, index) => `<option value="${index}">${customer.name} - saldo ${money.format(customer.balance)}</option>`)
      .join("") || `<option value="">Sin clientes</option>`;
}

function renderSaleItems() {
  const total = saleItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  document.querySelector("#sale-list").innerHTML = saleItems.length
    ? saleItems
        .map(
          (item, index) => `
            <div class="sale-row">
              <div>
                <strong>${item.name}</strong>
                <span>${item.quantity} x ${money.format(item.price)}</span>
              </div>
              <div class="row-actions">
                <strong>${money.format(item.price * item.quantity)}</strong>
                <button class="small-button danger" data-remove-sale-item="${index}">Quitar</button>
              </div>
            </div>
          `,
        )
        .join("")
    : `<p class="empty-state">No hay productos agregados.</p>`;
  document.querySelector("#sale-total").textContent = money.format(total);
}

function renderSalesHistory() {
  document.querySelector("#sales-history").innerHTML =
    state.sales
      .slice()
      .reverse()
      .map(
        (sale, reverseIndex) => {
          const index = state.sales.length - 1 - reverseIndex;
          return `
            <div class="list-row">
              <div>
                <strong>${money.format(sale.total)}</strong>
                <span>${sale.date} - ${paymentLabel(sale.paymentMethod)}${sale.customerName ? ` - ${sale.customerName}` : ""} - ganancia ${money.format(sale.profit)}</span>
              </div>
              <button class="small-button danger" data-delete-sale="${index}">Borrar</button>
            </div>
          `;
        },
      )
      .join("") || `<p class="empty-state">Aun no hay ventas registradas.</p>`;
}

function renderReceipt(sale) {
  const receiptNumber = sale.receiptNumber || state.sales.indexOf(sale) + 1 || state.sales.length;
  const rows = sale.items
    .map(
      (item) => `
        <tr>
          <td>${item.name}</td>
          <td>${item.quantity}</td>
          <td>${money.format(item.price)}</td>
          <td>${money.format(item.price * item.quantity)}</td>
        </tr>
      `,
    )
    .join("");

  document.querySelector("#sale-receipt").hidden = false;
  document.querySelector("#sale-receipt").innerHTML = `
    <h3>Recibo #${String(receiptNumber).padStart(4, "0")}</h3>
    <p><span>Fecha</span><strong>${sale.date}</strong></p>
    <p><span>Metodo</span><strong>${paymentLabel(sale.paymentMethod)}</strong></p>
    ${sale.customerName ? `<p><span>Cliente</span><strong>${sale.customerName}</strong></p>` : ""}
    <table class="receipt-table">
      <thead>
        <tr>
          <th>Producto</th>
          <th>Cant.</th>
          <th>Precio</th>
          <th>Subtotal</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
    <p><span>Total</span><strong>${money.format(sale.total)}</strong></p>
    <div class="receipt-actions">
      <button class="ghost-button" type="button" id="print-receipt">Imprimir recibo</button>
    </div>
  `;
}

function hideReceipt() {
  document.querySelector("#sale-receipt").hidden = true;
  document.querySelector("#sale-receipt").innerHTML = "";
}

function resetSaleForm({ keepReceipt = false } = {}) {
  saleItems = [];
  document.querySelector("#sale-quantity").value = 1;
  document.querySelector("#sale-payment-method").value = "Efectivo";
  document.querySelector("#sale-customer-wrap").hidden = true;
  document.querySelector("#sale-customer").value = "";
  if (!keepReceipt) hideReceipt();
  renderSaleItems();
}

function renderExpenses() {
  document.querySelector("#expenses-list").innerHTML =
    state.expenses
      .map(
        (expense, index) => `
          <div class="list-row">
            <div>
              <strong>${expense.note}</strong>
              <span>${expense.category} - ${expense.date}</span>
            </div>
            <div class="row-actions">
              <strong>${money.format(expense.amount)}</strong>
              <button class="small-button" data-edit-expense="${index}">Editar</button>
              <button class="small-button danger" data-delete-expense="${index}">Borrar</button>
            </div>
          </div>
        `,
      )
      .join("") || `<p class="empty-state">No hay gastos registrados.</p>`;
}

function renderCustomers() {
  document.querySelector("#customers-list").innerHTML =
    state.customers
      .map(
        (customer, index) => `
          <div class="list-row">
            <div>
              <strong>${customer.name}</strong>
              <span>${customer.phone} - saldo ${money.format(customer.balance)}</span>
            </div>
            <div class="row-actions">
              <button class="small-button" data-detail-customer="${index}">Detalle</button>
              <button class="small-button" data-pay-customer="${index}">Abono</button>
              <button class="small-button" data-edit-customer="${index}">Editar</button>
              <button class="small-button danger" data-delete-customer="${index}">Borrar</button>
            </div>
          </div>
        `,
      )
      .join("") || `<p class="empty-state">No hay clientes registrados.</p>`;
}

function getCustomerCreditSales(customer, index) {
  return state.sales.filter((sale) => {
    const isCredit = paymentLabel(sale.paymentMethod) === "Credito";
    const sameId = String(sale.customerId ?? "") === String(index);
    const sameName = sale.customerName && sale.customerName === customer.name;
    return isCredit && (sameId || sameName);
  });
}

function openCustomerDetail(index) {
  const customer = state.customers[index];
  const creditSales = getCustomerCreditSales(customer, index);
  const payments = customer.payments || [];

  document.querySelector("#detail-customer-name").textContent = customer.name;
  document.querySelector("#detail-customer-phone").textContent = customer.phone;
  document.querySelector("#detail-customer-balance").textContent = money.format(customer.balance);
  document.querySelector("#detail-customer-status").textContent = customer.balance > 0 ? "En cartera" : "Al dia";

  document.querySelector("#detail-credit-sales").innerHTML =
    creditSales
      .slice()
      .reverse()
      .map(
        (sale) => `
          <div class="detail-row">
            <div>
              <strong>${money.format(sale.total)}</strong>
              <span>${sale.date} - ${sale.items.length} productos</span>
            </div>
            <span>Ganancia ${money.format(sale.profit)}</span>
          </div>
        `,
      )
      .join("") || `<p class="empty-state">Este cliente no tiene compras a credito registradas.</p>`;

  document.querySelector("#detail-payments").innerHTML =
    payments
      .slice()
      .reverse()
      .map(
        (payment) => `
          <div class="detail-row">
            <div>
              <strong>${money.format(payment.amount)}</strong>
              <span>${payment.date}</span>
            </div>
            <span>Abono</span>
          </div>
        `,
      )
      .join("") || `<p class="empty-state">Este cliente no tiene abonos registrados.</p>`;

  openModal("customer-detail-modal");
}

function groupSum(items, getKey, getValue) {
  return items.reduce((groups, item) => {
    const key = getKey(item);
    groups[key] = (groups[key] || 0) + getValue(item);
    return groups;
  }, {});
}

function renderBarRows(target, rows, emptyText) {
  const max = Math.max(...rows.map((row) => row.value), 0);
  document.querySelector(target).innerHTML = rows.length
    ? rows
        .map((row) => {
          const width = max ? Math.max((row.value / max) * 100, 4) : 0;
          return `
            <div class="report-row">
              <header>
                <strong>${row.label}</strong>
                <span>${row.display || money.format(row.value)}</span>
              </header>
              <div class="bar-track">
                <div class="bar-fill" style="width: ${width}%"></div>
              </div>
            </div>
          `;
        })
        .join("")
    : `<p class="empty-state">${emptyText}</p>`;
}

function renderReports() {
  const monthSales = state.sales.filter((sale) => isCurrentMonth(sale.date));
  const monthExpenses = state.expenses.filter((expense) => isCurrentMonth(expense.date));
  const salesTotal = monthSales.reduce((sum, sale) => sum + sale.total, 0);
  const profitTotal = monthSales.reduce((sum, sale) => sum + sale.profit, 0);
  const expensesTotal = monthExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  const debtTotal = state.customers.reduce((sum, customer) => sum + customer.balance, 0);
  const debtors = state.customers.filter((customer) => customer.balance > 0).length;
  const margin = salesTotal ? Math.round((profitTotal / salesTotal) * 100) : 0;
  const netResult = profitTotal - expensesTotal;

  document.querySelector("#report-month-sales").textContent = money.format(salesTotal);
  document.querySelector("#report-month-sales-detail").textContent = `${monthSales.length} ventas este mes`;
  document.querySelector("#report-month-profit").textContent = money.format(profitTotal);
  document.querySelector("#report-month-margin").textContent = `Margen bruto ${margin}%`;
  document.querySelector("#report-month-expenses").textContent = money.format(expensesTotal);
  document.querySelector("#report-month-expenses-detail").textContent = `${monthExpenses.length} gastos este mes`;
  document.querySelector("#report-net-profit").textContent = money.format(netResult);
  document.querySelector("#report-debt").textContent = money.format(debtTotal);
  document.querySelector("#report-debt-detail").textContent = `${debtors} clientes en cartera`;

  const paymentRows = Object.entries(groupSum(monthSales, (sale) => paymentLabel(sale.paymentMethod), (sale) => sale.total))
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value);

  const expenseRows = Object.entries(groupSum(monthExpenses, (expense) => expense.category, (expense) => expense.amount))
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value);

  const productRows = [...state.products]
    .sort((a, b) => b.sold - a.sold)
    .slice(0, 5)
    .map((product) => ({
      label: product.name,
      value: product.sold,
      display: `${product.sold} unidades`,
    }));

  renderBarRows("#payment-report", paymentRows, "Aun no hay ventas este mes.");
  renderBarRows("#expense-report", expenseRows, "Aun no hay gastos este mes.");
  renderBarRows("#product-report", productRows, "Aun no hay productos vendidos.");

  const topPayment = paymentRows[0]?.label || "sin ventas";
  const topExpense = expenseRows[0]?.label || "sin gastos";
  const topProduct = productRows[0]?.label || "sin lider";
  document.querySelector("#business-reading").innerHTML = `
    <p>El metodo que mas mueve caja este mes es <strong>${topPayment}</strong>.</p>
    <p>La categoria de gasto mas alta es <strong>${topExpense}</strong>.</p>
    <p>El producto lider por unidades es <strong>${topProduct}</strong>.</p>
    <p>Despues de gastos, el resultado estimado del mes es <strong>${money.format(netResult)}</strong>.</p>
  `;
}

function setView(viewId) {
  document.querySelectorAll(".view").forEach((view) => view.classList.remove("active"));
  document.querySelectorAll(".nav-item").forEach((item) => item.classList.remove("active"));
  document.querySelector(`#${viewId}`).classList.add("active");
  document.querySelector(`[data-view="${viewId}"]`)?.classList.add("active");
  document.querySelector("#view-title").textContent = document.querySelector(`[data-view="${viewId}"]`)?.textContent || "Panel";
}

function openModal(modalId) {
  document.querySelector(`#${modalId}`).hidden = false;
}

function closeModal(modalId) {
  const modal = document.querySelector(`#${modalId}`);
  modal.hidden = true;
  modal.querySelector("form")?.reset();
  modal.querySelector("input[type='hidden']")?.setAttribute("value", "");
}

function openProductModal(index = "") {
  document.querySelector("#product-index").value = index;
  document.querySelector("#product-form").reset();

  if (index !== "") {
    const product = state.products[index];
    document.querySelector("#product-name").value = product.name;
    document.querySelector("#product-category").value = product.category;
    document.querySelector("#product-stock").value = product.stock;
    document.querySelector("#product-min-stock").value = product.minStock;
    document.querySelector("#product-cost").value = product.cost || 0;
    document.querySelector("#product-price").value = product.price;
    document.querySelector("#product-sold").value = product.sold;
  }

  openModal("product-modal");
  document.querySelector("#product-name").focus();
}

function openExpenseModal(index = "") {
  document.querySelector("#expense-index").value = index;
  document.querySelector("#expense-form").reset();
  document.querySelector("#expense-date").value = today;

  if (index !== "") {
    const expense = state.expenses[index];
    document.querySelector("#expense-category").value = expense.category;
    document.querySelector("#expense-amount").value = expense.amount;
    document.querySelector("#expense-date").value = expense.date;
    document.querySelector("#expense-note").value = expense.note;
  }

  openModal("expense-modal");
  document.querySelector("#expense-category").focus();
}

function openCustomerModal(index = "") {
  document.querySelector("#customer-index").value = index;
  document.querySelector("#customer-form").reset();

  if (index !== "") {
    const customer = state.customers[index];
    document.querySelector("#customer-name").value = customer.name;
    document.querySelector("#customer-phone").value = customer.phone;
    document.querySelector("#customer-balance").value = customer.balance;
  }

  openModal("customer-modal");
  document.querySelector("#customer-name").focus();
}

function openPaymentModal(index) {
  const customer = state.customers[index];
  document.querySelector("#payment-form").reset();
  document.querySelector("#payment-customer-index").value = index;
  document.querySelector("#payment-customer-name").value = customer.name;
  document.querySelector("#payment-amount").value = Math.min(customer.balance, 50000);
  openModal("payment-modal");
  document.querySelector("#payment-amount").focus();
}

document.querySelectorAll("[data-view]").forEach((button) => {
  button.addEventListener("click", () => setView(button.dataset.view));
});

document.querySelectorAll("[data-view-link]").forEach((button) => {
  button.addEventListener("click", () => setView(button.dataset.viewLink));
});

document.querySelectorAll("[data-close-modal]").forEach((button) => {
  button.addEventListener("click", () => closeModal(button.dataset.closeModal));
});

document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
  backdrop.addEventListener("click", (event) => {
    if (event.target === backdrop) closeModal(backdrop.id);
  });
});

document.querySelector("#quick-sale").addEventListener("click", () => setView("ventas"));
document.querySelector("#new-product").addEventListener("click", () => openProductModal());
document.querySelector("#new-expense").addEventListener("click", () => openExpenseModal());
document.querySelector("#new-customer").addEventListener("click", () => openCustomerModal());
document.querySelector("#close-product-modal").addEventListener("click", () => closeModal("product-modal"));
document.querySelector("#cancel-product").addEventListener("click", () => closeModal("product-modal"));

document.querySelector("#sale-payment-method").addEventListener("change", (event) => {
  document.querySelector("#sale-customer-wrap").hidden = event.target.value !== "Credito";
  hideReceipt();
});

document.querySelector("#sale-product").addEventListener("change", hideReceipt);
document.querySelector("#sale-quantity").addEventListener("input", hideReceipt);
document.querySelector("#sale-customer").addEventListener("change", hideReceipt);

document.querySelector("#sale-list").addEventListener("click", (event) => {
  if (!event.target.matches("[data-remove-sale-item]")) return;
  saleItems.splice(Number(event.target.dataset.removeSaleItem), 1);
  hideReceipt();
  renderSaleItems();
});

document.querySelector("#add-sale").addEventListener("click", () => {
  const productIndex = Number(document.querySelector("#sale-product").value);
  const product = state.products[productIndex];
  const quantity = Number(document.querySelector("#sale-quantity").value);
  const pendingQuantity = saleItems
    .filter((item) => item.productIndex === productIndex)
    .reduce((sum, item) => sum + item.quantity, 0);

  if (!product || quantity <= 0) return;
  if (quantity + pendingQuantity > product.stock) {
    alert(`Solo hay ${product.stock - pendingQuantity} unidades disponibles.`);
    return;
  }

  saleItems.push({
    productIndex,
    name: product.name,
    price: product.price,
    cost: product.cost || 0,
    quantity,
  });
  hideReceipt();
  renderSaleItems();
});

document.querySelector("#clear-sale").addEventListener("click", () => {
  resetSaleForm();
});

document.querySelector("#finish-sale").addEventListener("click", () => {
  if (!saleItems.length) return;

  const total = saleItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const profit = saleItems.reduce((sum, item) => sum + (item.price - item.cost) * item.quantity, 0);
  const paymentMethod = document.querySelector("#sale-payment-method").value;
  const customerIndex = document.querySelector("#sale-customer").value;
  const customer = paymentMethod === "Credito" ? state.customers[Number(customerIndex)] : null;

  if (paymentMethod === "Credito" && !customer) {
    alert("Crea o selecciona un cliente para registrar una venta a credito.");
    return;
  }

  saleItems.forEach((item) => {
    const product = state.products[item.productIndex];
    product.stock -= item.quantity;
    product.sold += item.quantity;
  });

  if (customer) {
    customer.balance += total;
  }

  const sale = {
    receiptNumber: state.sales.length + 1,
    date: today,
    total,
    profit,
    paymentMethod,
    customerId: customer ? customerIndex : "",
    customerName: customer?.name || "",
    items: saleItems.map(({ name, quantity, price, cost }) => ({ name, quantity, price, cost })),
  };

  state.sales.push(sale);

  saveState();
  renderAll();
  resetSaleForm({ keepReceipt: true });
  renderReceipt(sale);
  setView("ventas");
});

document.querySelector("#product-form").addEventListener("submit", (event) => {
  event.preventDefault();

  const index = document.querySelector("#product-index").value;
  const product = {
    name: document.querySelector("#product-name").value.trim(),
    category: document.querySelector("#product-category").value.trim(),
    stock: Number(document.querySelector("#product-stock").value),
    minStock: Number(document.querySelector("#product-min-stock").value),
    cost: Number(document.querySelector("#product-cost").value),
    price: Number(document.querySelector("#product-price").value),
    sold: Number(document.querySelector("#product-sold").value),
  };

  if (index === "") {
    state.products.push(product);
  } else {
    state.products[index] = product;
  }

  saveState();
  closeModal("product-modal");
  renderAll();
});

document.querySelector("#expense-form").addEventListener("submit", (event) => {
  event.preventDefault();

  const index = document.querySelector("#expense-index").value;
  const expense = {
    category: document.querySelector("#expense-category").value.trim(),
    amount: Number(document.querySelector("#expense-amount").value),
    date: document.querySelector("#expense-date").value,
    note: document.querySelector("#expense-note").value.trim(),
  };

  if (index === "") {
    state.expenses.push(expense);
  } else {
    state.expenses[index] = expense;
  }

  saveState();
  closeModal("expense-modal");
  renderAll();
});

document.querySelector("#customer-form").addEventListener("submit", (event) => {
  event.preventDefault();

  const index = document.querySelector("#customer-index").value;
  const customer = {
    name: document.querySelector("#customer-name").value.trim(),
    phone: document.querySelector("#customer-phone").value.trim(),
    balance: Number(document.querySelector("#customer-balance").value),
    payments: index === "" ? [] : state.customers[index].payments || [],
  };

  if (index === "") {
    state.customers.push(customer);
  } else {
    state.customers[index] = customer;
  }

  saveState();
  closeModal("customer-modal");
  renderAll();
});

document.querySelector("#payment-form").addEventListener("submit", (event) => {
  event.preventDefault();

  const index = Number(document.querySelector("#payment-customer-index").value);
  const amount = Number(document.querySelector("#payment-amount").value);
  const customer = state.customers[index];

  customer.balance = Math.max(0, customer.balance - amount);
  customer.payments = customer.payments || [];
  customer.payments.push({ amount, date: today });

  saveState();
  closeModal("payment-modal");
  renderAll();
});

document.addEventListener("click", (event) => {
  const target = event.target;

  if (target.matches("[data-edit-product]")) openProductModal(target.dataset.editProduct);
  if (target.matches("[data-delete-product]")) {
    state.products.splice(Number(target.dataset.deleteProduct), 1);
    saveState();
    renderAll();
  }
  if (target.matches("[data-edit-expense]")) openExpenseModal(target.dataset.editExpense);
  if (target.matches("[data-delete-expense]")) {
    state.expenses.splice(Number(target.dataset.deleteExpense), 1);
    saveState();
    renderAll();
  }
  if (target.matches("[data-edit-customer]")) openCustomerModal(target.dataset.editCustomer);
  if (target.matches("[data-delete-customer]")) {
    state.customers.splice(Number(target.dataset.deleteCustomer), 1);
    saveState();
    renderAll();
  }
  if (target.matches("[data-pay-customer]")) openPaymentModal(Number(target.dataset.payCustomer));
  if (target.matches("[data-detail-customer]")) openCustomerDetail(Number(target.dataset.detailCustomer));
  if (target.matches("[data-delete-sale]")) {
    state.sales.splice(Number(target.dataset.deleteSale), 1);
    saveState();
    renderAll();
  }
  if (target.matches("#print-receipt")) {
    window.print();
  }
});

document.querySelector("#reset-demo").addEventListener("click", () => {
  if (!confirm("Quieres volver a los datos iniciales de la demo?")) return;
  state = clone(defaultState);
  saleItems = [];
  hideReceipt();
  saveState();
  renderAll();
  setView("dashboard");
});

renderAll();
