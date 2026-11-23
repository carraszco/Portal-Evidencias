import { ChevronLeft, Printer, Mail, Phone, MapPin, Link2 } from 'lucide-react';

export default function VistaPreviaCV({ perfil, evidencias = [], onBack }) {
  const porSeccion = (sec) => evidencias.filter((e) => e.seccion === sec);

  const academica = porSeccion('academica');
  const laboral = porSeccion('laboral');
  const proyectos = porSeccion('proyectos');
  const extraordinaria = porSeccion('extraordinaria');
  const habilidades = porSeccion('habilidades');

  const totalHoras = extraordinaria.reduce((acc, item) => acc + Number(item.horas || 0), 0);

  return (
    <div className="flex-1 flex flex-col bg-white overflow-y-auto">
      {/* Barra superior (oculta al imprimir) */}
      <div className="no-print sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-slate-100 px-5 py-3.5 flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Volver</span>
        </button>

        <button
          type="button"
          onClick={() => window.print()}
          className="px-3.5 py-2 bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 shadow-2xs cursor-pointer"
        >
          <Printer className="w-3.5 h-3.5" />
          <span>Imprimir / PDF</span>
        </button>
      </div>

      {/* Documento CV */}
      <div className="p-6 space-y-5 text-slate-800">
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
                  href={perfil.github}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 hover:underline"
                >
                  <Link2 className="w-3 h-3" />
                  <span>{perfil.github.replace(/^https?:\/\//, '')}</span>
                </a>
              )}
              {perfil?.linkedin && (
                <a
                  href={perfil.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 hover:underline"
                >
                  <Link2 className="w-3 h-3" />
                  <span>{perfil.linkedin.replace(/^https?:\/\//, '')}</span>
                </a>
              )}
            </div>
          )}
        </header>

        {/* Perfil Profesional */}
        {perfil?.resumen && (
          <section>
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1 mb-2">
              Perfil Profesional
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">{perfil.resumen}</p>
          </section>
        )}

        {/* Formación Académica */}
        {academica.length > 0 && (
          <section>
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1 mb-2.5">
              Formación Académica
            </h2>
            <div className="space-y-2.5">
              {academica.map((item) => (
                <div key={item.id}>
                  <div className="flex justify-between items-baseline gap-2">
                    <h3 className="text-xs font-bold text-slate-900">{item.titulo}</h3>
                    <span className="text-[10px] text-slate-500 shrink-0">{item.fecha_obtencion}</span>
                  </div>
                  <p className="text-[11px] text-slate-600">
                    {item.institucion}
                    {item.horas > 0 ? ` • Promedio: ${item.horas}` : ''}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Experiencia Laboral */}
        {laboral.length > 0 && (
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
                    {item.institucion} ({item.categoria})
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
        {proyectos.length > 0 && (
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
        {extraordinaria.length > 0 && (
          <section>
            <div className="flex items-center justify-between border-b border-slate-200 pb-1 mb-2.5">
              <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-900">
                Cursos y Certificaciones
              </h2>
              <span className="text-[10px] font-semibold text-slate-500">
                {totalHoras} hrs acumuladas
              </span>
            </div>
            <div className="space-y-2">
              {extraordinaria.map((item) => (
                <div key={item.id} className="flex justify-between items-baseline gap-2">
                  <div>
                    <p className="text-xs font-semibold text-slate-900">{item.titulo}</p>
                    <p className="text-[10px] text-slate-500">
                      {item.institucion} • {item.categoria}
                    </p>
                  </div>
                  <span className="text-[10px] text-slate-500 shrink-0">
                    {item.fecha_obtencion} ({item.horas}h)
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Habilidades */}
        {habilidades.length > 0 && (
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
                  {h.titulo} ({h.institucion})
                </span>
              ))}
            </div>
          </section>
        )}

        {/* Organizaciones */}
        {perfil?.organizaciones?.length > 0 && (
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