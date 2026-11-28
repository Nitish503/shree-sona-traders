async function addItem() {
  const name = document.getElementById("name").value.trim();
  const description = document.getElementById("description").value;
  const category = document.getElementById("category").value;
  const imageInput = document.getElementById("image");
  const image = imageInput.files[0];

  if (!name) {
    alert("Enter item name");
    return;
  }

  if (!category) {
    alert("Please select a category");
    return;
  }

  const formData = new FormData();
  formData.append("name", name);
  formData.append("description", description);
  formData.append("category", category);

  if (image) {
    formData.append("image", image);
  }

  try {
    const response = await fetch(
      "https://shree-sona-traders.onrender.com/items",
      {
        method: "POST",
        body: formData
      }
    );

    const responseText = await response.text();

    if (!response.ok) {
      throw new Error(responseText || `Server error: ${response.status}`);
    }

    document.getElementById("name").value = "";
    document.getElementById("description").value = "";
    imageInput.value = "";

    alert("Item added successfully!");
    await loadItems(category);

  } catch (error) {
    console.error("Add item error:", error);
    alert("Unable to add item: " + error.message);
  }
}
// Load items
async function loadItems(category = "construction") {
  const res = await fetch(`https://shree-sona-traders.onrender.com/items/${category}`);
  const data = await res.json();

  const list = document.getElementById("stockList");
  list.innerHTML = "";

  data.forEach(item => {
    const li = document.createElement("li");

    li.innerHTML = `
      <div>
        <strong>${item.name}</strong><br>
        <small>${item.description || "No description"}</small><br>
        ${item.image ? `<img src="${item.image}" width="80">` : ""}<br>

        <span style="color:${item.status === "available" ? "green" : "red"}">
          ${item.status}
        </span>
      </div>

      <div>
        <button onclick="editItem(${item.id}, '${item.name}', '${item.description}', '${item.category}')">
          Edit
        </button>

        <button onclick="toggleStatus(${item.id}, '${item.status}')">
          Toggle
        </button>

        <button onclick="deleteItem(${item.id})">
          Delete
        </button>
      </div>
    `;

    list.appendChild(li);
  });
}

// Edit item
async function editItem(id, name, description, category) {
  const newName = prompt("Edit name", name);
  const newDesc = prompt("Edit description", description);

  if (!newName) return;

  await fetch(`https://shree-sona-traders.onrender.com/items/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      name: newName,
      description: newDesc,
      category
    })
  });

  loadItems(category);
}

// Toggle status
async function toggleStatus(id, currentStatus) {
  const newStatus = currentStatus === "available" ? "out" : "available";

  await fetch(`https://shree-sona-traders.onrender.com/items/${id}/status`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ status: newStatus })
  });

  loadItems();
}

// Delete item
async function deleteItem(id) {
  await fetch(`https://shree-sona-traders.onrender.com/items/${id}`, {
    method: "DELETE"
  });

  loadItems();
}

// Initial load
loadItems();