import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../worker.js", import.meta.url), "utf8");
const { default: worker } = await import("data:text/javascript;base64," + Buffer.from(source).toString("base64"));

function makeEnv(available = true) {
  const inserted = [];
  const DB = {
    prepare(sql) {
      return {
        values: [],
        bind(...values) { this.values = values; return this; },
        async first() {
          if (sql.includes("SELECT p.id,p.name_ar,pp.price FROM products")) {
            const [productId, unit] = this.values;
            return available && productId === "product-1" && unit === "piece"
              ? { id: "product-1", name_ar: "مقروط", price: 150 }
              : null;
          }
          return null;
        },
        async run() {
          if (sql.startsWith("INSERT INTO orders")) inserted.push(this.values);
          return { meta: { changes: 1 } };
        }
      };
    }
  };
  return { env: { DB }, inserted };
}

async function postOrder(env, payload) {
  const request = new Request("https://novelty-api.example/api/orders", {
    method: "POST",
    headers: { "content-type": "application/json", origin: "https://novelty-delices.pages.dev" },
    body: JSON.stringify(payload)
  });
  const response = await worker.fetch(request, env);
  return { response, data: await response.json() };
}

test("order total is recalculated from D1 prices, not client supplied values", async () => {
  const { env, inserted } = makeEnv();
  const { response, data } = await postOrder(env, {
    customer_name: "Test Customer", phone: "0550000000", total: 1,
    items: [{ product_id: "product-1", price_key: "piece", quantity: 2, price: 0 }]
  });
  assert.equal(response.status, 201);
  assert.equal(data.total, 300);
  assert.equal(data.items[0].unit_price, 150);
  assert.equal(data.items[0].line_total, 300);
  assert.equal(inserted.length, 1);
  assert.equal(inserted[0][7], 300);
});

test("unavailable or inactive product prices are rejected without saving an order", async () => {
  const { env, inserted } = makeEnv(false);
  const { response } = await postOrder(env, {
    customer_name: "Test Customer", phone: "0550000000",
    items: [{ product_id: "product-1", price_key: "piece", quantity: 1 }]
  });
  assert.equal(response.status, 409);
  assert.equal(inserted.length, 0);
});

test("invalid quantities are rejected before any order is saved", async () => {
  const { env, inserted } = makeEnv();
  const { response } = await postOrder(env, {
    customer_name: "Test Customer", phone: "0550000000",
    items: [{ product_id: "product-1", price_key: "piece", quantity: 101 }]
  });
  assert.equal(response.status, 400);
  assert.equal(inserted.length, 0);
});

test("custom order notes are retained without trusting a client price", async () => {
  const { env, inserted } = makeEnv();
  const { response, data } = await postOrder(env, {
    customer_name: "Test Customer", phone: "0550000000", total: 99999,
    items: [{ product_id: null, price_key: "custom", quantity: 1, price: 99999, notes: "طلب خاص" }]
  });
  assert.equal(response.status, 201);
  assert.equal(data.total, 0);
  assert.equal(data.items[0].notes, "طلب خاص");
  assert.equal(inserted[0][7], 0);
});

test("catalogue items with price on request are retained as custom order lines", async () => {
  const { env, inserted } = makeEnv();
  const { response, data } = await postOrder(env, {
    customer_name: "Test Customer", phone: "0550000000",
    items: [{ product_id: "product-no-price", title: "علبة مناسبات", price_key: "custom", quantity: 1 }]
  });
  assert.equal(response.status, 201);
  assert.equal(data.items[0].title, "علبة مناسبات");
  assert.equal(data.total, 0);
  assert.equal(inserted.length, 1);
});
