// Modul de test, doar pentru părinte: tasta „=” sare exercițiile, ca să ajungi repede la
// ecranele de final (surpriză, rezumat, casa terminată). Se pornește deschizând link-ul cu #test
// și se oprește cu #test-off; browserul ține minte. Cu link-ul normal, Sof nu-l poate porni.

export const TEST_KEY = 'big-brain:test'
export const TEST_ON = '#test'
export const TEST_OFF = '#test-off'

// Citește #test / #test-off din adresă, ține minte alegerea și spune dacă modul e pornit.
// `handled` = adresa avea una dintre comenzi (ca s-o ștergem din bara de adrese).
export function syncTestMode(hash, storage = globalThis.localStorage) {
  try {
    if (hash === TEST_ON) storage.setItem(TEST_KEY, '1')
    if (hash === TEST_OFF) storage.removeItem(TEST_KEY)
    return { on: storage.getItem(TEST_KEY) === '1', handled: hash === TEST_ON || hash === TEST_OFF }
  } catch {
    return { on: false, handled: false } // fără localStorage (ex. fereastră privată): modul e oprit
  }
}
