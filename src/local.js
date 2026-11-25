import { sum } from "./data";

export function nextId(rows) {
  const sample = rows[0]?.id || "ID-1";
  const width = (sample.match(/(\d+)$/) || ["", "1"])[1].length;
  const max = rows.reduce((best, row) => {
    const value = Number((String(row.id).match(/(\d+)$/) || ["", "0"])[1]);
    return Math.max(best, value);
  }, 0);
  return `${sample.replace(/\d+$/, "")}${String(max + 1).padStart(width, "0")}`;
}

export const blanks = {
  brands: { name: "", partner: "", email: "", phone: "", domain: "", category: "Ethnic wear", status: "Draft", description: "" },
  partners: { name: "", brand: "", email: "", phone: "", city: "", verification: "Not started", status: "Draft", joined: "10 Nov 2026" },
  websites: { brand: "", url: "", theme: "Ivory editorial", color: "#9D174D", status: "Draft", ssl: "Pending" },
  products: {
    name: "",
    handle: "",
    description: "",
    vendor: "",
    tags: "",
    sku: "",
    barcode: "",
    category: "Kurtis",
    sizes: "S M L",
    colors: "",
    cost: 0,
    supply: 0,
    retail: 0,
    status: "Draft",
    images: [],
  },
  categories: { name: "", parent: "Women's clothing", products: 0, order: 9, status: "Draft" },
  suppliers: {
    name: "",
    legalName: "",
    businessType: "Wholesaler",
    categoryGroup: "Ethnic wear",
    categories: "",
    status: "Active",
    holdReason: "",
    contactName: "",
    contactRole: "",
    mobile: "+91 ",
    whatsapp: "",
    email: "",
    contact: "",
    preferredMethod: "Phone",
    preferredTime: "",
    secondaryName: "",
    secondaryMobile: "",
    secondaryEmail: "",
    address: "",
    area: "",
    city: "",
    state: "",
    pincode: "",
    country: "India",
    mapLink: "",
    pickups: [],
    paymentTerms: "",
    leadTime: "",
    deliveryTerms: "",
    returnPolicy: "",
    internalNotes: "",
    lastVerified: "",
    invoices: 0,
    documents: [
      { id: "gst", label: "GST certificate", state: "Not on file" },
      { id: "pan", label: "PAN", state: "Not on file" },
      { id: "cheque", label: "Cancelled cheque", state: "Not on file" },
    ],
  },
  supplierProducts: {
    supplierId: "",
    supplierName: "",
    productId: "",
    productName: "",
    supplierSku: "",
    platformSku: "",
    category: "",
    variant: "",
    buyingPrice: 0,
    moq: 1,
    leadTime: "",
    availableQty: 0,
    effectiveFrom: "",
    validUntil: "",
    notes: "",
  },
  supplierInvoices: {
    supplierId: "",
    supplier: "",
    purchaseId: "",
    qty: 0,
    amount: 0,
    status: "Demo recorded",
    date: "18 Nov 2026",
    note: "Session demo. Not a tax invoice and not sent.",
  },
  purchases: {
    supplier: "Jaipur Loom House",
    supplierId: "SUP-01",
    product: "Kurti A",
    productId: "PRD-01",
    sku: "",
    qty: 10,
    cost: 0,
    unitPrice: 0,
    warehouse: "Central warehouse",
    qtyReceived: 0,
    qtyDamaged: 0,
    qtyShort: 0,
    status: "Draft",
    date: "10 Nov 2026",
  },
  warehouses: { name: "", city: "Gurugram", bins: 0, inbound: 0, outbound: 0, status: "Operating" },
  inventory: { sku: "", product: "", size: "M", color: "", warehouse: "Central warehouse", onHand: 0, reserved: 0, available: 0, damaged: 0, reorderAt: 12, tags: [] },
  orders: {
    brand: "Aisa Clothing",
    brandId: "BRD-1001",
    partner: "Aisa Studio",
    customer: "Customer · City",
    customerName: "New customer",
    customerPhone: "",
    address: "",
    product: "Kurti A",
    sku: "KUR-001-M-RED",
    qty: 1,
    value: 2000,
    supply: 1700,
    payment: "Pending",
    paymentStatus: "Pending",
    method: "UPI",
    fulfilment: "Confirmed",
    fulfillmentStatus: "New",
    delivery: "Not shipped",
    shippingStatus: "Not Assigned",
    date: "10 Nov 2026",
  },
  fulfilment: { order: "", brand: "", task: "Pick", assignee: "Pick desk", branding: "Company label", status: "Waiting payment check" },
  shipments: {
    order: "",
    courier: "Delhivery",
    awb: "",
    charge: 79,
    status: "Label ready",
    ndrReason: "",
    attempts: 0,
    brand: "",
    customer: "",
    city: "",
    pincode: "",
    payment: "Prepaid",
    shippedAt: "",
    updatedAt: "",
    events: [],
  },
  inspections: { type: "Inbound", ref: "", product: "", qty: 1, result: "Pending", inspector: "Returns bay", notes: "" },
  integrations: { name: "", kind: "Payments", status: "Not Connected", note: "Local sample only.", providerId: "", scope: "platform" },
  labels: { brand: "", type: "Neck label", artwork: "In review", charge: 18, stock: 0, status: "Pending approval" },
  packaging: { name: "", type: "Company", stock: 0, cost: 0, brands: "", status: "Available" },
  returns: { order: "", brand: "", reason: "", condition: "Good", refund: 0, status: "Pending approval" },
  customers: { label: "Customer · City", brand: "", orders: 0, spend: 0, returns: 0, phone: "" },
  payments: { order: "", method: "UPI", amount: 0, status: "Pending", reference: "" },
  expenses: { head: "", amount: 0, month: "Nov 2026", note: "" },
  settlements: { partner: "", sales: 0, supply: 0, margin: 0, adjustments: 0, status: "Pending", date: "10 Nov 2026" },
  onlineRecons: {
    orderId: "",
    brand: "",
    brandId: "",
    provider: "Gateway",
    capturedAmount: 0,
    gatewayRef: "",
    status: "Payment pending",
    gatewayFee: 0,
    refundStatus: "None",
    reconDate: "",
    exception: "",
    paymentType: "Online",
  },
  codRemittances: {
    orderId: "",
    shipmentId: "",
    brand: "",
    brandId: "",
    courier: "Delhivery",
    codAmount: 0,
    deliveryStatus: "",
    cashCollected: "No",
    collectedDate: "",
    remittanceRef: "",
    remittanceAmount: 0,
    reconciledAmount: 0,
    variance: 0,
    expectedRemitDate: "",
    status: "Awaiting delivery",
    exception: "",
  },
  settlementBatches: {
    brand: "",
    brandId: "",
    periodLabel: "",
    cutOff: "",
    orderIds: [],
    eligibleSales: 0,
    fees: 0,
    refunds: 0,
    shippingDeduction: 0,
    adjustments: 0,
    hold: 0,
    netPayable: 0,
    status: "Draft",
    expectedPayoutDate: "",
    holdReason: "",
    failReason: "",
    createdAt: "",
    note: "",
  },
  settlementAdjustments: {
    brand: "",
    brandId: "",
    amount: 0,
    category: "Other",
    relatedOrder: "",
    relatedBatch: "",
    reason: "",
    createdBy: "",
    createdAt: "",
    status: "Pending approval",
  },
  campaigns: { name: "", scope: "Platform", discount: "", starts: "10 Nov 2026", ends: "30 Nov 2026", status: "Scheduled" },
  courses: { title: "", lessons: 1, partners: 0, status: "Draft" },
  tickets: {
    from: "",
    topic: "",
    priority: "Medium",
    status: "Open",
    updated: "10 Nov 2026",
    requesterType: "brand",
    requesterName: "",
    brandName: "",
    subject: "",
    category: "Other",
    description: "",
    assignedTo: null,
    assignedName: null,
    messages: [],
    activityLogs: [],
  },
  supportAgents: {
    name: "",
    email: "",
    phone: "",
    whatsapp: "",
    timezone: "Asia/Kolkata",
    avatar: "",
    status: "Active",
    availability: "Online",
    team: "Brand support",
    skills: [],
    languages: ["Hindi", "English"],
    capacity: 20,
    shift: "Morning 9–5",
    supervisorId: "",
    autoAssign: true,
    notes: "",
    inviteStatus: "Not invited",
  },
  ticketCategories: { name: "", scope: "brand", active: true },
  notices: { title: "", channel: "In-app", audience: "Operations", status: "Draft" },
  staff: { desk: "", department: "Operations", role: "Operations Manager", status: "Active" },
  roles: { name: "", access: "", people: 0 },
  audit: { when: "Just now", actor: "Platform owner", what: "", detail: "Added in this session" },
};

