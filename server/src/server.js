const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const mongoose = require("mongoose");
const cookieParser = require("cookie-parser");
const User = require("./models/User");
const authRouter = require("./routes/auth");
const requireAuth = require("./middleware/requireAuth");

require("dotenv").config();

const Product = require("./models/Product");
const StockMovement = require("./models/StockMovement");
const Supplier = require("./models/Supplier");
const PurchaseOrder = require("./models/PurchaseOrder");

const app = express();

app.use(helmet());

const PORT = process.env.PORT || 5000;

// MIDDLEWARE

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());

const clientOrigin = process.env.CLIENT_URL || "http://localhost:5173";

app.use((req, res, next) => {
  if (["POST", "PUT", "PATCH", "DELETE"].includes(req.method) && req.get("origin") !== clientOrigin) {
    return res.status(403).json({ success: false, message: "Request origin not allowed." });
  }
  next();
});

app.use("/api/auth", authRouter);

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

function validateProductUpdate(body) {
  const allowedFields = ["name", "sku", "category", "price", "minStock"];

  return (
    body &&
    typeof body === "object" &&
    !Array.isArray(body) &&
    Object.keys(body).length === allowedFields.length &&
    Object.keys(body).every((field) => allowedFields.includes(field)) &&
    typeof body.name === "string" &&
    body.name.trim().length > 0 &&
    body.name.trim().length <= 100 &&
    typeof body.sku === "string" &&
    body.sku.trim().length > 0 &&
    typeof body.category === "string" &&
    body.category.trim().length > 0 &&
    typeof body.price === "number" &&
    Number.isFinite(body.price) &&
    body.price >= 0 &&
    Number.isSafeInteger(body.minStock) &&
    body.minStock >= 0
  );
}

function validateSupplier(body) {
  const allowedFields = [
    "name",
    "contactPerson",
    "email",
    "phone",
    "address",
  ];

  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body) ||
    Object.keys(body).some((field) => !allowedFields.includes(field))
  ) {
    return false;
  }

  const { name, contactPerson = "", email, phone = "", address = "" } = body;

  return (
    typeof name === "string" &&
    name.trim().length > 0 &&
    name.trim().length <= 100 &&
    typeof email === "string" &&
    email.trim().length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) &&
    typeof contactPerson === "string" &&
    contactPerson.trim().length <= 100 &&
    typeof phone === "string" &&
    phone.trim().length <= 30 &&
    typeof address === "string" &&
    address.trim().length <= 500
  );
}

function parseReportDate(value, fieldName) {
  if (value === undefined) {
    return null;
  }

  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    const error = new Error(`${fieldName} must use YYYY-MM-DD format`);
    error.status = 400;
    throw error;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  if (
    !Number.isFinite(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  ) {
    const error = new Error(`${fieldName} is not a valid date`);
    error.status = 400;
    throw error;
  }

  return date;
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

// PROTECT INVENTORY API ROUTES

app.use("/api", (req, res, next) => {
  if (req.path === "/health" || req.path === "/auth" || req.path.startsWith("/auth/")) return next();
  if (req.method === "OPTIONS") return next();
  return requireAuth(req, res, next);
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

// UPDATE PRODUCT DETAILS WITHOUT CHANGING STOCK

app.put(
  "/api/products/:id",
  asyncHandler(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    if (!validateProductUpdate(req.body)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product information",
      });
    }

    const { name, sku, category, price, minStock } = req.body;
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          name: name.trim(),
          sku: sku.trim().toUpperCase(),
          category: category.trim(),
          price,
          minStock,
        },
      },
      {
        returnDocument: "after",
        runValidators: true,
      }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.json({
      success: true,
      message: "Product updated successfully",
      data: product,
    });
  })
);

// DELETE PRODUCT WITHOUT DELETING ITS STOCK HISTORY

app.delete(
  "/api/products/:id",
  asyncHandler(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const hasOpenOrder = await PurchaseOrder.exists({
      status: { $in: ["Pending", "Ordered"] },
      "items.product": req.params.id,
    });

    if (hasOpenOrder) {
      return res.status(409).json({
        success: false,
        message: "Product is used by an open purchase order",
      });
    }

    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.json({
      success: true,
      message: "Product deleted successfully",
      data: product,
    });
  })
);

