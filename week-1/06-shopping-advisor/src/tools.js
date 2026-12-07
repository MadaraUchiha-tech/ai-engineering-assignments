import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { searchProduct, filterProducts, checkStock, bundlePrice } from "./catalogue.js";

function run(name, input, result) {
  console.log(`[tool] ${name} called with ${JSON.stringify(input)}`);
  return JSON.stringify(result);
}

export const searchProductTool = tool(
  async (input) => run("search_product", input, searchProduct(input.productName)),
  {
    name: "search_product",
    description:
      "Exact lookup of a product in OUR STORE by name. Returns its price in INR, category, stock and RAM. Use it for 'price of X' questions.",
    schema: z.object({
      productName: z.string().describe("Product name or part of it, for example MacBook Air"),
    }),
  },
);

export const filterProductsTool = tool(
  async (input) => {
    return run("filter_products", input, filterProducts(input));
  },
  {
    name: "filter_products",
    description:
      "List products in OUR STORE for a category, optionally limited by maximum price (inclusive) and minimum RAM in GB. Results include stock, and some may be out of stock. Categories: laptop, accessories.",
    schema: z.object({
      category: z.string().describe("Store category: laptop or accessories"),
      maxPrice: z.number().nonnegative().finite().optional().describe("Maximum price in INR, inclusive"),
      minRamGB: z.number().nonnegative().finite().optional().describe("Minimum RAM in GB, for example 16"),
    }),
  },
);

export const checkStockTool = tool(
  async (input) => run("check_stock", input, checkStock(input.productName)),
  {
    name: "check_stock",
    description: "Check whether a product in OUR STORE is available, by product name. Returns stock count and availability.",
    schema: z.object({
      productName: z.string().describe("Product name or part of it, for example Dell Inspiron"),
    }),
  },
);

// Bonus tool.
export const bundleTool = tool(
  async (input) => run("calculate_bundle_price", input, bundlePrice(input.items, input.budget)),
  {
    name: "calculate_bundle_price",
    description:
      "Calculate the combined store price of several selected products with quantities, and optionally check it against a budget in INR. Use it for bundle questions instead of adding numbers yourself.",
    schema: z.object({
      items: z
        .array(
          z.object({
            productName: z.string().describe("Product name"),
            quantity: z.number().int().positive().describe("How many units"),
          }),
        )
        .min(1),
      budget: z.number().nonnegative().finite().optional().describe("Optional budget in INR"),
    }),
  },
);

export const customTools = [searchProductTool, filterProductsTool, checkStockTool, bundleTool];
