export const icons = {
  mail: 'M3 5h18v14H3z M3 6l9 7 9-7',
  marcador: 'M6 4h12v16.5l-6-4.5-6 4.5Z',
  guia: 'M12 7q0-2-2-2H3v13h7q2 0 2 2 0-2 2-2h7V5h-7q-2 0-2 2ZM12 7v13',
  calendar: 'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM3 10h18M8 3v4m8-4v4',
  risk: 'M12 3 3.5 6v5c0 5 4 9 8.5 10 4.5-1 8.5-5 8.5-10V6L12 3ZM12 8.5v4m0 3h.01',
  sector: 'M4 8h16v11H4ZM9 8V5h6v3M4 13h16',
  sliders:
    'M3 7h3m5 0h10M3 17h10m5 0h3M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z',
  pendiente:
    'M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18ZM9.4 9.6a2.7 2.7 0 1 1 3.9 2.4c-.9.4-1.3 1-1.3 1.8M12 16.8h.01',
  publica: 'M3.5 9.5 12 4l8.5 5.5ZM3.5 20h17M6 9.5V17m4-7.5V17m4-7.5V17m4-7.5V17',
  participada: 'M20.5 15A9 9 0 1 1 9 3.5M12.5 3a8.5 8.5 0 0 1 8.5 8.5h-8.5Z',
  verificada: 'M6 12.5l4 4 8-9',
  mundo: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18',
} as const

export type SvgIconName = keyof typeof icons
export type CssIconName = 'arrow' | 'back' | 'down' | 'up' | 'chevron' | 'close'
export type IconName = SvgIconName | CssIconName

/** Iconos geométricos dibujados en CSS puro (sin nodos SVG). */
export const iconosCss = new Set<string>(['arrow', 'back', 'down', 'up', 'chevron', 'close'])

/** Iconos repetidos en las listas que se definen una sola vez en un sprite SVG. */
export const iconosLista: SvgIconName[] = ['pendiente', 'publica', 'participada', 'verificada']

/** El núcleo va en azul oscuro y el resto, en el celeste de la bandera. */
export const trazosHuella: readonly { d: string; nucleo?: boolean }[] = [
  { d: 'M7 36v-3a29 29 0 0 1 11-22.7M24 6.6A29 29 0 0 1 65 33v5' },
  { d: 'M7.5 51c4.3-6.1 5.3-11.4 5.3-18a23.2 23.2 0 1 1 46.4 0c0 8.7.7 12.4 3.2 18' },
  { d: 'M11 56.5c5.4-7.1 7.6-14.9 7.6-23.5a17.4 17.4 0 1 1 34.8 0v5M54 45c.7 4.7 2.4 9.1 5 13' },
  {
    d: 'M15.2 61a46 46 0 0 0 8.6-20.5M24.4 33a11.6 11.6 0 1 1 23.2 0c0 12.3 1.7 21.3 7 30',
    nucleo: true,
  },
  { d: 'M20 65c7.2-10.4 10.2-20.6 10.2-32a5.8 5.8 0 1 1 11.6 0c0 13.7 1.9 24.7 8.1 34', nucleo: true },
  { d: 'M34 48c1.4-5.3 2-10 2-15', nucleo: true },
  { d: 'M25 68c3-4.3 5.2-8.6 6.9-13.4M30.6 70.5c2.8-4.6 4.7-9 6.3-14.5 1.4 5.1 3.9 10.6 7 14' },
]
