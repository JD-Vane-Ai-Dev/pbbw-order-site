/* PBBW Ordering Site — app logic */
const WING_FLAVORS = [
  { name: "Hot Lemon Pepper", heat: "\ud83d\udd25\ud83d\udd25" },
  { name: "HHG \u2014 Hot Honey Garlic", heat: "\ud83d\udd25\ud83d\udd25" },
  { name: "HHG Lemon Pepper", heat: "\ud83d\udd25\ud83d\udd25" },
  { name: "Spicy BBQ", heat: "\ud83d\udd25\ud83d\udd25" },
  { name: "Buffalo", heat: "\ud83d\udd25\ud83d\udd25" },
  { name: "Mango Habanero", heat: "\ud83d\udd25\ud83d\udd25\ud83d\udd25" },
  { name: "Sweet Chili", heat: "\ud83d\udd25" },
  { name: "Garlic Parm", heat: "" },
  { name: "Lemon Pepper", heat: "" }
];

const LEMONADE_FLAVORS = [
  "Strawberry", "Mango", "Peach", "Watermelon",
  "Raspberry", "Blueberry", "Passion Fruit", "Kiwi"
];

const MENU = {
  combos: [
    { id: "c6", name: "6 Wings + Fries", desc: "Choice of 1 wing flavor + crispy fries", price: 17, badge: "#1 Seller", img: "assets/wings.jpg", type: "combo", maxFlavors: 1 },
    { id: "c10", name: "10 Wings + Fries", desc: "Choice of up to 2 wing flavors + crispy fries", price: 25, badge: "Best Value", img: "assets/wings.jpg", type: "combo", maxFlavors: 2 }
  ],
  wings: [
    { id: "w6", name: "6 Wings", desc: "Pick 1 flavor", price: 12, img: "assets/wings.jpg", type: "wings", maxFlavors: 1 },
    { id: "w10", name: "10 Wings", desc: "Pick up to 2 flavors", price: 20, img: "assets/wings.jpg", type: "wings", maxFlavors: 2 },
    { id: "w15", name: "15 Wings", desc: "Pick up to 2 flavors", price: 33, img: "assets/wings.jpg", type: "wings", maxFlavors: 2 },
    { id: "w20", name: "20 Wings", desc: "Pick up to 2 flavors", price: 40, img: "assets/wings.jpg", type: "wings", maxFlavors: 2 },
    { id: "w30", name: "30 Wings", desc: "Pick up to 3 flavors", price: 55, img: "assets/wings.jpg", type: "wings", maxFlavors: 3 },
    { id: "w40", name: "40 Wings", desc: "Pick up to 4 flavors", price: 70, img: "assets/wings.jpg", type: "wings", maxFlavors: 4 },
    { id: "w50", name: "50 Wings", desc: "Pick up to 5 flavors", price: 85, img: "assets/wings.jpg", type: "wings", maxFlavors: 5 }
  ],
  fries: [
    { id: "fsmall", name: "Small Fry", desc: "Crispy seasoned fries", price: 6, img: "assets/fries.jpg", type: "fries" },
    { id: "ffamily", name: "Family Fry", desc: "Large shareable fries", price: 12, img: "assets/fries.jpg", type: "fries" }
  ],
  lemonades: [
    { id: "lreg", name: "Regular Lemonade", desc: "Fresh classic lemonade", price: 9, img: "assets/lemonade.jpg", type: "lemonade" },
    { id: "lflav", name: "Flavored Lemonade", desc: "Choose 1 flavor", price: 11, img: "assets/lemonade.jpg", type: "lemonade", needsFlavor: true }
  ]
};

const SCHEDULE = [
  { day: "Monday", hours: "Closed (Prep & Private Catering)", closed: true },
  { day: "Tuesday", hours: "Closed (Prep & Private Catering)", closed: true },
  { day: "Wednesday", hours: "Closed (Prep & Private Catering)", closed: true },
  { day: "Thursday", hours: "5:00 PM \u2013 12:00 AM", closed: false },
  { day: "Friday", hours: "5:00 PM \u2013 12:00 AM", closed: false },
  { day: "Saturday", hours: "12:00 PM \u2013 12:00 AM", closed: false },
  { day: "Sunday", hours: "12:00 PM \u2013 12:00 AM", closed: false }
];

