import { Database } from 'bun:sqlite'
import { describe, expect, test } from 'bun:test'
import { instituciones } from '../src/data/instituciones'
import { afectadas, pareceIncidente } from '../src/data/titulares'
import { baseLocal } from './base-local'

// Titulares inventados con las formas que usa la prensa.
const atacadas: [titular: string, ids: string[]][] = [
  ['Hackean al Ministerio de Energía y Minas', ['mem']],
  ['Hackean página web de la Municipalidad de Guatemala', ['muniguate']],
  ['Alertan de posible hackeo a los registros de la SAT y a los pasaportes del Minex', ['minex', 'sat']],
  ['Detectan posible hackeo a la PGN y a la SIT', ['pgn', 'sit']],
  ['Ransomware en el IGSS: qué se sabe del ataque', ['igss']],
  ['Roban datos de cuentahabientes de Banrural', ['banrural']],
  ['“Hackeo” al Inguat: tres claves', ['inguat']],
  ['Filtración de datos en la Universidad Galileo', ['galileo']],
  ['Hackers vulneran los servidores del Banco de Guatemala', ['banguat']],
  ['Hacker habría vulnerado firmas electrónicas del TSE', ['tse']],
  ['Renap descarta hackeo a sus sistemas tras alerta', ['renap']],
  ['SAT y Renap aclaran que no sufrieron ningún hackeo', ['renap', 'sat']],
  ['Usac confirma ataque cibernético y revisa sus servidores', ['usac']],
  ['Sistema informático del Minex habría sido hackeado, según una embajada', ['minex']],
  ['Inde, tras ciberataque, trabaja para recuperar el servicio', ['inde']],
  ['Salud confirma un ataque cibernético en el Laboratorio Nacional', ['lns']],
  ['Salud investiga un ciberataque', ['mspas']],
  ['MP denuncia hackeo a su página web', ['mp']],
  ['Hackeo al Ejército', ['defensa']],
  ['Hackeo a Digecam ocurre en plena creación del comando estratégico del Ejército', ['digecam']],
  ['Confirman hackeo a Claro', ['claro']],
  ['Hackeo a la Embajada de México en Guatemala', ['embajadamexico']],
  ['MP sufre ciberataque y suspende servicios', ['mp']],
  ['Contraloría es víctima de ciberataque', ['cgc']],
  ['Hackean sitio web del Congreso de Guatemala', ['congreso']],
  ['Ataque de hackers al Mineduc', ['mineduc']],
  ['Hackers se adjudican ataque al Renap', ['renap']],
  ['Fuga de datos en el IGSS', ['igss']],
  ['Brecha de datos en Tigo', ['tigo']],
  ['Secuestro de datos en la Municipalidad de Mixco', ['mixco']],
  ['Jaquean el sitio del Congreso', ['congreso']],
  ['Hackers publican datos del Renap', ['renap']],
  ['Ataque DDoS tumba el portal del TSE', ['tse']],
  ['Hackers rusos atacan al MP', ['mp']],
  ['Minex fue hackeado por grupos de espionaje de China', ['minex']],
  ['Hackeo a la Usac podría afectar a miles de estudiantes', ['usac']],
]

