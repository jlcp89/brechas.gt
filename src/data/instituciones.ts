import { normalizar } from './busqueda.ts'

/** Una entidad que el sistema sabe reconocer en un titular o por su dominio. */
export interface Institucion {
  /** El del registro, si tiene ficha. */
  id: string
  nombre: string
  /** Los nombres que le da la prensa, en minúsculas y sin tildes, separados por «|». */
  alias: string
  /** Del Estado o de lo que depende de él. */
  publica: boolean
  /** Un nombre que solo vale delante de un verbo: «Salud confirma…», pero no «datos de salud». */
  sujeto?: string
  dominio?: string
  /** Suele salir en las noticias porque investiga o responde, no porque la hayan atacado. */
  interviene?: true
}

type Fila = [
  id: string,
  nombre: string,
  alias: string,
  dominio?: string,
  extra?: Pick<Institucion, 'sujeto' | 'interviene'>,
]
const interviene = true as const

// Con ficha en el registro, el id es el suyo. Al añadir una, comprueba si es del Estado: la página lo dice.
// prettier-ignore
const publicas: Fila[] = [
  ['cc', 'Corte de Constitucionalidad', 'corte de constitucionalidad|cc', 'cc.gob.gt'],
  ['defensa', 'Ministerio de la Defensa', 'ministerio de la defensa|ministerio de la defensa nacional|mindef|ejercito', 'mindef.mil.gt', { interviene }],
  ['digecam', 'Digecam', 'digecam', 'digecam.mil.gt'],
  ['embajadamexico', 'Embajada de México', 'embajada de mexico'],
  ['lns', 'Laboratorio Nacional de Salud', 'laboratorio nacional|laboratorio nacional de salud|lns', 'lns.gob.gt'],
  ['mineduc', 'Ministerio de Educación', 'mineduc|ministerio de educacion', 'mineduc.gob.gt', { sujeto: 'educacion' }],
  ['minex', 'Ministerio de Relaciones Exteriores', 'minex|ministerio de relaciones exteriores|cancilleria', 'minex.gob.gt'],
  ['minfin', 'Ministerio de Finanzas Públicas', 'minfin|ministerio de finanzas|ministerio de finanzas publicas|guatecompras|sicoin|rgae|registro general de adquisiciones', 'minfin.gob.gt', { sujeto: 'finanzas' }],
  ['mintrab', 'Ministerio de Trabajo', 'mintrab|ministerio de trabajo|ministerio de trabajo y prevision social|portal tu empleo|plataforma tu empleo|tuempleo', 'mintrabajo.gob.gt'],
  ['usac', 'Universidad de San Carlos', 'usac|universidad de san carlos', 'usac.edu.gt'],
  ['banguat', 'Banco de Guatemala', 'banguat|banco de guatemala', 'banguat.gob.gt'],
  ['cgc', 'Contraloría General de Cuentas', 'cgc|contraloria|contraloria general de cuentas', 'contraloria.gob.gt', { interviene }],
  ['civ', 'Ministerio de Comunicaciones', 'civ|micivi|ministerio de comunicaciones|ministerio de comunicaciones , infraestructura y vivienda', 'civ.gob.gt'],
  ['conap', 'Consejo Nacional de Áreas Protegidas', 'conap|consejo nacional de areas protegidas', 'conap.gob.gt'],
  ['congreso', 'Congreso de la República', 'congreso|congreso de la republica', 'congreso.gob.gt', { interviene }],
  ['covial', 'Covial', 'covial', 'covial.gob.gt'],
  ['conred', 'Conred', 'conred', 'conred.gob.gt', { interviene }],
  ['dgac', 'Dirección General de Aeronáutica Civil', 'dgac|aeronautica civil|direccion general de aeronautica civil|direccion de aeronautica civil', 'dgac.gob.gt'],
  ['diaco', 'Diaco', 'diaco', 'diaco.gob.gt', { interviene }],
  ['renap', 'Registro Nacional de las Personas (Renap)', 'renap|registro nacional de las personas', 'renap.gob.gt'],
  ['idpp', 'Instituto de la Defensa Pública Penal', 'idpp|defensa publica penal|instituto de la defensa publica penal', 'idpp.gob.gt'],
  ['igm', 'Instituto Guatemalteco de Migración', 'igm|instituto guatemalteco de migracion', 'igm.gob.gt', { sujeto: 'migracion' }],
  ['igss', 'Instituto Guatemalteco de Seguridad Social (IGSS)', 'igss|instituto guatemalteco de seguridad social', 'igssgt.org'],
  ['inacif', 'Instituto Nacional de Ciencias Forenses (Inacif)', 'inacif|instituto nacional de ciencias forenses', 'inacif.gob.gt', { interviene }],
  ['inab', 'Instituto Nacional de Bosques', 'inab|instituto nacional de bosques', 'inab.gob.gt'],
  ['inde', 'Instituto Nacional de Electrificación (INDE)', 'inde|instituto nacional de electrificacion', 'inde.gob.gt'],
  ['ine', 'Instituto Nacional de Estadística (INE)', 'ine|instituto nacional de estadistica', 'ine.gob.gt'],
  ['inguat', 'Inguat', 'inguat', 'inguat.gob.gt'],
  ['intecap', 'Intecap', 'intecap', 'intecap.edu.gt'],
  ['maga', 'Ministerio de Agricultura', 'ministerio de agricultura|ministerio de agricultura , ganaderia y alimentacion', 'maga.gob.gt'],
  ['marn', 'Ministerio de Ambiente', 'marn|ministerio de ambiente|ministerio de ambiente y recursos naturales', 'marn.gob.gt'],
  ['mcd', 'Ministerio de Cultura y Deportes', 'ministerio de cultura|ministerio de cultura y deportes', 'mcd.gob.gt'],
  ['mem', 'Ministerio de Energía y Minas', 'mem|ministerio de energia y minas', 'mem.gob.gt'],
  ['mides', 'Ministerio de Desarrollo Social', 'mides|ministerio de desarrollo social', 'mides.gob.gt'],
  ['mineco', 'Ministerio de Economía', 'mineco|ministerio de economia', 'mineco.gob.gt'],
  ['mingob', 'Ministerio de Gobernación', 'mingob|ministerio de gobernacion', 'mingob.gob.gt', { interviene }],
  ['mp', 'Ministerio Público', 'mp|ministerio publico', 'mp.gob.gt', { interviene }],
  ['mspas', 'Ministerio de Salud', 'mspas|ministerio de salud|ministerio de salud publica|ministerio de salud publica y asistencia social', 'mspas.gob.gt', { sujeto: 'salud' }],
  ['mixco', 'Municipalidad de Mixco', 'municipalidad de mixco', 'munimixco.gob.gt'],
  ['muniguate', 'Municipalidad de Guatemala', 'municipalidad de guatemala|muniguate|comuna capitalina', 'muniguate.com'],
  ['emetra', 'Emetra', 'emetra'],
  ['empagua', 'Empagua', 'empagua'],
  ['oj', 'Organismo Judicial', 'oj|organismo judicial|corte suprema de justicia|csj', 'oj.gob.gt'],
  ['onsec', 'Oficina Nacional de Servicio Civil', 'onsec|oficina nacional de servicio civil', 'onsec.gob.gt'],
  ['pdh', 'Procuraduría de los Derechos Humanos', 'pdh|procuraduria de derechos humanos|procuraduria de los derechos humanos', 'pdh.org.gt', { interviene }],
  ['pgn', 'Procuraduría General de la Nación (PGN)', 'pgn|procuraduria general de la nacion', 'pgn.gob.gt', { interviene }],
  ['pnc', 'Policía Nacional Civil', 'pnc|policia nacional civil', 'pnc.gob.gt', { interviene }],
  ['portuaria', 'Empresa Portuaria Quetzal', 'empresa portuaria quetzal|puerto quetzal', 'puerto-quetzal.com'],
  ['presidencia', 'Presidencia de la República', 'presidencia|presidencia de la republica', 'presidencia.gob.gt', { interviene }],
  ['provial', 'Provial', 'provial', 'provial.gob.gt'],
  ['registromercantil', 'Registro Mercantil', 'registro mercantil', 'registromercantil.gob.gt'],
  ['rgp', 'Registro General de la Propiedad', 'registro de la propiedad|registro general de la propiedad', 'rgp.org.gt'],
  ['sat', 'Superintendencia de Administración Tributaria (SAT)', 'sat|superintendencia de administracion tributaria', 'sat.gob.gt'],
  ['segeplan', 'Segeplan', 'segeplan', 'segeplan.gob.gt'],
  ['senacyt', 'Senacyt', 'senacyt', 'senacyt.gob.gt', { interviene }],
  ['sib', 'Superintendencia de Bancos', 'superintendencia de bancos|sib', 'sib.gob.gt', { interviene }],
  ['sit', 'Superintendencia de Telecomunicaciones (SIT)', 'sit|superintendencia de telecomunicaciones', 'sit.gob.gt', { interviene }],
  ['tse', 'Tribunal Supremo Electoral (TSE)', 'tse|tribunal supremo electoral', 'tse.org.gt'],
  ['villanueva', 'Municipalidad de Villa Nueva', 'municipalidad de villa nueva', 'villanueva.gob.gt'],
  ['xela', 'Municipalidad de Quetzaltenango', 'municipalidad de quetzaltenango|municipalidad de xela'],
  ['roosevelt', 'Hospital Roosevelt', 'hospital roosevelt', 'hospitalroosevelt.gob.gt'],
  ['sanjuandedios', 'Hospital General San Juan de Dios', 'hospital general san juan de dios|hospital san juan de dios', 'hospitalsanjuandedios.gob.gt'],
  ['chn', 'Crédito Hipotecario Nacional', 'chn|credito hipotecario nacional', 'chn.com.gt'],
]
// prettier-ignore
const privadas: Fila[] = [
  ['cemaco', 'Cemaco', 'cemaco', 'cemaco.com'],
  ['claro', 'Claro', 'claro|claro guatemala', 'claro.com.gt'],
  ['incan', 'Instituto de Cancerología', 'incan|instituto de cancerologia|instituto nacional de cancerologia|liga contra el cancer|liga nacional contra el cancer', 'ligacancerguate.org'],
  ['kingo', 'Kingo', 'kingo', 'kingoenergy.com'],
  ['landivar', 'Universidad Rafael Landívar', 'landivar|rafael landivar|universidad landivar|universidad rafael landivar', 'url.edu.gt', { sujeto: 'url' }],
  ['pronico', 'CGN-Pronico', 'pronico|cgn-pronico|mina fenix'],
  ['eegsa', 'Empresa Eléctrica de Guatemala (EEGSA)', 'eegsa|empresa electrica de guatemala', 'eegsa.com'],
  ['energuate', 'Energuate', 'energuate', 'energuate.com'],
  ['galileo', 'Universidad Galileo', 'universidad galileo', 'galileo.edu'],
  ['marianogalvez', 'Universidad Mariano Gálvez', 'mariano galvez|universidad mariano galvez', 'umg.edu.gt'],
  ['tigo', 'Tigo', 'tigo', 'tigo.com.gt'],
  ['ufm', 'Universidad Francisco Marroquín', 'ufm|francisco marroquin|universidad francisco marroquin', 'ufm.edu'],
  ['uvg', 'Universidad del Valle de Guatemala', 'uvg|universidad del valle', 'uvg.edu.gt'],
  ['bac', 'BAC', 'bac|bac credomatic', 'baccredomatic.com'],
  ['bam', 'Banco Agromercantil (BAM)', 'banco agromercantil|bam', 'bam.com.gt'],
  ['banrural', 'Banrural', 'banrural|banco de desarrollo rural', 'banrural.com.gt'],
  ['bantrab', 'Bantrab', 'bantrab|banco de los trabajadores', 'bantrab.com.gt'],
  ['bi', 'Banco Industrial', 'banco industrial', 'corporacionbi.com'],
  ['gyt', 'Banco G&T Continental', 'g&t|gyt|g&t continental|banco g&t|banco g&t continental', 'gtc.com.gt'],
  ['interbanco', 'Banco Internacional (Interbanco)', 'interbanco', 'interbanco.com.gt'],
  ['promerica', 'Banco Promerica', 'promerica|banco promerica', 'bancopromerica.com.gt'],
  ['anfora', 'Anfora', 'anfora', 'anfora.com.gt'],
  ['campero', 'Pollo Campero', 'pollo campero', 'campero.com'],
  ['progreso', 'Cementos Progreso', 'cementos progreso', 'cempro.com'],
  ['unisuper', 'Unisuper (supermercados La Torre)', 'unisuper|supermercados la torre', 'supermercadoslatorre.com'],
  // Las que han nombrado los atacantes. El id es el que ya llevaba la dirección de su caso.
  ['aicsacorp-com', 'Corporación Aicsa', 'aicsa|corporacion aicsa', 'aicsacorp.com'],
  ['albavision-tv', 'Albavisión', 'albavision', 'albavision.tv'],
  ['bmw-guatemala', 'BMW Guatemala', 'bmw guatemala|bmw de guatemala', 'bmw.com.gt'],
  ['casamedica-com-gt', 'Casa Médica', 'casa medica', 'casamedica.com.gt'],
  ['decrolyamericano-edu-gt', 'Colegio Decroly Americano', 'decroly americano|colegio decroly americano', 'decrolyamericano.edu.gt'],
  ['ferretornillos-gt', 'Ferretornillos', 'ferretornillos', 'ferretornillos.gt'],
  ['granjazul-com', 'Granjazul', 'granjazul', 'granjazul.com'],
  ['liztex-guatemala', 'Liztex Guatemala', 'liztex', 'liztex.com'],
  ['transbras-com-gt', 'Transbras', 'transbras', 'transbras.com.gt'],
  ['truckslogic', 'Truckslogic', 'truckslogic', 'truckslogic.com'],
  ['vitatrac-com-gt', 'Vitatrac', 'vitatrac', 'vitatrac.com.gt'],
]

