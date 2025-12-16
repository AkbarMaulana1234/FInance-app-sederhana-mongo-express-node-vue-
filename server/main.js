const express = require("express");
const cors = require("cors");
const MainModels = require("./models");
const formarData = require("./module/FormatData/formatModels");
// konfigurasi
const app = express();
app.use(cors());
app.use(express.json());

app.get("/", async (req, res) => {
  console.log("masukke get'/'");
  res.send("selamat datang di aplikasi finance report");
  console.log("keluar dari get'/'");
});
// endpoint categori
app.post("/Category", async (req, res) => {
  console.log("masuk ke post Category");
  const data = req.body;
  const result = await MainModels(data, "createCategori");

  if (!result.sukses) {
    res.status(500).send(result);
  }
  res.send(result);
  console.log("keluar dari post Category");
});
app.get("/Category", async (req, res) => {
  console.log("masuk ke get Category");
  const result = await MainModels(null, "getCategory");
  if (!result.sukses) {
    res.status(500).send(result);
  }
  res.send(result);
  console.log(" keluar dari Get Category");
});

// endpoint transaction
app.post("/Transaction", async (req, res) => {
  console.log("masuk ke post Transaction");
  const data = req.body;
  const result = await MainModels(data, "createTransaction");
  if (!result.sukses) {
    res.status(500).send(result);
  }
  res.send(result);
  console.log("keluar dari post Transaction");
});
app.patch("/Transaction", async (req, res) => {
  console.log("masuk ke patch '/updateTransaction'");
  const data = req.body;
  const result = await MainModels(data, "updateTransaction");

  if (!result.sukses) {
    res.status(500).send(result);
  }
  res.send(result);
  console.log("keluar dari patch Transaction");
});
app.delete("/Transaction/:id", async (req, res) => {
  console.log("masuk ke delete Transaction");

  const data = req.params.id;
  const result = await MainModels(data, "deleteTransaction");
  if (!result.sukses) {
    res.status(500).send(result);
  }
  res.send(result);
  console.log("keluar dari delete Transaction");
});

app.get("/transaction", async (req, res) => {
  console.log("masuk ke get transaction");

  const result = await MainModels(null, "getTransaction");
  if (!result.sukses) {
    res.status(500).send(result);
  }
  res.send(result);
  console.log("keluar dari get Transaction");
});

// report
app.get("/Report", async (req, res) => {
  console.log("Masuk ke GET /Report");
  const { month, year } = req.query;

  if (!month || !year) {
    return res.status(400).json({
      sukses: false,
      message: "Parameter month dan year wajib diisi",
    });
  }

  try {
    const period = `${year}-${month.padStart(2, "0")}`;
    const result = await MainModels({ period }, "generateReport");

    if (!result.sukses) {
      return res.status(404).json(result);
    }
    console.log(result);
    res.json(result.data);
  } catch (error) {
    console.error("Error di /Report:", error);
    res.status(500).json({ sukses: false, message: "Server error" });
  }

  console.log("Keluar dari GET /Report");
});

app.listen(3000, () => {
  console.log("app listen on port http://localhost:3000/");
});
