
// Store products in an array
let products = [
    { name: "Apple", price: 1.00 },
    { name: "Orange", price: 2.00 },
    { name: "Banana", price: 0.25 },
    { name: "Tomato", price: 0.50 },
    { name: "Grape", price: 4.00 }
];

// Store purchased products
let cart = [];

let isPaid = false;


// Get HTML elements
const productName = document.getElementById("productName");
const adminProduct = document.getElementById("adminProduct");
const productPrice = document.getElementById("productPrice");
const checkoutProduct = document.getElementById("checkoutProduct");
const unit = document.getElementById("unit");

const adminMessage = document.getElementById("adminMessage");
const checkoutMessage = document.getElementById("checkoutMessage");
const receiptContent = document.getElementById("receiptContent");


// Update both product dropdown menus
function updateProducts() {

    adminProduct.innerHTML = '<option value="">Select Product</option>';
    checkoutProduct.innerHTML = '<option value="">Select Product</option>';

    products.forEach((product, index) => {

        let option1 = document.createElement("option");
        option1.value = index;
        option1.textContent = product.name;

        adminProduct.appendChild(option1);

        let option2 = document.createElement("option");
        option2.value = index;

        if (product.price === null) {
            option2.textContent = product.name + " - No price set";
        } else {
            option2.textContent =
                product.name + " $" + product.price.toFixed(2) + "/unit";
        }

        checkoutProduct.appendChild(option2);

    });
}


// Add a new product
document.getElementById("addProduct").addEventListener("click", function () {

    let name = productName.value.trim();

    if (name === "") {
        adminMessage.textContent = "Please enter a product name.";
        return;
    }

    // Check whether the product already exists
    let existingProduct = products.find(
        product => product.name.toLowerCase() === name.toLowerCase()
    );

    if (existingProduct) {

        adminMessage.textContent = "Product already exists!";

    } else {

        products.push({
            name: name,
            price: null
        });

        adminMessage.textContent = "Product added successfully!";

    }

    updateProducts();
    productName.value = "";

});


// Add or update the price of a product
document.getElementById("addPrice").addEventListener("click", function () {

    let index = adminProduct.value;
    let price = Number(productPrice.value);

    if (index === "") {
        adminMessage.textContent = "Please select a product.";
        return;
    }

    if (productPrice.value === "" || !Number.isFinite(price) || price <= 0) {
        adminMessage.textContent = "Please enter a valid price.";
        return;
    }

    products[index].price = price;

    updateProducts();

    adminProduct.value = "";
    productPrice.value = "";

    adminMessage.textContent = "Price added successfully!";

});


// Number buttons from 1 to 9
document.querySelectorAll(".number").forEach(button => {

    button.addEventListener("click", function () {

        if (isPaid) return;

        unit.value = button.dataset.number;

    });

});


// Add the selected product to the cart
document.getElementById("addToCart").addEventListener("click", function () {

    if (isPaid) return;

    let index = checkoutProduct.value;
    let quantity = Number(unit.value);

    if (index === "") {
        checkoutMessage.style.display = "block";
        checkoutMessage.textContent = "Please select a product.";
        return;
    }

    if (products[index].price === null) {
        checkoutMessage.style.display = "block";
        checkoutMessage.textContent = "Please set the product price first.";
        return;
    }

    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 9) {
        checkoutMessage.style.display = "block";
        checkoutMessage.textContent = "Units must be between 1 and 9.";
        return;
    }

    let selectedProduct = products[index];

    // Check whether the product is already in the cart
    let existingItem = cart.find(
        item => item.name === selectedProduct.name
    );

    if (existingItem) {

        if (existingItem.quantity + quantity > 9) {
            checkoutMessage.style.display = "block";
            checkoutMessage.textContent = "Maximum 9 units per product.";
            return;
        }

        existingItem.quantity += quantity;

    } else {

        cart.push({
            name: selectedProduct.name,
            price: selectedProduct.price,
            quantity: quantity
        });

    }

    checkoutProduct.value = "";
    unit.value = 1;

    checkoutMessage.style.display = "none";

});


// Pay and display the receipt
document.getElementById("pay").addEventListener("click", function () {

    if (isPaid) return;

    if (cart.length === 0) {
        checkoutMessage.style.display = "block";
        checkoutMessage.textContent = "Your cart is empty.";
        return;
    }

    let subtotalCents = 0;
    let rows = "";

    cart.forEach(item => {

        let unitPriceCents = Math.round(item.price * 100);
        let totalCents = unitPriceCents * item.quantity;

        subtotalCents += totalCents;

        rows += `
            <tr>
                <td>${escapeHTML(item.name)}</td>
                <td>$${(unitPriceCents / 100).toFixed(2)}</td>
                <td>${item.quantity}</td>
                <td>$${(totalCents / 100).toFixed(2)}</td>
            </tr>
        `;

    });

    // Calculate subtotal, tax and grand total
    let taxCents = Math.round(subtotalCents * 0.05);
    let grandTotalCents = subtotalCents + taxCents;

    let subtotal = (subtotalCents / 100).toFixed(2);
    let tax = (taxCents / 100).toFixed(2);
    let grandTotal = (grandTotalCents / 100).toFixed(2);

    // Get current date and time
    let currentDate = new Date();

    let date = currentDate.toLocaleDateString();
    let time = currentDate.toLocaleTimeString();

    // Display the receipt
    receiptContent.innerHTML = `

        <p class="receipt-date">Date: ${date}</p>
        <p class="receipt-date">Time: ${time}</p>

        <table>
            <thead>
                <tr>
                    <th>Product</th>
                    <th>$/unit</th>
                    <th>Unit(s)</th>
                    <th>Price</th>
                </tr>
            </thead>

            <tbody>
                ${rows}
            </tbody>
        </table>

        <p class="total-row">
            Subtotal: $${subtotal}
        </p>

        <p class="total-row">
            Taxes (5%): $${tax}
        </p>

        <div class="grand-total">
            Amount Due: $${grandTotal}
        </div>

    `;

    // Show payment confirmation below the Pay button
    checkoutMessage.style.display = "block";
    checkoutMessage.textContent = "✓ Payment successful!";

    isPaid = true;

});


// Escape special characters in product names
function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, function (character) {

        const characters = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return characters[character];

    });

}


// Start a new transaction
document.getElementById("newTransaction").addEventListener("click", function () {

    cart = [];

    isPaid = false;

    unit.value = 1;

    checkoutProduct.value = "";

    // Remove the previous receipt
    receiptContent.innerHTML = "<p>Your receipt will appear here.</p>";

    // Hide the payment message
    checkoutMessage.style.display = "none";
    checkoutMessage.textContent = "";

});


// Display the initial products
updateProducts();