let cart = [];
let currentItem = null;
let selectedFlavors = [];
let selectedLemonade = null;
let comboUpsell = false;
let logoTapCount = 0;
let logoTapTimer = null;

let ownerState = {
  status: "open",
  address: "West Palm Beach, FL",
  prepTime: "12-15 mins",
  announcement: ""
};

function loadOwnerState() {
  try {
    const saved = localStorage.getItem("pbbw_owner");
    if (saved) ownerState = { ...ownerState, ...JSON.parse(saved) };
  } catch (e) {}
  applyOwnerState();
}

function saveOwnerState() {
  localStorage.setItem("pbbw_owner", JSON.stringify(ownerState));
  applyOwnerState();
}

function applyOwnerState() {
  const dot = document.getElementById("liveDot");
  const text = document.getElementById("liveText");
  const ann = document.getElementById("announcement");

  if (ownerState.announcement) {
    ann.textContent = ownerState.announcement;
    ann.classList.add("visible");
  } else {
    ann.classList.remove("visible");
  }

  const now = new Date();
  const day = now.getDay();
  const hour = now.getHours();
  const isOpenHours = checkOpenHours(day, hour);

  if (ownerState.status === "soldout") {
    dot.className = "live-dot soldout";
    text.textContent = `SOLD OUT FOR TONIGHT \u2022 ${ownerState.address}`;
  } else if (ownerState.status === "closed" || !isOpenHours) {
    dot.className = "live-dot closed";
    const next = getNextOpen();
    text.textContent = `NEXT DROP: ${next} in ${ownerState.address}`;
  } else {
    dot.className = "live-dot";
    text.textContent = `LIVE TRACKER: Parked in ${ownerState.address} \u2022 Open until 12 AM \u2022 Est. Prep: ${ownerState.prepTime}`;
  }

  renderSchedule();
  renderTrackerCard();
}

function checkOpenHours(day, hour) {
  if (day === 1 || day === 2 || day === 3) return false;
  if (day === 4 || day === 5) return hour >= 17 || hour === 0;
  if (day === 0 || day === 6) return hour >= 12 || hour === 0;
  return false;
}

function getNextOpen() {
  const now = new Date();
  const day = now.getDay();
  if (day >= 1 && day <= 3) return "Thursday at 5:00 PM";
  if (day === 4 && now.getHours() < 17) return "Thursday at 5:00 PM";
  if (day === 5 && now.getHours() < 17) return "Friday at 5:00 PM";
  if (day === 0 && now.getHours() < 12) return "Sunday at 12:00 PM";
  if (day === 6 && now.getHours() < 12) return "Saturday at 12:00 PM";
  return "Next service window";
}

function renderMenu(cat = "combos") {
  const container = document.getElementById("menu");
  const items = MENU[cat] || [];
  container.innerHTML = items.map(item => `
    <div class="menu-card" onclick="openItem('${item.id}')">
      <img src="${item.img}" class="card-img" alt="${item.name}">
      <div class="card-body">
        <div class="card-top">
          <div class="card-title">${item.name}</div>
          ${item.badge ? `<div class="badge">${item.badge}</div>` : ""}
        </div>
        <div class="card-meta">${item.desc}</div>
        <div class="card-footer">
          <div class="price">$${item.price.toFixed(2)}</div>
          <button class="add-btn" onclick="event.stopPropagation(); openItem('${item.id}')">+</button>
        </div>
      </div>
    </div>
  `).join("");
}

function openItem(id) {
  currentItem = Object.values(MENU).flat().find(i => i.id === id);
  if (!currentItem) return;
  selectedFlavors = [];
  selectedLemonade = null;
  comboUpsell = false;
  renderSheet();
  document.getElementById("overlay").classList.add("open");
  document.getElementById("sheet").classList.add("open");
}

