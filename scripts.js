/**
 * Invoice Generator - script.js
 * Clean, aligned, production-ready
 */

document.addEventListener("DOMContentLoaded", () => {
  // Set today as default date
  const dateInput = document.getElementById("invoiceDate");
  if (dateInput) {
    dateInput.value = new Date().toISOString().split("T")[0];
  }

  // Initial row
  addItemRow();
  updateTotals();

  // Event listeners
  document.getElementById("addItemBtn").addEventListener("click", addItemRow);
  document.getElementById("downloadBtn").addEventListener("click", generatePDF);
  document.addEventListener("input", updateTotals);
});

/* =========================
   ITEM ROW MANAGEMENT
========================= */

function addItemRow() {
  const tbody = document.querySelector("#itemsTable tbody");
  if (!tbody) return;

  const row = document.createElement("tr");

  row.innerHTML = `
    <td><input type="text" class="item-name" placeholder="Item name"></td>
    <td><input type="text" class="item-desc" placeholder="Description"></td>
    <td><input type="number" class="item-qty" value="1" min="1"></td>
    <td><input type="number" class="item-price" value="0" min="0" step="0.01"></td>
    <td class="line-total">Rs.0.00</td>
    <td>
      <button type="button" class="delete-item">×</button>
    </td>
  `;

  row.querySelector(".delete-item").addEventListener("click", () => {
    row.remove();
    updateTotals();
  });

  tbody.appendChild(row);
}

/* =========================
   CALCULATIONS
========================= */

function updateTotals() {
  let subtotal = 0;

  document.querySelectorAll("#itemsTable tbody tr").forEach((row) => {
    const qty = parseFloat(row.querySelector(".item-qty").value) || 0;
    const price = parseFloat(row.querySelector(".item-price").value) || 0;

    const lineTotal = qty * price;
    subtotal += lineTotal;

    row.querySelector(".line-total").textContent = "Rs." + lineTotal.toFixed(2);
  });

  const cgst = subtotal * 0.09;
  const sgst = subtotal * 0.09;
  const total = subtotal + cgst + sgst;

  setMoney("subtotal", subtotal);
  setMoney("cgst", cgst);
  setMoney("sgst", sgst);
  setMoney("totalAmount", total);
}

function setMoney(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = "Rs." + value.toFixed(2);
}

/* =========================
   PDF GENERATION
========================= */

function generatePDF() {
  // Basic validation
  if (!value("sellerName") || !value("clientName")) {
    alert("Please fill seller and client details.");
    return;
  }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  const money = (v) => "Rs." + Number(v).toFixed(2);

  // Title
  doc.setFontSize(22);
  doc.text("INVOICE", 105, 15, { align: "center" });

  // Invoice meta
  doc.setFontSize(10);
  doc.text(`Invoice No: ${value("invoiceNo")}`, 150, 25);
  doc.text(`Date: ${value("invoiceDate")}`, 150, 30);

  // Seller
  doc.setFontSize(11);
  doc.text("From:", 20, 25);
  doc.text(value("sellerName"), 20, 30);
  doc.text(value("sellerProfession"), 20, 35);
  doc.text(value("sellerEmail"), 20, 40);

  // Client
  doc.text("Bill To:", 20, 55);
  doc.text(value("clientName"), 20, 60);

  let yClient = 65;
  if (value("clientAddress")) {
    doc.text(value("clientAddress"), 20, yClient);
    yClient += 10;
  }
  if (value("clientEmail")) {
    doc.text(value("clientEmail"), 20, yClient);
  }

  // Items table
  const tableRows = [];
  document.querySelectorAll("#itemsTable tbody tr").forEach((row) => {
    const qty = row.querySelector(".item-qty").value;
    const price = row.querySelector(".item-price").value;

    if (!row.querySelector(".item-name").value) return;

    tableRows.push([
      row.querySelector(".item-name").value,
      row.querySelector(".item-desc").value,
      qty,
      money(price),
      money(qty * price),
    ]);
  });

  if (tableRows.length === 0) {
    alert("Please add at least one invoice item.");
    return;
  }

  doc.autoTable({
    startY: 85,
    head: [["Item", "Description", "Qty", "Price", "Total"]],
    body: tableRows,
    theme: "striped",
    headStyles: { fillColor: [99, 102, 241] },
  });

  const finalY = doc.lastAutoTable.finalY + 10;

  // Summary
  doc.text("Subtotal:", 140, finalY);
  doc.text(money(getMoney("subtotal")), 190, finalY, { align: "right" });

  doc.text("CGST (9%):", 140, finalY + 6);
  doc.text(money(getMoney("cgst")), 190, finalY + 6, { align: "right" });

  doc.text("SGST (9%):", 140, finalY + 12);
  doc.text(money(getMoney("sgst")), 190, finalY + 12, { align: "right" });

  doc.setFont("helvetica", "bold");
  doc.text("Total:", 140, finalY + 20);
  doc.text(money(getMoney("totalAmount")), 190, finalY + 20, {
    align: "right",
  });

  // Notes
  if (value("notes")) {
    doc.setFont("helvetica", "normal");
    doc.text("Notes:", 20, finalY + 30);
    doc.text(value("notes"), 20, finalY + 36, { maxWidth: 170 });
  }

  // Save PDF
  const fileName = value("invoiceNo").replace(/[^a-z0-9]/gi, "_");
  doc.save(fileName + ".pdf");
}

/* =========================
   HELPERS
========================= */

function value(id) {
  return document.getElementById(id)?.value || "";
}

function getMoney(id) {
  return (
    parseFloat(document.getElementById(id)?.textContent.replace("Rs.", "")) || 0
  );
}
