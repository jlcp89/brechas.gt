// Titulares inventados con las formas que usa la prensa. Ninguno cuenta algo que haya pasado.

/** Dicen que han atacado a la entidad. */
export const atacadas: [titular: string, ids: string][] = [
  ['Hackean al Ministerio de Energía y Minas', 'mem'],
  ['Hackean página web de la Municipalidad de Guatemala', 'muniguate'],
  ['Hackeó la página del Inguat y pidió rescate', 'inguat'],
  ['Hackean la SAT', 'sat'],
  ['Hackean cuenta de X del TSE', 'tse'],
  ['Hackean cuentas oficiales del Inguat en redes sociales', 'inguat'],
  ['Hackeada la página de la SAT', 'sat'],
  ['Fue hackeado el TSE', 'tse'],
  ['Hackeado el portal del Mineduc', 'mineduc'],
  ['Alertan de posible hackeo a los registros de la SAT y a los pasaportes del Minex', 'minex,sat'],
  ['Detectan posible hackeo a la PGN y a la SIT', 'pgn,sit'],
  ['Detectan hackeo a la PGN y la SIT', 'pgn,sit'],
  ['Hackeo a la SAT, Renap y PGN', 'pgn,renap,sat'],
  ['Hackeo a la SAT, el Renap y la PGN: qué se sabe', 'pgn,renap,sat'],
  ['Ransomware en el IGSS: qué se sabe del ataque', 'igss'],
  ['Roban datos de cuentahabientes de Banrural', 'banrural'],
  ['Roban datos de 20 mil clientes de Banco Industrial', 'bi'],
  ['Filtración de datos en la Universidad Galileo', 'galileo'],
  ['Filtran base de datos del Renap en foro de hackers', 'renap'],
  ['Filtran datos de 5 millones de guatemaltecos del Renap', 'renap'],
  ['Hackers vulneran los servidores del Banco de Guatemala', 'banguat'],
  ['Hacker habría vulnerado firmas electrónicas del TSE', 'tse'],
  ['Usac confirma ataque cibernético y revisa sus servidores', 'usac'],
  ['Renap confirma hackeo, pero descarta robo de datos', 'renap'],
  ['SAT y Renap confirman hackeo a sus sistemas', 'renap,sat'],
  ['Confirman hackeo a Renap; SAT niega ataque cibernético', 'renap'],
  ['SAT confirma que la hackearon', 'sat'],
  ['Sistema informático del Minex habría sido hackeado, según una embajada', 'minex'],
  ['SAT y Renap fueron hackeados', 'renap,sat'],
  ['Bases de datos del Mides quedaron expuestas', 'mides'],
  ['Datos de pacientes del IGSS expuestos por una falla', 'igss'],
  ['Falla en el portal expone datos de usuarios de Claro', 'claro'],
  ['Inde restablece el servicio tras ciberataque', 'inde'],
  ['Salud confirma un ataque cibernético en el Laboratorio Nacional', 'lns'],
  ['Ministerio de Salud reacciona ante supuesta amenaza cibernética en su base de datos', 'mspas'],
  ['MP denuncia hackeo a su página web', 'mp'],
  ['MP investiga hackeo al sistema de la SAT', 'sat'],
  ['Hackeo al Ejército', 'defensa'],
  ['Hackeo a Digecam ocurre en plena creación del comando estratégico del Ejército', 'digecam'],
  ['Hackeo a Digecam, del Ejército, deja sin servicio a los usuarios', 'digecam'],
  ['Vulnerabilidad en el RGAE expone datos sensibles de proveedores del Estado', 'minfin'],
  ['Confirman hackeo a Claro', 'claro'],
  ['Hackeo a la Embajada de México en Guatemala', 'embajadamexico'],
  ['MP sufre ciberataque y suspende servicios', 'mp'],
  ['Contraloría es víctima de ciberataque', 'cgc'],
  ['Hackean sitio web del Congreso de Guatemala', 'congreso'],
  ['Ataque de hackers al Mineduc', 'mineduc'],
  ['Hackers se adjudican ataque al Renap', 'renap'],
  ['Grupo Inventado reivindica ciberataque contra la SAT', 'sat'],
  ['Fuga de datos en el IGSS', 'igss'],
  ['Brecha de datos en Tigo', 'tigo'],
  ['Secuestro de datos en la Municipalidad de Mixco', 'mixco'],
  ['Jaquean el sitio del Congreso', 'congreso'],
  ['Hackers publican datos del Renap', 'renap'],
  ['Ataque DDoS tumba el portal del TSE', 'tse'],
  ['Ciberataque deja sin servicio a Tigo', 'tigo'],
  ['Hackers rusos atacan al MP', 'mp'],
  ['Minex fue hackeado por grupos de espionaje de China', 'minex'],
  ['Hackeo a la Usac podría afectar a miles de estudiantes', 'usac'],
  ['Hackeo a la Usac y la Landívar habría expuesto notas', 'landivar,usac'],
  ['Reportan ciberataques a la SAT y al Renap', 'renap,sat'],
  ['Mintrab investiga incidente en portal Tu Empleo tras reportes de posible hackeo', 'mintrab'],
  ['Última hora | Hackeo a la SAT', 'sat'],
  ['Hackeo a la SAT – Lo que se sabe', 'sat'],
  ['Ciberataque a Cemaco obliga a la SIB a revisar bancos', 'cemaco'],
  ['Hackeo a Cemaco, Diaco investiga', 'cemaco'],
  ['Hackeo a Cemaco y la SIB en alerta', 'cemaco'],
  ['Hackean Cemaco y Diaco investiga', 'cemaco'],
  ['Exempleado roba datos de contribuyentes de la SAT', 'sat'],
  ['Filtran datos personales de votantes del TSE', 'tse'],
  ['TSE sufre ciberataque durante conteo de votos', 'tse'],
  ['IGSS, víctima de un ciberataque', 'igss'],
  ['Renap, SAT y Minex, víctimas de hackeo', 'minex,renap,sat'],
  ['Ataque informático al IGSS: 500 mil afiliados afectados', 'igss'],
  ['Grupo de ransomware publica datos del IGSS', 'igss'],
  ['Datos de afiliados del IGSS a la venta en la dark web', 'igss'],
  ['Guatemala: hackean INE y filtran datos', 'ine'],
  ['Ejército de Guatemala sufre ciberataque', 'defensa'],
  ['Ciberataque obliga a la SAT a suspender trámites', 'sat'],
  ['Hackeo a Cemaco obliga a la SAT a suspender trámites', 'cemaco'],
  ['Un ciberataque dejó al IGSS sin sistema', 'igss'],
  ['SAT suspende servicios en línea por ciberataque', 'sat'],
  ['Portal de la SAT caído por ciberataque', 'sat'],
  ['Banrural investiga filtración de datos de sus clientes', 'banrural'],
  ['Anonymous hackea página del Congreso', 'congreso'],
  ['Exponen datos personales de clientes de Tigo', 'tigo'],
  ['Falla en el portal de la SAT expone datos de contribuyentes', 'sat'],
  ['Hackeo a la SAT genera dudas', 'sat'],
  ['HACKEAN LA SAT EN PLENA TEMPORADA', 'sat'],
  ['Ministerio de Trabajo y Previsión Social confirma hackeo a sus sistemas', 'mintrab'],
  ['Hackean Covial', 'covial'],
  ['Posible filtración de datos de Cemaco: 20.500 pedidos', 'cemaco'],
  ['Filtración de datos de Cemaco: 20 mil registros', 'cemaco'],
]

