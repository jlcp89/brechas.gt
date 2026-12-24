import type { Cita } from './apa.ts'
import { leyAcceso } from './estandares.ts'
import type { Dato } from './guias.ts'

/** Título y texto. El texto admite enlaces como [texto](url). */
type Paso = [titulo: string, texto: string]

export interface Guia {
  titulo: string
  descripcion: string
  entrada: string[]
  ahora: Paso[]
  /** Qué hacer si alguien ya ha usado los datos. */
  usado: { titulo: string; pasos: Paso[] }
  /** Lo que no hace falta o no sirve. */
  innecesario: string[]
  fuentes: Cita[]
}

/** Última vez que se contrastaron las guías con sus fuentes. */
export const revisionGuias = '2026-12-23'

/** Denuncia por internet en el Ministerio Público. La usan también las fichas y la página de avisos. */
export const denunciaMp = 'https://fiscaliavirtual.mp.gob.gt/denuncias/nueva'
const historialSib = 'https://www.sib.gob.gt/atencion-al-usuario/historial-crediticio/'
const orientacionSib =
  'https://www.sib.gob.gt/atencion-al-usuario/orientacion-para-solicitudes-y-gestiones/'
const diacoTarjetas =
  'https://agn.gt/diaco-instala-unidad-para-orientar-a-usuarios-de-tarjetas-de-credito'
const diacoQueja = 'https://diaco.gob.gt/tramite-de-queja/'
const estafas = 'https://agn.gt/pnc-fortalece-acciones-de-prevencion-ante-alertas-por-estafas-digitales/'
const cui =
  'https://www.renap.gob.gt/sites/default/files/boletines-publicaciones/inforenap_163_-_08042021_-_que_es_el_cui.pdf'

/** Se cita en varias guías, siempre con su fuente. */
const lineaExtorsion = '[1574](tel:1574), la línea contra las extorsiones'
const fuenteExtorsion: Cita = [
  'Línea 1574 contra las extorsiones',
  'https://agn.gt/pnc-suma-mas-de-mil-782-capturas-por-extorsion',
]
const fuenteDenuncia: Cita = ['Denuncia por internet', denunciaMp]
/** La cita el apartado «Pregunta a la entidad qué tiene de ti», que está en todas las guías. */
const fuenteDerecho: Cita = ['Derecho a preguntar qué datos tienen de ti', leyAcceso]
const hibp = 'https://haveibeenpwned.com/'
const recuperarWhatsapp = 'https://faq.whatsapp.com/1131652977717250/?locale=es_LA'
const fuenteHibp: Cita = ['Filtraciones conocidas en las que aparece tu correo', hibp]

const denunciar = (pruebas: string): Paso => [
  'Denuncia',
  `Puedes hacerlo [por internet en el Ministerio Público](${denunciaMp}), en una de sus oficinas o en una comisaría de la PNC. ${pruebas}`,
]