function bump(rows, id, changes) {
  return rows.map((row) => (row.id === id ? { ...row, ...changes } : row));
}

function addStock(db, productName, qty, warehouse = "Central warehouse", sku) {
  const amount = Number(qty) || 0;
  if (amount <= 0) return db.inventory;
  const site = warehouse || "Central warehouse";
  const bin =
    (sku && db.inventory.find((item) => item.sku === sku && item.warehouse === site)) ||
    db.inventory.find((item) => item.product === productName && item.warehouse === site);
  if (bin) {
    return bump(db.inventory, bin.id, {
      onHand: (Number(bin.onHand) || 0) + amount,
      available: (Number(bin.available) || 0) + amount,
    });
  }
  const product = db.products.find((item) => item.name === productName);
  return [
    {
      id: nextId(db.inventory),
      sku: sku || `${product?.sku || "NEW"}-RECV`,
      product: productName,
      size: "Mixed",
      color: "Mixed",
      warehouse: site,
      onHand: amount,
      reserved: 0,
      available: amount,
      damaged: 0,
      reorderAt: 12,
    },
    ...db.inventory,
  ];
}

/** Good units already counted into stock for a purchase. Draft and in-transit count as zero. */
export function receivedGoodQty(po) {
  if (!po) return 0;
  if (po.status !== "Received" && po.status !== "Partially received") return 0;
  const explicit = po.qtyReceived !== "" && po.qtyReceived != null && Number(po.qtyReceived) > 0;
  if (!explicit && po.status === "Received") return Number(po.qty) || 0;
  return Math.max(0, (Number(po.qtyReceived) || 0) - (Number(po.qtyDamaged) || 0));
}

