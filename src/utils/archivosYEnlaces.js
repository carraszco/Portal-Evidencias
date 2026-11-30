import { Capacitor } from '@capacitor/core';
import { Browser } from '@capacitor/browser';

const MAX_FILE_SIZE = 5 * 1024 * 1024;

export function normalizarUrlExterna(url = '') {
  const limpia = url.trim();
  if (!limpia) return '';
  return /^https?:\/\//i.test(limpia) ? limpia : `https://${limpia}`;
}

export async function abrirUrlExterna(url) {
  const destino = normalizarUrlExterna(url);
  if (!destino) return;

  if (Capacitor.isNativePlatform()) {
    await Browser.open({ url: destino });
  } else {
    window.open(destino, '_blank', 'noopener,noreferrer');
  }
}

export function validarArchivoAdjunto(archivo) {
  if (!archivo) return '';
  if (archivo.size > MAX_FILE_SIZE) {
    return 'El archivo supera el límite permitido de 5 MB.';
  }
  return '';
}