require("dotenv").config({ path: __dirname + "/.env" });
const { Pool } = require("pg");

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASS,
  port: process.env.DB_PORT,
});

const CATALOG_URL = "https://api.dooki.com.br/v2/vz-store5/catalog/products?include=skus";

function classificarModelo(nome) {
  const n = nome.toLowerCase();

  if (n.includes("radar") || n.includes("ev path")) return "Radar EV Path";
  if (n.includes("juliet")) return "Juliet";
  if (n.includes("romeo")) return "Romeo 2";
  if (n.includes("flak")) return "Flak";
  if (n.includes("jacket")) return "Jacket";
  if (n.includes("vilão") || n.includes("vilao")) return "Vilão";
  if (n.includes("plate")) return "Plate";
  if (n.includes("splice")) return "Splice";
  if (n.includes("dart")) return "Dart";
  if (n.includes("gascan")) return "Gascan";
  if (n.includes("marks")) return "Oakley Marks";

  return "Outro";
}

async function fetchAllPages() {
  let page = 1;
  let all = [];

  while (true) {
    const url = `${CATALOG_URL}&page=${page}`;
    const response = await fetch(url, {
      method: "GET",
      headers: {
        "Accept": "*/*",
        "User-Agent": "insomnia/12.1.0",
        "User-Token": process.env.YAMPI_USER_TOKEN,
        "User-Secret-Key": process.env.YAMPI_USER_SECRET_KEY
      },
    });

    if (!response.ok) break;

    const data = await response.json();

    if (!data?.data?.length) break;

    all = all.concat(data.data);

    const current = data?.meta?.pagination?.current_page;
    const total = data?.meta?.pagination?.total_pages;

    if (current >= total) break;
    page++;
  }

  return all;
}

(async () => {
  console.log("🔍 Buscando produtos...");

  const produtos = await fetchAllPages();

  const filtrados = produtos.filter(p => !p.name.includes("+"));
  console.log(`Produtos encontrados: ${filtrados.length}`);

  for (const p of filtrados) {
    const modelo = classificarModelo(p.name);
    const preco = p.skus?.data?.[0]?.price_sale || 0;

    await pool.query(
      `INSERT INTO produtos (nome, modelo, preco, slug, sku)
       VALUES ($1, $2, $3, $4, $5)`,
      [p.name, modelo, preco, p.slug, p.sku]
    );
  }

  console.log("🎉 Banco de produtos atualizado.");
  process.exit(0);
})();