function noteReceipt(db, before, after) {
  const delta = receivedGoodQty(after) - receivedGoodQty(before);
  if (delta <= 0) return { db, note: "" };
  const inventory = addStock(db, after.product, delta, after.warehouse || "Central warehouse", after.sku);
  const supplier = (db.suppliers || []).find((item) => item.id === after.supplierId || item.name === after.supplier);
  const unit = (Number(after.qty) || 0) > 0 ? (Number(after.cost) || 0) / Number(after.qty) : Number(after.unitPrice) || 0;
  const invoices = db.supplierInvoices || [];
  const invoice = {
    id: nextId(invoices.length ? invoices : [{ id: "SINV-00" }]),
    supplierId: supplier?.id || after.supplierId || "",
    supplier: after.supplier,
    purchaseId: after.id,
    qty: delta,
    amount: Math.round(unit * delta),
    status: "Demo recorded",
    date: "18 Nov 2026",
    note: "Session demo created when goods were confirmed. Not sent and not a tax invoice.",
  };
  let next = {
    ...db,
    inventory,
    supplierInvoices: [invoice, ...invoices],
    suppliers: supplier
      ? bump(db.suppliers, supplier.id, { invoices: (Number(supplier.invoices) || 0) + 1 })
      : db.suppliers,
  };
  next = pushLedger(next, {
    sku: after.sku || "",
    product: after.product,
    warehouse: after.warehouse || "Central warehouse",
    mode: "receive",
    qty: delta,
    reason: `PO ${after.id} received`,
  });
  return {
    db: next,
    note: `Added ${delta} sellable ${after.product} at ${after.warehouse || "Central warehouse"}. Session stock only.`,
  };
}

