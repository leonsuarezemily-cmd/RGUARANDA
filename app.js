const app = document.getElementById("app");

let carrito = [];
let usuarios = [{user:"admin", pass:"1234", rol:"Administrador"}];
let clientes = [];
let ventas = [];
let usuarioActual = null;
let clienteSeleccionado = null;
let totalConDescuento = null;

let productos = [
{id:1,codigo:"JP001",nombre:"Jean Hombre Azul",talla:"32",precio:25,stock:10,stockMin:3,imagen:"jean_hombre_azul.jpg"},
{id:2,codigo:"JP002",nombre:"Jean Mujer Negro",talla:"28",precio:27,stock:8,stockMin:2,imagen:"jean_mujer_negro.jpg"},
{id:3,codigo:"JP003",nombre:"Jean Niño",talla:"10",precio:20,stock:5,stockMin:2,imagen:"jean_niño.jpg"},
{id:4,codigo:"BL001",nombre:"Blusa Dama Blanca",talla:"M",precio:18,stock:12,stockMin:4,imagen:"blusa_dama_blanca.jpg"},
{id:5,codigo:"BL002",nombre:"Blusa Juvenil Rosa",talla:"S",precio:16,stock:6,stockMin:2,imagen:"blusa_juvenil_rosa.jpg"},
{id:6,codigo:"GR001",nombre:"Gorra Negra",talla:"M",precio:5,stock:5,stockMin:2,imagen:"gorra_negra.jpg"}
];
function portada(){
app.innerHTML=`
<div class="home">

<div class="header">
<h2>RGUARANDA STORE SYSTEM</h2>
<p>GUARANDA PANTALONES</p>
</div>

<div class="promo">
<h3>✨ Nueva Colección 2026</h3>
<p>Jeans y blusas modernas para toda la familia</p>
<button class="button" onclick="login()">Ingresar al Sistema</button>
</div>

<div style="padding:20px">
<button class="button" onclick="login()">Iniciar sesión</button>
<button class="button button-black" onclick="registro()">Registrarse</button>
</div>

</div>
`;
}
function login(){
app.innerHTML=`
<div class="header">
<button class="back-btn" onclick="portada()">←</button>
<h2>Login</h2>
</div>
<div style="padding:20px">
<input id="user" class="input" placeholder="Usuario">
<input id="pass" type="password" class="input" placeholder="Contraseña">
<button class="button" onclick="entrar()">Entrar</button>
</div>
`;
}

function entrar(){
let u=user.value;
let p=pass.value;
let encontrado=usuarios.find(x=>x.user===u && x.pass===p);
if(!encontrado){alert("Credenciales incorrectas");return;}
usuarioActual=encontrado;
home();
}

function registro(){
app.innerHTML=`
<div class="header">
<button class="back-btn" onclick="portada()">←</button>
<h2>Registro</h2>
</div>
<div style="padding:20px">
<input id="newUser" class="input" placeholder="Usuario">
<input id="newPass" type="password" class="input" placeholder="Contraseña">
<select id="rol" class="input">
<option value="Empleado">Empleado</option>
<option value="Administrador">Administrador</option>
</select>
<button class="button" onclick="crearCuenta()">Crear</button>
</div>
`;
}

function crearCuenta(){
let u=newUser.value;
if(usuarios.find(x=>x.user===u)){alert("Usuario existe");return;}
usuarios.push({user:u,pass:newPass.value,rol:rol.value});
alert("Cuenta creada");
login();
}

function home(){
let html="";
productos.forEach(p=>{
html+=`
<div class="card">
<img src="${p.imagen}" class="product-img">
<div><strong>${p.nombre}</strong></div>
<div>Talla: ${p.talla}</div>
<div class="price">$${p.precio}</div>
<div>Stock: ${p.stock}</div>
${p.stock<=p.stockMin?'<div class="alert-stock">Stock bajo</div>':""}
<button class="button" onclick="agregar(${p.id})">Agregar</button>
</div>`;
});

app.innerHTML=`
<div class="header">
<button class="back-btn" onclick="cerrarSesion()">Salir</button>
<h2>Hola ${usuarioActual.user}</h2>
<p>Rol: ${usuarioActual.rol}</p>
</div>

<div class="products">${html}</div>

<div style="padding:15px">
<button class="button" onclick="verCarrito()">Registrar Venta</button>
<button class="button" onclick="gestionarClientes()">Clientes</button>
<button class="button" onclick="inventario()">Consultar Inventario</button>
${usuarioActual.rol==="Administrador"?
`<button class="button button-black" onclick="reportes()">Reportes</button>`:""}
</div>
`;
}

