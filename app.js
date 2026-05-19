const SUPABASE_URL = "https://abtwvxjfiusdnepniwgy.supabase.co"; 
const SUPABASE_ANON_KEY = "sb_publishable_MOqvPBznhdCPucocoG_Isg_MjEVx-DU"; 

const _supabase = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

document.getElementById('btn-google-login').addEventListener('click', async () => {
    // AQUÍ PEGA EL ENLACE QUE COPIASTE DE VERCEL EN EL PASO 1
    const urlRetorno = "vectrademo.vercel.app";

    const { error } = await _supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
            redirectTo: urlRetorno
        }
    });

    if (error) {
        console.error("Error:", error.message);
        alert("Error al conectar con Google: " + error.message);
    }
});