function pushLedger(db, entry) {
  const list = db.inventoryLedger || [];
  return {
    ...db,
    inventoryLedger: [
      {
        id: nextId(list.length ? list : [{ id: "LED-00" }]),
        when: "Just now",
        ...entry,
      },
      ...list,
    ],
  };
}

function moveStock(db, sku, qty, mode) {
  const bin = db.inventory.find((item) => item.sku === sku);
  if (!bin) return { inventory: db.inventory, note: "No matching SKU, stock unchanged.", ledger: null };
  const amount = Math.max(0, Number(qty) || 0);
  if (mode === "reserve") {
    if (bin.available < amount) return { inventory: db.inventory, note: "Not enough available stock to reserve.", ledger: null };
    return {
      inventory: bump(db.inventory, bin.id, { available: bin.available - amount, reserved: bin.reserved + amount }),
      note: `Reserved ${amount} of ${sku}.`,
      ledger: { sku, product: bin.product, warehouse: bin.warehouse, mode: "reserve", qty: amount, reason: "Order packing" },
    };
  }
  if (mode === "release") {
    const freed = Math.min(bin.reserved, amount);
    if (freed <= 0) return { inventory: db.inventory, note: `No reserved units to release for ${sku}.`, ledger: null };
    return {
      inventory: bump(db.inventory, bin.id, { reserved: bin.reserved - freed, available: bin.available + freed }),
      note: `Released ${freed} of ${sku}.`,
      ledger: { sku, product: bin.product, warehouse: bin.warehouse, mode: "release", qty: freed, reason: "Order cancelled" },
    };
  }
  if (mode === "ship") {
    const fromReserved = Math.min(bin.reserved, amount);
    const fromAvailable = Math.min(bin.available, amount - fromReserved);
    const shipped = fromReserved + fromAvailable;
    return {
      inventory: bump(db.inventory, bin.id, {
        reserved: bin.reserved - fromReserved,
        available: bin.available - fromAvailable,
        onHand: Math.max(0, bin.onHand - shipped),
      }),
      note: `Shipped ${shipped} of ${sku}.`,
      ledger: { sku, product: bin.product, warehouse: bin.warehouse, mode: "ship", qty: shipped, reason: "Order shipped" },
    };
  }
  return {
    inventory: bump(db.inventory, bin.id, {
      onHand: bin.onHand + amount,
      available: bin.available + amount,
    }),
    note: `Restocked ${amount}.`,
    ledger: { sku, product: bin.product, warehouse: bin.warehouse, mode: "restock", qty: amount, reason: "Return restock" },
  };
}

function applyStockMove(db, sku, qty, mode) {
  const moved = moveStock(db, sku, qty, mode);
  let next = { ...db, inventory: moved.inventory };
  if (moved.ledger) next = pushLedger(next, moved.ledger);
  return { db: next, note: moved.note };
}

