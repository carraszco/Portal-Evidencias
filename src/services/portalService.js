import { supabase } from '../lib/supabase';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
const MAX_IMAGE_DIMENSION = 1600;
const APP_URL = 'https://portal-evidencias.vercel.app/';

function verificarConexion() {
  if (!supabase) {
    throw new Error('Falta configurar las credenciales de Supabase en el archivo .env.');
  }
}

function traducirErrorAuth(error) {
  const msg = (error?.message || '').toLowerCase();
  if (msg.includes('invalid login credentials')) {
    return 'Correo electrónico o contraseña incorrectos.';
  }
  if (msg.includes('user already registered')) {
    return 'Este correo ya está vinculado a una cuenta. Inicia sesión.';
  }
  if (msg.includes('email not confirmed')) {
    return 'Tu cuenta aún no está verificada. Revisa tu correo electrónico para confirmarla.';
  }
  if (msg.includes('password should be at least')) {
    return 'La contraseña debe tener al menos 6 caracteres.';
  }
  if (msg.includes('new password should be different')) {
    return 'La nueva contraseña debe ser distinta a la anterior.';
  }
  if (msg.includes('for security purposes') || msg.includes('rate limit')) {
    return 'Por seguridad, espera unos segundos antes de solicitar otro correo.';
  }
  if (msg.includes('invalid email')) {
    return 'Ingresa un correo electrónico válido.';
  }
  return error?.message || 'No se pudo procesar la solicitud.';
}

async function eliminarArchivoStorage(archivoUrl) {
  if (!archivoUrl || !archivoUrl.includes('/constancias/')) return;
  const rutaBruta = archivoUrl.split('/constancias/')[1]?.split('?')[0];
  if (rutaBruta) {
    await supabase.storage.from('constancias').remove([decodeURIComponent(rutaBruta)]);
  }
}

async function optimizarImagenAntesDeSubir(archivo) {
  if (
    !archivo ||
    !archivo.type?.startsWith('image/') ||
    archivo.type === 'image/gif' ||
    archivo.type === 'image/svg+xml'
  ) {
    return archivo;
  }

  // Si ya pesa menos de 600 KB, conservar original sin recomprimir
  if (archivo.size <= 600 * 1024) {
    return archivo;
  }

  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(archivo);
    const img = new Image();

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);

      let { width, height } = img;
      if (width > MAX_IMAGE_DIMENSION || height > MAX_IMAGE_DIMENSION) {
        if (width > height) {
          height = Math.round((height * MAX_IMAGE_DIMENSION) / width);
          width = MAX_IMAGE_DIMENSION;
        } else {
          width = Math.round((width * MAX_IMAGE_DIMENSION) / height);
          height = MAX_IMAGE_DIMENSION;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(archivo);
        return;
      }

      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);

      canvas.toBlob(
        (blob) => {
          if (!blob || blob.size >= archivo.size) {
            resolve(archivo);
            return;
          }
          const nombreSinExt = archivo.name.replace(/\.[^.]+$/, '') || 'evidencia';
          const archivoOptimizado = new File([blob], `${nombreSinExt}.jpg`, {
            type: 'image/jpeg',
            lastModified: Date.now(),
          });
          resolve(archivoOptimizado);
        },
        'image/jpeg',
        0.82
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(archivo);
    };

    img.src = objectUrl;
  });
}

// --- AUTENTICACIÓN ---
export async function registrarUsuario(email, password, nombreCompleto) {
  verificarConexion();
  const correoLimpio = email.trim().toLowerCase();

  const { data, error } = await supabase.auth.signUp({
    email: correoLimpio,
    password,
    options: {
      data: { nombre_completo: nombreCompleto.trim() },
      emailRedirectTo: APP_URL,
    },
  });

  if (error) throw new Error(traducirErrorAuth(error));

  if (data.user && data.session) {
    await supabase.from('perfiles').upsert({
      id: data.user.id,
      nombre_completo: nombreCompleto.trim(),
      correo: correoLimpio,
    });
  }

  return {
    user: data.user,
    requiereConfirmacionEmail: Boolean(data.user && !data.session),
  };
}

export async function iniciarSesion(email, password) {
  verificarConexion();
  const correoLimpio = email.trim().toLowerCase();

  const { data, error } = await supabase.auth.signInWithPassword({
    email: correoLimpio,
    password,
  });

  if (error) throw new Error(traducirErrorAuth(error));
  if (!data.user || !data.session) {
    throw new Error('No se pudo establecer una sesión verificada.');
  }

  await supabase.from('perfiles').upsert(
    {
      id: data.user.id,
      correo: data.user.email,
      nombre_completo: data.user.user_metadata?.nombre_completo || '',
    },
    { onConflict: 'id', ignoreDuplicates: true }
  );

  return data.user;
}

