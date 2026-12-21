// Illustrated catalogue — sample availability and prices, not live stock.
const books = [
  {id:"days",title:"الأيام",author:"طه حسين",category:"أدب",price:8000,color:"green"},
  {id:"letters",title:"رسائل إلى شاعر شاب",author:"راينر ماريا ريلكه",category:"أدب",price:12000,color:"red"},
  {id:"muqaddimah",title:"مقدمة ابن خلدون",author:"ابن خلدون",category:"تاريخ",price:18000,color:"brown"},
  {id:"prince",title:"الأمير",author:"نيكولو مكيافيلي",category:"فكر",price:10000,color:"blue"},
  {id:"kalila",title:"كليلة ودمنة",author:"ابن المقفع",category:"أدب",price:9000,color:"purple"},
  {id:"misers",title:"البخلاء",author:"الجاحظ",category:"أدب",price:11000,color:"black"},
  {id:"hayy",title:"حي بن يقظان",author:"ابن طفيل",category:"فكر",price:8000,color:"green"},
  {id:"rihla",title:"رحلة ابن بطوطة",author:"ابن بطوطة",category:"تاريخ",price:14000,color:"blue"},
  {id:"tawq",title:"طوق الحمامة",author:"ابن حزم",category:"أدب",price:10000,color:"red"}
];
const $ = id => document.getElementById(id);
const money = amount => amount.toLocaleString("en-US") + " د.ع";
// السعر الحالي بعد خصم 20%؛ السعر القديم = السعر الحالي ÷ 0.80.
const oldPrice = book => Math.round(book.price / 0.8);
let cart = {};
try { cart = JSON.parse(localStorage.getItem("rafidain-cart") || "{}") || {}; } catch {}
// Only retain valid book IDs and positive, bounded quantities.
cart = Object.fromEntries(books.filter(b=>Number.isInteger(cart[b.id])&&cart[b.id]>0&&cart[b.id]<=99).map(b=>[b.id,cart[b.id]]));
function saveCart(){
  try { localStorage.setItem("rafidain-cart",JSON.stringify(cart)); } catch {}
  document.querySelectorAll("[data-count]").forEach(el=>el.textContent=Object.values(cart).reduce((a,b)=>a+b,0));
}
function displayBooks(target,list){
  target.innerHTML = list.map(b=>`
    <article class="book">
      <span class="discount">خصم 20%</span>
      <div class="cover-stage"><div class="cover ${b.color}" role="img" aria-label="غلاف توضيحي لكتاب ${b.title}"><span>✦</span><b>${b.title}</b><small>${b.author}</small></div></div>
      <div class="book-content"><span class="tag">${b.category}</span><h3>${b.title}</h3><p>${b.author}</p>
      <div class="book-bottom"><div class="price-group"><del class="old-price" aria-label="السعر قبل الخصم">${money(oldPrice(b))}</del><strong class="price" aria-label="السعر بعد الخصم">${money(b.price)}</strong></div><a class="btn" href="contact.html?book=${b.id}">اشترِ الآن</a></div></div>
    </article>`).join("") || '<p class="empty">لا توجد كتب مطابقة. جرّب بحثاً آخر.</p>';
}
if ($("featured")) displayBooks($("featured"),books);
if ($("catalog")){
  function filterBooks(){
    const query = $("search").value.trim().toLowerCase();
    const category = $("category").value;
    let list = books.filter(b=>(category==="all" || b.category===category) &&
      (b.title+" "+b.author).toLowerCase().includes(query));
    if($("sort").value==="low") list.sort((a,b)=>a.price-b.price);
    if($("sort").value==="high") list.sort((a,b)=>b.price-a.price);
    displayBooks($("catalog"),list);
    $("resultCount").textContent = list.length+" كتب";
  }
  $("search").oninput=filterBooks;
  $("category").onchange=filterBooks;
  $("sort").onchange=filterBooks;
  filterBooks();
}
if ($("cartItems")){
  const selected = new URLSearchParams(location.search).get("book");
  if(books.some(b=>b.id===selected)){
    cart[selected] = Math.min(99,(cart[selected]||0)+1);
    saveCart();
    // Avoid adding the book again when refreshing.
    try { history.replaceState(null,"",location.pathname); } catch {}
  }
  function renderCart(){
    const chosen=books.filter(b=>cart[b.id]);
    $("cartItems").innerHTML=chosen.map(b=>`
      <div class="cart-item">
        <div><strong>${b.title}</strong><p><del class="old-price">${money(oldPrice(b))}</del> <span class="cart-sale">${money(b.price)} بعد الخصم للنسخة</span></p><strong>${money(b.price*cart[b.id])}</strong></div>
        <div><label for="qty-${b.id}">الكمية</label><input id="qty-${b.id}" type="number" min="1" max="99" value="${cart[b.id]}" data-qty="${b.id}"><button class="remove" type="button" data-remove="${b.id}">حذف</button></div>
      </div>`).join("") || '<p class="empty">السلة فارغة. اختر كتاباً من المكتبة.</p>';
    $("total").textContent=money(chosen.reduce((sum,b)=>sum+b.price*cart[b.id],0));
    document.querySelectorAll("[data-qty]").forEach(input=>input.onchange=()=>{
      cart[input.dataset.qty]=Math.min(99,Math.max(1,Math.floor(Number(input.value)||1)));
      saveCart();renderCart();
    });
    document.querySelectorAll("[data-remove]").forEach(button=>button.onclick=()=>{
      delete cart[button.dataset.remove];saveCart();renderCart();
    });
  }
  $("orderForm").onsubmit=e=>{
    e.preventDefault();
    const result=$("orderResult");
    result.hidden=false;
    if(!Object.keys(cart).length){
      result.className="success error";
      result.textContent="اختر كتاباً قبل تأكيد الطلب.";
      return;
    }
    const total=books.reduce((sum,b)=>sum+b.price*(cart[b.id]||0),0);
    result.className="success";
    result.textContent="شكراً "+$("name").value+"! تم إكمال القسيمة التجريبية بقيمة "+money(total)+". لم يُرسل أي طلب حقيقي.";
    cart={};saveCart();renderCart();
    $("orderForm").reset();
  };
  renderCart();
}
saveCart();