export function cascade(db, collection, before, after) {
  let next = db;
  const notes = [];
  const changed = (key) => before?.[key] !== after?.[key];

  if (collection === "inventory" && before && after) {
    const qtyKeys = ["onHand", "reserved", "available", "damaged", "reorderAt", "warehouse"];
    const touched = qtyKeys.some((key) => changed(key)) || JSON.stringify(before.tags || []) !== JSON.stringify(after.tags || []);
    if (touched) {
      next = pushLedger(next, {
        sku: after.sku,
        product: after.product,
        warehouse: after.warehouse,
        mode: "adjust",
        qty: Number(after.onHand) - Number(before.onHand) || Number(after.available) - Number(before.available) || 0,
        reason: "Manual inventory edit",
      });
      notes.push(`Inventory ${after.sku} adjusted.`);
    }
  }

  if (collection === "purchases") {
    const receipt = noteReceipt(next, before, after);
    if (receipt.note) {
      next = receipt.db;
      notes.push(receipt.note);
    }
  }

  if (collection === "inspections" && changed("result") && after.result === "Pass" && after.type === "Inbound") {
    const purchase = next.purchases.find((item) => item.id === after.ref);
    if (purchase && purchase.status === "Inspection") {
      const received = {
        ...purchase,
        status: "Received",
        qtyReceived: purchase.qtyReceived > 0 ? purchase.qtyReceived : purchase.qty,
        qtyDamaged: Number(purchase.qtyDamaged) || 0,
      };
      const receipt = noteReceipt(next, purchase, received);
      next = {
        ...receipt.db,
        purchases: bump(receipt.db.purchases, purchase.id, {
          status: "Received",
          qtyReceived: received.qtyReceived,
          qtyDamaged: received.qtyDamaged,
        }),
      };
      notes.push(receipt.note || `${purchase.id} marked received. No extra sellable quantity.`);
    }
  }

  if (collection === "inspections" && changed("result") && after.result === "Fail" && after.type === "Return") {
    const ret = next.returns.find((item) => item.id === after.ref);
    if (ret && ret.status === "Inspection") {
      next = { ...next, returns: bump(next.returns, ret.id, { status: "Rejected" }) };
      notes.push(`${ret.id} rejected after quality fail.`);
    }
  }

  if (collection === "payments" && changed("status") && after.order) {
    const payment = after.status === "Pending" ? "COD pending" : after.status;
    next = { ...next, orders: bump(next.orders, after.order, { payment }) };
    notes.push(`Order ${after.order} payment set to ${payment}.`);
  }

  if (collection === "brands" && changed("status")) {
    const website = {
      Active: "Published",
      "Pending approval": "Setup pending",
      "Temporarily suspended": "Suspended",
      Deactivated: "Suspended",
      Closed: "Suspended",
      Draft: "Draft",
    }[after.status] || "Draft";
    const partner = {
      Active: "Active",
      "Pending approval": "Pending approval",
      "Temporarily suspended": "Suspended",
      Deactivated: "Deactivated",
      Closed: "Deactivated",
      Draft: "Draft",
    }[after.status] || after.status;
    next = {
      ...next,
      websites: next.websites.map((site) => (site.brand === after.name ? { ...site, status: website } : site)),
      partners: next.partners.map((person) => (person.brand === after.name ? { ...person, status: partner } : person)),
    };
    notes.push(`Website set to ${website}. Partner set to ${partner}.`);
  }

  if (collection === "shipments" && after?.order && changed("status")) {
    const shippingStatus = {
      "Label ready": "Label Generated",
      "Picked up": "Picked Up",
      "In transit": "In Transit",
      "Out for delivery": "Out for Delivery",
      Delivered: "Delivered",
      NDR: "NDR",
      RTO: "RTO",
      Exception: "Delivery Failed",
    }[after.status] || "In Transit";
    const delivery = {
      Delivered: "Delivered",
      "Label ready": "Label ready",
      RTO: "Returned",
    }[after.status] || "In transit";
    const orderPatch = {
      shippingStatus,
      delivery,
      courier: after.courier || undefined,
      awb: after.awb || undefined,
    };
    if (after.status === "Delivered") {
      orderPatch.fulfilment = "Delivered";
      orderPatch.fulfillmentStatus = "Delivered";
    }
    next = { ...next, orders: bump(next.orders, after.order, orderPatch) };
    notes.push(`Order ${after.order} shipping set to ${shippingStatus}.`);
  }

  if (collection === "orders" && changed("fulfilment")) {
    const task = next.fulfilment.find((item) => item.order === after.id);
    if (task) {
      next = { ...next, fulfilment: bump(next.fulfilment, task.id, { status: after.fulfilment === "Confirmed" ? "Waiting payment check" : after.fulfilment }) };
    }
    const reservedStates = new Set(["Packing", "Ready to ship"]);
    if (after.fulfilment === "Packing" && before.fulfilment !== "Packing" && before.fulfilment !== "Ready to ship") {
      const moved = applyStockMove(next, after.sku, Number(after.qty) || 1, "reserve");
      next = moved.db;
      notes.push(moved.note);
    }
    if (after.fulfilment === "Cancelled" && reservedStates.has(before.fulfilment)) {
      const moved = applyStockMove(next, after.sku, Number(after.qty) || 1, "release");
      next = moved.db;
      notes.push(moved.note);
    }
    if (after.fulfilment === "Shipped") {
      const moved = applyStockMove(next, after.sku, Number(after.qty) || 1, "ship");
      const exists = next.shipments.some((item) => item.order === after.id);
      next = {
        ...moved.db,
        orders: bump(moved.db.orders, after.id, { delivery: "In transit" }),
        shipments: exists
          ? moved.db.shipments
          : [
              {
                id: nextId(moved.db.shipments),
                order: after.id,
                courier: after.courier || "Delhivery",
                awb: after.awb || `LOCAL${after.id.slice(-4)}`,
                charge: 79,
                status: "In transit",
                ndrReason: "",
                attempts: 1,
                brand: after.brand || "",
                customer: after.customer || "",
                city: "",
                pincode: "",
                payment: after.method === "COD" ? "COD" : "Prepaid",
                shippedAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                events: [{ id: `EVT-${Date.now()}`, text: "Opened from fulfilment Shipped", at: new Date().toISOString(), actor: "System" }],
              },
              ...moved.db.shipments,
            ],
      };
      notes.push(moved.note);
      if (!exists) notes.push("Opened a local shipment.");
    }
  }

  if (collection === "returns" && changed("status") && after.status === "Restock approved") {
    const order = next.orders.find((item) => item.id === after.order);
    if (order) {
      const moved = applyStockMove(next, order.sku, 1, "restock");
      next = moved.db;
      notes.push(moved.note);
    } else {
      notes.push("That order is not in this sample, so stock was left as it is.");
    }
  }

  if (collection === "returns" && changed("status") && after.status === "Refunded" && after.order) {
    next = {
      ...next,
      orders: next.orders.map((order) => (order.id === after.order ? { ...order, payment: "Refunded", fulfilment: "Returned" } : order)),
      payments: next.payments.map((payment) => (payment.order === after.order ? { ...payment, status: "Refunded" } : payment)),
    };
    notes.push(`Payment for ${after.order} marked refunded.`);
  }

  return { db: next, note: notes.filter(Boolean).join(" ") };
}

