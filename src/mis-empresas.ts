// «Mis entidades»: cruza las que has marcado con el registro. La lista no sale del navegador.
// Los logos salen de una sola imagen con todos: pedirlos sueltos revelaría cuáles ha marcado cada persona.
import type { RegistroCliente } from 'virtual:registro-estatico'
import { cruzables } from './data/cruce'
import { guardarMias, leerMias } from './data/mias'
import { columnas, posicion, rutaMosaico } from './data/mosaico'
import { parecidos } from './data/parecidos'
import { fecha, riesgos } from './data/registro'

interface Caso {
  fecha: string
  riesgo: number
  resumen: string
  letras: string
}
interface Empresa {
  id: string
  nombre: string
  texto: string
  /** Posición de su logo en la imagen que los lleva todos. */
  logo: string
  casos: Caso[]
}

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T
const campo = $<HTMLInputElement>('empresa')
const estado = $('estado')
/** Un botón por entidad, siempre en el mismo sitio: al marcar una, las demás siguen a la vista. */
const botones = new Map(
  [...$('todas').querySelectorAll('button')].map((boton) => [boton.dataset.entidad!, boton]),
)
const limpiar = (s: string) =>
  s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/\s+/g, ' ').trim()

let empresas = new Map<string, Empresa>()

type Hijo = Node | string
function crear<K extends keyof HTMLElementTagNameMap>(
  etiqueta: K,
  propiedades: Partial<HTMLElementTagNameMap[K]> = {},
  ...hijos: Hijo[]
) {
  const elemento = Object.assign(document.createElement(etiqueta), propiedades)
  elemento.append(...hijos)
  return elemento
}
const enlace = (href: string, ...hijos: Hijo[]) => crear('a', { href }, ...hijos)
/** El logo es decorativo: el nombre va siempre al lado. */
function pintarLogo(
  { logo }: Empresa,
  hueco = crear('span', { className: 'logo-mia', ariaHidden: 'true' }),
) {
  hueco.style.backgroundImage = `url(${rutaMosaico}?v=${import.meta.env.BRECHAS_BUILD})`
  hueco.style.backgroundSize = columnas * 100 + '% auto'
  hueco.style.backgroundPosition = logo
  return hueco
}
const unir = new Intl.ListFormat('es', { type: 'conjunction' })

/** Nombres enlazados a su historial, separados con comas y una «y» final. */
const nombrar = (lista: Empresa[]) =>
  unir
    .formatToParts(lista.map((e) => e.id))
    .map(({ type, value }) =>
      type === 'element' ? enlace(`/empresa/${value}/`, empresas.get(value)!.nombre) : value,
    )

const detallaContacto = (e: Empresa) => e.casos.some((c) => /[eoa]/.test(c.letras))

/** Los datos que se pueden juntar de esas entidades, con las que los expusieron. */
const cruzar = (lista: Empresa[]) =>
  cruzables
    .map((dato) => ({
      ...dato,
      con: lista.filter(
        (e) =>
          e.casos.some((c) => c.letras.includes(dato.letra)) &&
          // «Contacto sin detallar» sobra si otra brecha de la entidad ya dice cuáles son.
          (dato.letra !== 'm' || !detallaContacto(e)),
      ),
    }))
    .filter(({ con }) => con.length)

function dibujar(trazado: string) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('viewBox', '0 0 24 24')
  svg.setAttribute('aria-hidden', 'true')
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  path.setAttribute('d', trazado)
  svg.append(path)
  return svg
}

/** Los nombres, si son pocos. Si no, cuántas son, y se despliegan al pulsar. */
const listarEmpresas = (con: Empresa[]) => {
  const nombres = unir.format(con.map((e) => e.nombre))
  return con.length > 3
    ? crear('details', {}, crear('summary', {}, `${con.length} entidades`), nombres)
    : crear('p', {}, nombres)
}

/** Datos ya pintados, para animar solo los que añade cada entidad. */
let pintados: Set<string> | undefined

