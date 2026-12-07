import { products } from "./data.js";

const norm = (s) => String(s ?? "").toLowerCase().trim().replace(/\s+/g, " ");
const singular = (s) => norm(s).replace(/s$/, "");

// "16GB" -> 16. Returns null when the product has no RAM field.
export function ramToGB(ram) {
  if (typeof ram !== "string") return null;
  const n = parseInt(ram, 10);
  return Number.isFinite(n) ? n : null;
}

function describe(p) {
  return { ...p, inStock: p.stock > 0, currency: "INR" };
}

// Exact name first, then names containing the text, then all words of the text appear in the name.
export function searchProduct(productName) {
  const wanted = norm(productName);
  if (!wanted) return { found: false, message: "No product name was given." };

  let matches = products.filter((p) => norm(p.name) === wanted);
  if (matches.length === 0) {
    matches = products.filter((p) => norm(p.name).includes(wanted) || wanted.includes(norm(p.name)));
  }
  if (matches.length === 0) {
    const words = wanted.split(" ");
    matches = products.filter((p) => words.every((w) => norm(p.name).includes(w)));
  }

  if (matches.length === 0) {
    return { found: false, message: `No product named "${productName}" in the store.` };
  }
  return { found: true, products: matches.map(describe) };
}

// maxPrice is inclusive. Out of stock products are returned with inStock false.
export function filterProducts({ category, maxPrice, minRamGB } = {}) {
  const wantedCategory = singular(category);
  let rows = products.filter((p) => singular(p.category) === wantedCategory);

  if (maxPrice !== undefined) rows = rows.filter((p) => p.price <= maxPrice);
  if (minRamGB !== undefined) {
    rows = rows.filter((p) => {
      const gb = ramToGB(p.ram);
      return gb !== null && gb >= minRamGB;
    });
  }

  if (rows.length === 0) {
    return { count: 0, products: [], message: "No products match these filters." };
  }
  return { count: rows.length, products: rows.map(describe) };
}

export function checkStock(productName) {
  const found = searchProduct(productName);
  if (!found.found) return found;
  return {
    found: true,
    products: found.products.map((p) => ({
      name: p.name,
      stock: p.stock,
      inStock: p.inStock,
      availability: p.inStock ? `In stock (${p.stock} units)` : "Out of stock",
    })),
  };
}

// Bonus. items: [{ productName, quantity }]. Optional budget.
export function bundlePrice(items, budget) {
  const lines = [];
  let total = 0;
  const problems = [];

  for (const item of items) {
    const result = searchProduct(item.productName);
    if (!result.found) {
      problems.push(`"${item.productName}" is not in the store.`);
      continue;
    }
    if (result.products.length > 1) {
      problems.push(`"${item.productName}" matches more than one product, be more specific.`);
      continue;
    }
    const p = result.products[0];
    const lineTotal = p.price * item.quantity;
    total += lineTotal;
    lines.push({
      name: p.name,
      unitPrice: p.price,
      quantity: item.quantity,
      lineTotal,
      inStock: p.stock >= item.quantity,
      stock: p.stock,
    });
  }

  const out = { lines, total, currency: "INR" };
  if (problems.length) out.problems = problems;
  if (budget !== undefined) {
    out.budget = budget;
    out.withinBudget = total <= budget;
    out.difference = budget - total;
  }
  return out;
}
