function mostrarToast(mensaje, tipo='success'){
    const toast = document.createElement('div');
    toast.className = `toast ${tipo==='error' ? 'error' : tipo==='info' ? 'info' : ''}`;
    toast.textContent = mensaje;
    document.body.appendChild(toast);
    setTimeout(()=> toast.classList.add('show'), 100);
    setTimeout(()=> {
        toast.classList.remove('show');
        setTimeout(()=> document.body.removeChild(toast), 500);
    }, 2000);
}


let usuarios = JSON.parse(sessionStorage.getItem('usuarios')) || [
    {id: 1, nombre: "Admin", email: "changotremendoyosoy@gmail.com", password: "hola", rol: "admin"}
];

let libros = JSON.parse(sessionStorage.getItem('libros')) || [
    {id: 1, titulo: "Cien Años de Soledad", autor: "Gabriel García Márquez", disponible: true},
    {id: 2, titulo: "Don Quijote", autor: "Miguel de Cervantes", disponible: true},
    {id: 3, titulo: "El Principito", autor: "Antoine de Saint-Exupéry", disponible: true},
    {id: 4, titulo: "¿Por qué son infieles las mujeres?", autor: "Humberto González", disponible: true},
    {id: 5, titulo: "Ya te dije adiós, ahora cómo te olvido", autor: "Walter Riso", disponible: true},
    {id: 6, titulo: "Por qué se fue de mi lado", autor: "Anónimo", disponible: true}
];

let prestamos = JSON.parse(sessionStorage.getItem('prestamos')) || [];


function guardarDatos(){
    sessionStorage.setItem('usuarios', JSON.stringify(usuarios));
    sessionStorage.setItem('libros', JSON.stringify(libros));
    sessionStorage.setItem('prestamos', JSON.stringify(prestamos));
}


const loginForm = document.getElementById('loginForm');
if(loginForm){
    loginForm.addEventListener('submit', function(e){
        e.preventDefault();
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const mensaje = document.getElementById('mensaje');

        let user;
        if(email === usuarios[0].email){ 
            user = usuarios[0].email === email && usuarios[0].password === password ? usuarios[0] : null;
        } else { 
            user = {nombre: email, rol: 'usuario'};
        }

        if(user){
            mensaje.style.color = 'green';
            mensaje.textContent = '¡Inicio de sesión exitoso!';
            sessionStorage.setItem('usuarioActual', JSON.stringify(user));
            mostrarToast(`Bienvenido, ${user.nombre}`);
            setTimeout(()=> window.location.href = 'dashboard.html', 1000);
        } else {
            mensaje.style.color = 'red';
            mensaje.textContent = 'Correo o contraseña incorrectos';
            mostrarToast('Correo o contraseña incorrectos', 'error');
        }
    });
}


const registerForm = document.getElementById('registerForm');
if(registerForm){
    registerForm.addEventListener('submit', function(e){
        e.preventDefault();
        const nombre = document.getElementById('nombre').value;
        const email = document.getElementById('emailReg').value;
        const password = document.getElementById('passwordReg').value;
        const mensajeReg = document.getElementById('mensajeReg');

        if(usuarios.find(u => u.email === email)){
            mensajeReg.style.color = 'red';
            mensajeReg.textContent = 'Correo ya registrado';
            mostrarToast('Correo ya registrado', 'error');
            return;
        }

        const nuevoUsuario = {id: usuarios.length+1, nombre: nombre, email: email, password: password, rol: 'usuario'};
        usuarios.push(nuevoUsuario);
        guardarDatos();
        mensajeReg.style.color = 'green';
        mensajeReg.textContent = 'Usuario registrado con éxito';
        mostrarToast('Usuario registrado con éxito');
        registerForm.reset();
    });
}


const tablaLibros = document.getElementById('tablaLibros');
const tablaPrestamos = document.getElementById('tablaPrestamos');
const formLibro = document.getElementById('formLibro');
const buscador = document.getElementById('buscador');

function mostrarLibros(filtro=''){
    if(!tablaLibros) return;
    const usuarioActual = JSON.parse(sessionStorage.getItem('usuarioActual'));
    tablaLibros.innerHTML = `<tr>
        <th>ID</th><th>Título</th><th>Autor</th><th>Estado</th><th>Acción</th>
    </tr>`;

    libros.forEach(libro => {
        if(usuarioActual.rol === 'usuario' && !libro.disponible) return;
        if(filtro && !libro.titulo.toLowerCase().includes(filtro.toLowerCase())) return;

        const row = tablaLibros.insertRow();
        row.insertCell(0).textContent = libro.id;
        row.insertCell(1).textContent = libro.titulo;
        row.insertCell(2).textContent = libro.autor;
        row.insertCell(3).textContent = libro.disponible ? 'Disponible' : 'Prestado';

        const btnCell = row.insertCell(4);
        const btn = document.createElement('button');

        if(usuarioActual.rol === 'admin'){
            btn.textContent = libro.disponible ? '📚 Prestar' : '✅ Devolver';
            btn.addEventListener('click', ()=>{
                libro.disponible = !libro.disponible;
                if(!libro.disponible){
                    prestamos.push({usuario:'Admin', libro:libro.titulo});
                    mostrarToast(`Libro "${libro.titulo}" prestado`);
                } else {
                    prestamos = prestamos.filter(p => p.libro !== libro.titulo);
                    mostrarToast(`Libro "${libro.titulo}" devuelto`);
                }
                guardarDatos();
                mostrarLibros(buscador?.value || '');
                mostrarPrestamos();
            });
        } else {
            if(libro.disponible){
                btn.textContent = '📖 Pedir';
                btn.addEventListener('click', ()=>{
                    libro.disponible = false;
                    prestamos.push({usuario:usuarioActual.nombre, libro:libro.titulo});
                    mostrarToast(`Has pedido el libro "${libro.titulo}"`);
                    guardarDatos();
                    mostrarLibros(buscador?.value || '');
                    mostrarPrestamos();
                });
            } else {
                btn.textContent = '-';
                btn.disabled = true;
            }
        }

        btnCell.appendChild(btn);
    });
}

function mostrarPrestamos(){
    if(!tablaPrestamos) return;
    tablaPrestamos.innerHTML = `<tr><th>Usuario</th><th>Libro</th></tr>`;
    prestamos.forEach(p=>{
        const row = tablaPrestamos.insertRow();
        row.insertCell(0).textContent = p.usuario;
        row.insertCell(1).textContent = p.libro;
    });
}


if(formLibro){
    formLibro.addEventListener('submit', function(e){
        e.preventDefault();
        const usuarioActual = JSON.parse(sessionStorage.getItem('usuarioActual'));
        if(usuarioActual.rol !== 'admin'){
            mostrarToast('Solo el admin puede agregar libros', 'error');
            return;
        }
        const titulo = document.getElementById('titulo').value;
        const autor = document.getElementById('autor').value;
        libros.push({id: libros.length + 1, titulo: titulo, autor: autor, disponible: true});
        guardarDatos();
        mostrarLibros(buscador?.value || '');
        formLibro.reset();
        mostrarToast(`Libro "${titulo}" agregado correctamente`);
    });
}

if(buscador){
    buscador.addEventListener('input', ()=> mostrarLibros(buscador.value));
}


mostrarLibros();
mostrarPrestamos();
