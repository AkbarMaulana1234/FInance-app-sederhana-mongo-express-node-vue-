const mongoose = require("mongoose");

const { Schema } = mongoose;

const financial_reportSchema = new Schema(
  {
    period: String,
    totalIncome: Number,
    totalExpense: Number,
    netProfit: Number,
    transactions: [
      {
        transactionId: {
          type: mongoose.Types.ObjectId,
          ref: "transactions",
          required: true,
        },
        amount: Number,
      },
    ],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("reports", financial_reportSchema);