function pintarCruce(lista: Empresa[]) {
  const cruce = cruzar(lista)
  // Una entidad de la que no se sabe qué salió está en la lista, pero no suma ningún dato.
  const aportan = new Set(cruce.flatMap(({ con }) => con)).size
  // Sin datos conocidos, un cero parecería una buena noticia.
  $('cuantos').textContent = cruce.length ? String(cruce.length) : '?'
  $('de-donde').textContent = !cruce.length
    ? 'No se sabe qué datos se expusieron'
    : (cruce.length === 1 ? 'dato tuyo ' : 'datos tuyos ') +
      (aportan === 1 ? 'en 1 entidad' : `al juntar ${aportan} entidades`)
  $('circulando').replaceChildren(
    ...cruce.map(({ letra, nombre, icono, delicado, ruta, con }) => {
      const nuevo = pintados && !pintados.has(letra)
      return crear(
        'li',
        { className: [delicado && 'delicado', nuevo && 'nuevo'].filter(Boolean).join(' ') },
        dibujar(icono),
        crear('h3', {}, nombre),
        listarEmpresas(con),
        ...(ruta ? [enlace(ruta, 'Qué hacer')] : []),
      )
    }),
  )
  // En el móvil, el resultado queda debajo de la lista: esta barra lo cuenta sin dejar de marcar.
  $('resumen').textContent = !cruce.length
    ? 'Ver qué se sabe'
    : cruce.length === 1
      ? '1 dato tuyo pudo salir. Ver cuál'
      : `${cruce.length} datos tuyos pudieron salir. Ver cuáles`
  $('matiz').hidden = !cruce.length
  pintados = new Set(cruce.map(({ letra }) => letra))
  const sinDetalle = lista.filter((e) => e.casos.some((c) => !c.letras))
  $('sin-detalle').replaceChildren('Falta saber qué datos salieron en: ', ...nombrar(sinDetalle), '.')
  $('sin-detalle').hidden = !sinDetalle.length || !cruce.length
}

/** La lista, solo si el navegador no deja guardarla: así funciona mientras la página está abierta. */
let memoria: string[] | undefined
const leer = () => memoria ?? leerMias()
function guardar(ids: string[]) {
  const guardada = guardarMias(ids)
  memoria = guardada ? undefined : ids
  return guardada
}

const mias = () => leer().flatMap((id) => empresas.get(id) ?? [])

function marcar() {
  const ids = leer()
  for (const [id, boton] of botones) boton.setAttribute('aria-pressed', String(ids.includes(id)))
}

function pintar() {
  const lista = mias().sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
  marcar()
  for (const id of ['lista', 'resumen', 'vaciar']) $(id).hidden = !lista.length
  pintarCruce(lista)
  $('casos').replaceChildren(
    ...lista
      .flatMap((empresa) => empresa.casos.map((caso) => ({ empresa, caso })))
      .sort((a, b) => b.caso.fecha.localeCompare(a.caso.fecha))
      .map(({ empresa, empresa: { id, nombre }, caso }) =>
        crear(
          'li',
          {},
          pintarLogo(empresa),
          crear(
            'div',
            { className: 'caso' },
            crear('h3', {}, enlace(`/brecha/${id}-${caso.fecha}/`, nombre)),
            crear('p', {}, caso.resumen),
            crear('p', { className: 'pie' }, 'Se hizo público el ' + fecha(caso.fecha, true)),
          ),
          crear(
            'p',
            { className: 'valor' },
            crear(
              'span',
              { className: 'risk level' + caso.riesgo },
              'Riesgo ' + riesgos[caso.riesgo].toLowerCase(),
            ),
          ),
        ),
      ),
  )
  $('preguntas').replaceChildren(
    ...lista.map((e) => crear('li', {}, enlace(`/empresa/${e.id}/#preguntar`, pintarLogo(e), e.nombre))),
  )
}

/** Las que tienen lo escrito en el nombre o en la sigla, en el orden de la lista. Sin nada escrito, todas. */
function encontrar(texto: string) {
  const buscado = limpiar(texto)
  return [...botones.keys()]
    .flatMap((id) => empresas.get(id) ?? [])
    .filter((e) => e.texto.includes(buscado) || e.id.includes(buscado))
}

