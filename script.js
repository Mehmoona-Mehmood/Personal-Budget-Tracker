// ================= STATE =================
// ARRAY OF OBJECTS: every transaction is an object { id, title, amount, type, category }
let transactions = [];
let currentFilter = "all"; // "all" | "income" | "expense"
const STORAGE_KEY = "budget-transactions";

// ================= DOM ELEMENTS =================
const form = document.getElementById("tx-form");
const titleInput = document.getElementById("title");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const messageBox = document.getElementById("message");
const listEl = document.getElementById("list");
const balanceEl = document.getElementById("balance");
const incomeEl = document.getElementById("total-income");
const expenseEl = document.getElementById("total-expense");

// OBJECT used as a lookup table: category name -> emoji icon
const categoryIcons = { Salary: "💼", Food: "🍔", Bills: "🧾", Transport: "🚌", Other: "✨" };

// ================= HELPER FUNCTIONS (parameters + return values) =================
// ES6 arrow function + template literal + NUMBER METHOD .toFixed(2)
const formatCurrency = (num) => `Rs ${num.toFixed(2)}`;

// FUNCTION WITH PARAMETER + RETURN VALUE: adds up all income amounts
const calculateTotalIncome = (list) => {
  const incomeOnly = list.filter((t) => t.type === "income"); // ARRAY METHOD: .filter()
  let total = 0;
  incomeOnly.forEach((t) => { total += t.amount; });          // ARRAY METHOD: .forEach()
  return total;                                               // RETURN VALUE
};

const calculateTotalExpense = (list) => {
  const expenseOnly = list.filter((t) => t.type === "expense");
  let total = 0;
  expenseOnly.forEach((t) => { total += t.amount; });
  return total;
};

// Returns the list to show for the chosen filter (.filter() powers the buttons)
const getVisibleTransactions = (list, filter) => {
  if (filter === "all") return list;
  return list.filter((t) => t.type === filter);
};

// ================= VALIDATION (ERROR HANDLING) =================
// Cleans the inputs and THROWS an error when something is invalid
const validateTransaction = (rawTitle, rawAmount) => {
  const title = rawTitle.trim();                 // STRING METHOD: .trim()
  const amount = parseFloat(rawAmount);          // NUMBER METHOD: parseFloat()

  if (title === "") throw new Error("Please enter a title.");
  if (isNaN(amount)) throw new Error("Amount must be a number.");
  if (amount <= 0) throw new Error("Amount must be greater than 0.");

  return { title, amount };                      // returns a cleaned object
};

// ================= UI HELPERS =================
const showMessage = (text, kind) => {
  messageBox.textContent = text;
  messageBox.className = `message ${kind}`;      // template literal
};

const clearMessage = () => {
  messageBox.textContent = "";
  messageBox.className = "message";
};

// ================= RENDER =================
const renderSummary = () => {
  const income = calculateTotalIncome(transactions);
  const expense = calculateTotalExpense(transactions);
  incomeEl.textContent = formatCurrency(income);
  expenseEl.textContent = formatCurrency(expense);
  balanceEl.textContent = formatCurrency(income - expense);
  console.log("Summary updated:", { income, expense }); // DEBUG checkpoint
};

const renderList = () => {
  listEl.innerHTML = "";
  const visible = getVisibleTransactions(transactions, currentFilter);

  if (visible.length === 0) {
    listEl.innerHTML = `<li class="empty">No transactions here yet. Add one above.</li>`;
    return;
  }

  // ARRAY METHOD: .forEach() renders every transaction in the DOM
  visible.forEach((t) => {
    const { id, title, amount, type, category } = t; // ES6 OBJECT DESTRUCTURING
    const sign = type === "income" ? "+" : "-";
    const li = document.createElement("li");
    li.className = "item";
    li.innerHTML = `
      <span class="icon ${type}">${categoryIcons[category]}</span>
      <div class="info"><strong class="t"></strong><small>${category}</small></div>
      <span class="amt ${type}">${sign}${formatCurrency(amount)}</span>
      <button class="del" data-id="${id}">Delete</button>`;
    li.querySelector(".t").textContent = title; // textContent keeps user text safe
    listEl.appendChild(li);
  });
};

const render = () => {
  renderSummary();
  renderList();
};

// ================= STORAGE (BONUS: localStorage) =================
const saveTransactions = () => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
  } catch (error) {
    console.log("Could not save:", error.message);
  }
};

const loadTransactions = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) transactions = JSON.parse(saved);
    console.log("Loaded transactions:", transactions.length);
  } catch (error) {
    console.log("Could not load:", error.message);
    transactions = [];
  }
};

// ================= EVENTS =================
form.addEventListener("submit", (event) => {
  event.preventDefault();
  try {                                                  // ERROR HANDLING: try...catch
    const { title, amount } = validateTransaction(titleInput.value, amountInput.value);
    const newTransaction = {
      id: Date.now(),
      title,
      amount,
      type: typeInput.value,
      category: categoryInput.value,
    };
    transactions.push(newTransaction);
    console.log("Added:", newTransaction);              // DEBUG checkpoint
    saveTransactions();
    render();
    form.reset();
    showMessage("Transaction added.", "success");
  } catch (error) {
    console.log("Validation failed:", error.message);
    showMessage(error.message, "error");                // visible error on screen
  }
});

// DELETE: .filter() keeps every transaction EXCEPT the one with this id
listEl.addEventListener("click", (event) => {
  if (!event.target.classList.contains("del")) return;
  const idToDelete = Number(event.target.dataset.id);
  transactions = transactions.filter((t) => t.id !== idToDelete);
  console.log("Deleted id:", idToDelete);
  saveTransactions();
  render();
});

// FILTER BUTTONS: All / Income / Expense
document.querySelectorAll(".filter").forEach((btn) => {
  btn.addEventListener("click", () => {
    currentFilter = btn.dataset.filter;
    document.querySelectorAll(".filter").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    renderList();
  });
});

// Clear the message as soon as the user starts typing again
form.addEventListener("input", clearMessage);

// ================= START =================
loadTransactions();
render();
