const financial_reportSchema = require("./financial_reportsSchema");
const transactionsSchema = require("./transactions.Schema");
const categoriesSchema = require("./categoriesSchema");
const mongoose = require("mongoose");
require("dotenv").config();
const formarData = require("../module/FormatData/formatModels.js");
//callback
const myUrl = process.env.Mydb_connections_url;
const colCategori = categoriesSchema;
const colTransaction = transactionsSchema;
const colFinancial_report = financial_reportSchema;

//code
// models/index.js (Fungsi dbConnect yang diperbarui)
const dbConnect = async () => {
  console.log("--> MASUK: dbConnect fun");

  // Status 1: connected, Status 2: connecting
  if (mongoose.connection.readyState >= 1) {
    console.log("Database sudah terhubung. Melewati koneksi ulang.");
    console.log("<-- KELUAR: dbConnect (Sudah Terhubung)");
    return true;
  }

  try {
    await mongoose.connect(myUrl);
    console.log("Database connected");
    console.log("<-- KELUAR: dbConnect (Berhasil)");
    return true;
  } catch (err) {
    console.error("Database connection error:", err);
    console.log("<-- KELUAR: dbConnect (Gagal)");
    return false;
  }
};
async function ambilPeriodTransaksi(obj, cb) {
  console.log("--> MASUK: ambilPeriodTransaksi fun");
  console.log("Input obj:", obj);
  const _id = obj._id == "undefined" ? obj : obj._id;
  console.log("Mencari transaksi dengan ID:", _id);
  const dataDb = await colTransaction.findOne({ _id });
  console.log("Data transaksi ditemukan (dataDb):", dataDb);
  const period = dataDb ? dataDb.date : null;
  console.log("Periode yang diambil:", period);

  console.log("<-- KELUAR: ambilPeriodTransaksi fun");
  return period;
}

// categories
async function createCategori(obj) {
  console.log("--> MASUK: createCategori fun");
  console.log("Data untuk dibuat:", obj);

  try {
    const dataDb = await colCategori.create(obj);
    console.log("Berhasil menambahkan data createCategori:", dataDb);
    console.log("<-- KELUAR: createCategori (Berhasil)");
    return formarData(
      true,
      dataDb,
      "tambah data kategori berhasil di tambahkan"
    );
  } catch (error) {
    console.error("Gagal membuat kategori:", error);
    console.log("<-- KELUAR: createCategori (Gagal)");
    throw new Error("Gagal membuat kategori: " + error.message);
  }
}

async function getCategory() {
  console.log("--> MASUK: getCategory fun");

  try {
    const dataDb = await colCategori.find();
    console.log("kategori", dataDb);
    console.log("<-- KELUAR: getCategory (Berhasil)");
    return formarData(true, dataDb, "mendapatkan data kategori berhasil di ");
  } catch (error) {
    console.error("Gagal mendapatkan kategori:", error);
    console.log("<-- KELUAR: getCategory (Gagal)");
    throw new Error("Gagal membuat kategori: " + error.message);
  }
}
// transactions
async function createTransaction(obj) {
  console.log("--> MASUK: createTransaction fun");
  console.log("Data untuk dibuat:", obj);

  try {
    const datadb = await colTransaction.create(obj);
    console.log("Transaksi berhasil disimpan. Dokumen:", datadb);

    console.log("Memanggil finance_report dengan periode:", datadb.date);
    await finance_report(datadb.date);

    console.log("Berhasil menambahkan data createTransactions:", datadb);
    console.log("<-- KELUAR: createTransaction (Berhasil)");

    return formarData(
      true,
      datadb,
      "tambah data transaksi berhasil di tambahkan"
    );
  } catch (error) {
    console.error("Gagal membuat transaksi:", error);
    console.log("<-- KELUAR: createTransaction (Gagal)");
    throw new Error("Gagal membuat transaksi: " + error.message);
  }
}

