const mongoose = require("mongoose");

const { Schema } = mongoose;

const categoriesSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ["income", "expense"],
      default: "income",
    },
  },
  { timestamps: true }
);

categoriesSchema.index({ type: 1 });

module.exports = mongoose.model("categories", categoriesSchema);
