const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

require("dotenv").config();

const Product = require("./models/Product");
const StockMovement = require("./models/StockMovement");

const app = express();

const PORT = process.env.PORT || 5000;

// MIDDLEWARE

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
  })
);

app.use(express.json({ limit: "100kb" }));

// ASYNC ERROR HANDLER

const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// PRODUCT VALIDATION

function validateProduct(body) {
  const { name, sku, category, price, quantity, minStock } = body;

  return (
    typeof name === "string" &&
    name.trim().length > 0 &&
    name.trim().length <= 100 &&

    typeof sku === "string" &&
    sku.trim().length > 0 &&

    typeof category === "string" &&
    category.trim().length > 0 &&

    typeof price === "number" &&
    Number.isFinite(price) &&
    price >= 0 &&

    Number.isSafeInteger(quantity) &&
    quantity >= 0 &&

    Number.isSafeInteger(minStock) &&
    minStock >= 0
  );
}

// HEALTH CHECK

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "StockPulse API is running",
    database:
      mongoose.connection.readyState === 1
        ? "connected"
        : "disconnected",
  });
});

// GET ALL PRODUCTS

app.get(
  "/api/products",
  asyncHandler(async (req, res) => {
    const products = await Product.find().sort({
      createdAt: -1,
    });

    res.json({
      success: true,
      count: products.length,
      data: products,
    });
  })
);

// CREATE PRODUCT

app.post(
  "/api/products",
  asyncHandler(async (req, res) => {
    if (!validateProduct(req.body || {})) {
      return res.status(400).json({
        success: false,
        message: "Invalid product information",
      });
    }

    const {
        name,
      sku,
      category,
      price,
      quantity,
      minStock,
    } = req.body;

    // A database transaction keeps opening stock
    // and its history entry consistent.

    let createdProduct;

    await mongoose.connection.transaction(async (session) => {
      const results = await Product.create(
        [
          {
            name: name.trim(),
            sku: sku.trim().toUpperCase(),
            category: category.trim(),
            price,
            quantity,
            minStock,
          },
        ],
        { session }
      );

      createdProduct = results[0];

      if (quantity > 0) {
        await StockMovement.create(
          [
            {
              product: createdProduct._id,
              productName: createdProduct.name,
              type: "IN",
              quantity,
              note: "Opening stock",
            },
          ],
          { session }
        );
      }
    });

    res.status(201).json({
      success: true,
      message: "Product created successfully",
      data: createdProduct,
      });
  })
);

// RECORD STOCK IN OR STOCK OUT

app.post(
  "/api/products/:id/stock",
  asyncHandler(async (req, res) => {
    const { type, quantity, note = "" } = req.body || {};

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    if (
      !["IN", "OUT"].includes(type) ||
      !Number.isSafeInteger(quantity) ||
      quantity <= 0 ||
      typeof note !== "string" ||
      note.length > 200
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid stock movement",
      });
    }

    let updatedProduct;

    await mongoose.connection.transaction(async (session) => {
      const filter = { _id: req.params.id };

      if (type === "OUT") {
        filter.quantity = { $gte: quantity };
      }

      const change = type === "IN" ? quantity : -quantity;

      updatedProduct = await Product.findOneAndUpdate(
        filter,
        { $inc: { quantity: change } },
        {
          returnDocument: "after",
          runValidators: true,
          session,
        }
        );

      if (!updatedProduct) {
        const error = new Error(
          "Product not found or insufficient stock"
        );
        error.status = 409;
        throw error;
      }

      await StockMovement.create(
        [
          {
            product: updatedProduct._id,
            productName: updatedProduct.name,
            type,
            quantity,
            note,
          },
        ],
        { session }
      );
    });

    res.json({
      success: true,
      message: "Stock updated successfully",
      data: updatedProduct,
    });
  })
);

// GET INVENTORY HISTORY

app.get(
  "/api/history",
  asyncHandler(async (req, res) => {
    const history = await StockMovement.find()
      .sort({ createdAt: -1 })
      .limit(100);

    res.json({
      success: true,
      count: history.length,
      data: history,
    });
  })
);

// LOW STOCK ALERTS

app.get(
  "/api/alerts",
  asyncHandler(async (req, res) => {
    const products = await Product.find({
      $expr: {
        $lte: ["$quantity", "$minStock"],
      },
    });

    res.json({
      success: true,
      count: products.length,
      data: products,
    });
  })
);

// DASHBOARD STATISTICS

app.get(
  "/api/dashboard",
  asyncHandler(async (req, res) => {
    const products = await Product.find();

    const totalProducts = products.length;

    const totalUnits = products.reduce(
      (sum, p) => sum + p.quantity,
      0
    );

    const inventoryValue = products.reduce(
      (sum, p) => sum + p.price * p.quantity,
      0
    );

    const lowStockCount = products.filter(
      (p) => p.quantity <= p.minStock
    ).length;

    res.json({
      success: true,
      data: {
        totalProducts,
        totalUnits,
        inventoryValue,
        lowStockCount,
      },
    });
    })
);

// UNKNOWN ROUTES

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API endpoint not found",
  });
});

// ERROR HANDLING

app.use((err, req, res, next) => {
  if (err.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "Product SKU already exists",
    });
  }

  if (
    err.name === "ValidationError" ||
    err.name === "CastError"
  ) {
    return res.status(400).json({
      success: false,
      message: err.message,
    });
  }

  console.error(err);

  res.status(err.status || 500).json({
    success: false,
    message: err.status
      ? err.message
      : "Internal server error",
  });
});

// CONNECT DATABASE AND START SERVER

async function startServer() {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing in .env");
    }

    await mongoose.connect(process.env.MONGO_URI);

    console.log("✅ MongoDB connected successfully");

    // Ensure database collections and indexes exist
    // before accepting requests.

    await Promise.all([
      Product.init(),
      StockMovement.init(),
    ]);

    app.listen(PORT, () => {
      console.log(
        `🚀 StockPulse backend running on http://localhost:${PORT}`
      );
    });
  } catch (error) {
    console.error("❌ Startup failed:", error.message);
    process.exit(1);
  }
}

startServer();