async function getTransaction() {
  console.log("--> MASUK: getTransaction fun");

  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1); // Tambah satu hari

    console.log(
      `Query rentang transaksi untuk hari ini: ${today.toISOString()} s/d ${tomorrow.toISOString()}`
    );

    const dataDb = await colTransaction.find({
      date: {
        $gte: today,
        $lt: tomorrow,
      },
    });
    console.log("transaction", dataDb);
    console.log("<-- KELUAR: getTransaction (Berhasil)");
    return formarData(true, dataDb, "mendapatkan data transaksi berhasil di ");
  } catch (error) {
    console.error("Gagal mendapatkan get transaction:", error);
    console.log("<-- KELUAR: getTransaction (Gagal)");
    throw new Error("Gagal membuat get transaction: " + error.message);
  }
}

async function udateTransaction(obj) {
  console.log("--> MASUK: udateTransaction fun");
  console.log("Objek Update:", obj);

  try {
    const _id = obj._id;
    const dataUpdate = obj.dataUpdate;

    console.log("Mencari periode transaksi lama...");
    const periode = await ambilPeriodTransaksi(obj);
    console.log("Periode transaksi lama:", periode);

    const datadb = await colTransaction.updateOne(
      { _id },
      { $set: dataUpdate }
    );
    console.log("Hasil updateOne:", datadb);

    if (datadb.modifiedCount > 0) {
      console.log("Perubahan terdeteksi. Mengupdate laporan keuangan...");
      await finance_report(periode);
      console.log("Data berhasil report berhasil di update");
    }

    console.log("<-- KELUAR: udateTransaction (Berhasil)");
    return formarData(true, datadb, "update data transaction berhasil");
  } catch (error) {
    console.error("Gagal memperbarui transaksi:", error);
    console.log("<-- KELUAR: udateTransaction (Gagal)");
    throw new Error("Gagal memperbarui transaksi: " + error.message);
  }
}

async function deleteTransaction(_id) {
  console.log("--> MASUK: deleteTransaction fun");
  console.log("ID Transaksi yang akan dihapus:", _id);

  try {
    console.log("Mencari periode transaksi sebelum dihapus...");
    const peride = await ambilPeriodTransaksi(_id);
    console.log("Periode transaksi yang akan dihapus:", peride);

    const datadb = await colTransaction.deleteOne({ _id: _id });
    console.log("Hasil deleteOne:", datadb);

    if (datadb.deletedCount > 0) {
      console.log("Penghapusan berhasil. Mengupdate laporan keuangan...");
      await finance_report(peride);
      console.log("Data berhasil report berhasil di update");
    }

    console.log("<-- KELUAR: deleteTransaction (Berhasil)");
    return formarData(true, datadb, "delete data berhasil");
  } catch (error) {
    console.error("Terjadi kesalahan di deletedCount:", error);
    throw ("terjadi kesalahan di deletedCount", error);
  }
}
// reports
async function finance_report(period) {
  console.log("--> MASUK: finance_report fun");
  console.log("Periode input untuk laporan:", period);

  try {
    const date = new Date(period);

    console.log("Objek Date yang diproses:", date);

    const year = date.getFullYear();
    const monthIndex = date.getMonth();
    const monthForString = monthIndex + 1;
    console.log(`Tahun: ${year}, Indeks Bulan: ${monthIndex}`);

    let dateOfMonth = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    period = `${year}-${monthForString}`;

    const starDate = new Date(year, monthIndex, 1);
    const nextMonthDate = new Date(year, monthIndex + 1, 1);
    console.log(`Rentang Query Transaksi: ${starDate} s/d ${nextMonthDate}`);

    const dataTransaski = await colTransaction
      .find({
        date: { $gte: starDate, $lt: nextMonthDate },
      })
      .populate("categoryId", "type");

    console.log(
      "Jumlah Transaksi yang diambil untuk laporan:",
      dataTransaski.length
    );

    const totalIncome = dataTransaski
      .filter((t) => t.categoryId?.type === "income")
      .reduce((sum, t) => sum + t.amount, 0);

    const totalExpense = dataTransaski
      .filter((t) => t.categoryId?.type === "expense")
      .reduce((sum, t) => sum + t.amount, 0);

    console.log(
      `Total Pendapatan: ${totalIncome}, Total Pengeluaran: ${totalExpense}`
    );

    const transactions = dataTransaski.map((d) => {
      return {
        transactionId: d._id,
        amount: d.type == "income" ? d.amount : d.amount * -1,
      };
    });

    console.log("Mencoba update/insert laporan keuangan...");
    const dataPeriode = await colFinancial_report.findOneAndUpdate(
      { period },
      {
        $set: {
          period,
          totalExpense,
          totalIncome,
          netProfit: totalIncome - totalExpense,
          transactions,
        },
      },
      { upsert: true, new: true }
    );
    console.log(
      "Dokumen laporan keuangan yang diperbarui (dataPeriode):",
      dataPeriode
    );
    console.log("<-- KELUAR: finance_report (Berhasil)");
    return formarData(true, dataPeriode, "berhasil mengupdate report");
  } catch (error) {
    console.error("Error generating report:", error);
    console.log("<-- KELUAR: finance_report (Gagal)");
    return formarData(
      false,
      error,
      "terjadi kesalahan di fun  finance_report" + error
    );
  }
}