/** Lo niegan, lo recuerdan o hablan de un ataque sin decir a quién. Acompañan a otra noticia; solos, nada. */
export const aludidas: [titular: string, ids: string][] = [
  ['Renap descarta hackeo a sus sistemas tras alerta', '(renap)'],
  ['SAT y Renap aclaran que no sufrieron ningún hackeo', '(renap),(sat)'],
  ['Descartan hackeo a la SAT', '(sat)'],
  ['Hackeo a la SAT: el Gobierno lo niega', '(sat)'],
  ['Noticia falsa: hackeo al TSE', '(tse)'],
  ['Frustran ciberataque a la SAT', '(sat)'],
  ['Intento de hackeo a la SAT', '(sat)'],
  ['Caída del portal de la SAT no fue por un ciberataque', '(sat)'],
  ['Banco Industrial aclara que no fue hackeado', '(bi)'],
  ['Renap no fue hackeado, asegura director', '(renap)'],
  ['Renap refuerza seguridad tras hackeo a la SAT', '(sat)'],
  ['Debate en el Congreso por hackeo a la SAT', '(sat)'],
  // Entre comillas, puede ser una ironía.
  ['“Hackeo” al Inguat: tres claves', '(inguat)'],
  ['Salud investiga un ciberataque', ''],
  ['Usac se pronuncia por un ciberataque', '(usac)'],
  ['Inde, tras ciberataque, trabaja para recuperar el servicio', '(inde)'],
  ['Tras el hackeo a la SAT, diputados citan al superintendente', '(sat)'],
  ['Circulan correos con virus tras el ciberataque a la SAT', '(sat)'],
  [
    'Mindef investiga filtración de datos en Digecam, aunque afirma no tener evidencia de hackeo',
    '(digecam)',
  ],
  // Pueden hablar de un ataque antiguo.
  ['Hackeo a la SAT, un año después', '(sat)'],
  ['Hackeo a la SAT cumple dos años sin culpables', '(sat)'],
  ['Hace cinco años hackearon la SAT', '(sat)'],
  ['El hackeo a la SAT de 2019 sigue sin resolverse', '(sat)'],
  ['En 2019 hackearon la SAT', '(sat)'],
  ['Hackeo a la SAT: condenan a exempleado', '(sat)'],
  ['Hackeo a la SAT: diputados piden una ley', '(sat)'],
  ['Hackeo a la Usac y el Congreso discute la ley', '(usac)'],
]

