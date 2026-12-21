/* ========================================================
   PET CARE WEBSITE - JAVASCRIPT (JS)
   Beginner-friendly JavaScript for Class 8 students.
   Uses localStorage so your bag, checklist, and favorites
   stay saved even if you switch pages or refresh!
   ======================================================== */

// --------------------------------------------------------
// 1. FUN PET FACT GENERATOR (Used on index.html)
// --------------------------------------------------------
const petFacts = [
    "🐶 Dogs have a sense of time! They know when it is time for dinner or walks.",
    "🐱 Cats spend about 70% of their lives sleeping or resting.",
    "🐦 Parrots can learn words and songs, and some live for over 50 years!",
    "🐟 Goldfish actually have great memories and can remember things for months!",
    "🐶 A dog's nose print is unique, just like a human fingerprint.",
    "🐱 A cat's purr can help soothe stress and heal bones and muscles.",
    "🐦 Birds have hollow bones that make them light enough to fly easily.",
    "🐟 Betta fish can recognize their owners when they walk up to the tank."
];

let lastFactIndex = 0;

function showNewPetFact() {
    const factElement = document.getElementById("petFactDisplay");
    if (!factElement) return;

    // Pick a random fact that is different from the current one
    let randomIndex = Math.floor(Math.random() * petFacts.length);
    if (randomIndex === lastFactIndex) {
        randomIndex = (randomIndex + 1) % petFacts.length;
    }
    lastFactIndex = randomIndex;
    factElement.textContent = petFacts[randomIndex];
}

// --------------------------------------------------------
// 2. DAILY PET CARE CHECKLIST (Used on care-guide.html)
// Saves checked boxes in localStorage so progress is kept.
// --------------------------------------------------------
const CHECKLIST_KEY = "petcare_daily_checklist";

function loadChecklist() {
    const container = document.getElementById("dailyChecklist");
    if (!container) return;

    let saved = {};
    try {
        saved = JSON.parse(localStorage.getItem(CHECKLIST_KEY)) || {};
    } catch (e) {
        saved = {};
    }

    const checkboxes = container.querySelectorAll("input[type='checkbox']");
    checkboxes.forEach(box => {
        const taskName = box.getAttribute("data-task");
        box.checked = Boolean(saved[taskName]);
        updateCheckItemStyle(box);

        box.addEventListener("change", function () {
            saved[taskName] = box.checked;
            localStorage.setItem(CHECKLIST_KEY, JSON.stringify(saved));
            updateCheckItemStyle(box);
            updateChecklistProgress();
        });
    });

    updateChecklistProgress();
}

function updateCheckItemStyle(checkbox) {
    const label = checkbox.closest(".check-item");
    if (label) {
        label.classList.toggle("done", checkbox.checked);
    }
}

function updateChecklistProgress() {
    const container = document.getElementById("dailyChecklist");
    const statusText = document.getElementById("checklistStatus");
    const progressBar = document.getElementById("checklistProgress");
    if (!container || !statusText || !progressBar) return;

    const checkboxes = container.querySelectorAll("input[type='checkbox']");
    const total = checkboxes.length;
    let doneCount = 0;

    checkboxes.forEach(box => {
        if (box.checked) doneCount++;
    });

    const percent = Math.round((doneCount / total) * 100);
    progressBar.style.width = percent + "%";

    if (doneCount === total) {
        statusText.textContent = "🎉 Amazing! All " + total + " daily pet care tasks are done today!";
    } else {
        statusText.textContent = "Tick each task as you finish caring for your pet today! (" + doneCount + " of " + total + " done)";
    }
}

function resetDailyChecklist() {
    localStorage.removeItem(CHECKLIST_KEY);
    const container = document.getElementById("dailyChecklist");
    if (!container) return;

    container.querySelectorAll("input[type='checkbox']").forEach(box => {
        box.checked = false;
        updateCheckItemStyle(box);
    });
    updateChecklistProgress();
}

// --------------------------------------------------------
// 3. PET ADOPTION: FILTER, SEARCH, FAVORITES & MODAL
// --------------------------------------------------------
const FAVORITES_KEY = "petcare_favorites";
let currentPetFilter = "all";

function getFavorites() {
    try {
        return JSON.parse(localStorage.getItem(FAVORITES_KEY)) || [];
    } catch (e) {
        return [];
    }
}

function saveFavorites(list) {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(list));
}

function toggleFavorite(petName) {
    let favs = getFavorites();
    if (favs.includes(petName)) {
        favs = favs.filter(name => name !== petName);
    } else {
        favs.push(petName);
    }
    saveFavorites(favs);
    refreshFavoriteButtons();
    applyAdoptionFilters();
}

