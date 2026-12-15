const adminTableBody = document.querySelector("#admin-book-table-body");

async function loadAdminBooks() {
  if (!adminTableBody) return;

  try {
    const res = await fetch("/api/books");
    if (!res.ok) {
      throw new Error(`โหลดข้อมูลไม่สำเร็จ (${res.status})`);
    }
    const books = await res.json();
    adminTableBody.innerHTML = "";

    books.forEach((book) => {
      const tr = document.createElement("tr");

      const tdTitle = document.createElement("td");
      tdTitle.textContent = book.title;

      const tdAuthor = document.createElement("td");
      tdAuthor.textContent = book.author || "ไม่ระบุผู้แต่ง";

      const tdCategory = document.createElement("td");
      tdCategory.textContent = book.category || "General";

      const tdStatus = document.createElement("td");
      tdStatus.textContent = book.status || "กำลังอ่าน";

      const tdAction = document.createElement("td");
      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.textContent = "ลบ";
      delBtn.style.width = "auto";
      delBtn.style.padding = "4px 12px";

      delBtn.addEventListener("click", async () => {
        try {
          const delRes = await fetch(`/api/books/${book.id}`, {
            method: "DELETE"
          });
          if (delRes.ok) {
            loadAdminBooks();
          }
        } catch (err) {
          console.error(err);
        }
      });

      tdAction.appendChild(delBtn);
      tr.append(tdTitle, tdAuthor, tdCategory, tdStatus, tdAction);
      adminTableBody.appendChild(tr);
    });
  } catch (err) {
    adminTableBody.innerHTML = `<tr><td colspan="5">โหลดข้อมูลไม่สำเร็จ: ${err.message}</td></tr>`;
  }
}

loadAdminBooks();