/** No dicen que hayan atacado a ninguna de las entidades que nombran. */
const porMotivo = {
  'habla del ataque a otros': `
    Contraloría refuerza sus plataformas tras alertas de hackeos en instituciones públicas
    Tras ola de hackeos, Renap asegura que sus sistemas son seguros
    Renap, tras hackeos a varias entidades, pide usar contraseñas seguras
    SAT suspende su portal tras hackeos en el país
    Hackeos en Guatemala: TSE suspende su sitio web como medida preventiva
    SIB confirma investigación por filtración de datos de un banco
    SAT investiga hackeo a empresa de courier
    SAT confirma hackeo, el tercero contra una institución este año
    SAT descarta hackeo a proveedor
    SAT confirma que hackearon a un proveedor
    Salud investiga ciberataque a hospital privado
    Ciberataque a Walmart alerta a Diaco
    Un ciberataque a Microsoft deja sin servicio a Tigo
    El hackeo a un proveedor no afectó a la SAT
    Hackeo a proveedor de la SAT
    Hackean la base de datos de un proveedor de la SAT
    Proveedor de la SAT fue hackeado
    Hackean al sindicato de trabajadores del Ministerio de Salud
    PNC fue alertada de un hackeo
    Renap fue consultado sobre un ciberataque
    Renap denuncia hackeo a sistema de salud
    Denuncia por robo de datos en el MP
    Denuncian ante el MP hackeo a una cooperativa
    Reportan hackeo a la PNC
    Debate por robo de datos en el Congreso
    Banguat confirma ciberataque a un banco
    Exigen a la SAT explicaciones por hackeo a contribuyentes
    Hackeo a empresa que da servicio a la SAT
    Hackean empresa de seguridad del Congreso
    Hackean página de asociación de estudiantes de la Usac
    Estudiante de la Usac hackea sistema de notas
    Denuncian robo de datos en Diaco
    Diaco recibe denuncias por hackeo de cuentas
    Usuarios de Tigo denuncian hackeo de sus cuentas
    Cuentahabientes del BAC reportan hackeo de sus cuentas
    Diputado pide al MP investigar hackeo
    Hackeo a proveedor deja a la SAT sin sistema
    Ciberataque obliga a la SAT a suspender operaciones con Banrural
    Ciberataque obliga a la SIB a suspender servicios de un banco
    SAT suspende servicios por ciberataque a su proveedor
    SAT suspende el servicio de pagos en bancos por ciberataque
    Portal de la SAT caído tras ciberataque a su proveedor
    Portal de la SAT afectado por ciberataque mundial
    Interpelan a ministro de Salud por robo de datos en el INE
    En el Congreso fue hackeado un diputado
    Falla en banco expone datos personales; SIB investiga`,
  'habla de personas': `
    Hackean WhatsApp de diputado del Congreso
    Hackean teléfono de magistrada del TSE
    Hackean correo de funcionario de la SAT
    Hackean a clientes de Banrural
    Hackean cuentas de clientes de Banco Industrial
    Hackean cuentas de Banco Industrial
    Alertan de ciberataques a clientes de Banrural
    MP captura a un hombre por el robo de datos personales
    PNC alerta sobre hackeos de cuentas de WhatsApp
    Hackeo de la PNC a teléfonos de periodistas
    PNC captura a hacker de la Usac
    Capturan a hombre que ofrecía hackear la SAT
    Hackean Telegram de ministro de Salud
    Hackean celular del rector de la Usac
    Hackean la cuenta de X del presidente del Congreso
    Filtran datos personales de magistrados del TSE
    Capturan a trabajador del Renap por venta de datos`,
  'avisa de una estafa': `
    SAT alerta sobre correos falsos para el robo de datos
    SAT alerta sobre correos falsos que suplantan su portal y roban datos
    Renap advierte de un sitio web falso que roba datos
    Renap alerta: roban datos con una copia de su página
    Alertan por robo de datos en una página falsa del IGSS
    Estafadores roban datos a clientes de Banrural con página falsa
    Estafadores roban datos de clientes de Banrural
    Roban datos de clientes de Banrural en cajeros
    Banrural alerta sobre aplicaciones que roban datos de sus cuentas
    Banrural alerta: páginas falsas roban datos de sus cuentas
    Banco Industrial advierte de estafas que roban datos de sus cuentas
    BAC alerta a clientes por robo de datos en sus plataformas falsas
    IGSS alerta por mensajes que roban datos
    Ciberdelincuentes suplantan al IGSS
    Banrural denuncia robo de datos de sus clientes
    Banrural investiga robo de datos de sus clientes en cajeros`,
  'recuerda uno antiguo': `
    A cuatro años del hackeo al Minex, Guatemala sigue sin ley de datos
    Lecciones del hackeo a la SAT
    Aniversario del hackeo a la SAT
    Columna: lo que el hackeo al Minex nos enseñó
    Documental sobre el hackeo al Banguat`,
  'imagina uno': `
    ¿Y si el próximo ciberataque es al IGSS?
    ¿Hackearon al TSE? Es falso
    Así sería un ciberataque al TSE, según expertos
    Un hackeo a la SAT costaría millones, advierten expertos
    Un ciberataque al Banguat podría paralizar el país
    Hackeo a la SAT: qué pasaría si ocurre
    Hackers podrían robar datos de la SAT
    Hackers no logran vulnerar la SAT
    Temen hackeo a la SAT
    Riesgo de hackeo a la SAT
    Rumores de hackeo al TSE
    Capturan a hombre que ofrecía hackear la SAT
    Simulacro de ciberataque en el Banco de Guatemala
    Ejercicio nacional simula ataque cibernético al Banguat
    Renap: ¿hackeado?
    Renap estaría en riesgo de ser hackeado
    Video falso dice que hackearon la SAT
    LockBit amenaza con publicar datos del IGSS
    Anonymous amenaza con hackear al Congreso`,
  'habla de prevención, leyes o cursos': `
    Firman convenio para evitar hackeos a la SAT
    Diputados discuten la ley contra ciberataques en el Congreso
    Banco de Guatemala explica cómo protegerse del ransomware
    TSE capacita a su personal sobre ciberataques
    Renap instala sistema para detectar hackeos
    Banguat bloquea 3 millones de ciberataques al día
    Ciberataques a la SAT aumentan 20 %
    Registran 3 mil ciberataques a la SAT
    Cómo hackear el examen de admisión de la Usac
    Por qué hackean a la SAT
    Taller de hackeo ético en la Usac
    Hackeo ético a la SAT revela fallas
    Conferencia de hackers extranjeros en la UVG
    Estudiantes de la Universidad Galileo ganan concurso de hackeo
    Expertos hablarán de ciberataques en congreso internacional
    Robo de datos en tu empleo: qué hacer
    Detectan amenaza cibernética en la SAT
    Contraloría detecta vulnerabilidades informáticas en el Ministerio de Salud
    Auditoría deja expuestas fallas del sistema informático del IGSS
    TSE recibe apoyo de la OEA contra ciberataques
    IGSS lanza campaña contra el robo de datos
    Contraloría señala riesgo de robo de datos en el IGSS
    Diputados citan a la SIT por ciberataques`,
  'se llama igual, pero es de otro sitio': `
    Hackeo al SAT de México expone a contribuyentes
    Hackean al SAT y exponen a contribuyentes
    Hackeo al SAT afecta a guatemaltecos
    Hackeo al INE expone el padrón electoral y credenciales para votar
    El INE español sufre un ciberataque
    Ciberataque al Ministerio de Salud de Costa Rica
    Ciberataque al Ministerio de Salud de Francia
    Ciberataque al Ministerio de Salud de Kenia
    Ransomware golpea al Ministerio de Trabajo de Estados Unidos
    Hackers atacan al Ejército ruso
    Hackean al Ejército de Israel
    Hackean al Ejército Zapatista
    Ciberataque al Tribunal Supremo Electoral de Belice
    Hackeo al Congreso Mundial de Móviles
    Hackeo al Congreso del Estado de Puebla
    Hackeo a la Presidencia de la FIFA
    Hackeo a Claro Sports
    Hackeo a Tigo Paraguay
    Hackeo a la SAT de Honduras
    Hackeo a Claro Colombia afecta a usuarios
    Hackeo al Banco Industrial y Comercial de China
    Hackeo a embajada de México en Rusia
    Guacamaya filtra correos del Ejército de México
    Claro que hubo un hackeo, dice experto
    Ciberataque al Laboratorio Nacional Lawrence Livermore
    Hackeo al Congreso Futuro
    Hackean Banco Industrial Azteca
    Hackeo a banco internacional expone datos de clientes`,
  'no habla de un ataque informático': `
    Mineduc presenta portal para reducir la brecha digital
    Robo de motos baja, según datos de la PNC
    Robo a viviendas aumenta en datos del INE
    Robo de cables afecta los sistemas de la EEGSA
    Roban servidores del IGSS
    Filtración de agua daña servidores del IGSS
    Incidente armado en el Hospital Roosevelt: autoridades dan información
    Incidente en el Portal del Comercio: Municipalidad de Guatemala investiga
    PDH reporta vulneración de derechos en el sistema penitenciario
    Informe expone datos del INE sobre pobreza
    Exponen datos del Banguat sobre remesas
    Datos del INE expuestos por el ministro muestran más pobreza
    Extraen datos del INE para un mapa
    Hackeo: es claro que falta una ley
    Filtración de datos expone números de seguro social de millones de personas
    Filtran audio de reunión en el Congreso
    Se cae el sistema de la SAT
    Fuga de reos: datos de la PNC
    Exponen datos del Congreso sobre viáticos
    Falla en el sistema del INE expone datos de pobreza`,
  'el nombre es de la frase siguiente': `
    Hackers atacan bancos y la SIB alerta
    Hackeo a cooperativa, Diaco investiga`,
}
/** El motivo y el titular. */
export const ajenas = Object.entries(porMotivo).flatMap(([motivo, titulares]) =>
  titulares
    .trim()
    .split(/\n\s*/)
    .map((titular): [string, string] => [motivo, titular]),
)