function refreshFavoriteButtons() {
    const favs = getFavorites();
    const badge = document.getElementById("favCountBadge");
    if (badge) {
        badge.textContent = favs.length;
    }

    document.querySelectorAll(".fav-btn").forEach(btn => {
        const petName = btn.getAttribute("data-pet");
        const isSaved = favs.includes(petName);
        btn.classList.toggle("saved", isSaved);
        btn.textContent = isSaved ? "❤️" : "🤍";
    });
}

function setPetFilter(category) {
    currentPetFilter = category;
    document.querySelectorAll("[data-filter]").forEach(btn => {
        btn.classList.toggle("active", btn.getAttribute("data-filter") === category);
    });
    applyAdoptionFilters();
}

function applyAdoptionFilters() {
    const petCards = document.querySelectorAll(".pet-card");
    if (!petCards.length) return;

    const searchInput = document.getElementById("petSearchInput");
    const query = searchInput ? searchInput.value.trim().toLowerCase() : "";
    const favs = getFavorites();
    let visibleCount = 0;

    petCards.forEach(card => {
        const category = card.getAttribute("data-category");
        const name = card.getAttribute("data-name");
        const info = (card.getAttribute("data-info") || "") + " " + name.toLowerCase();

        const matchesCategory =
            currentPetFilter === "all" ||
            (currentPetFilter === "favorites" && favs.includes(name)) ||
            category === currentPetFilter;

        const matchesSearch = !query || info.includes(query);

        if (matchesCategory && matchesSearch) {
            card.style.display = "flex";
            visibleCount++;
        } else {
            card.style.display = "none";
        }
    });

    const emptyMsg = document.getElementById("noPetsMessage");
    if (emptyMsg) {
        emptyMsg.style.display = visibleCount === 0 ? "block" : "none";
    }
}

// Open the "More Info" modal popup for a pet
function openPetModal(name, tag, imgSrc, toy, mood, home) {
    const modal = document.getElementById("petModal");
    if (!modal) return;

    document.getElementById("modalPetImg").src = imgSrc;
    document.getElementById("modalPetImg").alt = name;
    document.getElementById("modalPetTag").textContent = tag;
    document.getElementById("modalPetName").textContent = "Meet " + name + "!";
    document.getElementById("modalPetToy").textContent = toy;
    document.getElementById("modalPetMood").textContent = mood;
    document.getElementById("modalPetHome").textContent = home;

    const adoptBtn = document.getElementById("modalAdoptBtn");
    adoptBtn.onclick = function () {
        closePetModal();
        const selectValue = tag.startsWith("Cat") ? name + " the Cat"
            : tag.startsWith("Dog") ? name + " the Dog"
            : name === "Rosie" ? "Rosie the Cockatoo"
            : name === "Pip" ? "Pip the Budgie"
            : "Bubbles the Betta Fish";
        selectPetForAdoption(selectValue);
    };

    modal.classList.add("open");
}

function closePetModal() {
    const modal = document.getElementById("petModal");
    if (modal) modal.classList.remove("open");
}

function selectPetForAdoption(petName) {
    const petSelect = document.getElementById("adoptPetName");
    const formSection = document.getElementById("adoptionFormSection");

    if (petSelect) petSelect.value = petName;
    if (formSection) formSection.scrollIntoView({ behavior: "smooth" });
}

function handleAdoptionSubmit(event) {
    event.preventDefault();

    const nameInput = document.getElementById("adopterName");
    const petSelect = document.getElementById("adoptPetName");
    const successMsg = document.getElementById("adoptionSuccessMessage");

    const adopterName = nameInput ? nameInput.value.trim() : "Friend";
    const chosenPet = petSelect ? petSelect.value : "a pet";
    const refNumber = "ADOPT-" + Math.floor(1000 + Math.random() * 9000);

    if (successMsg) {
        successMsg.innerHTML =
            "🐾 <strong>Request Received!</strong><br>" +
            "Thank you, " + escapeHtml(adopterName) + "! We saved your request to meet <strong>" +
            escapeHtml(chosenPet) + "</strong>.<br>Reference ID: <strong>#" + refNumber + "</strong>";
        successMsg.style.display = "block";
    }

    const form = document.getElementById("adoptionForm");
    if (form) form.reset();
}

// --------------------------------------------------------
// 4. PET SHOP: FILTERS & PERSISTENT SHOPPING BAG
// --------------------------------------------------------
const CART_KEY = "petcare_shopping_bag";

function loadCart() {
    try {
        return JSON.parse(localStorage.getItem(CART_KEY)) || [];
    } catch (e) {
        return [];
    }
}

function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateNavBagBadge(cart);
}

function updateNavBagBadge(cart) {
    const badge = document.getElementById("navBagCount");
    if (!badge) return;

    const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
    badge.textContent = totalItems;
}