function agregar(id){
let prod=productos.find(p=>p.id===id);
if(prod.stock<=0){alert("Sin stock");return;}
let item=carrito.find(p=>p.id===id);
item?item.cantidad++:carrito.push({...prod,cantidad:1});
home();
}

function verCarrito(){

if(!clienteSeleccionado){
alert("Debe seleccionar o registrar un cliente antes de vender");
gestionarClientes();
return;
}

let subtotal=0;
let html="";

carrito.forEach(p=>{
subtotal+=p.precio*p.cantidad;
html+=`
<div class="card">
${p.nombre}<br>
Cant: ${p.cantidad}
</div>`;
});

let iva=subtotal*0.15;
let total=subtotal+iva;

// si ya hay descuento aplicado usar ese
if(totalConDescuento !== null){
total = totalConDescuento;
}

app.innerHTML=`
<div class="header">
<button class="back-btn" onclick="home()">←</button>
<h2>Registrar Venta</h2>
<p>Cliente: ${clienteSeleccionado.nombre}</p>
</div>

<div style="padding:20px">
${html}
<hr>
Subtotal: $${subtotal.toFixed(2)}<br>
IVA 15%: $${iva.toFixed(2)}<br>
<h3>Total: $${total.toFixed(2)}</h3>
<button class="button button-black" onclick="aplicarDescuento(${subtotal+iva})">Aplicar Descuento</button>
<button class="button" onclick="confirmarVenta(${total})">Confirmar Venta</button>
</div>
`;
}

function aplicarDescuento(totalOriginal){

let desc = prompt("Ingrese % descuento:");
if(!desc) return;

desc = parseFloat(desc);

if(isNaN(desc) || desc <= 0){
alert("Ingrese un porcentaje válido");
return;
}

totalConDescuento = totalOriginal - (totalOriginal * (desc/100));

verCarrito(); // volver a pintar pantalla con nuevo total
}

function confirmarVenta(total){

carrito.forEach(item=>{
let prod=productos.find(p=>p.id===item.id);
prod.stock-=item.cantidad;
});

ventas.push({
empleado:usuarioActual.user,
cliente:clienteSeleccionado.nombre,
fecha:new Date().toLocaleString(),
total:total
});

carrito=[];
clienteSeleccionado=null;
totalConDescuento=null;

alert("Factura generada correctamente");

home();
}

function inventario(){
let html="";
productos.forEach(p=>{
html+=`
<div class="card">
${p.nombre}
<div>Stock: ${p.stock}</div>
<div>Precio: $${p.precio}</div>
${usuarioActual.rol==="Administrador"?
`<button class="button" onclick="eliminarProducto(${p.id})">Eliminar</button>`:""}
</div>`;
});
app.innerHTML=`
<div class="header">
<button class="back-btn" onclick="home()">←</button>
<h2>Inventario</h2>
</div>
<div class="products">${html}</div>
`;
}

function eliminarProducto(id){
productos=productos.filter(p=>p.id!==id);
inventario();
}

function gestionarClientes(){

let lista = clientes.map((c,index)=>`
<div class="card">
<strong>${c.nombre}</strong><br>
${c.cedula}<br>
<button class="button" onclick="seleccionarCliente(${index})">Seleccionar</button>
</div>
`).join("");

app.innerHTML=`
<div class="header">
<button class="back-btn" onclick="home()">←</button>
<h2>Clientes</h2>
</div>

<div style="padding:20px">
<input id="nombreCliente" class="input" placeholder="Nombre">
<input id="cedulaCliente" class="input" placeholder="Cédula">
<button class="button" onclick="registrarCliente()">Registrar Cliente</button>
</div>

<div class="products">${lista}</div>
`;
}

function seleccionarCliente(index){
clienteSeleccionado = clientes[index];
alert("Cliente seleccionado: " + clienteSeleccionado.nombre);
home();
}

function registrarCliente(){

let nombre = document.getElementById("nombreCliente").value;
let cedula = document.getElementById("cedulaCliente").value;

if(nombre === "" || cedula === ""){
alert("Debe completar todos los campos");
return;
}

clientes.push({nombre, cedula});

alert("Cliente registrado correctamente");

// limpiar campos
document.getElementById("nombreCliente").value = "";
document.getElementById("cedulaCliente").value = "";

// volver a cargar la misma vista actualizada
gestionarClientes();
}

function reportes(){
let totalVentas=ventas.reduce((acc,v)=>acc+v.total,0);
app.innerHTML=`
<div class="header">
<button class="back-btn" onclick="home()">←</button>
<h2>Reportes</h2>
</div>
<div style="padding:20px">
<h3>Ventas realizadas: ${ventas.length}</h3>
<h3>Ingresos totales: $${totalVentas.toFixed(2)}</h3>
</div>
`;
}

function cerrarSesion(){
usuarioActual=null;
portada();
}

portada();