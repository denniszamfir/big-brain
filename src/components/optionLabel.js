// Textul afișat pentru o variantă de răspuns: semn, par/impar sau un șir de numere.
import { t } from '../i18n/index.js'

export function optionLabel(option) {
  if (Array.isArray(option)) return option.join(',  ')
  if (option === 'even' || option === 'odd') return t(`choice.${option}`)
  return String(option)
}
