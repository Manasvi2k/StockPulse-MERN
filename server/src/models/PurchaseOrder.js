const mongoose = require("mongoose");

function isValidCurrencyAmount(value) {
  const minorUnits = Math.round(value * 100);
  return (
    Number.isFinite(value) &&
    value >= 0 &&
    Number.isSafeInteger(minorUnits) &&
    minorUnits / 100 === value
  );
}

const purchaseOrderItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    productName: {
      type: String,
      required: true,
      trim: true,
    },
    sku: {
      type: String,
      required: true,
      trim: true,
    },
    unitPrice: {
      type: Number,
      required: true,
      min: 0,
      validate: isValidCurrencyAmount,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
      validate: Number.isSafeInteger,
    },
    lineTotal: {
      type: Number,
      required: true,
      min: 0,
      validate: isValidCurrencyAmount,
    },
  },
  { _id: false }
);

const purchaseOrderSchema = new mongoose.Schema(
  {
    supplier: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Supplier",
      required: true,
    },
    supplierName: {
      type: String,
      required: true,
      trim: true,
    },
    items: {
      type: [purchaseOrderItemSchema],
      required: true,
      validate: {
        validator: (items) => items.length > 0,
        message: "A purchase order must contain at least one product",
      },
    },
    total: {
      type: Number,
      required: true,
      min: 0,
      validate: isValidCurrencyAmount,
    },
    status: {
      type: String,
      enum: ["Pending", "Ordered", "Received", "Cancelled"],
      default: "Pending",
      required: true,
    },
  },
  { timestamps: true }
);

purchaseOrderSchema.index({ createdAt: -1 });
purchaseOrderSchema.index({ status: 1 });
purchaseOrderSchema.index({ supplier: 1, status: 1 });
purchaseOrderSchema.index({ "items.product": 1, status: 1 });

module.exports = mongoose.model("PurchaseOrder", purchaseOrderSchema);