function renderSheet() {
  const content = document.getElementById("sheetContent");
  if (!currentItem) return;
  let html = `<h2>${currentItem.name}</h2>`;

  if (currentItem.type === "wings" || currentItem.type === "combo") {
    html += `
      <div class="option-group">
        <span class="option-label">Wing Flavor${currentItem.maxFlavors > 1 ? "s (up to " + currentItem.maxFlavors + ")" : ""}</span>
        <div class="pills">
          ${WING_FLAVORS.map(f => `<div class="pill ${selectedFlavors.includes(f.name) ? "selected" : ""}" onclick="toggleFlavor('${f.name}')">${f.name} ${f.heat}</div>`).join("")}
        </div>
        <div class="note">*HHG = Hot Honey Garlic</div>
      </div>
    `;
    if (currentItem.type === "wings") {
      html += `
        <div class="upsell-card ${comboUpsell ? "selected" : ""}" onclick="toggleUpsell()">
          <strong>Make It a Combo</strong><br>
          Add Small Fry + Flavored Lemonade for +$14.99
        </div>
      `;
      if (comboUpsell) {
        html += `
          <div class="option-group">
            <span class="option-label">Lemonade Flavor</span>
            <div class="pills">
              ${LEMONADE_FLAVORS.map(f => `<div class="pill ${selectedLemonade === f ? "selected" : ""}" onclick="selectLemonade('${f}')">${f}</div>`).join("")}
            </div>
          </div>
        `;
      }
    }
  }

  if (currentItem.needsFlavor) {
    html += `
      <div class="option-group">
        <span class="option-label">Lemonade Flavor</span>
        <div class="pills">
          ${LEMONADE_FLAVORS.map(f => `<div class="pill ${selectedLemonade === f ? "selected" : ""}" onclick="selectLemonade('${f}')">${f}</div>`).join("")}
        </div>
      </div>
    `;
  }

  html += `<button class="sheet-add" onclick="addToCart()">Add to Order \u2014 $${calculateItemTotal().toFixed(2)}</button>`;
  content.innerHTML = html;
}

function toggleFlavor(name) {
  if (selectedFlavors.includes(name)) {
    selectedFlavors = selectedFlavors.filter(f => f !== name);
  } else if (selectedFlavors.length < currentItem.maxFlavors) {
    selectedFlavors.push(name);
  }
  renderSheet();
}

function selectLemonade(name) {
  selectedLemonade = name;
  renderSheet();
}

function toggleUpsell() {
  comboUpsell = !comboUpsell;
  if (!comboUpsell) selectedLemonade = null;
  renderSheet();
}

function calculateItemTotal() {
  let total = currentItem.price;
  if (comboUpsell) total += 14.99;
  return total;
}

function addToCart() {
  if ((currentItem.type === "wings" || currentItem.type === "combo") && selectedFlavors.length === 0) {
    alert("Please pick at least one wing flavor.");
    return;
  }
  if (currentItem.needsFlavor && !selectedLemonade) {
    alert("Please choose a lemonade flavor.");
    return;
  }
  if (comboUpsell && !selectedLemonade) {
    alert("Please choose a lemonade flavor for the combo.");
    return;
  }

  cart.push({
    ...currentItem,
    flavors: [...selectedFlavors],
    lemonade: selectedLemonade,
    upsell: comboUpsell,
    total: calculateItemTotal()
  });
  closeSheet();
  updateCartBar();
}

function closeSheet() {
  document.getElementById("overlay").classList.remove("open");
  document.getElementById("sheet").classList.remove("open");
}

function updateCartBar() {
  const bar = document.getElementById("cartBar");
  const count = cart.length;
  const total = cart.reduce((s, i) => s + i.total, 0);
  document.getElementById("cartCount").textContent = count;
  document.getElementById("cartTotal").textContent = `$${total.toFixed(2)}`;
  bar.classList.toggle("visible", count > 0);
}