function filterShop(category) {
    document.querySelectorAll("[data-shop-filter]").forEach(btn => {
        btn.classList.toggle("active", btn.getAttribute("data-shop-filter") === category);
    });

    document.querySelectorAll(".shop-card").forEach(card => {
        const cardCat = card.getAttribute("data-shop-category");
        card.style.display = (category === "all" || cardCat === category) ? "flex" : "none";
    });
}

function addToCart(productName, price) {
    const cart = loadCart();
    // Check if product is already in the bag; if so, increase quantity
    const existing = cart.find(item => item.name === productName);
    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({ name: productName, price: price, qty: 1 });
    }

    saveCart(cart);
    renderCartUI();

    const alertBox = document.getElementById("shopAlert");
    if (alertBox) {
        alertBox.textContent = "✅ Added " + productName + " ($" + price.toFixed(2) + ") to your shopping bag!";
        alertBox.style.display = "block";
        setTimeout(() => {
            alertBox.style.display = "none";
        }, 3000);
    }
}

function changeItemQty(index, delta) {
    const cart = loadCart();
    if (!cart[index]) return;

    cart[index].qty += delta;
    if (cart[index].qty <= 0) {
        cart.splice(index, 1);
    }
    saveCart(cart);
    renderCartUI();
}

function removeFromCart(index) {
    const cart = loadCart();
    cart.splice(index, 1);
    saveCart(cart);
    renderCartUI();
}

function clearCart() {
    saveCart([]);
    renderCartUI();
}

function renderCartUI() {
    const cartList = document.getElementById("cartList");
    const cartTotal = document.getElementById("cartTotal");
    const cartCount = document.getElementById("cartCount");
    if (!cartList || !cartTotal) return;

    const cart = loadCart();
    cartList.innerHTML = "";

    if (cart.length === 0) {
        cartList.innerHTML = "<li style='color: #526059; font-style: italic;'>Your shopping bag is empty. Click 'Add to Bag' on any product above!</li>";
        cartTotal.textContent = "$0.00";
        if (cartCount) cartCount.textContent = "0";
        return;
    }

    let totalPrice = 0;
    let totalItems = 0;

    cart.forEach((item, index) => {
        const lineTotal = item.price * item.qty;
        totalPrice += lineTotal;
        totalItems += item.qty;

        const li = document.createElement("li");
        li.className = "cart-item";
        li.innerHTML =
            "<div><strong>" + escapeHtml(item.name) + "</strong><br><small style='color:#526059;'>$" + item.price.toFixed(2) + " each</small></div>" +
            "<div class='qty-controls'>" +
                "<button type='button' class='qty-btn' onclick='changeItemQty(" + index + ", -1)' aria-label='Decrease quantity'>−</button>" +
                "<strong>" + item.qty + "</strong>" +
                "<button type='button' class='qty-btn' onclick='changeItemQty(" + index + ", 1)' aria-label='Increase quantity'>+</button>" +
                "<span style='min-width:70px;text-align:right;font-weight:700;'>$" + lineTotal.toFixed(2) + "</span>" +
                "<button type='button' class='remove-btn' onclick='removeFromCart(" + index + ")' title='Remove item'>Remove</button>" +
            "</div>";
        cartList.appendChild(li);
    });

    cartTotal.textContent = "$" + totalPrice.toFixed(2);
    if (cartCount) cartCount.textContent = totalItems;
}

function checkoutOrder() {
    const cart = loadCart();
    const receiptBox = document.getElementById("orderReceipt");
    const buyerInput = document.getElementById("buyerName");

    if (cart.length === 0) {
        alert("Your shopping bag is empty! Please add at least one product first.");
        return;
    }

    const buyer = buyerInput && buyerInput.value.trim() ? buyerInput.value.trim() : "Pet Lover";
    const orderNum = "ORD-" + Math.floor(1000 + Math.random() * 9000);
    const totalSpent = cart.reduce((sum, item) => sum + item.price * item.qty, 0).toFixed(2);
    const summaryList = cart.map(item => item.qty + "× " + escapeHtml(item.name)).join(", ");

    // Clear the bag after placing the practice order
    saveCart([]);
    renderCartUI();
    if (buyerInput) buyerInput.value = "";

    if (receiptBox) {
        receiptBox.innerHTML =
            "<strong>🎉 Order Confirmed! (Receipt #" + orderNum + ")</strong><br>" +
            "Thank you, <strong>" + escapeHtml(buyer) + "</strong>!<br>" +
            "Items: " + summaryList + "<br>" +
            "Total Paid (Practice Order): <strong>$" + totalSpent + "</strong>";
        receiptBox.style.display = "block";
    }
}

// Helper function to keep text safe when inserting into HTML
function escapeHtml(text) {
    return String(text).replace(/[&<>"']/g, function (char) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[char];
    });
}