// GET ALL SUPPLIERS

app.get(
  "/api/suppliers",
  asyncHandler(async (req, res) => {
    const suppliers = await Supplier.find().sort({ createdAt: -1 });

    res.json({
      success: true,
      count: suppliers.length,
      data: suppliers,
    });
  })
);

// CREATE SUPPLIER

app.post(
  "/api/suppliers",
  asyncHandler(async (req, res) => {
    if (!validateSupplier(req.body || {})) {
      return res.status(400).json({
        success: false,
        message: "Invalid supplier information",
      });
    }

    const { name, contactPerson = "", email, phone = "", address = "" } =
      req.body;

    const supplier = await Supplier.create({
      name: name.trim(),
      contactPerson: contactPerson.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      address: address.trim(),
    });

    res.status(201).json({
      success: true,
      message: "Supplier created successfully",
      data: supplier,
    });
  })
);

// UPDATE SUPPLIER

app.put(
  "/api/suppliers/:id",
  asyncHandler(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid supplier ID",
      });
    }

    if (!validateSupplier(req.body || {})) {
      return res.status(400).json({
        success: false,
        message: "Invalid supplier information",
      });
    }

    const {
      name,
      contactPerson = "",
      email,
      phone = "",
      address = "",
    } = req.body;

    const supplier = await Supplier.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          name: name.trim(),
          contactPerson: contactPerson.trim(),
          email: email.trim().toLowerCase(),
          phone: phone.trim(),
          address: address.trim(),
        },
      },
      {
        returnDocument: "after",
        runValidators: true,
      }
    );

    if (!supplier) {
      return res.status(404).json({
        success: false,
        message: "Supplier not found",
      });
    }

    res.json({
      success: true,
      message: "Supplier updated successfully",
      data: supplier,
    });
  })
);

// DELETE SUPPLIER

app.delete(
  "/api/suppliers/:id",
  asyncHandler(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid supplier ID",
      });
    }

    const hasOpenOrder = await PurchaseOrder.exists({
      supplier: req.params.id,
      status: { $in: ["Pending", "Ordered"] },
    });

    if (hasOpenOrder) {
      return res.status(409).json({
        success: false,
        message: "Supplier is used by an open purchase order",
      });
    }

    const supplier = await Supplier.findByIdAndDelete(req.params.id);

    if (!supplier) {
      return res.status(404).json({
        success: false,
        message: "Supplier not found",
      });
    }

    res.json({
      success: true,
      message: "Supplier deleted successfully",
      data: supplier,
    });
  })
);

// PURCHASE ORDERS

function validatePurchaseOrder(body) {
  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body) ||
    Object.keys(body).some((field) => !["supplier", "items"].includes(field)) ||
    !mongoose.isValidObjectId(body.supplier) ||
    !Array.isArray(body.items) ||
    body.items.length === 0
  ) {
    return false;
  }

  const productIds = new Set();

  return body.items.every((item) => {
    if (
      !item ||
      typeof item !== "object" ||
      Array.isArray(item) ||
      Object.keys(item).some((field) => !["product", "quantity"].includes(field)) ||
      !mongoose.isValidObjectId(item.product) ||
      !Number.isSafeInteger(item.quantity) ||
      item.quantity <= 0
    ) {
      return false;
    }

    const productId = String(item.product);
    if (productIds.has(productId)) {
      return false;
    }

    productIds.add(productId);
    return true;
  });
}

function toCurrencyMinorUnits(value) {
  if (!Number.isFinite(value) || value < 0) {
    return null;
  }

  const minorUnits = Math.round(value * 100);
  return Number.isSafeInteger(minorUnits) && minorUnits / 100 === value
    ? minorUnits
    : null;
}

app.get(
  "/api/purchase-orders",
  asyncHandler(async (req, res) => {
    const orders = await PurchaseOrder.find().sort({ createdAt: -1 });

    res.json({
      success: true,
      count: orders.length,
      data: orders,
    });
  })
);

