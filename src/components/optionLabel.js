// Textul afișat pentru o variantă de răspuns: semn, par/impar, un șir de numere, o oră („3:15”)
// sau un text tradus `{ key, params }` (ex. o zi a săptămânii).
import { render, t } from '../i18n/index.js'

export function optionLabel(option) {
  if (Array.isArray(option)) return option.join(',  ')
  if (option && typeof option === 'object') return render(option)
  if (option === 'even' || option === 'odd') return t(`choice.${option}`)
  return String(option)
}
