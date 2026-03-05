const express = require("express");
const mongoose = require("mongoose");
const Order = require("./models/Order");

const app = express();

app.use(express.json(), (req, res, next) => {
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'self'; img-src 'self' data:;"
  );
  next();
});

// Kết nối với MongoDB
mongoose.connect("mongodb://127.0.0.1:27017/orderDB")
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log("MongoDB Connection Error: ", err));

// --- CÁC THAO TÁC CRUD (TẠO, ĐỌC, CẬP NHẬT, XÓA) CHO DEMO MONGODB ---

// 1. CREATE - Tạo một đơn hàng mới (POST)
app.post("/orders", async (req, res) => {
  try {
    const { customer, items } = req.body;

    const total = items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    // Tạo một instance mới của Model
    const order = new Order({
      customer,
      items,
      total
    });

    // .save() để lưu dữ liệu vào MongoDB
    await order.save();
    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2. READ - Lấy danh sách tất cả đơn hàng (GET)
app.get("/orders", async (req, res) => {
  try {
    // .find() để lấy tất cả documents trong collection
    const orders = await Order.find();
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3. READ - Lấy thông tin một đơn hàng bằng ID (GET)
app.get("/orders/:id", async (req, res) => {
  try {
    // .findById() để tìm 1 document theo id
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ error: "Không tìm thấy đơn hàng" });
    
    res.json(order);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 4. UPDATE - Cập nhật một đơn hàng bằng ID (PUT)
app.put("/orders/:id", async (req, res) => {
  try {
    // .findByIdAndUpdate() cập nhật và trả về data mới ({ new: true })
    const updatedOrder = await Order.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true } 
    );
    if (!updatedOrder) return res.status(404).json({ error: "Không tìm thấy đơn hàng" });
    
    res.json(updatedOrder);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 5. DELETE - Xóa một đơn hàng bằng ID (DELETE)
app.delete("/orders/:id", async (req, res) => {
  try {
    // .findByIdAndDelete() để xóa 1 document
    const deletedOrder = await Order.findByIdAndDelete(req.params.id);
    if (!deletedOrder) return res.status(404).json({ error: "Không tìm thấy đơn hàng" });
    
    res.json({ message: "Đã xóa đơn hàng thành công", orderId: deletedOrder._id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});