function openCheckout() {
  const content = document.getElementById("sheetContent");
  const total = cart.reduce((s, i) => s + i.total, 0);
  content.innerHTML = `
    <h2>Checkout</h2>
    <div class="toggle-row" id="orderTypeToggle">
      <button class="toggle-btn active" data-type="pickup" onclick="setOrderType('pickup')">Truck Pickup</button>
      <button class="toggle-btn" data-type="delivery" onclick="setOrderType('delivery')">Delivery</button>
    </div>
    <div id="locationInfo" style="font-size:13px;margin-bottom:12px;color:#444;">
      Pickup at: <strong>${ownerState.address}</strong>
    </div>
    <input type="text" class="field" id="custName" placeholder="Your Name" />
    <input type="tel" class="field" id="custPhone" placeholder="Phone for SMS updates" />
    <div id="deliveryFields" style="display:none;">
      <input type="text" class="field" id="delAddress" placeholder="Delivery Address" />
      <input type="text" class="field" id="delNotes" placeholder="Delivery instructions (optional)" />
    </div>
    <div class="pay-note">Accepted: Apple Pay \u2022 Zelle \u2022 CashApp \u2022 Cash Preferred</div>
    <div style="margin-bottom:12px;font-weight:700;">Total: $${total.toFixed(2)}</div>
    <button class="place-order" onclick="placeOrder()">Place Order</button>
  `;
  document.getElementById("overlay").classList.add("open");
  document.getElementById("sheet").classList.add("open");
}

function setOrderType(type) {
  document.querySelectorAll("#orderTypeToggle .toggle-btn").forEach(b => b.classList.remove("active"));
  document.querySelector(`#orderTypeToggle [data-type="${type}"]`).classList.add("active");
  const del = document.getElementById("deliveryFields");
  const loc = document.getElementById("locationInfo");
  if (type === "delivery") {
    del.style.display = "block";
    loc.style.display = "none";
  } else {
    del.style.display = "none";
    loc.style.display = "block";
    loc.innerHTML = `Pickup at: <strong>${ownerState.address}</strong>`;
  }
}

function placeOrder() {
  const name = document.getElementById("custName")?.value.trim();
  const phone = document.getElementById("custPhone")?.value.trim();
  if (!name || !phone) {
    alert("Please enter your name and phone number.");
    return;
  }
  alert(`Order placed! ${name}, we'll text ${phone} when it's ready.`);
  cart = [];
  updateCartBar();
  closeSheet();
}

function renderSchedule() {
  const container = document.getElementById("scheduleList");
  if (!container) return;
  const todayName = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][new Date().getDay()];
  container.innerHTML = SCHEDULE.map(s => `
    <div class="schedule-day ${s.day === todayName ? "today" : ""}">
      <span class="day-name">${s.day}</span>
      <span>${s.hours}</span>
    </div>
  `).join("");
}

function renderTrackerCard() {
  const card = document.getElementById("trackerCard");
  if (!card) return;
  const isOpen = ownerState.status === "open" && checkOpenHours(new Date().getDay(), new Date().getHours());
  card.className = "tracker-card" + (isOpen ? " highlight" : "");
  card.innerHTML = `
    <div class="tracker-header">
      <strong>${isOpen ? "OPEN NOW" : "NEXT DROP"}</strong>
      <span class="status-badge ${isOpen ? "" : "next"}">${isOpen ? "LIVE" : "SCHEDULED"}</span>
    </div>
    <div class="address">${ownerState.address}</div>
    <div class="hours">${isOpen ? `Est. Prep: ${ownerState.prepTime}` : getNextOpen()}</div>
    <div class="action-row">
      <button class="action-btn primary" onclick="openMaps()">Open in Maps</button>
      <button class="action-btn" onclick="alert('SMS alerts coming soon')">Get SMS Drop Alerts</button>
    </div>
  `;
}

function openMaps() {
  const q = encodeURIComponent(ownerState.address);
  window.open(`https://maps.google.com/?q=${q}`, "_blank");
}

