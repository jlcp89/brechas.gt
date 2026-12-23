import { beforeAll, expect, test } from 'bun:test'
import { $, abrir, delServidor, hasta, sinAlmacen } from './navegador'

beforeAll(() => abrir('/empresa/cemaco/'))

test('copia la solicitud de acceso a los datos', async () => {
  const boton = $('[data-copiar="solicitud"]')
  expect(boton.hidden).toBe(false)
  boton.click()
  await hasta(() => boton.textContent === 'Texto copiado')
  expect(await navigator.clipboard.readText()).toBe($('#solicitud').textContent!)
})

test('si conocemos el correo de la entidad, la solicitud se abre ya escrita', () => {
  const enlace = $('#preguntar a[href^="mailto:"]')
  expect(enlace.textContent).toContain('Escribir a ')
  expect(decodeURIComponent(enlace.getAttribute('href')!)).toContain('Cemaco')
})

test('el botón de marcar ya viene visible y no empuja la página al cargar', async () => {
  expect($('[data-mia]', await delServidor('/empresa/usac/')).hasAttribute('hidden')).toBe(false)
})

test('marca la entidad como tuya', () => {
  const boton = $('[data-mia="cemaco"]')
  boton.click()
  expect(boton.getAttribute('aria-pressed')).toBe('true')
  expect(localStorage.getItem('mis-empresas')).toBe('["cemaco"]')
  expect($('#ver-mias').hidden).toBe(false)
  boton.click()
  expect(boton.getAttribute('aria-pressed')).toBe('false')
  expect(localStorage.getItem('mis-empresas')).toBeNull()
})

test('si el navegador no deja guardar nada, el botón lo dice', () =>
  sinAlmacen(() => {
    const boton = $('[data-mia="cemaco"]')
    boton.click()
    expect(boton.getAttribute('aria-pressed')).toBe('false')
    expect(boton.textContent).toBe('Tu navegador no deja guardarla')
  }))