/** Deja a la vista las que coinciden con lo escrito o, si no hay ninguna, las que se parecen. */
function filtrar() {
  const texto = campo.value.trim()
  let lista = encontrar(texto)
  let aviso = ''
  if (!lista.length) {
    lista = parecidos(texto, [...empresas.values()])
    aviso =
      `No tenemos ninguna brecha de «${texto}». ` +
      (lista.length
        ? '¿Es una de estas?'
        : 'Puede que no haya ninguna conocida o que aún no la tengamos.')
  } else if (texto)
    aviso = lista.length === 1 ? '1 entidad coincide.' : `${lista.length} entidades coinciden.`
  for (const [id, boton] of botones) boton.parentElement!.hidden = !lista.some((e) => e.id === id)
  estado.textContent = aviso
}

/** Marca la entidad o le quita la marca, y vuelve a enseñar toda la lista para elegir la siguiente. */
function alternar(id: string) {
  const ids = leer()
  const marcada = ids.includes(id)
  const antes = cruzar(mias()).length
  const guardada = guardar(marcada ? ids.filter((i) => i !== id) : [...ids, id])
  campo.value = ''
  filtrar()
  pintar()
  const { nombre } = empresas.get(id)!
  const nuevos = cruzar(mias()).length - antes
  const suma =
    nuevos > 0
      ? ` Suma ${nuevos} ${nuevos === 1 ? 'dato tuyo que pudo' : 'datos tuyos que pudieron'} salir.`
      : ''
  estado.textContent =
    (marcada ? `${nombre} ya no está en tu lista.` : `${nombre} está en tu lista.${suma}`) +
    (guardada ? '' : ' Tu navegador no deja guardarla: se borrará al salir de esta página.')
}

/** Marca la primera que coincide con lo escrito, al pulsar Intro. */
function marcarPrimera() {
  const ids = leer()
  const primera = campo.value.trim() && encontrar(campo.value).find((e) => !ids.includes(e.id))
  if (primera) alternar(primera.id)
}

async function cargar() {
  const res = await fetch(`/datos/registro.json?v=${import.meta.env.BRECHAS_BUILD}`)
  if (!res.ok) throw new Error('Registro no disponible')
  const { e, b }: RegistroCliente = await res.json()
  const lista = e.map(([id, nombre, , , , sigla], i): Empresa => ({
    id,
    nombre,
    texto: limpiar(`${nombre} ${sigla ?? ''}`),
    logo: posicion(i, e.length),
    casos: [],
  }))
  for (const [i, dia, riesgo, resumen, , , letras] of b)
    lista[i].casos.push({ fecha: dia, riesgo, resumen, letras })
  empresas = new Map(lista.map((empresa) => [empresa.id, empresa]))
  for (const [id, boton] of botones) pintarLogo(empresas.get(id)!, boton.querySelector('span')!)
  pintar()
  if (campo.value) filtrar()
  addEventListener('storage', pintar)
  addEventListener('pageshow', pintar)
}

marcar()
$('mias').hidden = false
const cargado = cargar()
cargado.catch(() => {
  estado.textContent = 'No hemos podido cargar el registro. Recarga la página para intentarlo otra vez.'
})
/** Lo que se pulsa antes de que llegue el registro se atiende en cuanto llega. */
const alCargar = (accion: () => void) => void cargado.then(accion, () => {})

for (const [id, boton] of botones)
  boton.addEventListener('click', ({ detail }) =>
    alCargar(() => {
      alternar(id)
      // Con el teclado no hay clics que contar: al volver la lista entera, el botón puede quedar fuera de la vista.
      if (!detail) boton.scrollIntoView({ block: 'nearest' })
    }),
  )
campo.addEventListener('input', () => alCargar(filtrar))
$('anadir').addEventListener('submit', (evento) => {
  evento.preventDefault()
  alCargar(marcarPrimera)
})
$('vaciar').addEventListener('click', () => {
  if (!confirm('¿Borrar la lista de este navegador?')) return
  guardar([])
  pintar()
  estado.textContent = 'Hemos borrado la lista.'
  // El botón pulsado ya no está. El buscador no recibe el foco porque en el móvil abriría el teclado.
  botones.values().next().value?.focus()
})
