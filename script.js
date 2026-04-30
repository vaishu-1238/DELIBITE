let foods = [];

let filteredFoods = [];

let cart = [];

let currentCategory = "all";

let healthMode = false;

fetch("http://localhost:5000/foods")

.then(res => res.json())

.then(data => {

foods = data;

filteredFoods = data;

renderFoods();

});

function renderFoods(){

const menu = document.getElementById("menu");

menu.innerHTML = "";

filteredFoods.forEach(food => {

let tag = "";

if(healthMode){

const ratio = food.protein / food.calories;

if(ratio > 0.06){
tag = "💪 High Protein";
}
else if(ratio > 0.03){
tag = "🥗 Balanced";
}
else{
tag = "🍰 Treat";
}

}
else{

if(food.popular){
tag = "⭐ Popular";
}

}

menu.innerHTML += `

<div class="card">

<img src="${food.image}">

<div class="content">

<div class="badge ${food.type === "veg" ? "veg" : "nonveg"}"></div>

<h3>${food.name}</h3>

<div class="price">
₹${food.price}
</div>

${
healthMode
?
`
<p>
🔥 ${food.calories} cal
</p>

<p>
💪 ${food.protein}g protein
</p>
`
:
""
}

<div class="tag">
${tag}
</div>

<button
class="add-btn"
onclick="addToCart(${food.id})"
>

Add To Cart

</button>

</div>

</div>

`;

});

}

function addToCart(id){

const item = foods.find(f => f.id === id);

const existing = cart.find(c => c.id === id);

if(existing){

existing.qty++;

}
else{

cart.push({
...item,
qty:1
});

}

renderCart();

}

function renderCart(){

const cartItems = document.getElementById("cartItems");

const totalDiv = document.getElementById("total");

cartItems.innerHTML = "";

let total = 0;

cart.forEach(item => {

total += item.price * item.qty;

cartItems.innerHTML += `

<div class="cart-item">

<div>

<strong>
${item.name}
</strong>

<p>
₹${item.price}
</p>

</div>

<div class="qty">

<button onclick="changeQty(${item.id},-1)">
-
</button>

<span>
${item.qty}
</span>

<button onclick="changeQty(${item.id},1)">
+
</button>

</div>

</div>

`;

});

totalDiv.innerText = total;

}

function changeQty(id,change){

const item = cart.find(c => c.id === id);

item.qty += change;

if(item.qty <= 0){

cart = cart.filter(c => c.id !== id);

}

renderCart();

}

function checkout(){

if(cart.length === 0){

alert("Cart is empty");

return;

}

document.getElementById("checkoutModal").style.display = "flex";

}

function closeModal(){

document.getElementById("checkoutModal").style.display = "none";

}

function confirmOrder(){

const name =
document.getElementById("name").value;

const phone =
document.getElementById("phone").value;

const address =
document.getElementById("address").value;

const payment =
document.getElementById("payment").value;

if(!name || !phone || !address || !payment){

alert("Please fill all details");

return;

}

fetch("http://localhost:5000/order",{

method:"POST",

headers:{
"Content-Type":"application/json"
},

body:JSON.stringify({

customer:name,
phone,
address,
payment,
items:cart

})

})

.then(res => res.json())

.then(data => {

document.getElementById("checkoutModal").style.display = "none";

document.getElementById("success").style.display = "flex";

setTimeout(()=>{

document.getElementById("success").style.display = "none";

},3000);

cart = [];

renderCart();

});

}

function filterCategory(category){

currentCategory = category;

applyFilters();

}

document
.getElementById("search")
.addEventListener("keyup",applyFilters);

document
.getElementById("foodType")
.addEventListener("change",applyFilters);

document
.getElementById("sort")
.addEventListener("change",applyFilters);

function applyFilters(){

const type =
document.getElementById("foodType").value;

const search =
document
.getElementById("search")
.value
.toLowerCase();

const sort =
document.getElementById("sort").value;

filteredFoods = foods.filter(food => {

const categoryMatch =
currentCategory === "all"
||
food.category === currentCategory;

const typeMatch =
type === "all"
||
food.type === type;

const searchMatch =
food.name.toLowerCase().includes(search);

return (
categoryMatch
&&
typeMatch
&&
searchMatch
);

});

if(sort === "low"){
filteredFoods.sort((a,b)=>a.price-b.price);
}

if(sort === "high"){
filteredFoods.sort((a,b)=>b.price-a.price);
}

if(sort === "protein"){
filteredFoods.sort((a,b)=>b.protein-a.protein);
}

if(healthMode){

filteredFoods.sort((a,b)=>

(b.protein / b.calories)

-

(a.protein / a.calories)

);

}

renderFoods();

}

function toggleHealthMode(){

healthMode = !healthMode;

applyFilters();

}