const ajenas = [
  // Habla del ataque a otros.
  'Contraloría refuerza sus plataformas tras alertas de hackeos en instituciones públicas',
  'SAT descarta incidentes en sus sistemas tras ciberataques en otras instituciones',
  'Renap, tras hackeos a varias entidades, pide usar contraseñas seguras',
  'SIB confirma investigación por filtración de datos de un banco',
  'MP captura a un hombre por el robo de datos personales',
  'PNC alerta sobre hackeos de cuentas de WhatsApp',
  // Avisa de estafas.
  'SAT alerta sobre correos falsos para el robo de datos',
  'Renap advierte de un sitio web falso que roba datos',
  'Alertan por robo de datos en una página falsa del IGSS',
  'SAT alerta sobre correos falsos que suplantan su portal y roban datos',
  'Banco Industrial advierte de estafas que roban datos de sus cuentas',
  'Renap alerta: roban datos con una copia de su página',
  'Banrural alerta: páginas falsas roban datos de sus cuentas',
  'BAC alerta a clientes por robo de datos en sus plataformas falsas',
  // Recuerda un ataque antiguo o imagina uno.
  'A cuatro años del hackeo al Minex, Guatemala sigue sin ley de datos',
  'Columna: lo que el hackeo al Minex nos enseñó',
  '¿Y si el próximo ciberataque es al IGSS?',
  'Así sería un ciberataque al TSE, según expertos',
  'Ejercicio nacional simula ataque cibernético al Banguat',
  // Prevención, leyes y congresos.
  'Simulacro de ciberataque en el Banco de Guatemala',
  'Firman convenio para evitar hackeos a la SAT',
  'Diputados discuten la ley contra ciberataques en el Congreso',
  'Expertos hablarán de ciberataques en congreso internacional',
  // Se llaman igual, pero son de otro país.
  'Hackeo al SAT de México expone a contribuyentes',
  'Ciberataque al Ministerio de Salud de Costa Rica',
  'El INE español sufre un ciberataque',
  'Ciberataque al Ministerio de Salud de Francia',
  'Ciberataque al Ministerio de Salud de Kenia',
  'Ransomware golpea al Ministerio de Trabajo de Estados Unidos',
  'Hackers atacan al Ejército ruso',
  'Hackean al Ejército de Israel',
  'Ciberataque al Tribunal Supremo Electoral de Belice',
  // Informa del ataque a otro.
  'PNC fue alertada de un hackeo',
  'Renap fue consultado sobre un ciberataque',
  'Mineduc presenta portal para reducir la brecha digital',
  // No hay ataque informático.
  'Robo de motos baja, según datos de la PNC',
  'Robo de cables afecta los sistemas de la EEGSA',
  'Incidente armado en el Hospital Roosevelt: autoridades dan información',
  'PDH reporta vulneración de derechos en el sistema penitenciario',
  // Dice lo contrario.
  'El hackeo a un proveedor no afectó a la SAT',
  'Hackeo: es claro que falta una ley',
  // Los números de Seguro Social son de Estados Unidos.
  'Filtración de datos expone números de seguro social de millones de personas',
]

describe('qué entidad presenta un titular como atacada', () => {
  test.each(atacadas)('%s', (titular, ids) => {
    expect(afectadas(titular).sort()).toEqual(ids)
  })

  test.each(ajenas)('ninguna: %s', (titular) => {
    expect(afectadas(titular)).toEqual([])
  })

  test('se guarda todo lo que habla de un ataque, aunque no nombre a nadie conocido', () => {
    expect(pareceIncidente('Hackean a una ferretería de Jalapa')).toBe(true)
    expect(pareceIncidente('Una base de datos de clientes quedó expuesta')).toBe(true)
    expect(pareceIncidente('Inauguran una exposición de fotografía')).toBe(false)
    expect(pareceIncidente('Capturan a tres por robo de vehículos')).toBe(false)
  })
})

describe('las instituciones que se reconocen', () => {
  test('las que tienen ficha son públicas o privadas igual que en el registro', () => {
    const fichas = new Database(baseLocal()!, { readonly: true })
      .query<{ id: string; publica: string | null }, []>('SELECT id, publica FROM empresas')
      .all()
    const conocidas = new Map(instituciones.map(({ id, publica }) => [id, publica]))
    for (const { id, publica } of fichas)
      if (conocidas.has(id)) expect([id, conocidas.get(id)]).toEqual([id, !!publica])
  })

  test('no se repiten y sus nombres están en minúsculas y sin tildes', () => {
    expect(new Set(instituciones.map(({ id }) => id)).size).toBe(instituciones.length)
    for (const { alias, sujeto = '' } of instituciones)
      expect(alias + sujeto).toBe((alias + sujeto).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase())
  })

  test('cada una se reconoce por su nombre', () => {
    for (const { id, nombre } of instituciones) {
      const [largo, sigla] = nombre.replace(')', '').split(' (')
      const frase = (nombrada: string) => afectadas(`Confirman hackeo a ${nombrada} en Guatemala`)
      expect([id, frase(largo).includes(id) || frase(sigla).includes(id)]).toEqual([id, true])
    }
  })
})
