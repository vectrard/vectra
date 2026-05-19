const SUPABASE_URL = "https://abtwvxjfiusdnepniwgy.supabase.co"; 
const SUPABASE_ANON_KEY = "sb_publishable_MOqvPBznhdCPucocoG_Isg_MjEVx-DU"; 

const _supabase = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Función auxiliar para generar códigos de invitación cortos y aleatorios (Ej: VEC-A8F23B)
function generarCodigoInvitacion() {
    const caracteres = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let resultado = "VEC-";
    for (let i = 0; i < 6; i++) {
        resultado += caracteres.charAt(Math.floor(Math.random() * caracteres.length));
    }
    return resultado;
}

// CASO 1: MANEJAR LA CREACIÓN DE UNA NUEVA EMPRESA
document.getElementById('form-crear-empresa').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const nombreNegocio = document.getElementById('nombre-negocio').value;
    const modoOperacion = document.getElementById('modo-operacion').value;
    const codigoGenerado = generarCodigoInvitacion();

    // 1. Obtener el usuario activo actualmente autenticado con Google
    const { data: { user } } = await _supabase.auth.getUser();
    
    if(!user) {
        alert("Sesión expirada. Por favor vuelve a loguearte.");
        window.location.href = "index.html";
        return;
    }

    // 2. Insertar la nueva empresa en la tabla 'empresas'
    const { data: nuevaEmpresa, error: errorEmpresa } = await _supabase
        .from('empresas')
        .insert([{ 
            nombre_negocio: nombreNegocio, 
            modo_operacion: modoOperacion,
            codigo_invitacion: codigoGenerado
        }])
        .select()
        .single();

    if (errorEmpresa) {
        alert("Error al crear empresa: " + errorEmpresa.message);
        return;
    }

    // 3. Actualizar el perfil del usuario activo colocándole el 'empresa_id' y el rol de 'dueno'
    const { error: errorPerfil } = await _supabase
        .from('perfiles')
        .update({ 
            empresa_id: nuevaEmpresa.id,
            rol: 'dueno'
        })
        .eq('id', user.id);

    if (errorPerfil) {
        alert("Error al asignar tu rol de dueño: " + errorPerfil.message);
    } else {
        alert(`¡Felicidades! Tu negocio "${nombreNegocio}" fue creado.\nComparte este código con tu equipo: ${codigoGenerado}`);
        // Aquí redirigiremos al Dashboard principal más adelante
    }
});

// CASO 2: MANEJAR UNIÓN A UN NEGOCIO EXISTENTE
document.getElementById('form-unirse-empresa').addEventListener('submit', async (e) => {
    e.preventDefault();
    const codigoIngresado = document.getElementById('codigo-invitacion').value.trim().toUpperCase();

    // 1. Buscar si ese código existe en la base de datos
    const { data: empresaEncontrada, error: errorBuscar } = await _supabase
        .from('empresas')
        .select('id, nombre_negocio')
        .eq('codigo_invitacion', codigoIngresado)
        .single();

    if (errorBuscar || !empresaEncontrada) {
        alert("El código de invitación no es válido. Verifica que esté bien escrito.");
        return;
    }

    // 2. Obtener el usuario activo
    const { data: { user } } = await _supabase.auth.getUser();

    // 3. Vincularlo al negocio con un rol inicial (por ejemplo, producción o logística)
    const { error: errorUnirse } = await _supabase
        .from('perfiles')
        .update({ 
            empresa_id: empresaEncontrada.id,
            rol: 'produccion' // Rol inicial por defecto, el dueño podrá cambiarlo después
        })
        .eq('id', user.id);

    if (errorUnirse) {
        alert("Error al unirse al equipo: " + errorUnirse.message);
    } else {
        alert(`¡Éxito! Te has unido al equipo de "${empresaEncontrada.nombre_negocio}".`);
        // Aquí redirigiremos al Dashboard principal más adelante
    }
});