const formar = (filas: Fila[], publica: boolean) =>
  filas.map(([id, nombre, alias, dominio, extra]): Institucion => ({
    id,
    nombre,
    alias,
    publica,
    dominio,
    ...extra,
  }))
export const instituciones = [...formar(publicas, true), ...formar(privadas, false)]

const porId = new Map(instituciones.map((i) => [i.id, i]))
export const nombreDe = (id: string) => porId.get(id)?.nombre
/** Si no es una entidad conocida, solo un dominio del Estado dice de qué tipo es. */
export const esPublica = (id: string, dominio: string | null) =>
  porId.get(id)?.publica ?? (/\.(?:gob|mil)\.gt$/.test(dominio ?? '') || undefined)

/** El dominio sin «www.» ni ruta: «https://www.mineduc.gob.gt/portal» queda en «mineduc.gob.gt». */
export const soloDominio = (web: string) =>
  web
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .replace(/[/:?#].*$/, '')

/** La institución a la que pertenece un dominio, también si es uno de sus subdominios. */
export const porDominio = (web: string) => {
  const dominio = soloDominio(web)
  return instituciones.find(
    (i) => i.dominio && (dominio === i.dominio || dominio.endsWith('.' + i.dominio)),
  )?.id
}

const igual = (nombre: string) => normalizar(nombre.replace(/ \([^)]*\)$/, ''))
/** La institución que se llama así. La aclaración entre paréntesis no cuenta, ni tampoco las siglas solas. */
export const porNombre = (nombre: string) =>
  instituciones.find((i) => igual(i.nombre) === igual(nombre))?.id

/**
 * La institución que nombra un grupo de atacantes. Solo se le cree el dominio: «SAT», con otro dominio, es otra.
 * Si no da ninguno, vale la que se llama igual.
 */
export const deAnuncio = (nombre: string, dominio?: string | null) =>
  dominio ? porDominio(dominio) : (porDominio(nombre) ?? porNombre(nombre))
