/** Цифры после кода страны (РФ), до 10 штук */
export function extractRuPhoneDigits(input) {
  let d = String(input || '').replace(/\D/g, '')

  if (!d.length) return ''

  if (d[0] === '8') d = '7' + d.slice(1)
  if (d[0] === '7') d = d.slice(1)

  return d.slice(0, 10)
}

/**
 * Маска: +7 423 333-44-55 (3 + 3 + 2 + 2 после +7)
 */
export function formatRuPhoneMask(digits10) {
  const d = String(digits10 || '').replace(/\D/g, '').slice(0, 10)

  if (!d.length) return ''

  let out = '+7'
  const g1 = d.slice(0, 3)
  const g2 = d.slice(3, 6)
  const g3 = d.slice(6, 8)
  const g4 = d.slice(8, 10)

  if (g1.length) out += ` ${g1}`
  if (g2.length) out += ` ${g2}`
  if (g3.length) out += `-${g3}`
  if (g4.length) out += `-${g4}`

  return out
}

export function normalizePhoneInputToMask(value) {
  return formatRuPhoneMask(extractRuPhoneDigits(value))
}
