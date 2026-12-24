// El viaje: 13 escenas en orden. `alto` = pantallas de scroll que dura cada una. `fichas` = servicios que se señalan en ella,
// en el orden en que el astro los numera (uFoco). Independiente del idioma.
export const escenas = [
  { id: 'portal', alto: 1.2, lado: 'centro' },
  { id: 'horizonte', alto: 1.6, lado: 'centro' },
  { id: 'demanda', alto: 11.7, lado: 'centro' },
  { id: 'gigante', alto: 2, lado: 'derecha', pagina: 'operaciones', fichas: ['diagnostico-empresarial', 'auditoria-de-operaciones', 'rediseno-de-procesos', 'organizacion-del-equipo', 'gestion-de-recursos', 'procedimientos-de-trabajo', 'gestion-documental', 'formacion-y-soporte'] },
  { id: 'binaria', alto: 2, lado: 'izquierda', pagina: 'software', fichas: ['web-orientada-a-ventas', 'landing-page', 'software-a-medida', 'portales-y-aplicaciones', 'integraciones', 'automatizacion', 'agentes-y-asistentes-de-ia', 'ia-privada-y-local', 'infraestructura'] },
  { id: 'magnetar', alto: 2, lado: 'derecha', pagina: 'ciberseguridad', tambien: 'datos', fichas: ['revision-de-seguridad', 'identidad-y-accesos', 'proteccion-de-datos', 'preparacion-de-datos', 'paneles-de-control', 'analisis-de-negocio', 'prediccion-de-demanda', 'seguimiento-de-gestion'] },
  { id: 'galaxia', alto: 2, lado: 'izquierda', pagina: 'contabilidad', fichas: ['captura-de-facturas', 'llevanza-de-libros', 'conciliaciones', 'nominas', 'cobros-y-pagos', 'cierres-y-estados-financieros', 'costes-y-margenes', 'flujo-de-caja', 'apoyo-fiscal', 'direccion-financiera-externa'] },
  { id: 'nebulosa', alto: 2, lado: 'derecha', pagina: 'marca', fichas: ['estudio-de-mercado', 'analisis-de-competencia', 'posicionamiento', 'estrategia-de-precios', 'branding', 'diseno-y-redaccion', 'fotografia', 'videografia', 'recorridos-360', 'reconstruccion-3d'] },
  { id: 'regreso', alto: 2.5, lado: 'derecha', pagina: 'marketing', fichas: ['marketing-y-campanas', 'seo-y-presencia-local', 'seo-para-ia', 'redes-y-contenido', 'correo-y-comunicacion'] },
  { id: 'cometa', alto: 2, lado: 'izquierda', pagina: 'crm', fichas: ['conversion-y-ventas', 'implantacion-de-crm', 'atencion-al-cliente', 'reservas', 'fidelizacion-y-reputacion'] },
  { id: 'forja', alto: 2.2, lado: 'derecha' },
  { id: 'constelaciones', alto: 2.2, lado: 'centro' },
  { id: 'agujero', alto: 3, lado: 'centro' },
] as const;
export type EscenaId = (typeof escenas)[number]['id'];
