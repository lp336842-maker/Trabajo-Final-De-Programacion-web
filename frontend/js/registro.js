
const formulario = document.getElementById('registroForm');
const mensaje = document.getElementById('mensaje');

formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();

    // Obtener los valores del formulario
    const nombre = document.getElementById('nombre').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    // Validar que las contraseñas coincidan
    if (password !== confirmPassword) {
        mensaje.textContent = 'Las contraseñas no coinciden.';
        mensaje.style.color = '#dc2626';
        return;
    }

    // Validar longitud de la contraseña
    if (password.length < 8) {
        mensaje.textContent = 'La contraseña debe tener al menos 8 caracteres.';
        mensaje.style.color = '#dc2626';
        return;
    }

    try {
        mensaje.textContent = 'Registrando usuario...';
        mensaje.style.color = '#6836df';

        const respuesta = await fetch('http://localhost:3000/auth/registro', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                nombre,
                email,
                password
            })
        });

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(resultado.mensaje || 'No se pudo completar el registro.');
        }

        mensaje.textContent = '¡Cuenta creada correctamente! Redirigiendo...';
        mensaje.style.color = '#16a34a';

        formulario.reset();

        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1500);

    } catch (error) {
        mensaje.textContent = error.message || 'Error al conectar con el servidor.';
        mensaje.style.color = '#dc2626';
    }
});
