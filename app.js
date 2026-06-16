const STORAGE_KEY = "star-menu:v1";
const STAR = "\u2605";

const seedState = {
  owners: {
    mm: { stars: 120 },
    ww: { stars: 95 }
  },
  dishes: [
    {
      id: "dish-seed-1",
      name: "\u756a\u8304\u7092\u86cb",
      price: 12,
      category: "\u5bb6\u5e38\u83dc",
      note: "\u9e21\u86cb\u548c\u756a\u8304",
      image: ""
    },
    {
      id: "dish-seed-2",
      name: "\u53ef\u4e50\u9e21\u7fc5",
      price: 28,
      category: "\u8089\u83dc",
      note: "\u751c\u53e3",
      image: ""
    }
  ],
  activity: []
};

let state = loadState();

function cloneSeedState() {
  return JSON.parse(JSON.stringify(seedState));
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return cloneSeedState();
    const parsed = JSON.parse(raw);
    if (!isValidState(parsed)) return cloneSeedState();
    return parsed;
  } catch {
    return cloneSeedState();
  }
}

function isValidState(value) {
  return Boolean(
    value &&
    value.owners &&
    value.owners.mm &&
    value.owners.ww &&
    isNonNegativeSafeInteger(value.owners.mm.stars) &&
    isNonNegativeSafeInteger(value.owners.ww.stars) &&
    Array.isArray(value.dishes) &&
    value.dishes.every(isValidDish) &&
    Array.isArray(value.activity) &&
    value.activity.every(isValidActivity)
  );
}

function isValidDish(dish) {
  return Boolean(
    dish &&
    typeof dish === "object" &&
    typeof dish.id === "string" &&
    typeof dish.name === "string" &&
    typeof dish.category === "string" &&
    typeof dish.note === "string" &&
    (dish.image === undefined || typeof dish.image === "string") &&
    isNonNegativeSafeInteger(dish.price)
  );
}

function isValidActivity(item) {
  return Boolean(
    item &&
    typeof item === "object" &&
    typeof item.id === "string" &&
    typeof item.type === "string" &&
    typeof item.owner === "string" &&
    typeof item.dishName === "string" &&
    typeof item.createdAt === "string" &&
    isNonNegativeSafeInteger(item.price)
  );
}

function isNonNegativeSafeInteger(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    if (document.querySelector("#statusLine")) {
      setStatus("\u65e0\u6cd5\u4fdd\u5b58\u5230\u672c\u673a");
    }
    return false;
  }
}

function createId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function parseNonNegativeInteger(value) {
  const trimmed = String(value).trim();
  if (!/^\d+$/.test(trimmed)) return null;
  const parsed = Number(trimmed);
  if (!Number.isSafeInteger(parsed)) return null;
  return parsed;
}

function setStatus(message) {
  const statusLine = document.querySelector("#statusLine");
  if (statusLine) {
    statusLine.textContent = message;
  }
}

setStatus("\u83dc\u5355\u5df2\u52a0\u8f7d");

function render() {
  renderOwners();
  renderDishes();
  renderActivity();
}

function renderOwners() {
  const ownersGrid = document.querySelector("#ownersGrid");
  ownersGrid.innerHTML = ["mm", "ww"].map((owner) => `
    <article class="owner-card owner-card-${owner}">
      <div class="owner-row">
        <h2>${owner}</h2>
        <strong class="stars" aria-label="${owner} \u661f\u661f">${STAR} ${state.owners[owner].stars}</strong>
      </div>
      <div class="owner-controls">
        <button type="button" aria-label="\u51cf\u5c11 ${owner} \u661f\u661f" data-owner="${owner}" data-delta="-1">-</button>
        <input
          type="number"
          min="0"
          step="1"
          inputmode="numeric"
          pattern="[0-9]*"
          value="${state.owners[owner].stars}"
          aria-label="${owner} \u661f\u661f\u6570\u91cf"
          data-owner-input="${owner}"
        >
        <button type="button" aria-label="\u589e\u52a0 ${owner} \u661f\u661f" data-owner="${owner}" data-delta="1">+</button>
      </div>
    </article>
  `).join("");
}