export const guias: Record<Dato, Guia> = {
  dpi: {
    titulo: 'Qué hago si se filtró mi DPI o pasaporte',
    descripcion:
      'Cómo vigilar si alguien usa tu DPI en Guatemala: historial crediticio gratis en la Superintendencia de Bancos, denuncia en el Ministerio Público y qué reclamar.',
    entrada: [
      'Con tu nombre y tu número de DPI, alguien puede intentar pedir un préstamo, contratar un servicio o abrir una cuenta en tu lugar. Si también se filtró la foto del documento, lo tiene más fácil.',
      `El número del DPI es tu CUI: [te lo asignan al inscribir tu nacimiento y no cambia nunca](${cui}). Por eso lo más útil es vigilar si alguien lo usa.`,
    ],
    ahora: [
      [
        'Si te llaman sabiendo tu DPI, cuelga',
        `Que sepan tu DPI, tu nombre o tu dirección no prueba que llamen de tu banco ni de una institución: pueden haberlo sacado de una filtración. Cuelga y llama tú a su número oficial. No des ningún código que te llegue por SMS o por WhatsApp. Si ya lo diste, mira [qué hacer](/guias/telefono/#usado). Si te amenazan o te piden dinero, llama al ${lineaExtorsion}.`,
      ],
      [
        'Guarda el aviso',
        'Mira si habla solo del número o también de una copia del documento. Guarda el comunicado, el correo o una captura con la fecha: te servirá para demostrar de dónde salieron tus datos.',
      ],
      [
        'Pide tu historial crediticio',
        `Lo da la [Superintendencia de Bancos](${historialSib}), es gratis y personal. Se consulta en línea con un usuario, que puedes pedir en tu banca en línea, si tu banco lo ofrece, o en persona y sin cita en la 15 avenida 7-18, zona 13, edificio Zepto, de lunes a viernes de 8:00 a 16:00. Lleva tu DPI vigente y en buen estado y tu NIT.`,
      ],
      [
        'Busca créditos que no sean tuyos',
        'El historial muestra los préstamos y las tarjetas de crédito de los últimos cinco años que tienen a tu nombre los bancos, las financieras y las demás entidades que vigila la Superintendencia. Un crédito de una entidad que no le reporta puede no aparecer. Repite la consulta pasados unos meses.',
      ],
      [
        'Desconfía si te niegan un crédito sin motivo',
        'Puede que alguien pidiera otro a tu nombre y no lo pagara. Pregunta qué información consultaron y de dónde salió.',
      ],
      [
        'No envíes otra copia de tu DPI',
        'Desconfía de quien te la pida para «comprobar si estás afectado». Si algún día tienes que mandar una, tapa lo que no haga falta y escribe encima para qué es y la fecha.',
      ],
    ],
    usado: {
      titulo: 'Si ya usaron tu identidad',
      pasos: [
        denunciar('Adjunta el aviso de la brecha y todo lo que demuestre que no fuiste tú.'),
        [
          'Escribe a quien te cobra',
          'Envíale una copia de la denuncia y pide por escrito que anule el contrato o la deuda. Guarda la constancia de que lo recibió.',
        ],
        [
          'Pide que corrijan tu historial',
          `La Superintendencia de Bancos no cambia los datos: [hay que pedirlo a la entidad](${historialSib}) que los reportó. Hazlo por escrito y con la denuncia.`,
        ],
      ],
    },
    innecesario: [
      'Reponer el DPI no cambia el número. Solo hace falta si lo perdiste, te lo robaron o va a vencer.',
      'No pagues a nadie para que consulte tu historial crediticio en la Superintendencia de Bancos: es gratis.',
    ],
    fuentes: [
      ['El CUI se asigna al inscribir el nacimiento y no cambia', cui],
      ['Cómo consultar tu historial crediticio y a quién pedir que lo corrija', historialSib],
      fuenteDenuncia,
      fuenteExtorsion,
      fuenteDerecho,
    ],
  },
  cuenta: {
    titulo: 'Qué hago si se filtró mi cuenta bancaria',
    descripcion:
      'Qué pueden hacer con tu número de cuenta, por qué el mayor riesgo es una llamada falsa de «tu banco» y qué hacer si aparece un movimiento que no reconoces.',
    entrada: [
      'Con solo el número de cuenta no se puede entrar en tu banca en línea ni retirar dinero. Se da a diario para recibir un depósito.',
      'El riesgo es el engaño: quien sabe tu nombre, tu banco y cuánto te depositan puede hacerse pasar por el banco para pedirte la clave o un código.',
    ],
    ahora: [
      [
        'Activa los avisos de movimientos',
        'Tu banco puede enviarte un mensaje con cada operación. Es la forma más rápida de enterarte.',
      ],
      [
        'Revisa los próximos estados de cuenta',
        'Mira también los montos pequeños y los débitos automáticos que no recuerdes haber autorizado.',
      ],
      [
        'Cuelga si te llama «tu banco»',
        'Que sepan tu nombre, tu cuenta o tu salario no prueba nada. Llama tú al número que aparece en tu tarjeta o en la aplicación. No dictes nunca una clave, un código ni el número de tu token.',
      ],
      [
        'Cambia la clave de la banca en línea si la repetías',
        'Usa una que no tengas en ningún otro sitio y activa el segundo paso. Lo explicamos en [la guía de contraseñas](/guias/contrasena/).',
      ],
      [
        'No prestes tu cuenta ni devuelvas depósitos por tu lado',
        'Si recibes dinero que no esperabas y alguien te pide que se lo reenvíes, no lo hagas: avisa al banco para que lo resuelva. Puede venir de una estafa.',
      ],
    ],
    usado: {
      titulo: 'Si ya hay un movimiento que no es tuyo',
      pasos: [
        [
          'Avisa al banco cuanto antes',
          'Pide que bloqueen la operación o la cuenta. Anota la hora, el nombre de quien te atiende y el número de gestión, y confírmalo después por escrito.',
        ],
        denunciar('Lleva el estado de cuenta, las capturas y el aviso de la brecha.'),
        [
          'Pide orientación si el banco no responde',
          `La [Superintendencia de Bancos](${orientacionSib}) explica en qué casos puede intervenir. Su teléfono es el [2429-5000](tel:+50224295000).`,
        ],
      ],
    },
    innecesario: [
      'No hace falta cambiar de cuenta solo porque se conozca el número. Considéralo si aparecen movimientos que no son tuyos.',
    ],
    fuentes: [
      ['En qué casos puede intervenir', orientacionSib],
      ['Recomendaciones de la PNC', estafas],
      fuenteDenuncia,
      fuenteDerecho,
    ],
  },
  tarjeta: {
    titulo: 'Qué hago si se filtró mi tarjeta bancaria',
    descripcion:
      'Cuándo hay que anular la tarjeta, cómo vigilar los cargos y a quién reclamar en Guatemala si aparece una compra que no hiciste: emisor, Diaco y Ministerio Público.',
    entrada: [
      'Depende de lo que salió. Con el número completo, el vencimiento y el código de seguridad, alguien puede intentar comprar por internet.',
      'Con los cuatro últimos números no se puede pagar, pero sí hacer más creíble una llamada falsa de tu banco.',
    ],
    ahora: [
      [
        'Anula la tarjeta si salió el número completo',
        'Pide otra desde la aplicación del banco o por teléfono. Si no puedes hacerlo ahora, bloquéala: muchas aplicaciones dejan apagarla y encenderla.',
      ],
      ['Activa los avisos de cada compra', 'Así verás al momento un pago que no hiciste.'],
      [
        'Revisa los movimientos',
        'Fíjate también en los montos pequeños: a veces se usan para comprobar si la tarjeta funciona antes de hacer una compra grande.',
      ],
      [
        'No apruebes compras que no reconozcas',
        'Si la aplicación del banco te pide confirmar un pago que no hiciste, recházalo y llama tú al banco. Nadie necesita que apruebes una operación para anularla.',
      ],
      [
        'Cambia la tarjeta en tus suscripciones',
        'Con la nueva, actualiza los servicios que pagas cada mes para que no se corten. Hazlo entrando tú en cada página.',
      ],
    ],
    usado: {
      titulo: 'Si ya te hicieron un cargo',
      pasos: [
        [
          'Reclama al emisor por escrito',
          'Llama para bloquear la tarjeta y presenta después el reclamo con los cargos que no reconoces. Si es de crédito, la Ley de Tarjetas de Crédito (Decreto 2-2024) da al emisor 15 días para responderte por escrito: guarda la constancia, la necesitarás si no hay acuerdo. Si es de débito, sigue los pasos de [la guía de cuenta bancaria](/guias/cuenta/#usado).',
        ],
        [
          'Si es de crédito y no llegan a un acuerdo, acude a la Diaco',
          `Tiene una [unidad para usuarios de tarjetas de crédito](${diacoTarjetas}), creada por la Ley de Tarjetas de Crédito. Antes tienes que haber reclamado al emisor. Presenta la queja [en su página](${diacoQueja}), en el [1544](tel:1544) o en una de sus sedes. En los cinco días hábiles siguientes, envía a la dirección que indica esa página el número de queja, una copia de tu DPI, el estado de cuenta y la constancia de tu reclamo.`,
        ],
        denunciar('Lleva el estado de cuenta con los cargos marcados y tu reclamo al emisor.'),
      ],
    },
    innecesario: [
      'Si lo que salió es una tarjeta de puntos o de cliente, no hay que anular nada en el banco.',
      'No hace falta cambiar de cuenta: la tarjeta nueva llevará otro número.',
    ],
    fuentes: [
      ['Cómo presentar la queja', diacoQueja],
      ['Unidad de la Diaco y plazo de 15 días del emisor', diacoTarjetas],
      [
        'Primeras quejas por cargos no reconocidos',
        'https://www.prensalibre.com/economia/diaco-recibe-primeras-quejas-contra-emisores-de-tarjetas-de-a-la-luz-de-nueva-ley/',
      ],
      fuenteDenuncia,
      fuenteDerecho,
    ],
  },
  contrasena: {
    titulo: 'Qué hago si se filtró mi contraseña',
    descripcion:
      'Dónde cambiarla primero, por qué no basta con añadir un número y cómo proteger tus otras cuentas con un gestor, la verificación en dos pasos y las llaves de acceso.',
    entrada: [
      'El riesgo no está solo en esa página. Quien consigue tu correo y tu contraseña los prueba en muchas otras: el correo, las redes, las tiendas.',
      'Que la entidad diga que estaba cifrada ayuda, pero no lo resuelve. Si era corta o común, se puede averiguar.',
    ],
    ahora: [
      [
        'Cámbiala en la página afectada',
        'Escribe tú la dirección. No uses el enlace de un mensaje, aunque parezca el aviso oficial.',
      ],
      [
        'Cámbiala donde también la usabas',
        'Empieza por tu correo electrónico. Quien entra en él puede pedir una contraseña nueva en casi todas las demás cuentas.',
      ],
      [
        'Que la nueva sea distinta de verdad',
        'Añadir un 0 al final, cambiar una letra o poner el año no basta: quien tiene la anterior también prueba esas variaciones. Usa al menos 12 caracteres, o varias palabras sueltas.',
      ],
      [
        'Usa un gestor de contraseñas',
        'El gestor crea y guarda una contraseña distinta para cada página, y tú solo memorizas una. Tu celular o tu navegador ya llevan uno: Apple, Google, Microsoft y Firefox incluyen el suyo. También hay aplicaciones aparte, como Bitwarden, KeePassXC, 1Password o Proton Pass. Cualquiera de ellos es mejor que repetir contraseña.',
      ],
      [
        'Activa la verificación en dos pasos',
        'Aunque alguien tenga tu contraseña, le faltará el segundo paso. Mejor con una aplicación o una llave física que con un SMS, pero con un SMS ya es mucho mejor que sin nada.',
      ],
      [
        'Prueba las llaves de acceso',
        'En inglés se llaman «passkeys». Entras con la huella, la cara o el PIN del celular y [no hay contraseña que robar](https://www.incibe.es/ciudadania/blog/passkeys-inicia-sesion-sin-contrasenas-de-forma-segura). Cada vez más páginas las ofrecen en los ajustes de seguridad.',
      ],
    ],
    usado: {
      titulo: 'Si ya entraron en una cuenta',
      pasos: [
        [
          'Saca a quien entró',
          'Cambia la contraseña y cierra todas las sesiones abiertas. Suele estar en los ajustes de seguridad.',
        ],
        [
          'Revisa qué cambiaron',
          'Comprueba el teléfono y el correo de recuperación. En el correo, mira también si hay reenvíos o filtros que no creaste.',
        ],
        ['Avisa a tus contactos', 'Es habitual que escriban en tu nombre para pedir dinero o códigos.'],
        [
          'Si no puedes entrar',
          'Usa el formulario de recuperación del servicio. Si es la banca en línea, llama a tu banco y pide que la bloqueen.',
        ],
      ],
    },
    innecesario: [
      `No escribas tu contraseña en una página que prometa decirte si se filtró. Para saber en qué filtraciones conocidas aparece tu correo, usa [Have I Been Pwned](${hibp}), que es gratis y está en inglés.`,
    ],
    fuentes: [
      [
        'Qué son las claves de acceso',
        'https://www.incibe.es/ciudadania/blog/passkeys-inicia-sesion-sin-contrasenas-de-forma-segura',
      ],
      [
        'Cómo crear y guardar las contraseñas',
        'https://www.incibe.es/sites/default/files/contenidos/politicas/documentos/2024/Contrase%C3%B1as_Pol%C3%ADtica%20de%20seguridad_2024.pdf',
      ],
      fuenteHibp,
      fuenteDerecho,
    ],
  },
  contacto: {
    titulo: 'Qué hago si se filtró mi teléfono, correo o dirección',
    descripcion:
      'Cómo reconocer las llamadas, los mensajes y los correos falsos que llegan tras una filtración, y qué hacer si te quedas sin señal o ya diste tus datos.',
    entrada: [
      'Es lo que más se filtra y lo que más se usa para engañar. El mensaje falso puede llevar tu nombre, tu dirección o tu última compra y parecer auténtico.',
    ],
    ahora: [
      [
        'Desconfía aunque acierten',
        'Que sepan tu nombre, tu dirección o lo que compraste no prueba nada: pueden haberlo sacado de la filtración.',
      ],
      [
        'No abras el enlace',
        'Abre tú la aplicación o escribe tú la dirección de la página. Si el aviso es cierto, lo verás allí.',
      ],
      [
        'Cuelga y llama tú',
        'El número que aparece en la pantalla se puede falsificar. Busca el teléfono en la página oficial, en un contrato o en tu tarjeta. No des nunca un código que te llegue por SMS o por WhatsApp.',
      ],
      [
        'Si te quedas sin señal sin motivo, actúa rápido',
        'Alguien puede haber conseguido [un duplicado de tu SIM](https://www.incibe.es/ciudadania/blog/por-que-un-ciberdelincuente-le-interesa-duplicar-tu-tarjeta-sim) para recibir tus SMS. Llama a tu compañía telefónica desde otro teléfono y después a tu banco.',
      ],
      [
        'Quita los SMS de tus cuentas importantes',
        'Si el correo o el banco te dejan verificar el acceso con una aplicación o una llave de acceso, úsala en lugar del SMS. En WhatsApp, activa la verificación en dos pasos.',
      ],
      [
        'No pagues por paquetes ni premios que no esperas',
        'Desconfía de quien pide un pago pequeño para entregarte algo, y de los códigos QR que piden tus claves.',
      ],
      [
        'Mira si tu correo sale en filtraciones mundiales',
        `En [Have I Been Pwned](${hibp}), gratis y en inglés, escribes tu correo y te dice en cuáles aparece. Casi nada de Guatemala está ahí: que no salgas no prueba que tus datos estén a salvo.`,
      ],
    ],
    usado: {
      titulo: 'Si ya abriste el enlace o diste datos',
      pasos: [
        [
          'Un código de WhatsApp o de SMS',
          `Si era de WhatsApp, abre la aplicación y [registra otra vez tu número](${recuperarWhatsapp}) con el código nuevo que te llegue: así se cierra la sesión de quien entró. Si te pide un PIN que no conoces, espera siete días y vuelve a intentarlo. Avisa a tus contactos para que no manden dinero ni códigos, y no pidas que reporten tu cuenta antes de recuperarla: WhatsApp puede bloquearla. Si el código era de tu banco, llámalo ya.`,
        ],
        ['Datos del banco', 'Llama a tu banco, bloquea la tarjeta y revisa los movimientos.'],
        [
          'Una contraseña',
          'Cámbiala ahora mismo en esa página y en las que también la usabas. Tienes los pasos en [la guía de contraseñas](/guias/contrasena/).',
        ],
        [
          'Guarda las pruebas',
          'Haz capturas del mensaje, del número y de la página antes de borrar o bloquear nada.',
        ],
        denunciar(
          `Si te están extorsionando, llama al ${lineaExtorsion}. Si necesitas ayuda en el momento, al [110](tel:110) de la PNC.`,
        ),
      ],
    },
    innecesario: [
      'No hace falta cambiar de número ni de correo, salvo que recibas tantos mensajes que ya no puedas usarlos.',
    ],
    fuentes: [
      ['Recomendaciones de la PNC', estafas],
      [
        'Duplicado de la tarjeta SIM',
        'https://www.incibe.es/ciudadania/blog/por-que-un-ciberdelincuente-le-interesa-duplicar-tu-tarjeta-sim',
      ],
      ['Cómo recuperar una cuenta de WhatsApp en la que entró otra persona', recuperarWhatsapp],
      fuenteHibp,
      fuenteDenuncia,
      fuenteExtorsion,
      fuenteDerecho,
    ],
  },
  salud: {
    titulo: 'Qué hago si se filtraron mis datos de salud',
    descripcion:
      'Qué preguntar al hospital, al laboratorio o a la aseguradora, qué hacer si te amenazan con publicar tu expediente y qué protege la ley en Guatemala.',
    entrada: [
      'Un diagnóstico no se puede cambiar como una contraseña. Alguien puede usarlo para extorsionarte, para ofrecerte un tratamiento falso o para hacerse pasar por tu centro médico.',
      `La [Ley de Acceso a la Información Pública](${leyAcceso}) considera sensibles los datos de salud y prohíbe comerciar con ellos, pero solo obliga a las instituciones públicas y a quienes manejan fondos públicos. Ninguna ley general protege los que guarda un centro privado.`,
    ],
    ahora: [
      [
        'Pregunta qué salió exactamente',
        'No es lo mismo una cita que un informe o una imagen. Puedes usar [el texto que hemos preparado](/guias/#preguntar) y pedir que te digan qué documentos tuyos están afectados.',
      ],
      [
        'No pagues si te amenazan',
        `Pagar no garantiza que borren nada. Guarda el mensaje, no contestes y denuncia en el [Ministerio Público](${denunciaMp}) o en el ${lineaExtorsion}. Si estás en peligro, llama al [110](tel:110) de la PNC.`,
      ],
      [
        'Comprueba las citas, los cobros y los resultados',
        'Si recibes una llamada o un mensaje que no esperabas, cuelga y llama tú al centro por su teléfono habitual.',
      ],
      [
        'No busques los archivos filtrados',
        'Pueden llevar virus y contienen datos de otras personas. Si necesitas saber si estás, pregunta a la entidad.',
      ],
    ],
    usado: {
      titulo: 'Si publicaron tus datos o te perjudicaron',
      pasos: [
        [
          'Pide que los retiren',
          'Guarda la dirección y una captura. Escribe a la página y al buscador para que los borren.',
        ],
        denunciar('Lleva las capturas, el aviso de la brecha y lo que hayas pedido a la entidad.'),
        [
          'Busca asesoría legal',
          'Guatemala no tiene una autoridad de protección de datos que pueda sancionar. Ante una institución pública cabe un recurso de revisión; ante una empresa, un amparo. Lo explicamos en [la página de estándares, en «Qué hay hoy en Guatemala»](/estandares/#guatemala).',
        ],
      ],
    },
    innecesario: [
      'No tienes que cambiar de médico ni de seguro por la filtración. Lo que ya salió no vuelve atrás por irte.',
    ],
    fuentes: [
      ['Datos sensibles (artículos 9 y 31) y derecho a preguntar qué tienen de ti', leyAcceso],
      fuenteDenuncia,
      fuenteExtorsion,
    ],
  },
}
