import { fecha } from './registro.ts'
import { mesAnio } from './textos.ts'

/** Última vez que se abrió cada enlace y se comparó el texto con lo que dice la fuente. */
export const revisionAtaques = '2026-12-23'

export interface Ataque {
  /** Primer día del ataque o, si ninguna fuente lo precisa, solo el mes, como «2022-09». */
  fecha: string
  entidad: string
  /** Qué consiguió, en pocas palabras. */
  efecto: string
  /** La versión de la entidad, sin añadir nada que no esté en las fuentes o en la ficha. */
  texto: string
  fuentes: [string, string][]
  /** Su ficha en el registro, si hubo o pudo haber datos personales expuestos. */
  ficha?: string
}

/** Escribe el día del ataque. Si solo se sabe el mes, no inventa el día. */
export const cuando = (iso: string) => (iso.length === 7 ? mesAnio.format(new Date(iso)) : fecha(iso))

/** Entidad, efecto en minúscula y fecha del último ataque de una entidad que no tiene ninguna ficha. */
export type SinFicha = [entidad: string, efecto: string, cuando: string]

/** Para responder a quien busca en el registro una entidad atacada, como la SAT, que no tiene ficha. */
export function atacadasSinFicha(): SinFicha[] {
  const todos = [...ataques, ...sinDocumento].sort((a, b) => (a.fecha < b.fecha ? 1 : -1))
  const conFicha = new Set(todos.filter(({ ficha }) => ficha).map(({ entidad }) => entidad))
  // «Varias páginas del Gobierno» no es una entidad que se pueda buscar.
  const buscables = todos.filter(
    ({ entidad }) => !conFicha.has(entidad) && !entidad.startsWith('Varias '),
  )
  return buscables
    .filter(({ entidad }, i) => buscables.findIndex((a) => a.entidad === entidad) === i)
    .map(({ entidad, efecto, fecha }) => [
      entidad,
      efecto[0].toLowerCase() + efecto.slice(1),
      cuando(fecha),
    ])
}

const agn = 'https://agn.gt/'
const dca = 'https://dca.gob.gt/noticias-guatemala-diario-centro-america/'
const corte = 'https://cc.gob.gt/wp-content/uploads/2026/08/'

