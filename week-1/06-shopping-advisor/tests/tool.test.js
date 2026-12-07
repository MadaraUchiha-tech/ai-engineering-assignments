// Tests the business functions and the custom tools. No API key needed.
import { searchProduct, filterProducts, checkStock, bundlePrice, ramToGB } from "../src/catalogue.js";
import { searchProductTool, filterProductsTool, checkStockTool, bundleTool } from "../src/tools.js";

let failed = 0;
function check(name, ok) {
  if (!ok) failed++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}`);
}
const names = (r) => r.products.map((p) => p.name);

check("ramToGB 16GB", ramToGB("16GB") === 16);
check("ramToGB missing", ramToGB(undefined) === null);
check("MacBook Air price", searchProduct("macbook air").products[0].price === 90000);
check("partial name", searchProduct("vivobook").products[0].name === "ASUS Vivobook");
check("unknown product", searchProduct("iPhone").found === false);
check("Dell out of stock", checkStock("Dell Inspiron").products[0].inStock === false);
check("Lenovo in stock", checkStock("Lenovo IdeaPad").products[0].inStock === true);

const under60 = filterProducts({ category: "laptop", maxPrice: 60000 });
check("laptops <= 60000 (price equal to budget included)", names(under60).join() === "Lenovo IdeaPad,ASUS Vivobook,Dell Inspiron");
const ram16 = filterProducts({ category: "laptop", maxPrice: 60000, minRamGB: 16 });
check("16GB within 60000 is ASUS and Dell", names(ram16).join() === "ASUS Vivobook,Dell Inspiron");
check("filter keeps stock metadata", ram16.products.find((p) => p.name === "Dell Inspiron").inStock === false);
check("32GB requirement gives none", filterProducts({ category: "laptop", minRamGB: 32 }).count === 0);
check("accessories have no RAM so RAM filter excludes them", filterProducts({ category: "accessories", minRamGB: 8 }).count === 0);
check("plural category", filterProducts({ category: "laptops" }).count === 4);
check("accessories under 2000", names(filterProducts({ category: "accessories", maxPrice: 2000 })).join() === "Logitech Mouse");

const bundle = bundlePrice([{ productName: "ASUS Vivobook", quantity: 1 }, { productName: "Logitech Mouse", quantity: 2 }], 60000);
check("bundle total 58000 within 60000", bundle.total === 58000 && bundle.withinBudget === true);
check("bundle over budget", bundlePrice([{ productName: "MacBook Air", quantity: 1 }], 60000).withinBudget === false);
check("bundle flags stock shortage", bundlePrice([{ productName: "MacBook Air", quantity: 5 }]).lines[0].inStock === false);
check("bundle unknown product reported", bundlePrice([{ productName: "iPhone", quantity: 1 }]).problems.length === 1);

check("tool search_product", JSON.parse(await searchProductTool.invoke({ productName: "MacBook Air" })).products[0].price === 90000);
check("tool filter_products", JSON.parse(await filterProductsTool.invoke({ category: "laptop", maxPrice: 60000, minRamGB: 16 })).count === 2);
check("tool check_stock", JSON.parse(await checkStockTool.invoke({ productName: "Dell Inspiron" })).products[0].inStock === false);
check("tool bundle", JSON.parse(await bundleTool.invoke({ items: [{ productName: "Logitech Mouse", quantity: 2 }] })).total === 3000);

async function rejects(tool, args) {
  try { await tool.invoke(args); return false; } catch { return true; }
}
check("filter rejects negative maxPrice", await rejects(filterProductsTool, { category: "laptop", maxPrice: -5 }));
check("filter rejects string maxPrice", await rejects(filterProductsTool, { category: "laptop", maxPrice: "cheap" }));
check("filter rejects zero minRamGB", await rejects(filterProductsTool, { category: "laptop", minRamGB: 0 }));
check("search rejects number name", await rejects(searchProductTool, { productName: 5 }));
check("bundle rejects zero quantity", await rejects(bundleTool, { items: [{ productName: "Logitech Mouse", quantity: 0 }] }));

console.log(failed ? `${failed} check(s) failed` : "All tool checks passed");
process.exit(failed ? 1 : 0);