// --------------------------------------------------------
// 0. HOME PAGE PET SLIDESHOW (Used on index.html)
// Uses an array of pet photos and setInterval() to switch slides.
// --------------------------------------------------------
const heroSlides = [
    { src: "images/goldenretriver.png", alt: "Goldie the Golden Retriever dog", caption: "🐶 Goldie · Golden Retriever" },
    { src: "images/britishshorthair.png", alt: "Mochi the British Shorthair cat", caption: "🐱 Mochi · British Shorthair" },
    { src: "images/budgie.png", alt: "Pip the colourful Budgie bird", caption: "🐦 Pip · Friendly Budgie" },
    { src: "images/goldfish1.png", alt: "Sunny the bright orange Goldfish", caption: "🐟 Sunny · Happy Goldfish" },
    { src: "images/pomoranian.png", alt: "Biscuit the Pomeranian dog", caption: "🐶 Biscuit · Playful Pomeranian" },
    { src: "images/cockatoo.png", alt: "Rosie the Galah Cockatoo", caption: "🐦 Rosie · Musical Cockatoo" }
];

let currentSlideIndex = 0;
let slideTimer = null;
let isSlidePlaying = true;

function renderSlide() {
    const img = document.getElementById("slideImage");
    const caption = document.getElementById("slideCaption");
    const dotsBox = document.getElementById("slideDots");
    if (!img || !caption || !dotsBox) return;

    const slide = heroSlides[currentSlideIndex];
    img.src = slide.src;
    img.alt = slide.alt;
    caption.textContent = slide.caption;

    // Update the active dot
    dotsBox.querySelectorAll(".slide-dot").forEach((dot, idx) => {
        dot.classList.toggle("active", idx === currentSlideIndex);
    });
}

function changeSlide(step) {
    // Wrap around smoothly from last slide back to first (and vice versa)
    currentSlideIndex = (currentSlideIndex + step + heroSlides.length) % heroSlides.length;
    renderSlide();
}

function goToSlide(index) {
    currentSlideIndex = index;
    renderSlide();
}

function startSlideTimer() {
    stopSlideTimer();
    slideTimer = setInterval(function () {
        changeSlide(1);
    }, 3500); // Change slide every 3.5 seconds
}

function stopSlideTimer() {
    if (slideTimer) {
        clearInterval(slideTimer);
        slideTimer = null;
    }
}

function toggleSlidePlay() {
    const btn = document.getElementById("slidePlayBtn");
    if (!btn) return;

    isSlidePlaying = !isSlidePlaying;
    if (isSlidePlaying) {
        startSlideTimer();
        btn.textContent = "⏸ Pause";
    } else {
        stopSlideTimer();
        btn.textContent = "▶ Play";
    }
}

function initHeroSlideshow() {
    const dotsBox = document.getElementById("slideDots");
    if (!dotsBox) return;

    // Create one clickable dot button per slide
    dotsBox.innerHTML = "";
    heroSlides.forEach((_, idx) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "slide-dot" + (idx === 0 ? " active" : "");
        dot.setAttribute("aria-label", "Show slide " + (idx + 1));
        dot.addEventListener("click", function () {
            goToSlide(idx);
        });
        dotsBox.appendChild(dot);
    });

    renderSlide();
    startSlideTimer();
}

// --------------------------------------------------------
// 5. PAGE STARTUP & BACK TO TOP BUTTON
// --------------------------------------------------------
document.addEventListener("DOMContentLoaded", function () {
    // Always keep the shopping bag count updated in the top navbar
    updateNavBagBadge(loadCart());

    // Start Home page pet slideshow if present
    initHeroSlideshow();

    // Wire up Home page Fun Fact button
    const factBtn = document.getElementById("newFactBtn");
    if (factBtn) {
        factBtn.addEventListener("click", showNewPetFact);
    }

    // Wire up Care Guide daily checklist
    loadChecklist();

    // Wire up Adoption page favorites, form & modal outside click
    refreshFavoriteButtons();
    const adoptForm = document.getElementById("adoptionForm");
    if (adoptForm) {
        adoptForm.addEventListener("submit", handleAdoptionSubmit);
    }
    const petModal = document.getElementById("petModal");
    if (petModal) {
        petModal.addEventListener("click", function (event) {
            if (event.target === petModal) closePetModal();
        });
    }

    // Render Pet Shop cart
    renderCartUI();

    // Show/hide Back to Top button when scrolling
    const backBtn = document.getElementById("backToTopBtn");
    if (backBtn) {
        window.addEventListener("scroll", function () {
            backBtn.style.display = window.scrollY > 320 ? "block" : "none";
        });
        backBtn.addEventListener("click", function () {
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
    }
});
