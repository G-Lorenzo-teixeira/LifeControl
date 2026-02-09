import { getDayOfYear } from 'date-fns'

const FRASES = [
  { texto: 'Cada dia um passo mais perto da CD Projekt Red', autor: 'Eça de Queiroz' },
  { texto: 'Há uma força motriz mais poderosa que o vapor, a eletricidade e a energia atômica: a vontade.', autor: 'Albert Einstein' },
  { texto: 'A vida é como jazz. Melhor se for improvisada.', autor: 'George Gershwin' },
  { texto: 'Ação também é Combustivel da Ambição.', autor: 'Guilherme Lorenzo' }
]

/**
 * Retorna a frase do dia (uma por dia, alterna entre as 4 frases)
 */
export function getFraseDoDia(date = new Date()) {
  const diaDoAno = getDayOfYear(date)
  const index = diaDoAno % FRASES.length
  return FRASES[index]
}