function openOwnerPanel() {
  const pin = prompt("Owner PIN:");
  if (pin !== "1234") {
    if (pin !== null) alert("Incorrect PIN");
    return;
  }
  const content = document.getElementById("sheetContent");
  content.innerHTML = `
    <h2>Owner Controls</h2>
    <div class="owner-field">
      <label>Live Status</label>
      <select class="owner-select" id="ownerStatus">
        <option value="open" ${ownerState.status==="open"?"selected":""}>Open Now (Live)</option>
        <option value="soldout" ${ownerState.status==="soldout"?"selected":""}>Sold Out for Tonight</option>
        <option value="closed" ${ownerState.status==="closed"?"selected":""}>Closed</option>
      </select>
    </div>
    <div class="owner-field">
      <label>Current Truck Address / Spot</label>
      <input class="owner-input" id="ownerAddress" value="${ownerState.address}" />
      <button class="owner-btn" style="margin-top:6px;width:100%" onclick="useGPS()">Use My Current GPS Location</button>
    </div>
    <div class="owner-field">
      <label>Estimated Prep Time</label>
      <select class="owner-select" id="ownerPrep">
        <option ${ownerState.prepTime==="10-15 mins"?"selected":""}>10-15 mins</option>
        <option ${ownerState.prepTime==="15-20 mins"?"selected":""}>15-20 mins</option>
        <option ${ownerState.prepTime==="25-30 mins"?"selected":""}>25-30 mins</option>
      </select>
    </div>
    <div class="owner-field">
      <label>Custom Announcement Banner</label>
      <input class="owner-input" id="ownerAnn" value="${ownerState.announcement}" placeholder="e.g. Pulling up to Clematis St now!" />
    </div>
    <div class="owner-btn-row">
      <button class="owner-btn primary" onclick="saveOwner()">Save Updates</button>
      <button class="owner-btn" onclick="closeSheet()">Close</button>
    </div>
  `;
  document.getElementById("overlay").classList.add("open");
  document.getElementById("sheet").classList.add("open");
}

function useGPS() {
  if (!navigator.geolocation) {
    alert("Geolocation not supported");
    return;
  }
  navigator.geolocation.getCurrentPosition(pos => {
    const { latitude, longitude } = pos.coords;
    document.getElementById("ownerAddress").value = `${latitude.toFixed(5)}, ${longitude.toFixed(5)} (GPS)`;
  }, () => alert("Could not get location"));
}

function saveOwner() {
  ownerState.status = document.getElementById("ownerStatus").value;
  ownerState.address = document.getElementById("ownerAddress").value || ownerState.address;
  ownerState.prepTime = document.getElementById("ownerPrep").value;
  ownerState.announcement = document.getElementById("ownerAnn").value.trim();
  saveOwnerState();
  closeSheet();
  alert("Updates live!");
}

function onLogoTap() {
  logoTapCount++;
  clearTimeout(logoTapTimer);
  logoTapTimer = setTimeout(() => { logoTapCount = 0; }, 1200);
  if (logoTapCount >= 5) {
    logoTapCount = 0;
    openOwnerPanel();
  }
}

document.addEventListener("DOMContentLoaded", () => {
  loadOwnerState();
  renderMenu("combos");

  document.querySelectorAll(".cat-pill").forEach(pill => {
    pill.addEventListener("click", () => {
      document.querySelectorAll(".cat-pill").forEach(p => p.classList.remove("active"));
      pill.classList.add("active");
      renderMenu(pill.dataset.cat);
    });
  });

  document.getElementById("liveBar").addEventListener("click", () => {
    document.getElementById("trackerSection").scrollIntoView({ behavior: "smooth" });
  });

  document.getElementById("overlay").addEventListener("click", closeSheet);
  document.getElementById("cartBar").addEventListener("click", openCheckout);
  document.getElementById("heroLogo").addEventListener("click", onLogoTap);
  document.getElementById("ownerLock").addEventListener("click", openOwnerPanel);
});
