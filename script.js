(() => {
'use strict';
const $ = id => document.getElementById(id);
const money = n => 'LKR ' + Number(n || 0).toLocaleString('en-LK',{minimumFractionDigits:2,maximumFractionDigits:2});
const today = new Date();
$('today').textContent = today.toLocaleDateString('en-LK',{day:'2-digit',month:'short',year:'numeric'});
const starterProducts = [
 {id:1,name:'Rice 1kg',category:'Grocery',price:280,stock:50,emoji:'🍚'},
 {id:2,name:'Fresh Milk',category:'Grocery',price:450,stock:32,emoji:'🥛'},
 {id:3,name:'Cooking Oil',category:'Grocery',price:720,stock:18,emoji:'🫗'},
 {id:4,name:'Wireless Mouse',category:'Electronics',price:1850,stock:12,emoji:'🖱️'},
 {id:5,name:'USB Cable',category:'Electronics',price:650,stock:25,emoji:'🔌'},
 {id:6,name:'Cotton T-Shirt',category:'Fashion',price:2200,stock:15,emoji:'👕'},
 {id:7,name:'Notebook',category:'Stationery',price:320,stock:40,emoji:'📒'},
 {id:8,name:'Ball Pen Pack',category:'Stationery',price:250,stock:60,emoji:'🖊️'},
 {id:9,name:'Water Bottle',category:'Other',price:950,stock:20,emoji:'🧴'}
];
const load = (key, fallback) => { try { const v=localStorage.getItem('jeki_'+key); return v ? JSON.parse(v) : fallback; } catch { return fallback; } };
let products = load('products',starterProducts);
let customers = load('customers',[{id:1,name:'Walk-in Customer',phone:'',email:''}]);
let sales = load('sales',[]);
let cart = [];
let nextId = (arr) => Math.max(0,...arr.map(x=>Number(x.id)||0))+1;
const save = () => { localStorage.setItem('jeki_products',JSON.stringify(products));localStorage.setItem('jeki_customers',JSON.stringify(customers));localStorage.setItem('jeki_sales',JSON.stringify(sales)); };
const toast = msg => { const el=$('toast');el.textContent=msg;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),2400); };
const empty = (cols,msg) => `<tr><td class="empty-cell" colspan="${cols}">${msg}</td></tr>`;
function go(view){document.querySelectorAll('.view').forEach(v=>v.classList.remove('active'));$(view+'View').classList.add('active');document.querySelectorAll('.nav-link').forEach(b=>b.classList.toggle('active',b.dataset.view===view));const names={dashboard:['OVERVIEW','Dashboard'],billing:['SALES','New Bill'],products:['CATALOGUE','Products'],customers:['PEOPLE','Customers'],history:['TRANSACTIONS','Sales History'],reports:['ANALYTICS','Reports']};$('pageEyebrow').textContent=names[view][0];$('pageTitle').textContent=names[view][1];$('sidebar').classList.remove('open');renderAll();}
document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>go(b.dataset.view)));
document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>go(b.dataset.go)));
$('mobileMenu').addEventListener('click',()=>$('sidebar').classList.toggle('open'));
$('themeBtn').addEventListener('click',()=>{document.body.classList.toggle('dark');localStorage.setItem('jeki_dark',document.body.classList.contains('dark')?'1':'0');});
if(localStorage.getItem('jeki_dark')==='1')document.body.classList.add('dark');

