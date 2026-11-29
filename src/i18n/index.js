// t(key, params): textul pentru o cheie, cu parametrii completați.
// Aruncă eroare dacă lipsește cheia sau un parametru, ca testele să prindă orice greșeală.
import { ro } from './ro.js'

const messages = ro

export function hasMessage(key) {
  return Object.hasOwn(messages, key)
}

export function t(key, params = {}) {
  if (!hasMessage(key)) throw new Error(`Lipsește textul pentru „${key}”`)
  const message = messages[key]
  if (typeof message === 'function') return message(params)
  return message.replace(/\{(\w+)\}/g, (_, name) => {
    if (!Object.hasOwn(params, name)) throw new Error(`Lipsește parametrul „${name}” pentru „${key}”`)
    return String(params[name])
  })
}

// Un pas de indiciu sau o cerință: { key, params } → text.
export const render = (message) => t(message.key, message.params)
