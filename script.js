// === 1. CONFIGURAÇÕES ===
const SUPABASE_URL = 'https://tyokrmmtluixdosmmygf.supabase.co';
const SUPABASE_KEY = 'sb_publishable_xm_hnVYyfmh4mONa2Hy-7A_3M9M0ftf'; 
let dbClient = null;

// === 2. MENU ===
const MENU = [
    { id: 1, name: "X-Salada", cat: "lanches", price: 22.00, img: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400" },
    { id: 30, name: "Pizza Calabresa", cat: "pizzas", price: 45.00, img: "https://images.unsplash.com/photo-1628840042765-356cda07504e?w=400" },
    { id: 20, name: "Coca-Cola", cat: "bebidas", price: 6.00, img: "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=400" }
];
let cart = [];

// === 3. INICIALIZAÇÃO ===
document.addEventListener("DOMContentLoaded", function() {
    console.log("🟢 1. Sistema Iniciado...");
    renderMenu('todos');
    
    if(typeof supabase !== 'undefined') {
        dbClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
        console.log("🟢 2. Banco Conectado via Script!");
    } else {
        console.error("🔴 ERRO: Biblioteca Supabase não encontrada!");
    }
});

// === 4. FUNÇÕES VISUAIS ===
function renderMenu(cat) {
    const grid = document.getElementById('menu-grid');
    if(!grid) return; grid.innerHTML = '';
    const items = cat === 'todos' ? MENU : MENU.filter(i => i.cat === cat);
    items.forEach(item => {
        grid.innerHTML += `
            <div class="product-card">
                <img src="${item.img}" class="card-img">
                <div class="card-info">
                    <h3>${item.name}</h3>
                    <div class="price-row"><span class="price">R$ ${item.price.toFixed(2)}</span>
                    <button class="btn-add" onclick="addToCart(${item.id})">+</button></div>
                </div>
            </div>`;
    });
}

function addToCart(id) {
    const item = MENU.find(i => i.id === id);
    const exists = cart.find(i => i.id === id);
    if(exists) exists.qty++; else cart.push({...item, qty:1});
    updateCart();
}

function updateCart() {
    const count = cart.reduce((a,b) => a + b.qty, 0);
    const total = cart.reduce((a,b) => a + (b.price * b.qty), 0);
    document.getElementById('cart-count').innerText = count;
    document.getElementById('cart-total-float').innerText = `R$ ${total.toFixed(2)}`;
    document.getElementById('sticky-cart').style.display = count > 0 ? 'flex' : 'none';
    document.getElementById('modal-total').innerText = `R$ ${total.toFixed(2)}`;
    
    document.getElementById('cart-items').innerHTML = cart.map(i => 
        `<div style="display:flex; justify-content:space-between; margin-bottom:5px">
            <div>${i.qty}x ${i.name}</div><div>R$ ${(i.price*i.qty).toFixed(2)}</div>
         </div>`
    ).join('');
}

function toggleCart() { document.getElementById('cart-modal').classList.toggle('show'); }

// === 5. O ENVIO (AQUI VAMOS DESCOBRIR O ERRO) ===
async function finalizeOrder() {
    console.log("🟡 3. Botão Clicado! Verificando dados...");

    const name = document.getElementById('client-name').value;
    const phone = document.getElementById('client-phone').value;
    const address = document.getElementById('address-street').value;
    const pay = document.getElementById('payment-method').value;

    console.log("📋 Dados:", { name, phone, address, pay, cart: cart.length });

    if (!name || !phone || !address) {
        console.error("🔴 ERRO: Campos vazios!");
        alert("Preencha nome, telefone e endereço.");
        return;
    }

    if (!dbClient) {
        console.error("🔴 ERRO: Sem conexão com o banco!");
        return alert("Erro interno de conexão.");
    }

    console.log("🚀 4. Enviando para o Supabase...");
    
    const { data, error } = await dbClient.from('pedidos').insert([{
        cliente_nome: name,
        cliente_zap: phone,
        endereco: address,
        itens: cart,
        total: cart.reduce((a,b) => a + (b.price * b.qty), 0),
        metodo_pag: pay,
        status: 'pendente'
    }]).select();

    if(error) {
        console.error("🔴 5. ERRO NO ENVIO:", error);
        alert("ERRO NO ENVIO: " + error.message);
    } else {
        console.log("🟢 5. SUCESSO! Retorno do banco:", data);
        alert("PEDIDO ENVIADO COM SUCESSO!");
        cart = []; updateCart(); toggleCart();
    }
}