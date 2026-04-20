const menuToggleButtons = document.querySelectorAll(".menu-toggle");

menuToggleButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const nav = button.parentElement.querySelector(".site-nav");
    const isOpen = nav.classList.toggle("open");
    button.setAttribute("aria-expanded", String(isOpen));
  });
});

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const sliders = document.querySelectorAll("[data-slider]");

sliders.forEach((slider) => {
  const images = [...slider.querySelectorAll(".slider-image")];
  const dots = [...slider.querySelectorAll(".slider-dot")];
  let currentIndex = 0;

  const showSlide = (index) => {
    currentIndex = (index + images.length) % images.length;

    images.forEach((image, imageIndex) => {
      image.classList.toggle("active", imageIndex === currentIndex);
    });

    dots.forEach((dot, dotIndex) => {
      dot.classList.toggle("active", dotIndex === currentIndex);
    });
  };

  slider.querySelectorAll("[data-slide-dir]").forEach((button) => {
    button.addEventListener("click", () => {
      const direction = Number(button.getAttribute("data-slide-dir"));
      showSlide(currentIndex + direction);
    });
  });

  dots.forEach((dot, index) => {
    dot.addEventListener("click", () => {
      showSlide(index);
    });
  });
});

const cart = [];
const cartDrawer = document.querySelector("[data-cart-drawer]");
const cartItems = document.querySelector("[data-cart-items]");
const cartTotal = document.querySelector("[data-cart-total]");
const cartCount = document.querySelector("[data-cart-count]");

const renderCart = () => {
  if (!cartItems || !cartTotal || !cartCount) {
    return;
  }

  cartCount.textContent = String(cart.reduce((sum, item) => sum + item.quantity, 0));

  if (cart.length === 0) {
    cartItems.innerHTML = '<p class="cart-empty">No items added yet.</p>';
    cartTotal.textContent = currencyFormatter.format(0);
    return;
  }

  cartItems.innerHTML = cart
    .map(
      (item, index) => `
        <article class="cart-item">
          <div>
            <h3>${item.name}</h3>
            <p>${currencyFormatter.format(item.price)}</p>
          </div>
          <div class="cart-item-actions">
            <button type="button" data-cart-decrease="${index}">-</button>
            <span>${item.quantity}</span>
            <button type="button" data-cart-increase="${index}">+</button>
          </div>
        </article>
      `
    )
    .join("");

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  cartTotal.textContent = currencyFormatter.format(subtotal);

  cartItems.querySelectorAll("[data-cart-decrease]").forEach((button) => {
    button.addEventListener("click", () => {
      const item = cart[Number(button.getAttribute("data-cart-decrease"))];
      item.quantity -= 1;

      if (item.quantity <= 0) {
        cart.splice(cart.indexOf(item), 1);
      }

      renderCart();
    });
  });

  cartItems.querySelectorAll("[data-cart-increase]").forEach((button) => {
    button.addEventListener("click", () => {
      const item = cart[Number(button.getAttribute("data-cart-increase"))];
      item.quantity += 1;
      renderCart();
    });
  });
};

const toggleCart = () => {
  if (!cartDrawer) {
    return;
  }

  const isOpen = cartDrawer.classList.toggle("open");
  cartDrawer.setAttribute("aria-hidden", String(!isOpen));
};

document.querySelectorAll("[data-cart-toggle]").forEach((button) => {
  button.addEventListener("click", toggleCart);
});

document.querySelectorAll("[data-add-to-cart]").forEach((button) => {
  button.addEventListener("click", () => {
    const productCard = button.closest(".product-card");

    if (!productCard) {
      return;
    }

    const name = productCard.getAttribute("data-product-name");
    const price = Number(productCard.getAttribute("data-product-price"));
    const existingItem = cart.find((item) => item.name === name);

    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      cart.push({ name, price, quantity: 1 });
    }

    renderCart();

    if (cartDrawer && !cartDrawer.classList.contains("open")) {
      toggleCart();
    }
  });
});

document.querySelectorAll("[data-buy-now]").forEach((button) => {
  button.addEventListener("click", () => {
    const productCard = button.closest(".product-card");

    if (!productCard) {
      return;
    }

    const name = productCard.getAttribute("data-product-name");
    const price = Number(productCard.getAttribute("data-product-price"));
    const subject = encodeURIComponent(`Order enquiry for ${name}`);
    const body = encodeURIComponent(
      `Hi STYLEWITHAARA,\r\n\r\nI would like to buy:\r\n${name}\r\nPrice: ${currencyFormatter.format(price)}\r\n\r\nPlease share the next steps for ordering.`
    );

    window.location.href = `mailto:stylewithaara@gmail.com?subject=${subject}&body=${body}`;
  });
});

const checkoutButton = document.querySelector("[data-cart-checkout]");

if (checkoutButton) {
  checkoutButton.addEventListener("click", () => {
    if (cart.length === 0) {
      return;
    }

    const lines = cart
      .map((item) => `${item.name} x ${item.quantity} - ${currencyFormatter.format(item.price * item.quantity)}`)
      .join("\r\n");
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const subject = encodeURIComponent("STYLEWITHAARA cart enquiry");
    const body = encodeURIComponent(
      `Hi STYLEWITHAARA,\r\n\r\nI would like to order these items:\r\n${lines}\r\n\r\nSubtotal: ${currencyFormatter.format(subtotal)}\r\n\r\nPlease guide me with the next steps.`
    );

    window.location.href = `mailto:stylewithaara@gmail.com?subject=${subject}&body=${body}`;
  });
}

renderCart();
