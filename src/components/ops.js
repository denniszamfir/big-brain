// Semnele din calcule: tokenul din exercițiu („*”, „/”) → ce se vede pe ecran („×”, „:”).
// Împărțirea se scrie „:” în română și „÷” la școala britanică, așa că vine din texte (op.divide).
import { t } from '../i18n/index.js'

const SIGNS = { '+': '+', '-': '−', '=': '=', '*': '×' }

export const isOp = (token) => token === '/' || Object.hasOwn(SIGNS, token)
export const opText = (token) => (token === '/' ? t('op.divide') : SIGNS[token])
