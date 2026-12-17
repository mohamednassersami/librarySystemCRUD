// 1) Get Elements
// ==== Values ====
const bookTitle = document.getElementById("bookTitle");
const bookAuthor = document.getElementById("bookAuthor");
const bookCategory = document.getElementById("bookCategory");
const bookStatus = document.getElementById("bookStatus");

// ==== Buttons ====
const submitBtn = document.getElementById("submitBtn");

// === Form and List ===
const booksList = document.getElementById("booksList");
const bookForm = document.getElementById("bookForm");
const formError = document.getElementById("formError");

// === Addons ===
const totalBooks = document.getElementById("totalBooks");
const availableBooks = document.getElementById("availableBooks");
const borrowedBooks = document.getElementById("borrowedBooks");
const modalTitle = document.getElementById("modalTitle");
const message = document.getElementById("message");

// === Search Input & Filter Buttons ===
const searchInput = document.getElementById("searchInput");
const filterButtons = document.querySelectorAll(".filter-btn");

// 2) Initialize Variables (Look a like DB)
let books = JSON.parse(localStorage.getItem("books")) || [];
let updateId = null;
let currentFilter = "all";
let searchText = "";

// 3) Save Books to LocalStorage
function saveBooks() {
  localStorage.setItem("books", JSON.stringify(books));
}

// 4) Prevent HTML Injection
function escapeHTML(value) {
  const element = document.createElement("div");
  element.textContent = value;
  return element.innerHTML;
}

// 5) Bootstrap Modal
const bookModal = bootstrap.Modal.getOrCreateInstance(
  document.getElementById("bookModal"),
);

// 6) Form Submit (Create / Update)
bookForm.addEventListener("submit", (event) => {
  event.preventDefault();

  // Create Book Object
  const book = {
    id: updateId === null ? Date.now() : updateId,
    title: bookTitle.value.trim(),
    author: bookAuthor.value.trim(),
    category: bookCategory.value,
    bookStatus: bookStatus.value,
  };

  // Validation
  if (book.title === "" || book.author === "") {
    formError.innerHTML = `<div class="alert alert-danger mb-0">Please enter title and author</div>`;
    return;
  }

  if (updateId === null) {
    createBook(book);
  } else {
    updateBook(book);
  }

  saveBooks();
  bookModal.hide();
  displayBooks();
});

function createBook(book) {
  books.push(book);
  showMessage("Book added successfully", "added");
}

// 7) Display Books
const emptyMessages = {
  all: "No books yet. Click + Add Book to add your first one.",
  available: "No available books right now.",
  borrowed: "No borrowed books.",
};

const noSearchResults = "No books match your search.";

function displayBooks() {
  let cards = "";

  const visibleBooks = books.filter((item) => {
    const matchesFilter =
      currentFilter === "all" || item.bookStatus === currentFilter;
    const matchesSearch =
      item.title.toLowerCase().includes(searchText) ||
      item.author.toLowerCase().includes(searchText);

    return matchesFilter && matchesSearch;
  });

  visibleBooks.forEach((book) => {
    const isAvailable = book.bookStatus === "available";
    const statusClass = isAvailable ? "status-available" : "status-borrowed";
    const statusLabel = isAvailable ? "Available" : "Borrowed";
    const toggleLabel = isAvailable ? "Borrow" : "Return";

    cards += `
       <div class="col-12 col-md-6 col-lg-4">
        <div class="book-card">
         <div class="book-spine spine-${book.category}"></div>
          <div class="book-body">
           <span class="book-category">${book.category}</span>
           <strong class="fs-5">${escapeHTML(book.title)}</strong>
           <span class="text-secondary">by ${escapeHTML(book.author)}</span>
           <span class="status-badge ${statusClass}">${statusLabel}</span>
          <div class="d-flex flex-wrap gap-2 mt-3">
          <button class="btn btn-edit btn-sm" onclick="editBook(${book.id})">Edit</button>
          <button class="btn btn-delete btn-sm" onclick="deleteBook(${book.id})">Delete</button>
          <button class="btn btn-edit btn-sm" onclick="toggleStatus(${book.id})">${toggleLabel}</button>
          </div>
         </div>
        </div>
       </div>
    `;
  });

  if (visibleBooks.length === 0) {
    const text =
      searchText !== "" ? noSearchResults : emptyMessages[currentFilter];

    cards = `
    <div class="col-12">
      <div class="book-card text-center text-secondary p-4">
        ${text}
      </div>
    </div>
  `;
  }

  booksList.innerHTML = cards;
  updateStatistics();
}

// 8) Edit Book
function editBook(id) {
  const book = books.find((item) => item.id === id);

  bookModal.show();

  modalTitle.textContent = "Edit Book";
  submitBtn.textContent = "Update Book";

  bookTitle.value = book.title;
  bookAuthor.value = book.author;
  bookCategory.value = book.category;
  bookStatus.value = book.bookStatus;

  updateId = id;
}

// 9) Update Book
function updateBook(book) {
  const index = books.findIndex((item) => book.id === item.id);
  books[index] = book;
  showMessage("Book Updated Successfully", "updated");
}

// 10) Toggle Status
function toggleStatus(id) {
  const book = books.find((item) => item.id === id);
  book.bookStatus = book.bookStatus === "available" ? "borrowed" : "available";
  saveBooks();
  displayBooks();
  showMessage("Book Status Updated Successfully", "updated");
}

// 11) Delete Book
function deleteBook(id) {
  if (!confirm("Delete this Book?")) {
    showMessage("Delete cancelled", "secondary");
    return;
  }
  const index = books.findIndex((item) => item.id === id);
  books.splice(index, 1);
  saveBooks();
  displayBooks();
  showMessage("Book Deleted Successfully", "deleted");
}

// 12) Search + Filter
searchInput.addEventListener("input", () => {
  searchText = searchInput.value.trim().toLowerCase();
  displayBooks();
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;

    filterButtons.forEach((btn) => btn.classList.remove("active"));
    button.classList.add("active");

    displayBooks();
  });
});

// 13) Clear Form
function clearForm() {
  bookForm.reset();
  updateId = null;
  modalTitle.textContent = "Add Book";
  submitBtn.textContent = "Add Book";
  formError.innerHTML = "";
}

// Reset the form whenever the modal closes
document
  .getElementById("bookModal")
  .addEventListener("hidden.bs.modal", clearForm);

// 14) Update Statistics
function updateStatistics() {
  totalBooks.textContent = books.length;
  availableBooks.textContent = books.filter(
    (book) => book.bookStatus === "available",
  ).length;
  borrowedBooks.textContent = books.filter(
    (book) => book.bookStatus === "borrowed",
  ).length;
}

// 15) Show Alert Messages
let messageTimeout;
function showMessage(text, alertType) {
  clearTimeout(messageTimeout);

  message.innerHTML = `
  <div class="alert alert-${alertType}">${escapeHTML(text)}</div>
  `;

  // Remove Message After 3 seconds
  messageTimeout = setTimeout(() => {
    message.innerHTML = "";
  }, 3000);
}

// 16) Start Application
displayBooks();