/** Los que la entidad reconoció y tienen una fuente oficial en línea, del más reciente al más antiguo. */
export const ataques: Ataque[] = [
  {
    fecha: '2026-08-31',
    entidad: 'Instituto de Cancerología (Incan)',
    efecto: 'Radioterapia interrumpida',
    texto:
      'El ataque interrumpió la planificación, la simulación y el tratamiento de radioterapia. A los pacientes urgentes se les atendió con otra planificación. El servicio se recuperó el 11 de septiembre.',
    fuentes: [
      ['Diario de Centro América · Recuperación', dca + 'incan-restablecio-atencion-oncologica/'],
    ],
    ficha: 'incan-2026-09-01',
  },
  {
    fecha: '2026-08-10',
    entidad: 'Corte de Constitucionalidad (CC)',
    efecto: 'Sistemas fuera de servicio',
    texto:
      'El ataque dejó sin servicio el sistema de expedientes y el casillero electrónico. La Corte dijo que sus copias de respaldo estaban íntegras. Suspendió los plazos desde ese día y los reanudó el 22 de agosto.',
    fuentes: [
      ['Corte de Constitucionalidad · Comunicado del ataque (PDF)', corte + 'COM-16-2026.pdf'],
      ['Corte de Constitucionalidad · Suspensión de plazos (PDF)', corte + 'COM-17-2026.pdf'],
      ['Corte de Constitucionalidad · Reanudación de plazos (PDF)', corte + 'Comunicado-18-2026N.pdf'],
      ['Diario de Centro América · Palabras de su presidenta', dca + 'cc-denuncia-ataque-informatico/'],
    ],
    ficha: 'cc-2026-08-11',
  },
  {
    fecha: '2026-04-26',
    entidad: 'Ministerio de Trabajo (Mintrab)',
    efecto: 'Portal de empleo fuera de servicio',
    texto:
      'El ataque entró en el portal Tu Empleo por una conexión antigua (API). El ministerio retiró el portal, corrigió la falla y dijo que lo restableció al día siguiente. Por los problemas que siguieron en otras páginas, suspendió durante 30 días hábiles los plazos de varios trámites.',
    fuentes: [
      [
        'AGN · Respuesta del ministerio',
        agn + 'mintrab-confirma-mitigacion-de-vulnerabilidad-de-sus-sistemas-informaticos/',
      ],
      [
        'AGN · Trámites con el plazo ampliado',
        agn + 'mintrab-no-contara-30-dias-habiles-en-los-plazos-para-tramites-tras-ciberataque/',
      ],
    ],
    ficha: 'mintrab-2026-04-26',
  },
  {
    fecha: '2026-04-07',
    entidad: 'Dirección General de Control de Armas y Municiones (Digecam)',
    efecto: 'Datos extraídos de su portal',
    texto:
      'El ataque duró unas 13 horas, saturó el portal y extrajo datos de unos 18,000 usuarios. La institución lo denunció, ofreció reponer las licencias sin costo y dijo que su red interna no se vio afectada.',
    fuentes: [
      ['AGN · Confirmación y denuncia', agn + 'mindef-interpone-denuncia-por-ciberataque-a-digecam/'],
      [
        'Diario de Centro América · Reposición de licencias',
        dca + 'digecam-anuncia-sustitucion-gratuita-de-licencias-tras-incidente-informatico/',
      ],
      [
        'Diario de Centro América · Alcance del ataque',
        dca + 'digecam-identifica-a-autor-de-ciberataque/',
      ],
    ],
    ficha: 'digecam-2026-04-10',
  },
  {
    fecha: '2026-03-09',
    entidad: 'Laboratorio Nacional de Salud',
    efecto: 'Archivos internos cifrados',
    texto:
      'El ataque cifró archivos internos de algunos equipos. El Ministerio de Salud los recuperó con sus copias de respaldo y dijo que no encontró evidencia de acceso a datos de pacientes. La página web del laboratorio quedó en revisión antes de volver a funcionar.',
    fuentes: [
      [
        'Ministerio de Salud en X · Comunicado',
        'https://x.com/MinSaludGuate/status/2044221520063365252',
      ],
      [
        'AGN · Respuesta del ministerio',
        agn +
          'ministerio-de-salud-contiene-incidente-de-seguridad-informatica-el-cual-no-evidencio-vulneracion-de-datos-sensibles-de-pacientes/',
      ],
    ],
    ficha: 'lns-2026-04-13',
  },
  {
    fecha: '2024-08',
    entidad: 'Ministerio de Educación (Mineduc)',
    efecto: 'Red institucional afectada',
    texto:
      'El ministerio informó el 30 de agosto de un ataque ocurrido la semana anterior. Lo denunció, dijo que los datos de los estudiantes estaban resguardados y tomó medidas para no detener los programas de apoyo ni el pago de salarios.',
    fuentes: [
      [
        'Ministerio de Educación en X · Comunicado',
        'https://x.com/MineducGT/status/1829636313059819856',
      ],
      [
        'AGN · Denuncia del ministerio',
        agn + 'mineduc-denuncia-ciberataque-a-sus-sistemas-informaticos/',
      ],
    ],
    ficha: 'mineduc-2024-08-30',
  },
  {
    fecha: '2024-05-10',
    entidad: 'Organismo Judicial (OJ)',
    efecto: 'Servicios digitales suspendidos',
    texto:
      'Su sistema de seguridad detectó un «evento inusual» y suspendió los servicios digitales. Ese mismo 10 de mayo informó que ya funcionaban. El día 13, su presidente pidió investigar quién atentaba contra el sistema informático.',
    fuentes: [
      ['Organismo Judicial en X · Comunicado', 'https://x.com/OJGuatemala/status/1789040506741174715'],
      [
        'Organismo Judicial en X · Mensaje de su presidente',
        'https://x.com/OJGuatemala/status/1790057884966879253',
      ],
      [
        'AGN · Restablecimiento de los servicios',
        agn + 'oj-restablece-servicios-informaticos-tras-suspension-temporal/',
      ],
    ],
  },
  {
    fecha: '2024-01-25',
    entidad: 'Claro',
    efecto: 'Equipos aislados y sistemas apagados',
    texto:
      'La empresa detectó un programa de secuestro (ransomware) en algunos equipos. Los aisló, apagó otros sistemas por precaución y siguió operando por medios alternos mientras los restauraba.',
    fuentes: [
      ['Claro Guatemala en X · Comunicado', 'https://x.com/claroguatemala/status/1753456016283320714'],
    ],
    ficha: 'claro-2024-02-02',
  },
  {
    fecha: '2023-11-26',
    entidad: 'Ministerio de Finanzas Públicas (Minfin)',
    efecto: 'Guatecompras y Sicoin fuera de servicio',
    texto:
      'Un ataque el domingo 26 de noviembre por la noche y otro el miércoles siguiente dejaron sin servicio los sistemas con los que el Estado compra y lleva sus cuentas. Volvieron la noche del 6 de diciembre. El ministro dijo que el segundo dañó Guatecompras y que había copias de respaldo. Pidió a la Contraloría una auditoría especial de los datos restaurados.',
    fuentes: [
      [
        'AGN · Explicación de los dos ataques',
        agn +
          'ministro-de-finanzas-aclara-que-unidades-ejecutoras-deben-realizar-registro-de-adquisiciones-al-restablecerse-guatecompras/',
      ],
      [
        'AGN · Restablecimiento y auditoría',
        agn + 'minfin-restablece-el-siaf-y-garantiza-operaciones-financieras/',
      ],
      [
        'Diario de Centro América · Sistemas reactivados',
        dca + 'minfin-restablece-portales-que-fiscalizan-el-gasto-2/',
      ],
    ],
    ficha: 'minfin-2023-11-27',
  },
  {
    fecha: '2023-10-04',
    entidad: 'Ministerio Público (MP)',
    efecto: 'Página web alterada',
    texto:
      'El Ministerio Público informó que su página web había sido hackeada. Aparecieron dos publicaciones que no eran suyas y abrió una investigación.',
    fuentes: [
      ['Ministerio Público en X · Aviso', 'https://x.com/MPguatemala/status/1709573015216742632'],
    ],
  },
  {
    fecha: '2022-09',
    entidad: 'Ministerio de Relaciones Exteriores (Minex)',
    efecto: 'Intrusión en sus plataformas',
    texto:
      'La Cancillería identificó el ataque en septiembre y lo reconoció en octubre. En 2025, la Embajada de Estados Unidos lo atribuyó a grupos de espionaje con sede en China. El ministerio aclaró que se trataba de este mismo caso.',
    fuentes: [
      [
        'AGN · Aclaración del ministerio en 2025',
        agn + 'minex-afirma-que-el-ataque-cibernetico-ocurrio-en-2022/',
      ],
    ],
    ficha: 'minex-2022-10-05',
  },
  {
    fecha: '2021-12-13',
    entidad: 'Superintendencia de Administración Tributaria (SAT)',
    efecto: 'Servicios en línea saturados',
    texto:
      'Los ataques saturaron su conexión a internet y sus servicios en línea fallaron. La SAT dio un día más para una declaración del IVA y activó un procedimiento alterno en las aduanas. Dijo que la factura electrónica se mantuvo estable.',
    fuentes: [
      ['Diario de Centro América · Denuncia de la SAT', dca + 'sistema-de-la-sat-sufre-ataques/'],
      ['AGN · Explicación de la SAT', agn + 'servicios-en-linea-de-la-sat-funcionan-con-normalidad/'],
    ],
  },
  {
    fecha: '2017-07',
    entidad: 'Superintendencia de Administración Tributaria (SAT)',
    efecto: 'Servicios en línea atacados',
    texto:
      'Sufrió ataques continuos a la conexión de sus páginas y servicios electrónicos. Los denunció el 27 de julio, contrató de urgencia dos servicios de seguridad y dijo que la información de los contribuyentes no estuvo en riesgo.',
    fuentes: [
      [
        'Diario de Centro América · Denuncia de la SAT',
        dca + 'sat-amplia-denuncia-por-ataques-ciberneticos/',
      ],
    ],
  },
]

