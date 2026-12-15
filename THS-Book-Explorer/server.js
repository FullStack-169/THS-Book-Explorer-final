const path = require("path");
const fs = require("fs");
const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3000;
const booksPath = path.join(__dirname, "books.json");

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

function readBooks() {
  const raw = fs.readFileSync(booksPath, "utf8");
  return JSON.parse(raw);
}

function writeBooks(books) {
  fs.writeFileSync(booksPath, JSON.stringify(books, null, 2), "utf8");
}

app.get("/api/books", (req, res) => {
  try {
    const books = readBooks();
    res.json(books);
  } catch (err) {
    res.status(500).json({ error: "อ่านหรือแปลงข้อมูล books.json ไม่ได้" });
  }
});

app.post("/api/books", (req, res) => {
  try {
    const { title, author, category, status, rating, description, topics } = req.body || {};

    if (!title || String(title).trim().length < 2) {
      return res.status(400).json({ error: "กรุณากรอกชื่อหนังสืออย่างน้อย 2 ตัวอักษร" });
    }
    if (!description || String(description).trim().length < 5) {
      return res.status(400).json({ error: "กรุณากรอกสรุปเนื้อหาอย่างน้อย 5 ตัวอักษร" });
    }

    const books = readBooks();
    const newBook = {
      id: Date.now(),
      title: String(title).trim(),
      author: String(author || "ผู้บันทึกโน้ต").trim(),
      category: String(category || "Reading Note").trim(),
      status: String(status || "กำลังอ่าน").trim(),
      rating: rating ? String(rating) : "5",
      description: String(description).trim(),
      topics: Array.isArray(topics) ? topics : []
    };

    books.push(newBook);
    writeBooks(books);

    res.status(201).json(newBook);
  } catch (err) {
    res.status(500).json({ error: "บันทึกข้อมูลลง books.json ไม่สำเร็จ" });
  }
});

app.delete("/api/books/:id", (req, res) => {
  try {
    const targetId = String(req.params.id);
    const books = readBooks();
    const filtered = books.filter((b) => String(b.id) !== targetId);

    if (filtered.length === books.length) {
      return res.status(404).json({ error: "ไม่พบรายการหนังสือที่ต้องการลบ" });
    }

    writeBooks(filtered);
    res.json({ deleted: true, id: req.params.id });
  } catch (err) {
    res.status(500).json({ error: "ลบข้อมูลใน books.json ไม่สำเร็จ" });
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});