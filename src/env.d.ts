declare module 'cloudflare:workers' {
  export const env: {
    DB: import('@cloudflare/workers-types').D1Database
    AVISOS: import('@cloudflare/workers-types').KVNamespace
    TURNSTILE?: string
  }
  export const exports: {
    Limite: import('@cloudflare/workers-types').DurableObjectNamespace<import('./limite').Limite>
  }
  export const DurableObject: typeof import('@cloudflare/workers-types').CloudflareWorkersModule.DurableObject
  export const waitUntil: (tarea: Promise<unknown>) => void
}

declare module 'virtual:ataques-sin-ficha' {
  export const sinFicha: import('./data/ataques').SinFicha[]
}

declare module 'virtual:registro-estatico' {
  export type BrechaEstatica = import('./data/registro').Brecha & {
    sector: string
    slug: string
    fechaMs: number
    /** Datos que la ficha da por expuestos o posiblemente expuestos. */
    expuestos: import('./data/guias').Dato[]
    /** Días exactos documentados, o null si las fuentes no los dan. */
    incidente: string | null
    deteccion: string | null
    aviso: string
    privacidad: string | null
    /** Día en que la ficha apareció en el registro. */
    publicada: string
    /** Lo que se corrigió después, del último cambio al primero. */
    cambios: [dia: string, motivo: string][]
  }
  export type EmpresaEstatica = import('./data/registro').Distintivos & {
    id: string
    nombre: string
    /** Como se la conoce, si no es por su nombre: «USAC», «Mintrab». */
    sigla: string | null
    sector: string
    /** Correo que publica la entidad para pedirle información o hacer consultas sobre datos personales. */
    privacidad: string | null
  }
  export interface RegistroCliente {
    e: [
      id: string,
      nombre: string,
      publica: 'empresa' | 'organismo' | null,
      participacion_publica: string | null,
      sector: string,
      sigla: string | null,
    ][]
    b: [
      empresaIdx: number,
      fecha: string,
      riesgoIdx: number,
      resumen: string,
      extraNorm: string,
      revisar: 0 | 1,
      /** Letras de los datos expuestos, como «dneo». Ver cruzables en cruce.ts. */
      expuestos: string,
    ][]
  }
  export const brechas: BrechaEstatica[]
  export const empresas: EmpresaEstatica[]
  export const registroCliente: RegistroCliente
}
