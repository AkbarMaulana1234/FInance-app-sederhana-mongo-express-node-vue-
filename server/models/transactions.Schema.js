const mongoose = require("mongoose");

const { Schema } = mongoose;

const transactionsSchema = new Schema(
  {
    categoryId: {
      type: mongoose.Types.ObjectId,
      ref: "categories",
      require: true,
    },
    amount: Number,
    date: Date,
    description: String,
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("transactions", transactionsSchema);