app.get(
  "/api/purchase-orders/:id",
  asyncHandler(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid purchase order ID",
      });
    }

    const order = await PurchaseOrder.findById(req.params.id);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Purchase order not found",
      });
    }

    res.json({ success: true, data: order });
  })
);

app.post(
  "/api/purchase-orders",
  asyncHandler(async (req, res) => {
    if (!validatePurchaseOrder(req.body)) {
      return res.status(400).json({
        success: false,
        message: "Invalid purchase order information",
      });
    }

    let order;
    await mongoose.connection.transaction(async (session) => {
      const supplier = await Supplier.findById(req.body.supplier).session(session);
      if (!supplier) {
        const error = new Error("Supplier not found");
        error.status = 404;
        throw error;
      }

      const requestedItems = req.body.items;
      const products = await Product.find({
        _id: { $in: requestedItems.map((item) => item.product) },
      }).session(session);
      const productsById = new Map(
        products.map((product) => [String(product._id), product])
      );

      if (productsById.size !== requestedItems.length) {
        const error = new Error("One or more products were not found");
        error.status = 404;
        throw error;
      }

      const items = requestedItems.map(({ product, quantity }) => {
        const productData = productsById.get(String(product));
        const unitPriceMinorUnits = toCurrencyMinorUnits(productData.price);
        const lineTotalMinorUnits =
          unitPriceMinorUnits === null
            ? null
            : unitPriceMinorUnits * quantity;

        if (!Number.isSafeInteger(lineTotalMinorUnits)) {
          const error = new Error(
            "Product price or line total exceeds supported currency precision"
          );
          error.status = 400;
          throw error;
        }

        return {
          product: productData._id,
          productName: productData.name,
          sku: productData.sku,
          unitPrice: unitPriceMinorUnits / 100,
          quantity,
          lineTotal: lineTotalMinorUnits / 100,
          lineTotalMinorUnits,
        };
      });
      const totalMinorUnits = items.reduce(
        (sum, item) => sum + item.lineTotalMinorUnits,
        0
      );

      if (!Number.isSafeInteger(totalMinorUnits)) {
        const error = new Error("Purchase order total is out of range");
        error.status = 400;
        throw error;
      }

      const total = totalMinorUnits / 100;
      const orderItems = items.map(({ lineTotalMinorUnits, ...item }) => item);

      [order] = await PurchaseOrder.create(
        [
          {
            supplier: supplier._id,
            supplierName: supplier.name,
            items: orderItems,
            total,
          },
        ],
        { session }
      );
    });

    res.status(201).json({
      success: true,
      message: "Purchase order created successfully",
      data: order,
    });
  })
);