export async function solicitarRecuperacionContrasena(email) {
  verificarConexion();
  const correoLimpio = email.trim().toLowerCase();

  const { error } = await supabase.auth.resetPasswordForEmail(correoLimpio, {
    redirectTo: APP_URL,
  });

  if (error) throw new Error(traducirErrorAuth(error));
}

export async function actualizarContrasena(nuevaPassword) {
  verificarConexion();

  const { data, error } = await supabase.auth.updateUser({
    password: nuevaPassword,
  });

  if (error) throw new Error(traducirErrorAuth(error));
  return data.user;
}

export async function cerrarSesion() {
  if (!supabase) return;
  await supabase.auth.signOut();
}

// --- PERFIL ---
export async function obtenerPerfil(userId) {
  verificarConexion();
  const { data, error } = await supabase
    .from('perfiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function actualizarPerfil(userId, datosPerfil) {
  verificarConexion();
  const { data, error } = await supabase
    .from('perfiles')
    .upsert({
      id: userId,
      ...datosPerfil,
      actualizado_en: new Date().toISOString(),
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

// --- EVIDENCIAS Y ARCHIVOS ---
export async function subirArchivo(userId, archivo) {
  verificarConexion();
  const archivoFinal = await optimizarImagenAntesDeSubir(archivo);

  if (archivoFinal.size > MAX_FILE_SIZE) {
    throw new Error('El archivo supera el límite permitido de 5 MB.');
  }

  const partes = archivoFinal.name.split('.');
  const extension = partes.length > 1 ? partes.pop().toLowerCase() : 'bin';
  const ruta = `${userId}/${Date.now()}.${extension}`;

  const { error: uploadError } = await supabase.storage
    .from('constancias')
    .upload(ruta, archivoFinal);

  if (uploadError) throw uploadError;

  const { data } = supabase.storage.from('constancias').getPublicUrl(ruta);
  return data.publicUrl;
}

export async function obtenerTodasEvidencias(userId) {
  verificarConexion();
  const { data, error } = await supabase
    .from('evidencias')
    .select('*')
    .eq('usuario_id', userId)
    .order('creado_en', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function crearEvidencia(userId, evidencia, archivo = null) {
  verificarConexion();
  let archivo_url = '';
  if (archivo) {
    archivo_url = await subirArchivo(userId, archivo);
  }

  const {
    seccion,
    categoria,
    titulo = '',
    institucion = '',
    fecha_obtencion = '',
    horas,
    descripcion = '',
    tecnologias = '',
    enlace = '',
  } = evidencia;

  try {
    const { data, error } = await supabase
      .from('evidencias')
      .insert({
        usuario_id: userId,
        seccion,
        categoria,
        titulo: titulo.trim(),
        institucion: institucion.trim(),
        fecha_obtencion: fecha_obtencion.trim(),
        horas: Math.round(Number(horas || 0)),
        descripcion: descripcion.trim(),
        tecnologias: tecnologias.trim(),
        enlace: enlace.trim(),
        archivo_url,
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (err) {
    if (archivo_url) {
      await eliminarArchivoStorage(archivo_url).catch(() => {});
    }
    throw err;
  }
}

export async function actualizarEvidencia(
  userId,
  evidenciaId,
  evidencia,
  archivo = null,
  archivoUrlAnterior = ''
) {
  verificarConexion();
  let archivo_url = archivoUrlAnterior;
  let nuevoArchivoSubido = false;

  if (archivo) {
    archivo_url = await subirArchivo(userId, archivo);
    nuevoArchivoSubido = true;
  }

  const {
    categoria,
    titulo = '',
    institucion = '',
    fecha_obtencion = '',
    horas,
    descripcion = '',
    tecnologias = '',
    enlace = '',
  } = evidencia;

  try {
    const { data, error } = await supabase
      .from('evidencias')
      .update({
        categoria,
        titulo: titulo.trim(),
        institucion: institucion.trim(),
        fecha_obtencion: fecha_obtencion.trim(),
        horas: Math.round(Number(horas || 0)),
        descripcion: descripcion.trim(),
        tecnologias: tecnologias.trim(),
        enlace: enlace.trim(),
        archivo_url,
      })
      .eq('id', evidenciaId)
      .eq('usuario_id', userId)
      .select()
      .single();

    if (error) throw error;

    if (nuevoArchivoSubido && archivoUrlAnterior) {
      await eliminarArchivoStorage(archivoUrlAnterior).catch(() => {});
    }

    return data;
  } catch (err) {
    if (nuevoArchivoSubido && archivo_url) {
      await eliminarArchivoStorage(archivo_url).catch(() => {});
    }
    throw err;
  }
}

export async function eliminarEvidencia(userId, evidenciaId, archivoUrl = '') {
  verificarConexion();

  const { error } = await supabase
    .from('evidencias')
    .delete()
    .eq('id', evidenciaId)
    .eq('usuario_id', userId);

  if (error) throw error;

  await eliminarArchivoStorage(archivoUrl).catch(() => {});
}