/** Los que la entidad reconoció, pero solo constan en la prensa. Si aparece el documento, pásalo a la otra lista. */
export const sinDocumento: Ataque[] = [
  {
    fecha: '2026-04-27',
    entidad: 'Universidad de San Carlos (USAC)',
    efecto: 'Sistema financiero atacado',
    texto:
      'La universidad confirmó un ataque que entró por el módulo de reportes, que es público. Dijo que sus sistemas y bases de datos no fueron alterados.',
    fuentes: [
      [
        'Emisoras Unidas · Confirmación de la universidad',
        'https://emisorasunidas.com/nacional/2026/04/27/usac-confirma-ataque-cibernetico/',
      ],
    ],
    ficha: 'usac-2026-04-27',
  },
  {
    fecha: '2023-10-14',
    entidad: 'Varias páginas del Gobierno',
    efecto: 'Páginas fuera de servicio',
    texto:
      'Fallaron, entre otras, las de la Secretaría General de la Presidencia, el Organismo Judicial y el Ministerio de Agricultura. La Presidencia lo trató como un asunto de seguridad nacional.',
    fuentes: [
      [
        'El Financiero · Páginas afectadas y respuesta de la Presidencia',
        'https://www.elfinanciero.com.mx/mundo/2023/10/14/protestas-en-guatemala-hackers-atacan-paginas-del-gobierno-en-apoyo-a-manifestantes/',
      ],
    ],
  },
  {
    fecha: '2021-09-30',
    entidad: 'Corte de Constitucionalidad (CC)',
    efecto: 'Página web saturada',
    texto:
      'Su página web recibió unos 2.6 millones de peticiones por minuto en un primer intento y 6.7 millones en un segundo, enviadas para hacerla colapsar. La Corte lo denunció al día siguiente en el Ministerio Público.',
    fuentes: [
      [
        'La Hora · Comunicado de la Corte',
        'https://lahora.gt/nacionales/sara/2021/10/01/la-cc-reporta-ataque-igual-al-que-sufrio-la-hora-el-dia-que-removieron-a-sandoval/',
      ],
    ],
  },
  {
    fecha: '2017-02-12',
    entidad: 'Congreso de la República',
    efecto: 'Página web intervenida',
    texto:
      'Los ataques a su página web empezaron un domingo. Dos días después, cuando los denunció en el Ministerio Público, aún no había podido restablecerla.',
    fuentes: [
      [
        'La Hora · Denuncia del Congreso',
        'https://lahora.gt/nacionales/wpcomvip/2017/02/14/congreso-denuncia-hackeo-pagina-web/',
      ],
    ],
  },
  {
    fecha: '2015-08-07',
    entidad: 'Tribunal Supremo Electoral (TSE)',
    efecto: 'Portal fuera de servicio',
    texto:
      'Su director de informática dijo que recibían ataques de saturación desde el viernes 7 de agosto. El martes 11, el portal dejó de funcionar. El tribunal dijo que los datos electorales estaban resguardados.',
    fuentes: [
      [
        'Prensa Libre · Inicio de los ataques',
        'https://www.prensalibre.com/guatemala/comunitario/anonymous-advierte-de-ataque-al-tse-sino-suspende-a-lider/',
      ],
      [
        'Prensa Libre · Explicación del director de informática',
        'https://www.prensalibre.com/guatemala/decision-libre-2015/anonymus-hace-publica-base-de-datos-del-tse/',
      ],
    ],
  },
]