function getVisibleDishes() {
  const query = document.querySelector("#searchInput").value.trim().toLowerCase();
  const sort = document.querySelector("#sortSelect").value;
  const filtered = state.dishes.filter((dish) => {
    const searchableText = `${dish.name} ${dish.category} ${dish.note}`.toLowerCase();
    return searchableText.includes(query);
  });

  return filtered.sort((a, b) => {
    if (sort === "name") return a.name.localeCompare(b.name);
    if (sort === "priceAsc") return a.price - b.price;
    if (sort === "priceDesc") return b.price - a.price;
    return 0;
  });
}

function renderDishes() {
  const dishList = document.querySelector("#dishList");
  const dishes = getVisibleDishes();

  if (dishes.length === 0) {
    dishList.innerHTML = `<p class="empty-state">\u6ca1\u6709\u5339\u914d\u7684\u83dc\u54c1</p>`;
    return;
  }

  dishList.innerHTML = dishes.map((dish) => {
    const detail = [dish.category, dish.note].filter(Boolean).join(" / ");
    const image = dish.image || "";
    return `
      <article class="dish-card">
        <div class="dish-image">
          ${image ? `<img src="${escapeHtml(image)}" alt="${escapeHtml(dish.name)}">` : `<span>${STAR}</span>`}
        </div>
        <div class="dish-main">
          <div class="dish-copy">
            <h2>${escapeHtml(dish.name)}</h2>
            ${detail ? `<p>${escapeHtml(detail)}</p>` : ""}
          </div>
          <strong class="stars" aria-label="${escapeHtml(dish.name)} \u661f\u661f\u4ef7\u683c">${STAR} ${dish.price}</strong>
        </div>
        <div class="dish-actions">
          <button type="button" class="secondary-button" data-edit-dish="${escapeHtml(dish.id)}">\u7f16\u8f91</button>
          <button type="button" class="primary-button" data-buy-owner="mm" data-buy-dish="${escapeHtml(dish.id)}">mm \u8d2d\u4e70</button>
          <button type="button" class="ww-button" data-buy-owner="ww" data-buy-dish="${escapeHtml(dish.id)}">ww \u8d2d\u4e70</button>
        </div>
      </article>
    `;
  }).join("");
}

function renderActivity() {
  const activityList = document.querySelector("#activityList");
  if (state.activity.length === 0) {
    activityList.innerHTML = `<li class="empty-state">\u8fd8\u6ca1\u6709\u8bb0\u5f55</li>`;
    return;
  }

  activityList.innerHTML = state.activity.map((item) => `
    <li class="activity-item">
      <div>
        <span>${escapeHtml(item.owner)} \u8d2d\u4e70\u4e86 ${escapeHtml(item.dishName)}</span>
        <time>${escapeHtml(formatActivityTime(item.createdAt))}</time>
      </div>
      <strong class="stars">${STAR} ${escapeHtml(item.price)}</strong>
      <button type="button" class="text-button compact-button" data-delete-activity="${escapeHtml(item.id)}">\u5220\u9664</button>
    </li>
  `).join("");
}

function formatActivityTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("zh-CN", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  }[char]));
}

function openDishDialog(dishId = "") {
  const dish = dishId ? state.dishes.find((item) => item.id === dishId) : null;
  if (dishId && !dish) {
    setStatus("\u83dc\u54c1\u4e0d\u5b58\u5728");
    return;
  }

  document.querySelector("#dialogTitle").textContent = dish ? "\u7f16\u8f91\u83dc\u54c1" : "\u65b0\u589e\u83dc\u54c1";
  document.querySelector("#dishId").value = dish ? dish.id : "";
  document.querySelector("#dishName").value = dish ? dish.name : "";
  document.querySelector("#dishPrice").value = dish ? dish.price : "";
  document.querySelector("#dishCategory").value = dish ? dish.category : "";
  document.querySelector("#dishNote").value = dish ? dish.note : "";
  document.querySelector("#dishImage").value = "";
  renderImagePreview(dish ? dish.image || "" : "");
  document.querySelector("#formError").textContent = "";
  document.querySelector("#deleteDishButton").hidden = !dish;

  const dialog = document.querySelector("#dishDialog");
  if (!dialog.open) {
    dialog.showModal();
  }
}

function renderImagePreview(src) {
  const preview = document.querySelector("#imagePreview");
  if (!preview) return;
  preview.innerHTML = src
    ? `<img src="${escapeHtml(src)}" alt="\u83dc\u54c1\u56fe\u7247\u9884\u89c8">`
    : `<span>\u672a\u9009\u62e9\u56fe\u7247</span>`;
}

function readImageAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith("image/")) {
      reject(new Error("Invalid image"));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Read failed"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Image failed"));
      img.onload = () => {
        const maxSize = 900;
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const context = canvas.getContext("2d");
        context.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.78));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function closeDishDialog() {
  const dialog = document.querySelector("#dishDialog");
  if (dialog.open) {
    dialog.close();
  }
}

async function saveDishFromForm() {
  const id = document.querySelector("#dishId").value;
  const name = document.querySelector("#dishName").value.trim();
  const price = parseNonNegativeInteger(document.querySelector("#dishPrice").value);
  const category = document.querySelector("#dishCategory").value.trim();
  const note = document.querySelector("#dishNote").value.trim();
  const imageFile = document.querySelector("#dishImage").files[0];
  const formError = document.querySelector("#formError");

  if (!name) {
    formError.textContent = "\u8bf7\u8f93\u5165\u83dc\u540d";
    return;
  }

  if (price === null) {
    formError.textContent = "\u661f\u661f\u4ef7\u683c\u5fc5\u987b\u662f\u975e\u8d1f\u5b89\u5168\u6574\u6570";
    return;
  }

  let successMessage = "";
  const existingDish = id ? state.dishes.find((dish) => dish.id === id) : null;
  let image = existingDish ? existingDish.image || "" : "";

  if (imageFile) {
    try {
      image = await readImageAsDataUrl(imageFile);
    } catch {
      formError.textContent = "\u56fe\u7247\u8bfb\u53d6\u5931\u8d25\uff0c\u8bf7\u91cd\u65b0\u9009\u62e9";
      return;
    }
  }

  if (id) {
    if (!existingDish) {
      formError.textContent = "\u83dc\u54c1\u4e0d\u5b58\u5728";
      return;
    }

    state.dishes = state.dishes.map((dish) => (
      dish.id === id ? { ...dish, name, price, category, note, image } : dish
    ));
    successMessage = `\u5df2\u66f4\u65b0 ${name}`;
  } else {
    state.dishes.unshift({
      id: createId("dish"),
      name,
      price,
      category,
      note,
      image
    });
    successMessage = `\u5df2\u65b0\u589e ${name}`;
  }

  const saved = saveState();
  closeDishDialog();
  if (saved) {
    setStatus(successMessage);
  }
  render();
}

function deleteCurrentDish() {
  const id = document.querySelector("#dishId").value;
  const dish = state.dishes.find((item) => item.id === id);
  if (!dish) {
    setStatus("\u83dc\u54c1\u4e0d\u5b58\u5728");
    return;
  }

  state.dishes = state.dishes.filter((item) => item.id !== id);
  const saved = saveState();
  closeDishDialog();
  if (saved) {
    setStatus(`\u5df2\u5220\u9664 ${dish.name}`);
  }
  render();
}

function buyDish(owner, dishId) {
  if (!state.owners[owner]) {
    setStatus("\u4e3b\u4eba\u4e0d\u5b58\u5728");
    return;
  }

  const dish = state.dishes.find((item) => item.id === dishId);
  if (!dish) {
    setStatus("\u83dc\u54c1\u4e0d\u5b58\u5728");
    return;
  }

  if (state.owners[owner].stars < dish.price) {
    setStatus(`${owner} \u661f\u661f\u4e0d\u8db3\uff0c\u65e0\u6cd5\u8d2d\u4e70 ${dish.name}`);
    return;
  }

  state.owners[owner].stars -= dish.price;
  state.activity.unshift({
    id: createId("activity"),
    type: "purchase",
    owner,
    dishName: dish.name,
    price: dish.price,
    createdAt: new Date().toISOString()
  });
  state.activity = state.activity.slice(0, 10);
  if (saveState()) {
    setStatus(`${owner} \u8d2d\u4e70\u4e86 ${dish.name}`);
  }
  render();
}

function deleteActivity(activityId) {
  const before = state.activity.length;
  state.activity = state.activity.filter((item) => item.id !== activityId);
  if (state.activity.length === before) {
    setStatus("\u8bb0\u5f55\u4e0d\u5b58\u5728");
    return;
  }

  if (saveState()) {
    setStatus("\u5df2\u5220\u9664\u8bb0\u5f55");
  }
  render();
}

