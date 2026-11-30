import { useState } from 'react';
import {
  ChevronLeft,
  Download,
  Mail,
  Phone,
  MapPin,
  Link2,
  SlidersHorizontal,
  Check,
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

const normalizarUrlExterna = (url = '') => {
  const limpia = url.trim();
  if (!limpia) return '';
  return /^https?:\/\//i.test(limpia) ? limpia : `https://${limpia}`;
};

const obtenerPromedioAcademico = (item) => {
  if (item?.descripcion && String(item.descripcion).trim()) {
    return String(item.descripcion).trim();
  }
  if (Number(item?.horas) > 0) {
    return String(item.horas);
  }
  return '';
};

export default function VistaPreviaCV({ perfil, evidencias = [], onBack }) {
  const [generando, setGenerando] = useState(false);
  const [mostrarOpciones, setMostrarOpciones] = useState(false);
  const [seccionesActivas, setSeccionesActivas] = useState({
    resumen: true,
    academica: true,
    laboral: true,
    proyectos: true,
    extraordinaria: true,
    habilidades: true,
    organizaciones: true,
  });

  const porSeccion = (sec) => evidencias.filter((e) => e.seccion === sec);

  const academica = porSeccion('academica');
  const laboral = porSeccion('laboral');
  const proyectos = porSeccion('proyectos');
  const extraordinaria = porSeccion('extraordinaria');
  const habilidades = porSeccion('habilidades');

  const totalHoras = extraordinaria.reduce((acc, item) => acc + Number(item.horas || 0), 0);

  const opcionesSecciones = [
    { id: 'resumen', label: 'Perfil', disponible: Boolean(perfil?.resumen) },
    { id: 'academica', label: 'Formación', disponible: academica.length > 0 },
    { id: 'laboral', label: 'Experiencia', disponible: laboral.length > 0 },
    { id: 'proyectos', label: 'Proyectos', disponible: proyectos.length > 0 },
    { id: 'extraordinaria', label: 'Cursos', disponible: extraordinaria.length > 0 },
    { id: 'habilidades', label: 'Habilidades', disponible: habilidades.length > 0 },
    {
      id: 'organizaciones',
      label: 'Comunidades',
      disponible: Boolean(perfil?.organizaciones?.length > 0),
    },
  ].filter((op) => op.disponible);

  const alternarSeccion = (id) => {
    setSeccionesActivas((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const generarPDF = async () => {
    setGenerando(true);
    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'letter',
      });

      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 16;
      const contentWidth = pageWidth - margin * 2;
      let y = 18;

      const asegurarEspacio = (altoNecesario = 12) => {
        if (y + altoNecesario > pageHeight - 16) {
          doc.addPage();
          y = 18;
        }
      };

      const dibujarTituloSeccion = (titulo, extraDerecha = '') => {
        asegurarEspacio(14);
        y += 3;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9.5);
        doc.setTextColor(15, 23, 42);
        doc.text(titulo.toUpperCase(), margin, y);

        if (extraDerecha) {
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(8.5);
          doc.setTextColor(100, 116, 139);
          doc.text(extraDerecha, pageWidth - margin, y, { align: 'right' });
        }

        y += 1.8;
        doc.setDrawColor(203, 213, 225);
        doc.setLineWidth(0.3);
        doc.line(margin, y, pageWidth - margin, y);
        y += 4.5;
      };

      const dibujarEncabezadoItem = (titulo, textoDerecha = '', fontSize = 9.5) => {
        asegurarEspacio(12);
        let anchoReservadoDerecha = 0;

        if (textoDerecha) {
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(8.5);
          doc.setTextColor(100, 116, 139);
          doc.text(textoDerecha, pageWidth - margin, y, { align: 'right' });
          anchoReservadoDerecha = doc.getTextWidth(textoDerecha) + 6;
        }

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(fontSize);
        doc.setTextColor(15, 23, 42);
        const anchoDisponible = Math.max(contentWidth - anchoReservadoDerecha, 60);
        const lineasTitulo = doc.splitTextToSize(titulo || '', anchoDisponible);
        const lineHeight = fontSize * 0.43;

        lineasTitulo.forEach((linea) => {
          asegurarEspacio(lineHeight + 1);
          doc.text(linea, margin, y);
          y += lineHeight;
        });
      };

      const dibujarParrafo = (texto, fontSize = 9, color = [71, 85, 105], style = 'normal') => {
        if (!texto) return;
        doc.setFont('helvetica', style);
        doc.setFontSize(fontSize);
        doc.setTextColor(...color);
        const lineas = doc.splitTextToSize(String(texto), contentWidth);
        const lineHeight = fontSize * 0.43;

        lineas.forEach((linea) => {
          asegurarEspacio(lineHeight + 1);
          doc.text(linea, margin, y);
          y += lineHeight;
        });
      };

      // --- ENCABEZADO ---
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(17);
      doc.setTextColor(15, 23, 42);
      const nombreLineas = doc.splitTextToSize(
        perfil?.nombre_completo || 'Nombre Completo',
        contentWidth
      );
      nombreLineas.forEach((linea) => {
        doc.text(linea, margin, y);
        y += 6.5;
      });

      const datosContacto = [perfil?.correo, perfil?.telefono, perfil?.ubicacion].filter(Boolean);
      if (datosContacto.length > 0) {
        dibujarParrafo(datosContacto.join('  |  '), 8.8, [71, 85, 105]);
      }

      const enlaces = [perfil?.github, perfil?.linkedin]
        .filter(Boolean)
        .map((url) => url.replace(/^https?:\/\//i, ''));
      if (enlaces.length > 0) {
        dibujarParrafo(enlaces.join('  |  '), 8.5, [29, 78, 216]);
      }

      y += 1.5;
      doc.setDrawColor(15, 23, 42);
      doc.setLineWidth(0.6);
      doc.line(margin, y, pageWidth - margin, y);
      y += 4;

      // --- PERFIL PROFESIONAL ---
      if (seccionesActivas.resumen && perfil?.resumen) {
        dibujarTituloSeccion('Perfil Profesional');
        dibujarParrafo(perfil.resumen, 9, [51, 65, 85]);
        y += 1.5;
      }

      // --- FORMACIÓN ACADÉMICA ---
      if (seccionesActivas.academica && academica.length > 0) {
        dibujarTituloSeccion('Formación Académica');
        academica.forEach((item) => {
          dibujarEncabezadoItem(item.titulo, item.fecha_obtencion || '', 9.5);
          const promedioTexto = obtenerPromedioAcademico(item);
          const subtitulo = `${item.institucion || ''}${
            promedioTexto ? `  |  Promedio: ${promedioTexto}` : ''
          }`;
          dibujarParrafo(subtitulo, 8.8, [71, 85, 105]);
          y += 2;
        });
      }

      // --- EXPERIENCIA LABORAL ---
      if (seccionesActivas.laboral && laboral.length > 0) {
        dibujarTituloSeccion('Experiencia Laboral');
        laboral.forEach((item) => {
          dibujarEncabezadoItem(item.titulo, item.fecha_obtencion || '', 9.5);
          dibujarParrafo(
            `${item.institucion || ''}${item.categoria ? ` (${item.categoria})` : ''}`,
            8.8,
            [51, 65, 85],
            'bold'
          );
          if (item.descripcion) {
            dibujarParrafo(item.descripcion, 8.8, [71, 85, 105]);
          }
          y += 2.2;
        });
      }

      // --- PROYECTOS Y PRÁCTICAS ---
      if (seccionesActivas.proyectos && proyectos.length > 0) {
        dibujarTituloSeccion('Proyectos y Prácticas');
        proyectos.forEach((item) => {
          dibujarEncabezadoItem(item.titulo, item.fecha_obtencion || '', 9.5);
          if (item.tecnologias || item.institucion) {
            dibujarParrafo(item.tecnologias || item.institucion, 8.5, [29, 78, 216], 'bold');
          }
          if (item.descripcion) {
            dibujarParrafo(item.descripcion, 8.8, [71, 85, 105]);
          }
          y += 2.2;
        });
      }

      // --- CURSOS Y CERTIFICACIONES ---
      if (seccionesActivas.extraordinaria && extraordinaria.length > 0) {
        dibujarTituloSeccion(
          'Cursos y Certificaciones',
          totalHoras > 0 ? `${totalHoras} hrs acumuladas` : ''
        );
        extraordinaria.forEach((item) => {
          const horasTexto = Number(item.horas) > 0 ? ` (${item.horas}h)` : '';
          const derecha = `${item.fecha_obtencion || ''}${horasTexto}`.trim();
          dibujarEncabezadoItem(item.titulo, derecha, 9.2);

          dibujarParrafo(
            `${item.institucion || ''}${item.categoria ? `  |  ${item.categoria}` : ''}`,
            8.5,
            [100, 116, 139]
          );
          y += 1.8;
        });
      }

      // --- HABILIDADES ---
      if (seccionesActivas.habilidades && habilidades.length > 0) {
        dibujarTituloSeccion('Habilidades');
        const listaHabilidades = habilidades
          .map((h) => `${h.titulo}${h.institucion ? ` (${h.institucion})` : ''}`)
          .join('   |   ');
        dibujarParrafo(listaHabilidades, 8.8, [30, 41, 59]);
        y += 2;
      }

      // --- ORGANIZACIONES ---
      if (seccionesActivas.organizaciones && perfil?.organizaciones?.length > 0) {
        dibujarTituloSeccion('Comunidades y Organizaciones');
        dibujarParrafo(perfil.organizaciones.join('   |   '), 8.8, [71, 85, 105]);
      }

      const nombreBase =
        (perfil?.nombre_completo || 'Curriculum_Vitae')
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .trim()
          .replace(/[^a-zA-Z0-9_-]+/g, '_')
          .replace(/^_+|_+$/g, '') || 'Curriculum_Vitae';
      const nombreArchivo = `CV_${nombreBase}.pdf`;

      if (Capacitor.isNativePlatform()) {
        const base64Data = doc.output('datauristring').split(',')[1];
        const archivoGuardado = await Filesystem.writeFile({
          path: nombreArchivo,
          data: base64Data,
          directory: Directory.Cache,
        });

        await Share.share({
          title: 'Currículum Vitae',
          text: 'Currículum Vitae generado desde Portal de Evidencias',
          url: archivoGuardado.uri,
          dialogTitle: 'Abrir o guardar CV en PDF',
        });
      } else {
        doc.save(nombreArchivo);
      }
    } catch (err) {
      const msg = (err?.message || '').toLowerCase();
      if (!msg.includes('cancel')) {
        console.error('Error generando PDF:', err);
        alert('No se pudo generar el archivo PDF. Intenta de nuevo.');
      }
    } finally {
      setGenerando(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-white overflow-y-auto">
      {/* Barra superior */}
      <div className="no-print sticky top-0 z-20 bg-white border-b border-slate-100">
        <div className="px-4 py-3 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer shrink-0"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Volver</span>
          </button>

          <div className="flex items-center gap-2">
            {opcionesSecciones.length > 0 && (
              <button
                type="button"
                onClick={() => setMostrarOpciones((prev) => !prev)}
                className={`px-2.5 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
                  mostrarOpciones
                    ? 'bg-blue-50 text-blue-700 border-blue-500/30'
                    : 'bg-slate-50 text-slate-700 border-slate-200'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Secciones</span>
              </button>
            )}

            <button
              type="button"
              onClick={generarPDF}
              disabled={generando}
              className="px-3 py-2 bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 shadow-2xs cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{generando ? 'Generando...' : 'Exportar PDF'}</span>
            </button>
          </div>
        </div>

        {/* Selector desplegable de apartados */}
        {mostrarOpciones && opcionesSecciones.length > 0 && (
          <div className="px-4 pb-3 pt-1 border-t border-slate-100 bg-slate-50">
            <p className="text-[10px] font-semibold text-slate-500 mb-2">
              Elige qué apartados incluir en tu currículum:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {opcionesSecciones.map((op) => {
                const activo = seccionesActivas[op.id];
                return (
                  <button
                    key={op.id}
                    type="button"
                    onClick={() => alternarSeccion(op.id)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition cursor-pointer ${
                      activo
                        ? 'bg-blue-50 text-blue-700 border-blue-500/30'
                        : 'bg-white text-slate-500 border-slate-200 opacity-70'
                    }`}
                  >
                    {activo && <Check className="w-3 h-3 shrink-0" />}
                    <span>{op.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Vista previa en pantalla (siempre estilo hoja blanca) */}
      <div id="cv-imprimible" className="p-6 space-y-5 bg-white text-slate-800">
        {/* Encabezado */}
        <header className="border-b-2 border-slate-900 pb-4">
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">
            {perfil?.nombre_completo || 'Nombre Completo'}
          </h1>

          <div className="flex flex-wrap gap-x-3.5 gap-y-1 text-[11px] text-slate-600 mt-2">
            {perfil?.correo && (
              <span className="inline-flex items-center gap-1">
                <Mail className="w-3 h-3 text-slate-400" />
                {perfil.correo}
              </span>
            )}
            {perfil?.telefono && (
              <span className="inline-flex items-center gap-1">
                <Phone className="w-3 h-3 text-slate-400" />
                {perfil.telefono}
              </span>
            )}
            {perfil?.ubicacion && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3 h-3 text-slate-400" />
                {perfil.ubicacion}
              </span>
            )}
          </div>

          {(perfil?.github || perfil?.linkedin) && (
            <div className="flex flex-wrap gap-x-3.5 gap-y-1 text-[11px] text-blue-700 mt-1.5">
              {perfil?.github && (
                <a
                  href={normalizarUrlExterna(perfil.github)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 hover:underline"
                >
                  <Link2 className="w-3 h-3" />
                  <span>{perfil.github.replace(/^https?:\/\//i, '')}</span>
                </a>
              )}
              {perfil?.linkedin && (
                <a
                  href={normalizarUrlExterna(perfil.linkedin)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 hover:underline"
                >
                  <Link2 className="w-3 h-3" />
                  <span>{perfil.linkedin.replace(/^https?:\/\//i, '')}</span>
                </a>
              )}
            </div>
          )}
        </header>

        {/* Perfil Profesional */}
        {seccionesActivas.resumen && perfil?.resumen && (
          <section>
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1 mb-2">
              Perfil Profesional
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">{perfil.resumen}</p>
          </section>
        )}

        {/* Formación Académica */}
        {seccionesActivas.academica && academica.length > 0 && (
          <section>
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1 mb-2.5">
              Formación Académica
            </h2>
            <div className="space-y-2.5">
              {academica.map((item) => {
                const promedioTexto = obtenerPromedioAcademico(item);
                return (
                  <div key={item.id}>
                    <div className="flex justify-between items-baseline gap-2">
                      <h3 className="text-xs font-bold text-slate-900">{item.titulo}</h3>
                      <span className="text-[10px] text-slate-500 shrink-0">{item.fecha_obtencion}</span>
                    </div>
                    <p className="text-[11px] text-slate-600">
                      {item.institucion}
                      {promedioTexto ? ` • Promedio: ${promedioTexto}` : ''}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Experiencia Laboral */}
        {seccionesActivas.laboral && laboral.length > 0 && (
          <section>
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1 mb-2.5">
              Experiencia Laboral
            </h2>
            <div className="space-y-3">
              {laboral.map((item) => (
                <div key={item.id}>
                  <div className="flex justify-between items-baseline gap-2">
                    <h3 className="text-xs font-bold text-slate-900">{item.titulo}</h3>
                    <span className="text-[10px] text-slate-500 shrink-0">{item.fecha_obtencion}</span>
                  </div>
                  <p className="text-[11px] font-medium text-slate-600">
                    {item.institucion}
                    {item.categoria ? ` (${item.categoria})` : ''}
                  </p>
                  {item.descripcion && (
                    <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                      {item.descripcion}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Proyectos y Prácticas */}
        {seccionesActivas.proyectos && proyectos.length > 0 && (
          <section>
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1 mb-2.5">
              Proyectos y Prácticas
            </h2>
            <div className="space-y-3">
              {proyectos.map((item) => (
                <div key={item.id}>
                  <div className="flex justify-between items-baseline gap-2">
                    <h3 className="text-xs font-bold text-slate-900">{item.titulo}</h3>
                    <span className="text-[10px] text-slate-500 shrink-0">{item.fecha_obtencion}</span>
                  </div>
                  {(item.tecnologias || item.institucion) && (
                    <p className="text-[10px] font-semibold text-blue-700">
                      {item.tecnologias || item.institucion}
                    </p>
                  )}
                  {item.descripcion && (
                    <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
                      {item.descripcion}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Formación Extraordinaria */}
        {seccionesActivas.extraordinaria && extraordinaria.length > 0 && (
          <section>
            <div className="flex items-center justify-between border-b border-slate-200 pb-1 mb-2.5">
              <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-900">
                Cursos y Certificaciones
              </h2>
              {totalHoras > 0 && (
                <span className="text-[10px] font-semibold text-slate-500">
                  {totalHoras} hrs acumuladas
                </span>
              )}
            </div>
            <div className="space-y-2">
              {extraordinaria.map((item) => (
                <div key={item.id} className="flex justify-between items-baseline gap-2">
                  <div>
                    <p className="text-xs font-semibold text-slate-900">{item.titulo}</p>
                    <p className="text-[10px] text-slate-500">
                      {item.institucion}
                      {item.categoria ? ` • ${item.categoria}` : ''}
                    </p>
                  </div>
                  <span className="text-[10px] text-slate-500 shrink-0">
                    {item.fecha_obtencion}
                    {Number(item.horas) > 0 ? ` (${item.horas}h)` : ''}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Habilidades */}
        {seccionesActivas.habilidades && habilidades.length > 0 && (
          <section>
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1 mb-2">
              Habilidades
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {habilidades.map((h) => (
                <span
                  key={h.id}
                  className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-800 text-[11px] font-medium"
                >
                  {h.titulo}
                  {h.institucion ? ` (${h.institucion})` : ''}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* Organizaciones */}
        {seccionesActivas.organizaciones && perfil?.organizaciones?.length > 0 && (
          <section>
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1 mb-2">
              Comunidades y Organizaciones
            </h2>
            <p className="text-xs text-slate-600">{perfil.organizaciones.join(' • ')}</p>
          </section>
        )}
      </div>
    </div>
  );
}