
const formulario = document.getElementById('loginForm');
const mensaje = document.getElementById('mensaje');

formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    try {
        mensaje.textContent = 'Verificando credenciales...';
        mensaje.style.color = '#6836df';

        const respuesta = await fetch('http://localhost:3000/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                email,
                password
            })
        });

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(resultado.mensaje || 'No se pudo iniciar sesión.');
        }

        // Guardar el token y los datos del usuario
        localStorage.setItem('token', resultado.token);
        localStorage.setItem('usuario', JSON.stringify(resultado.usuario));

        mensaje.textContent = '¡Inicio de sesión exitoso!';
        mensaje.style.color = '#16a34a';

        console.log('Sesión iniciada:', resultado.usuario);

        // Redirigir al catálogo principal
        setTimeout(() => {
            window.location.href = 'productos.html';
        }, 1000);

    } catch (error) {
        mensaje.textContent = error.message || 'Error al conectar con el servidor.';
        mensaje.style.color = '#dc2626';
    }
});