export function partnerMoney(db) {
  const names = [...new Set(db.orders.map((order) => order.partner).filter(Boolean))];
  return names.map((partner) => {
    const paid = db.orders.filter((order) => order.partner === partner && (order.payment === "Captured" || order.payment === "COD pending"));
    const refunded = db.orders.filter((order) => order.partner === partner && order.payment === "Refunded");
    const sales = sum(paid, "value");
    const supply = sum(paid, "supply");
    const refunds = sum(refunded, "value");
    const shipping = sum(
      db.shipments.filter((shipment) => db.orders.some((order) => order.id === shipment.order && order.partner === partner)),
      "charge",
    );
    return { partner, sales, supply, margin: sales - supply, refunds, shipping };
  });
}

export function related(db, collection, row) {
  if (!row) return [];
  const block = (title, path, rows, text) =>
    rows.length ? { title, path, rows: rows.slice(0, 6).map((item) => ({ id: item.id, text: text(item) })) } : null;

  const blocks = {
    brands: [
      block("Website", "/websites", db.websites.filter((item) => item.brand === row.name), (item) => `${item.url} · ${item.status}`),
      block("Orders", "/orders", db.orders.filter((item) => item.brand === row.name), (item) => `${item.id} · ${item.fulfilment}`),
    ],
    partners: [
      block("Brand", "/brands", db.brands.filter((item) => item.partner === row.name || item.name === row.brand), (item) => `${item.name} · ${item.status}`),
      block("Settlements", "/settlements", db.settlements.filter((item) => item.partner === row.name), (item) => `${item.id} · ${item.status}`),
      block("Tickets", "/support", db.tickets.filter((item) => item.from === row.name), (item) => `${item.id} · ${item.topic}`),
    ],
    websites: [
      block("Brand", "/brands", db.brands.filter((item) => item.name === row.brand), (item) => item.status),
    ],
    products: [
      block("Stock", "/inventory", db.inventory.filter((item) => item.product === row.name), (item) => `${item.sku} · ${item.available} available`),
      block("Purchases", "/purchasing", db.purchases.filter((item) => item.product === row.name), (item) => `${item.id} · ${item.status}`),
      block("Orders", "/orders", db.orders.filter((item) => item.product === row.name), (item) => `${item.id} · ${item.payment}`),
    ],
    purchases: [
      block("Supplier", "/suppliers", db.suppliers.filter((item) => item.name === row.supplier), (item) => item.city),
      block("Stock", "/inventory", db.inventory.filter((item) => item.product === row.product), (item) => `${item.sku} · ${item.available} available`),
      block("Quality", "/quality", (db.inspections || []).filter((item) => item.ref === row.id), (item) => `${item.id} · ${item.result}`),
    ],
    inventory: [
      block("Product", "/products", db.products.filter((item) => item.name === row.product), (item) => item.status),
      block("Orders", "/orders", db.orders.filter((item) => item.sku === row.sku || item.product === row.product), (item) => item.fulfilment),
    ],
    orders: [
      block("Payment", "/finance", db.payments.filter((item) => item.order === row.id), (item) => `${item.method} · ${item.status}`),
      block("Fulfilment", "/orders", db.fulfilment.filter((item) => item.order === row.id), (item) => `${item.task} · ${item.status}`),
      block("Shipment", "/shipping", db.shipments.filter((item) => item.order === row.id), (item) => `${item.courier} · ${item.status}`),
      block("Return", "/returns", db.returns.filter((item) => item.order === row.id), (item) => `${item.reason} · ${item.status}`),
      block("Customer", "/customers", db.customers.filter((item) => item.label === row.customer && item.brand === row.brand), (item) => item.brand),
    ],
    payments: [
      block("Order", "/orders", db.orders.filter((item) => item.id === row.order), (item) => `${item.brand} · ${item.fulfilment}`),
    ],
    fulfilment: [
      block("Order", "/orders", db.orders.filter((item) => item.id === row.order), (item) => item.fulfilment),
    ],
    shipments: [
      block("Order", "/orders", db.orders.filter((item) => item.id === row.order), (item) => item.delivery),
    ],
    returns: [
      block("Order", "/orders", db.orders.filter((item) => item.id === row.order), (item) => `${item.product} · ${item.payment}`),
      block("Quality", "/quality", (db.inspections || []).filter((item) => item.ref === row.id), (item) => `${item.id} · ${item.result}`),
    ],
    customers: [
      block("Orders", "/orders", db.orders.filter((item) => item.customer === row.label && item.brand === row.brand), (item) => `${item.id} · ${item.product}`),
    ],
    suppliers: [
      block("Purchases", "/purchasing", db.purchases.filter((item) => item.supplier === row.name), (item) => `${item.id} · ${item.product}`),
    ],
    settlements: [
      block("Partner", "/partners", db.partners.filter((item) => item.name === row.partner), (item) => item.brand),
      block("Orders", "/orders", db.orders.filter((item) => item.partner === row.partner), (item) => `${item.id} · ${item.payment}`),
    ],
    tickets: [
      block("Partner", "/partners", db.partners.filter((item) => item.name === row.from), (item) => item.brand),
    ],
    inspections: [
      block("Purchase", "/purchasing", db.purchases.filter((item) => item.id === row.ref), (item) => `${item.product} · ${item.status}`),
      block("Return", "/returns", db.returns.filter((item) => item.id === row.ref), (item) => `${item.reason} · ${item.status}`),
    ],
  };

  return (blocks[collection] || []).filter(Boolean);
}
