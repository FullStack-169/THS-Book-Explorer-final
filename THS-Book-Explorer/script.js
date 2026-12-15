const tableBody = document.querySelector("#book-table-body");
const bookGrid = document.querySelector("#books");
const noteForm = document.querySelector("#noteForm");

const titleInput = document.querySelector("#book-title");
const dateInput = document.querySelector("#read-date");
const ratingInput = document.querySelector("#rating");
const contentInput = document.querySelector("#note-content");
const finishedInput = document.querySelector("#finished");

const titleError = document.querySelector("#titleError");
const dateError = document.querySelector("#dateError");
const contentError = document.querySelector("#contentError");

function createTableRow(book) {
  const tr = document.createElement("tr");

  const tdTitle = document.createElement("td");
  tdTitle.textContent = book.title;

  const tdAuthor = document.createElement("td");
  tdAuthor.textContent = book.author || "ไม่ระบุผู้แต่ง";

  const tdCategory = document.createElement("td");
  tdCategory.textContent = book.category || "General";

  const tdStatus = document.createElement("td");
  tdStatus.textContent = book.status || "กำลังอ่าน";

  tr.append(tdTitle, tdAuthor, tdCategory, tdStatus);
  return tr;
}

function createBookCard(book) {
  const article = document.createElement("article");
  article.className = "book-card";

  const h3 = document.createElement("h3");
  h3.textContent = book.title;

  const authorP = document.createElement("p");
  authorP.innerHTML = `<strong>ผู้แต่ง:</strong> `;
  authorP.append(document.createTextNode(book.author || "ไม่ระบุผู้แต่ง"));

  const metaP = document.createElement("p");
  const ratingText = book.rating ? ` | คะแนน: ${book.rating}/5` : "";
  metaP.innerHTML = `<strong>หมวดหมู่:</strong> `;
  metaP.append(
    document.createTextNode(`${book.category || "General"} (${book.status || "กำลังอ่าน"})${ratingText}`)
  );

  const descP = document.createElement("p");
  descP.textContent = book.description || "";

  article.append(h3, authorP, metaP, descP);

  if (Array.isArray(book.topics) && book.topics.length > 0) {
    const topicsP = document.createElement("p");
    topicsP.innerHTML = `<strong>รายละเอียดเพิ่ม:</strong> `;
    topicsP.append(document.createTextNode(book.topics.join(", ")));
    article.append(topicsP);
  }

  return article;
}

function appendBookToView(book) {
  if (tableBody) {
    tableBody.appendChild(createTableRow(book));
  }
  if (bookGrid) {
    bookGrid.appendChild(createBookCard(book));
  }
}

async function loadInitialBooks() {
  try {
    const res = await fetch("/api/books");
    if (!res.ok) {
      throw new Error(`โหลดข้อมูลไม่สำเร็จ (${res.status})`);
    }
    const books = await res.json();

    if (tableBody) tableBody.innerHTML = "";
    if (bookGrid) bookGrid.innerHTML = "";

    books.forEach(appendBookToView);
  } catch (err) {
    if (bookGrid) {
      bookGrid.innerHTML = `<p>ไม่สามารถโหลดข้อมูลหนังสือได้: ${err.message}</p>`;
    }
  }
}

function clearErrors() {
  if (titleError) titleError.textContent = "";
  if (dateError) dateError.textContent = "";
  if (contentError) contentError.textContent = "";
}

if (noteForm) {
  noteForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearErrors();

    const title = titleInput ? titleInput.value.trim() : "";
    const readDate = dateInput ? dateInput.value.trim() : "";
    const rating = ratingInput ? ratingInput.value : "5";
    const content = contentInput ? contentInput.value.trim() : "";
    const isFinished = finishedInput ? finishedInput.checked : false;

    let hasError = false;

    if (title.length < 2) {
      if (titleError) titleError.textContent = "กรุณากรอกชื่อหนังสืออย่างน้อย 2 ตัวอักษร";
      hasError = true;
    }

    if (!readDate) {
      if (dateError) dateError.textContent = "กรุณาเลือกวันที่บันทึก";
      hasError = true;
    }

    if (content.length < 5) {
      if (contentError) contentError.textContent = "กรุณากรอกสรุปเนื้อหาอย่างน้อย 5 ตัวอักษร";
      hasError = true;
    }

    if (hasError) return;

    const payload = {
      title,
      author: "ผู้บันทึกโน้ต",
      category: "Reading Note",
      status: isFinished ? "อ่านจบแล้ว" : "กำลังอ่าน",
      rating,
      description: content,
      topics: [`วันที่บันทึก: ${readDate}`]
    };

    try {
      const res = await fetch("/api/books", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) {
        if (contentError) contentError.textContent = data.error || "บันทึกไม่สำเร็จ";
        return;
      }

      appendBookToView(data);
      noteForm.reset();
    } catch (err) {
      if (contentError) contentError.textContent = "เชื่อมต่อเซิร์ฟเวอร์ไม่ได้";
    }
  });
}

loadInitialBooks();