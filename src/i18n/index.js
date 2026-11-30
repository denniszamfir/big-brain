// t(key, params): textul pentru o cheie, în limba curentă, cu parametrii completați.
// Aruncă eroare dacă lipsește cheia sau un parametru, ca testele să prindă orice greșeală.
// Limba se schimbă cu setLanguage (App.jsx o pune înainte de fiecare desenare a ecranului).
import { en } from './en.js'
import { ro } from './ro.js'

export const LANGUAGES = ['ro', 'en']
const MESSAGES = { ro, en }

let current = 'ro'

export function setLanguage(language) {
  current = Object.hasOwn(MESSAGES, language) ? language : 'ro'
}

export const getLanguage = () => current

// Limba de pornire pentru un vizitator nou: româna dacă browserul o are printre limbile lui,
// altfel engleza. `languages` vine din navigator.languages (ex. ['ro-RO', 'en']).
export function detectLanguage(languages = []) {
  return languages.some((language) => String(language).toLowerCase().startsWith('ro')) ? 'ro' : 'en'
}

export function hasMessage(key) {
  return Object.hasOwn(MESSAGES[current], key)
}

export function t(key, params = {}) {
  if (!hasMessage(key)) throw new Error(`Lipsește textul pentru „${key}” (${current})`)
  const message = MESSAGES[current][key]
  if (typeof message === 'function') return message(params)
  return message.replace(/\{(\w+)\}/g, (_, name) => {
    if (!Object.hasOwn(params, name)) throw new Error(`Lipsește parametrul „${name}” pentru „${key}”`)
    return String(params[name])
  })
}

// Un pas de indiciu sau o cerință: { key, params } → text.
export const render = (message) => t(message.key, message.params)