function renderDashboard(){
 $('statSales').textContent=money(sales.reduce((a,s)=>a+s.total,0));$('statInvoices').textContent=sales.length;$('statProducts').textContent=products.length;$('statCustomers').textContent=customers.length;
 $('recentRows').innerHTML=sales.slice(-5).reverse().map(s=>`<tr><td><b>${s.invoice}</b></td><td>${esc(s.customer)}</td><td>${new Date(s.date).toLocaleDateString()}</td><td>${money(s.total)}</td><td><span class="status">Completed</span></td></tr>`).join('')||empty(5,'No sales yet. Create your first bill.');
}
function esc(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function renderBillingProducts(){
 const q=$('productSearch').value.toLowerCase(),cat=$('categoryFilter').value;
 const list=products.filter(p=>(cat==='All'||p.category===cat)&&p.name.toLowerCase().includes(q)&&p.stock>0);
 $('billingProducts').innerHTML=list.map(p=>`<button class="product-tile" data-add="${p.id}"><div class="product-emoji">${p.emoji||'📦'}</div><b>${esc(p.name)}</b><small>${esc(p.category)} · Stock ${p.stock}</small><strong>${money(p.price)}</strong></button>`).join('')||'<div class="empty-state">No products available for this search.</div>';
 document.querySelectorAll('[data-add]').forEach(b=>b.addEventListener('click',()=>addToCart(Number(b.dataset.add))));
}
function addToCart(id){const p=products.find(x=>x.id===id);if(!p)return;const line=cart.find(x=>x.id===id);if(line){if(line.qty>=p.stock){toast('Not enough stock available.');return;}line.qty++;}else cart.push({...p,qty:1});renderCart();}
function renderCart(){
 $('cartCount').textContent=cart.reduce((a,x)=>a+x.qty,0)+' items';
 $('cartItems').innerHTML=cart.map(x=>`<div class="cart-line"><div><b>${esc(x.name)}</b><small>${money(x.price)} each · ${money(x.price*x.qty)}</small></div><div class="qty-controls"><button data-qty="${x.id}" data-step="-1">−</button><span>${x.qty}</span><button data-qty="${x.id}" data-step="1">+</button></div></div>`).join('')||'<div class="empty-state">Your bill is empty.<br>Choose a product to begin.</div>';
 document.querySelectorAll('[data-qty]').forEach(b=>b.addEventListener('click',()=>{const x=cart.find(i=>i.id===Number(b.dataset.qty));const p=products.find(i=>i.id===x.id);x.qty+=Number(b.dataset.step);if(x.qty<=0)cart=cart.filter(i=>i.id!==x.id);else if(x.qty>p.stock){x.qty=p.stock;toast('Maximum available stock reached.');}renderCart();}));
 const sub=cart.reduce((a,x)=>a+x.price*x.qty,0),disc=Math.min(Math.max(0,Number($('discount').value)||0),sub),taxable=sub-disc,tax=taxable*Math.min(100,Math.max(0,Number($('tax').value)||0))/100,total=taxable+tax;
 $('subtotal').textContent=money(sub);$('discountTotal').textContent=money(disc);$('taxTotal').textContent=money(tax);$('grandTotal').textContent=money(total);
}
function renderCustomerSelect(){ $('billCustomer').innerHTML=customers.map(c=>`<option value="${c.id}">${esc(c.name)}${c.phone?' · '+esc(c.phone):''}</option>`).join(''); }
function renderProducts(){
 const q=$('manageSearch').value.toLowerCase(),cat=$('manageCategory').value;
 const list=products.filter(p=>(cat==='All'||p.category===cat)&&p.name.toLowerCase().includes(q));
 $('productRows').innerHTML=list.map(p=>`<tr><td><b>${p.emoji||'📦'} ${esc(p.name)}</b></td><td>${esc(p.category)}</td><td>${money(p.price)}</td><td>${p.stock}</td><td><button class="action-btn" data-edit="${p.id}">Edit</button> <button class="action-btn delete-btn" data-delproduct="${p.id}">Delete</button></td></tr>`).join('')||empty(5,'No products found.');
 document.querySelectorAll('[data-edit]').forEach(b=>b.addEventListener('click',()=>openProduct(Number(b.dataset.edit))));
 document.querySelectorAll('[data-delproduct]').forEach(b=>b.addEventListener('click',()=>{if(confirm('Delete this product?')){products=products.filter(p=>p.id!==Number(b.dataset.delproduct));save();renderAll();toast('Product deleted.');}}));
}
function renderCustomers(){
 const q=$('customerSearch').value.toLowerCase();const list=customers.filter(c=>(c.name+' '+c.phone+' '+c.email).toLowerCase().includes(q));
 $('customerRows').innerHTML=list.map(c=>`<tr><td><b>${esc(c.name)}</b></td><td>${esc(c.phone||'—')}</td><td>${esc(c.email||'—')}</td><td>${c.id===1?'Default':`<button class="action-btn delete-btn" data-delcustomer="${c.id}">Delete</button>`}</td></tr>`).join('')||empty(4,'No customers found.');
 document.querySelectorAll('[data-delcustomer]').forEach(b=>b.addEventListener('click',()=>{const id=Number(b.dataset.delcustomer);if(confirm('Delete this customer?')){customers=customers.filter(c=>c.id!==id);save();renderAll();}}));
}
function renderHistory(){
 const q=$('historySearch').value.toLowerCase();const list=sales.filter(s=>(s.invoice+' '+s.customer).toLowerCase().includes(q)).slice().reverse();
 $('historyRows').innerHTML=list.map(s=>`<tr><td><b>${s.invoice}</b></td><td>${esc(s.customer)}</td><td>${new Date(s.date).toLocaleString()}</td><td>${esc(s.payment)}</td><td><b>${money(s.total)}</b></td><td><button class="action-btn" data-viewreceipt="${s.id}">Receipt</button></td></tr>`).join('')||empty(6,'No matching invoices.');
 document.querySelectorAll('[data-viewreceipt]').forEach(b=>b.addEventListener('click',()=>showReceipt(sales.find(s=>s.id===Number(b.dataset.viewreceipt)))));
}
function renderReports(){
 const revenue=sales.reduce((a,s)=>a+s.total,0),items=sales.reduce((a,s)=>a+s.items.reduce((n,i)=>n+i.qty,0),0);
 $('reportRevenue').textContent=money(revenue);$('reportInvoices').textContent=sales.length;$('reportAverage').textContent=money(sales.length?revenue/sales.length:0);$('reportItems').textContent=items;
 const methods=['Cash','Card','Bank Transfer','Other'];$('paymentSummary').innerHTML=methods.map(m=>`<div class="payment-box"><span>${m}</span><b>${money(sales.filter(s=>s.payment===m).reduce((a,s)=>a+s.total,0))}</b></div>`).join('');
}
function renderAll(){renderDashboard();renderBillingProducts();renderCustomerSelect();renderCart();renderProducts();renderCustomers();renderHistory();renderReports();}
function openProduct(id){const p=products.find(x=>x.id===id);$('productDialogTitle').textContent=p?'Edit Product':'Add Product';$('editProductId').value=p?.id||'';$('pName').value=p?.name||'';$('pCategory').value=p?.category||'Grocery';$('pPrice').value=p?.price||'';$('pStock').value=p?.stock??'';$('productDialog').showModal();}
$('addProductBtn').addEventListener('click',()=>openProduct());$('productForm').addEventListener('submit',e=>{if(e.submitter?.value==='cancel')return;e.preventDefault();const id=Number($('editProductId').value),p={id:id||nextId(products),name:$('pName').value.trim(),category:$('pCategory').value,price:Number($('pPrice').value),stock:Number($('pStock').value),emoji:products.find(x=>x.id===id)?.emoji||'📦'};if(!p.name||!Number.isFinite(p.price)||p.price<=0||!Number.isInteger(p.stock)||p.stock<0){toast('Please enter valid product details.');return;}if(id)products=products.map(x=>x.id===id?p:x);else products.push(p);save();$('productDialog').close();renderAll();toast('Product saved successfully.');});
$('addCustomerBtn').addEventListener('click',()=>$('customerDialog').showModal());$('customerForm').addEventListener('submit',e=>{if(e.submitter?.value==='cancel')return;e.preventDefault();const name=$('cName').value.trim(),phone=$('cPhone').value.trim(),email=$('cEmail').value.trim();if(!name||!phone){toast('Name and phone are required.');return;}if(customers.some(c=>c.phone===phone)){toast('This phone number already exists.');return;}customers.push({id:nextId(customers),name,phone,email});save();$('customerDialog').close();$('customerForm').reset();renderAll();toast('Customer added.');});
$('productSearch').addEventListener('input',renderBillingProducts);$('categoryFilter').addEventListener('change',renderBillingProducts);$('manageSearch').addEventListener('input',renderProducts);$('manageCategory').addEventListener('change',renderProducts);$('customerSearch').addEventListener('input',renderCustomers);$('historySearch').addEventListener('input',renderHistory);$('discount').addEventListener('input',renderCart);$('tax').addEventListener('input',renderCart);
$('clearCart').addEventListener('click',()=>{cart=[];renderCart();});
$('completeSale').addEventListener('click',()=>{
 if(!cart.length){toast('Add at least one product first.');return;}
 const customer=customers.find(c=>c.id===Number($('billCustomer').value))||customers[0];
 const subtotal=cart.reduce((a,x)=>a+x.price*x.qty,0),discount=Math.min(Math.max(0,Number($('discount').value)||0),subtotal),tax=(subtotal-discount)*Math.min(100,Math.max(0,Number($('tax').value)||0))/100,total=subtotal-discount+tax;
 if(!Number.isFinite(total)||total<0){toast('Please check discount and tax values.');return;}
 const id=nextId(sales),invoice='JEKI-'+String(id).padStart(5,'0');
 const sale={id,invoice,customer:customer.name,customerPhone:customer.phone,date:new Date().toISOString(),payment:$('paymentMethod').value,items:cart.map(x=>({id:x.id,name:x.name,price:x.price,qty:x.qty})),subtotal,discount,tax,total};
 cart.forEach(x=>{const p=products.find(p=>p.id===x.id);if(p)p.stock=Math.max(0,p.stock-x.qty);});
 sales.push(sale);save();cart=[];$('discount').value=0;$('tax').value=0;renderAll();showReceipt(sale);toast('Sale completed successfully.');
});
function showReceipt(s){
 if(!s)return;
 $('receiptContent').innerHTML=`<div class="receipt-head"><h2>JEKI BILLING</h2><p>All-in-One Business Billing<br>Thank you for shopping with us!</p></div><div class="receipt-meta"><span>Invoice: <b>${s.invoice}</b><br>Date: ${new Date(s.date).toLocaleString()}</span><span style="text-align:right">Customer: <b>${esc(s.customer)}</b><br>Payment: ${esc(s.payment)}</span></div><table class="receipt-table"><thead><tr><th>Item</th><th>Qty</th><th>Price</th><th>Total</th></tr></thead><tbody>${s.items.map(i=>`<tr><td>${esc(i.name)}</td><td>${i.qty}</td><td>${money(i.price)}</td><td>${money(i.price*i.qty)}</td></tr>`).join('')}</tbody></table><div class="receipt-total"><div><span>Subtotal</span><b>${money(s.subtotal)}</b></div><div><span>Discount</span><b>${money(s.discount)}</b></div><div><span>Tax</span><b>${money(s.tax)}</b></div><div class="final"><span>Total</span><b>${money(s.total)}</b></div></div><p class="thankyou">This is a computer-generated demo receipt.<br>Have a wonderful day!</p>`;
 $('receiptDialog').showModal();
}
$('closeReceipt').addEventListener('click',()=>$('receiptDialog').close());$('printReceipt').addEventListener('click',()=>window.print());$('reportPrint').addEventListener('click',()=>window.print());
$('exportCsv').addEventListener('click',()=>{if(!sales.length){toast('No sales to export.');return;}const rows=[['Invoice','Customer','Date','Payment','Subtotal','Discount','Tax','Total'],...sales.map(s=>[s.invoice,s.customer,new Date(s.date).toLocaleString(),s.payment,s.subtotal,s.discount,s.tax,s.total])];const csv=rows.map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\r\n');const blob=new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8;'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='jeki-sales-report.csv';a.click();URL.revokeObjectURL(url);});
renderAll();
})();