async function getFinancialReport(dt) {
  console.log("--> MASUK: getFinancialReport fun");

  let date = new Date(dt.period);

  const year = date.getFullYear();
  const monthIndex = date.getMonth();

  const monthForString = monthIndex + 1;
  const dateInput = new Date(year, monthIndex, 1);
  let period = `${year}-${monthForString}`;
  try {
    const generatedReport = await finance_report(dateInput);
    console.log("ini adalah update data report di getfinance", generatedReport);
    if (generatedReport.sukses) {
      console.log("Laporan baru berhasil dibuat.");

      let dataDb = await colFinancial_report
        .findOne({ period: period })
        .populate("transactions.transactionId", "description");
      console.log("anjay", dataDb);

      return formarData(true, dataDb, "Laporan berhasil di buat");
    } else {
      console.log("Gagal membuat laporan baru.");
      return formarData(
        false,
        null,
        "Laporan tidak ditemukan dan gagal dibuat: " + generatedReport.message
      );
    }

    console.log("Laporan tidak ditemukan. Membangun laporan baru...");
  } catch (error) {
    console.error("Error mengambil laporan:", error);
    throw new Error("Gagal mengambil laporan: " + error.message);
  } finally {
    console.log("<-- KELUAR: getFinancialReport fun");
  }
}

async function MainModels(dt, callback) {
  console.log("--> MASUK: MainModels fun");
  console.log(
    `Callback yang dipanggil: ${callback}, Data input: ${JSON.stringify(dt)}`
  );

  try {
    const cekConeksi = await dbConnect();
    console.log("Status Koneksi Database:", cekConeksi);

    let hasil;
    if (!cekConeksi) {
      throw "tidak dapat terkoneksi ke database mongodb";
    }

    switch (callback) {
      case "createCategori":
        hasil = await createCategori(dt);
        break;
      case "createTransaction":
        hasil = await createTransaction(dt);
        break;
      case "updateTransaction":
        hasil = await udateTransaction(dt);
        break;
      case "deleteTransaction":
        hasil = await deleteTransaction(dt);
        break;
      case "generateReport":
        hasil = await getFinancialReport(dt);
        break;
      case "getCategory":
        hasil = await getCategory();
        break;
      case "getTransaction":
        hasil = await getTransaction();
        break;
      default:
        console.log("Tidak ada callback yang cocok");
        break;
    }

    console.log("Hasil akhir dari MainModels:", hasil);
    console.log("<-- KELUAR: MainModels (Berhasil)");
    return hasil;
  } catch (error) {
    console.error("Terjadi kesalahan di MainModels:", error);
    throw ("terjadi kesalahan", error);
  }
}

module.exports = MainModels;
