async function loadBooks() {
    const response = await fetch("./data/books.json");
  
    if (!response.ok) {
      throw new Error("โหลดข้อมูลหนังสือไม่สำเร็จ");
    }
  
    return response.json();
  }
  
  loadBooks()
    .then((books) => {
      console.log(books);
    })
    .catch((error) => {
      console.error(error);
    });