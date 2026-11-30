import { useState, useEffect } from 'react';
import { Capacitor } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';

const CLAVE_TEMA = 'portal_evidencias_tema';

function obtenerTemaInicial() {
  try {
    const guardado = localStorage.getItem(CLAVE_TEMA);
    if (guardado === 'oscuro' || guardado === 'claro') {
      return guardado;
    }
  } catch {
    // Ignorar si localStorage no está disponible
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches
    ? 'oscuro'
    : 'claro';
}

async function sincronizarBarraEstado(esOscuro) {
  if (!Capacitor.isNativePlatform()) return;
  try {
    await StatusBar.setStyle({
      style: esOscuro ? Style.Dark : Style.Light,
    });
    await StatusBar.setBackgroundColor({
      color: esOscuro ? '#090D16' : '#FFFFFF',
    });
  } catch {
    // Ignorar en dispositivos que gestionan edge-to-edge automáticamente
  }
}

export function useTema() {
  const [tema, setTema] = useState(obtenerTemaInicial);

  useEffect(() => {
    const esOscuro = tema === 'oscuro';
    const root = document.documentElement;

    root.classList.toggle('dark', esOscuro);
    root.style.colorScheme = esOscuro ? 'dark' : 'light';

    try {
      localStorage.setItem(CLAVE_TEMA, tema);
    } catch {
      // Ignorar errores de almacenamiento
    }

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', esOscuro ? '#090D16' : '#FFFFFF');
    }

    sincronizarBarraEstado(esOscuro);
  }, [tema]);

  const alternarTema = () => {
    setTema((prev) => (prev === 'oscuro' ? 'claro' : 'oscuro'));
  };

  return { tema, setTema, alternarTema };
}