app.patch(
  "/api/purchase-orders/:id/status",
  asyncHandler(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid purchase order ID",
      });
    }

    const { status } = req.body || {};
    if (!["Ordered", "Received", "Cancelled"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid purchase order status",
      });
    }

    let order;
    if (status === "Received") {
      await mongoose.connection.transaction(async (session) => {
        order = await PurchaseOrder.findOneAndUpdate(
          { _id: req.params.id, status: "Ordered" },
          { $set: { status: "Received" } },
          { returnDocument: "after", session, runValidators: true }
        );

        if (!order) {
          const existingOrder = await PurchaseOrder.findById(req.params.id).session(
            session
          );
          const error = new Error(
            existingOrder
              ? `Cannot receive a purchase order with status ${existingOrder.status}`
              : "Purchase order not found"
          );
          error.status = existingOrder ? 409 : 404;
          throw error;
        }

        for (const item of order.items) {
          const product = await Product.findOneAndUpdate(
            {
              _id: item.product,
              quantity: { $lte: Number.MAX_SAFE_INTEGER - item.quantity },
            },
            { $inc: { quantity: item.quantity } },
            {
              returnDocument: "after",
              runValidators: true,
              session,
            }
          );

          if (!product) {
            const productExists = await Product.exists({
              _id: item.product,
            }).session(session);
            const error = new Error(
              productExists
                ? `Stock quantity for "${item.productName}" would exceed the safe integer limit`
                : `Product "${item.productName}" no longer exists`
            );
            error.status = 409;
            throw error;
          }

          await StockMovement.create(
            [
              {
                product: product._id,
                productName: item.productName,
                type: "IN",
                quantity: item.quantity,
                note: `Purchase order ${order._id}`,
              },
            ],
            { session }
          );
        }
      });
    } else {
      const orderBeforeUpdate = await PurchaseOrder.findById(req.params.id);
      if (!orderBeforeUpdate) {
        return res.status(404).json({
          success: false,
          message: "Purchase order not found",
        });
      }

      const allowedSourceStatuses =
        status === "Ordered" ? ["Pending"] : ["Pending", "Ordered"];
      order = await PurchaseOrder.findOneAndUpdate(
        {
          _id: req.params.id,
          status: { $in: allowedSourceStatuses },
        },
        { $set: { status } },
        { returnDocument: "after", runValidators: true }
      );

      if (!order) {
        return res.status(409).json({
          success: false,
          message: `Cannot change a purchase order with status ${orderBeforeUpdate.status} to ${status}`,
        });
      }
    }

    res.json({
      success: true,
      message: `Purchase order marked ${status.toLowerCase()} successfully`,
      data: order,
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

// INVENTORY REPORTS

app.get(
  "/api/reports",
  asyncHandler(async (req, res) => {
    const startDate = parseReportDate(req.query.startDate, "startDate");
    const endDate = parseReportDate(req.query.endDate, "endDate");
    const movementFilter = {};

    if (startDate && endDate && startDate > endDate) {
      return res.status(400).json({
        success: false,
        message: "startDate must be on or before endDate",
      });
    }

    if (startDate || endDate) {
      movementFilter.createdAt = {};

      if (startDate) {
        movementFilter.createdAt.$gte = startDate;
      }

      if (endDate) {
        endDate.setUTCHours(23, 59, 59, 999);
        movementFilter.createdAt.$lte = endDate;
      }
    }

    const [products, movementGroups] = await Promise.all([
      Product.find()
        .select("name sku category quantity price")
        .sort({ name: 1 }),
      StockMovement.aggregate([
        { $match: movementFilter },
        {
          $group: {
            _id: "$type",
            count: { $sum: 1 },
            quantity: { $sum: "$quantity" },
          },
        },
      ]),
    ]);

    const productValuations = products.map((product) => ({
      _id: product._id,
      name: product.name,
      sku: product.sku,
      category: product.category,
      quantity: product.quantity,
      unitPrice: product.price,
      inventoryValue: product.quantity * product.price,
    }));

    const movementSummary = {
      totalMovements: 0,
      totalQuantityIn: 0,
      totalQuantityOut: 0,
      movementCountIn: 0,
      movementCountOut: 0,
    };

    for (const group of movementGroups) {
      if (group._id === "IN") {
        movementSummary.totalQuantityIn = group.quantity;
        movementSummary.movementCountIn = group.count;
      } else if (group._id === "OUT") {
        movementSummary.totalQuantityOut = group.quantity;
        movementSummary.movementCountOut = group.count;
      }
    }

    movementSummary.totalMovements =
      movementSummary.movementCountIn + movementSummary.movementCountOut;

    res.json({
      success: true,
      data: {
        valuationType: "current",
        totalInventoryValue: productValuations.reduce(
          (total, product) => total + product.inventoryValue,
          0
        ),
        products: productValuations,
        movementSummary: {
          ...movementSummary,
          startDate: req.query.startDate || null,
          endDate: req.query.endDate || null,
        },
      },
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
      message:
        err.keyPattern?.email
          ? "A supplier with this email already exists"
          : "Product SKU already exists",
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
    if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is missing in .env");
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing in .env");
    }

    await mongoose.connect(process.env.MONGO_URI);

    console.log("✅ MongoDB connected successfully");

    // Ensure database collections and indexes exist
    // before accepting requests.

    await Promise.all([
      User.init(),
      Product.init(),
      StockMovement.init(),
      Supplier.init(),
      PurchaseOrder.init(),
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
