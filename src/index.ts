export const balanced = (
  a: string | RegExp,
  b: string | RegExp,
  str: string,
) => {
  const ma = a instanceof RegExp ? maybeMatch(a, str) : a
  const mb = b instanceof RegExp ? maybeMatch(b, str) : b
  if (ma == null || mb == null) return undefined

  // Identical text before the first regexp match is not a delimiter.
  const fromA = a instanceof RegExp ? str.search(a) : 0
  const fromB = b instanceof RegExp ? str.search(b) : 0
  const r = findRange(ma, mb, str, fromA, fromB)
  if (!r) return undefined

  const [start, end] = r
  return {
    start,
    end,
    pre: str.slice(0, start),
    body: str.slice(start + ma.length, end),
    post: str.slice(end + mb.length),
  }
}

const maybeMatch = (reg: RegExp, str: string) => {
  const m = str.match(reg)
  return m ? m[0] : null
}

export const range = (
  a: string,
  b: string,
  str: string,
): undefined | [number, number] => findRange(a, b, str, 0, 0)

const findRange = (
  a: string,
  b: string,
  str: string,
  fromA: number,
  fromB: number,
): undefined | [number, number] => {
  let ai = str.indexOf(a, fromA)
  let bi = str.indexOf(b, Math.max(ai + 1, fromB))

  if (ai < 0 || bi <= 0) return undefined
  if (a === b) return [ai, bi]

  const first = ai
  ai = str.indexOf(a, ai + 1)
  if (ai < 0 || ai > bi) return [first, bi]

  const begs: number[] = []
  begs.push(first)
  let i = ai
  let left = str.length
  let right = 0

  while (i >= 0) {
    if (i === ai) {
      begs.push(i)
      ai = str.indexOf(a, i + 1)
    } else if (begs.length === 1) {
      return [begs[0] as number, bi]
    } else {
      const beg = begs.pop() as number
      if (beg < left) {
        left = beg
        right = bi
      }
      bi = str.indexOf(b, i + 1)
    }
    i = ai < bi && ai >= 0 ? ai : bi
  }

  return [left, right]
}
