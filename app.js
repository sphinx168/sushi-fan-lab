const { checkedAt, updates, nearbyStore, menuItems } = window.SITE_CONTENT;
const order = [];
const maxPlates = 5;

const elements = {
  checkedAt: document.querySelector("#checked-at"),
  updatesGrid: document.querySelector("#updates-grid"),
  storeFacts: document.querySelector("#store-facts"),
  storeSource: document.querySelector("#store-source"),
  storeDirections: document.querySelector("#store-directions"),
  menuGrid: document.querySelector("#menu-grid"),
  orderList: document.querySelector("#order-list"),
  plateCount: document.querySelector("#plate-count"),
  orderTotal: document.querySelector("#order-total"),
  submit: document.querySelector("#submit-order"),
  deliveryStatus: document.querySelector("#delivery-status"),
  train: document.querySelector("#train"),
  trainTray: document.querySelector("#train-tray"),
  arrival: document.querySelector("#arrival"),
  arrivalPlates: document.querySelector("#arrival-plates"),
  orderAgain: document.querySelector("#order-again"),
  toast: document.querySelector("#toast")
};

function formatDate(dateString) {
  return new Intl.DateTimeFormat("zh-TW", { year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(`${dateString}T00:00:00+08:00`));
}

function renderContent() {
  elements.checkedAt.dateTime = checkedAt;
  elements.checkedAt.textContent = formatDate(checkedAt);
  document.querySelector("#current-year").textContent = new Date().getFullYear();

  elements.updatesGrid.innerHTML = updates.map((update, index) => `
    <article class="update-card">
      <div class="update-card-top">
        <span class="update-number">0${index + 1}</span>
        <span class="update-category">${update.category}</span>
      </div>
      <time datetime="${update.date}">${formatDate(update.date)}</time>
      <h3>${update.title}</h3>
      <p>${update.summary}</p>
      <a href="${update.sourceUrl}" target="_blank" rel="noopener noreferrer" aria-label="查看${update.title}的官方來源">
        ${update.sourceLabel} <span aria-hidden="true">↗</span>
      </a>
    </article>
  `).join("");

  elements.storeFacts.innerHTML = `
    <div><dt>推薦門市</dt><dd>${nearbyStore.name}</dd></div>
    <div><dt>地址</dt><dd>${nearbyStore.address}</dd></div>
    <div><dt>交通</dt><dd>${nearbyStore.transit}</dd></div>
    <div><dt>營業時間</dt><dd>${nearbyStore.hours}</dd></div>
    <div><dt>電話</dt><dd><a href="tel:${nearbyStore.phone.replaceAll("-", "")}">${nearbyStore.phone}</a></dd></div>
  `;
  elements.storeSource.href = nearbyStore.sourceUrl;
  elements.storeDirections.href = nearbyStore.directionsUrl;

  elements.menuGrid.innerHTML = menuItems.map((item) => `
    <button class="menu-item" type="button" data-id="${item.id}" aria-label="加入${item.name}，每盤 ${item.price} 元">
      <span class="sushi-art" aria-hidden="true"><img src="${item.image}" alt="" width="512" height="512"></span>
      <span class="menu-name">${item.name}</span>
      <span class="menu-meta"><span>${item.note}</span><span>＋ ${item.price}</span></span>
    </button>
  `).join("");
}

function announce(message) {
  elements.toast.textContent = message;
  elements.toast.classList.add("is-visible");
  window.clearTimeout(announce.timer);
  announce.timer = window.setTimeout(() => elements.toast.classList.remove("is-visible"), 1600);
}

function renderOrder() {
  elements.plateCount.textContent = `${order.length} / ${maxPlates} 盤`;
  elements.orderTotal.textContent = `NT$ ${order.reduce((sum, item) => sum + item.price, 0)}`;
  elements.submit.disabled = order.length === 0;

  if (order.length === 0) {
    elements.orderList.innerHTML = '<p class="empty-state">還沒有餐點，先挑一盤吧。</p>';
    return;
  }

  elements.orderList.innerHTML = order.map((item, index) => `
    <div class="order-row">
      <span class="order-image" aria-hidden="true"><img src="${item.image}" alt=""></span>
      <strong>${item.name}</strong>
      <span class="order-price">NT$ ${item.price}</span>
      <button class="remove-item" type="button" data-index="${index}" aria-label="移除${item.name}">×</button>
    </div>
  `).join("");
}

elements.menuGrid.addEventListener("click", (event) => {
  const button = event.target.closest(".menu-item");
  if (!button) return;
  if (order.length >= maxPlates) {
    announce("這班列車最多載 5 盤");
    return;
  }
  const item = menuItems.find((entry) => entry.id === button.dataset.id);
  order.push(item);
  renderOrder();
  announce(`已加入${item.name}`);
});

elements.orderList.addEventListener("click", (event) => {
  const button = event.target.closest(".remove-item");
  if (!button) return;
  const [removed] = order.splice(Number(button.dataset.index), 1);
  renderOrder();
  announce(`已移除${removed.name}`);
});

elements.submit.addEventListener("click", () => {
  if (order.length === 0 || elements.train.classList.contains("is-moving")) return;

  const deliveredOrder = order.splice(0);
  renderOrder();
  elements.submit.disabled = true;
  elements.arrival.hidden = true;
  elements.deliveryStatus.textContent = "列車出發中…";
  elements.trainTray.innerHTML = deliveredOrder.map((item) => `<img src="${item.image}" alt="" title="${item.name}">`).join("");
  elements.train.classList.remove("is-moving");
  void elements.train.offsetWidth;
  elements.train.classList.add("is-moving");

  const deliveryTime = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 50 : 2850;
  window.setTimeout(() => {
    elements.deliveryStatus.textContent = "餐點已送達";
    elements.arrivalPlates.innerHTML = deliveredOrder.map((item) => `<img src="${item.image}" alt="${item.alt}" title="${item.name}">`).join("");
    elements.arrival.hidden = false;
    elements.orderAgain.focus({ preventScroll: true });
  }, deliveryTime);
});

elements.orderAgain.addEventListener("click", () => {
  elements.arrival.hidden = true;
  elements.deliveryStatus.textContent = "等待點餐";
  elements.train.classList.remove("is-moving");
  elements.trainTray.innerHTML = "";
  document.querySelector(".menu-item").focus();
});

renderContent();
renderOrder();
