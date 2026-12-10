// URBANWEAR storefront interactions — no framework required.
const cart = [];

const money = (amount) => new Intl.NumberFormat("en-IN", {
  style: "currency", currency: "INR", maximumFractionDigits: 0
}).format(amount);

const cartDrawer = document.querySelector(".cart-drawer");
const cartBackdrop = document.querySelector(".cart-backdrop");
const cartItems = document.querySelector(".cart-items");
const toast = document.querySelector(".toast");

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 2200);
}

function addToCart(card) {
  const name = card.dataset.name;
  const price = Number(card.dataset.price);
  const image = card.querySelector("img").src;
  const existing = cart.find(item => item.name === name);
  if (existing) existing.quantity += 1;
  else cart.push({ name, price, image, quantity: 1 });
  renderCart();
  showToast(`${name} added to your bag`);
}

function renderCart() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  document.querySelectorAll(".cart-count").forEach(el => el.textContent = count);
  document.querySelector(".cart-count-inline").textContent = `(${count})`;
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  document.querySelector(".cart-total strong").textContent = money(total);

  if (!cart.length) {
    cartItems.innerHTML = '<p class="empty-cart">Your bag is empty.<br><span>Find something that feels like you.</span></p>';
    return;
  }

  cartItems.innerHTML = cart.map((item, index) => `
    <article class="cart-item">
      <img src="${item.image}" alt="">
      <div>
        <h4>${item.name}</h4>
        <p>${money(item.price)}</p>
        <div class="quantity-controls">
          <button data-action="decrease" data-index="${index}" aria-label="Decrease quantity">−</button>
          <span>${item.quantity}</span>
          <button data-action="increase" data-index="${index}" aria-label="Increase quantity">+</button>
        </div>
      </div>
      <button class="remove-item" data-action="remove" data-index="${index}">Remove</button>
    </article>`).join("");
}

function openCart() {
  cartDrawer.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
  cartBackdrop.hidden = false;
  document.body.classList.add("no-scroll");
}
function closeCart() {
  cartDrawer.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
  cartBackdrop.hidden = true;
  document.body.classList.remove("no-scroll");
}

document.querySelectorAll(".add-button, .quick-add").forEach(button => {
  button.addEventListener("click", () => addToCart(button.closest(".product-card")));
});
document.querySelector(".cart-trigger").addEventListener("click", openCart);
document.querySelector(".cart-close").addEventListener("click", closeCart);
cartBackdrop.addEventListener("click", closeCart);
document.addEventListener("keydown", event => { if (event.key === "Escape") closeCart(); });

cartItems.addEventListener("click", event => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const index = Number(button.dataset.index);
  const action = button.dataset.action;
  if (action === "increase") cart[index].quantity += 1;
  if (action === "decrease") cart[index].quantity -= 1;
  if (action === "remove" || cart[index]?.quantity <= 0) cart.splice(index, 1);
  renderCart();
});

document.querySelector(".checkout-button").addEventListener("click", () => {
  if (!cart.length) return showToast("Your bag is empty");
  showToast("Demo checkout — connect a payment provider to accept orders");
});

const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".main-nav");
menuToggle.addEventListener("click", () => {
  const isOpen = nav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
});
nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  nav.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
}));

// Category cards jump to the shop and briefly highlight matching products.
document.querySelectorAll(".collection-card").forEach(card => {
  card.addEventListener("click", () => {
    const category = card.dataset.filter;
    document.querySelectorAll(".product-card").forEach(product => {
      product.classList.toggle("category-highlight", product.dataset.category === category);
    });
    window.setTimeout(() => document.querySelectorAll(".category-highlight").forEach(el => el.classList.remove("category-highlight")), 1400);
  });
});

document.querySelector(".newsletter-form").addEventListener("submit", event => {
  event.preventDefault();
  const input = document.querySelector("#email");
  const message = document.querySelector(".form-message");
  if (!input.checkValidity()) {
    message.textContent = "Enter a valid email address.";
    input.focus();
    return;
  }
  message.textContent = "You're on the list. Watch this space.";
  input.value = "";
});

document.querySelector("#year").textContent = new Date().getFullYear();
renderCart();