function exportData() {
  const payload = {
    exportedAt: new Date().toISOString(),
    app: "star-menu",
    version: 1,
    state
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: "application/json"
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const date = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `star-menu-${date}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  setStatus("\u6570\u636e\u5df2\u5bfc\u51fa");
}

function importDataFromFile(file) {
  if (!file) return;

  const reader = new FileReader();
  reader.onerror = () => setStatus("\u5bfc\u5165\u5931\u8d25\uff0c\u8bf7\u91cd\u65b0\u9009\u62e9\u6587\u4ef6");
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      const imported = parsed && parsed.state ? parsed.state : parsed;
      if (!isValidState(imported)) {
        setStatus("\u5bfc\u5165\u5931\u8d25\uff1a\u6570\u636e\u683c\u5f0f\u4e0d\u6b63\u786e");
        return;
      }

      state = imported;
      if (saveState()) {
        setStatus("\u6570\u636e\u5df2\u5bfc\u5165");
      }
      render();
    } catch {
      setStatus("\u5bfc\u5165\u5931\u8d25\uff1aJSON \u6587\u4ef6\u65e0\u6548");
    }
  };
  reader.readAsText(file);
}

document.querySelector("#ownersGrid").addEventListener("click", (event) => {
  const button = event.target.closest("[data-owner][data-delta]");
  if (!button) return;

  const owner = button.dataset.owner;
  const delta = Number(button.dataset.delta);
  if (!state.owners[owner] || !Number.isInteger(delta)) return;

  const next = state.owners[owner].stars + delta;
  if (!isNonNegativeSafeInteger(next)) {
    setStatus(`${owner} \u7684\u661f\u661f\u4e0d\u80fd\u5c0f\u4e8e 0`);
    return;
  }

  state.owners[owner].stars = next;
  if (!saveState()) {
    render();
    return;
  }
  render();
});

document.querySelector("#ownersGrid").addEventListener("change", (event) => {
  const input = event.target.closest("[data-owner-input]");
  if (!input) return;

  const owner = input.dataset.ownerInput;
  const value = parseNonNegativeInteger(input.value);
  if (!state.owners[owner]) return;

  if (value === null) {
    setStatus("\u661f\u661f\u6570\u91cf\u5fc5\u987b\u662f\u975e\u8d1f\u5b89\u5168\u6574\u6570");
    renderOwners();
    return;
  }

  state.owners[owner].stars = value;
  if (!saveState()) {
    render();
    return;
  }
  render();
});

document.querySelector("#searchInput").addEventListener("input", renderDishes);
document.querySelector("#sortSelect").addEventListener("change", renderDishes);
document.querySelector("#addDishButton").addEventListener("click", () => openDishDialog());
document.querySelector("#closeDialogButton").addEventListener("click", closeDishDialog);
document.querySelector("#cancelDishButton").addEventListener("click", closeDishDialog);
document.querySelector("#dishImage").addEventListener("change", async (event) => {
  const file = event.target.files[0];
  if (!file) {
    renderImagePreview("");
    return;
  }

  try {
    renderImagePreview(await readImageAsDataUrl(file));
    setStatus("\u56fe\u7247\u5df2\u9009\u62e9");
  } catch {
    renderImagePreview("");
    setStatus("\u56fe\u7247\u8bfb\u53d6\u5931\u8d25");
  }
});

document.querySelector("#dishList").addEventListener("click", (event) => {
  const editButton = event.target.closest("[data-edit-dish]");
  if (editButton) {
    openDishDialog(editButton.dataset.editDish);
    return;
  }

  const buyButton = event.target.closest("[data-buy-owner][data-buy-dish]");
  if (buyButton) {
    buyDish(buyButton.dataset.buyOwner, buyButton.dataset.buyDish);
  }
});

document.querySelector("#dishForm").addEventListener("submit", (event) => {
  event.preventDefault();
  saveDishFromForm();
});

document.querySelector("#deleteDishButton").addEventListener("click", deleteCurrentDish);

document.querySelector("#activityList").addEventListener("click", (event) => {
  const button = event.target.closest("[data-delete-activity]");
  if (!button) return;
  deleteActivity(button.dataset.deleteActivity);
});

document.querySelector("#exportDataButton").addEventListener("click", exportData);
document.querySelector("#importDataButton").addEventListener("click", () => {
  document.querySelector("#importDataInput").click();
});
document.querySelector("#importDataInput").addEventListener("change", (event) => {
  importDataFromFile(event.target.files[0]);
  event.target.value = "";
});

render();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js").catch(() => {
      setStatus("\u79bb\u7ebf\u7f13\u5b58\u542f\u7528\u5931\u8d25");
    });
  });
}
