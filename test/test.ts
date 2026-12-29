import t from 'tap'
import { balanced, range } from '../src/index.js'

t.strictSame(range('{', '}', 'pre{in{nest}}post'), [3, 12])

t.strictSame(balanced('{', '}', 'pre{in{nest}}post'), {
  start: 3,
  end: 12,
  pre: 'pre',
  body: 'in{nest}',
  post: 'post',
})
t.strictSame(balanced('{', '}', '{{{{{{{{{in}post'), {
  start: 8,
  end: 11,
  pre: '{{{{{{{{',
  body: 'in',
  post: 'post',
})
t.strictSame(balanced('{', '}', 'pre{body{in}post'), {
  start: 8,
  end: 11,
  pre: 'pre{body',
  body: 'in',
  post: 'post',
})
t.strictSame(balanced('{', '}', 'pre{in}po}st'), {
  start: 3,
  end: 6,
  pre: 'pre',
  body: 'in',
  post: 'po}st',
})
t.strictSame(balanced('{', '}', 'pre}{in{nest}}post'), {
  start: 4,
  end: 13,
  pre: 'pre}',
  body: 'in{nest}',
  post: 'post',
})
t.strictSame(balanced('{', '}', 'pre{body}between{body2}post'), {
  start: 3,
  end: 8,
  pre: 'pre',
  body: 'body',
  post: 'between{body2}post',
})
t.strictSame(balanced('<b>', '</b>', 'pre<b>in<b>nest</b></b>post'), {
  start: 3,
  end: 19,
  pre: 'pre',
  body: 'in<b>nest</b>',
  post: 'post',
})
t.strictSame(balanced('<b>', '</b>', 'pre</b><b>in<b>nest</b></b>post'), {
  start: 7,
  end: 23,
  pre: 'pre</b>',
  body: 'in<b>nest</b>',
  post: 'post',
})
t.strictSame(balanced('{{', '}}', 'pre{{{in}}}post'), {
  start: 3,
  end: 9,
  pre: 'pre',
  body: '{in}',
  post: 'post',
})
t.strictSame(balanced('{{{', '}}', 'pre{{{in}}}post'), {
  start: 3,
  end: 8,
  pre: 'pre',
  body: 'in',
  post: '}post',
})
t.strictSame(balanced('{', '}', 'pre{{first}in{second}post'), {
  start: 4,
  end: 10,
  pre: 'pre{',
  body: 'first',
  post: 'in{second}post',
})
t.strictSame(balanced('<?', '?>', 'pre<?>post'), {
  start: 3,
  end: 4,
  pre: 'pre',
  body: '',
  post: 'post',
})
t.strictSame(balanced('___', '___', 'PRE ___BODY___ POST'), {
  start: 4,
  end: 11,
  pre: 'PRE ',
  body: 'BODY',
  post: ' POST',
})

//@ts-expect-error
t.equal(balanced(null, null, 'nope'), undefined)
t.equal(balanced('{', '}', 'nope'), undefined)
t.equal(balanced('{', '}', '{nope'), undefined)
t.equal(balanced('{', '}', 'nope}'), undefined)
t.equal(balanced(/\{/, /\}/, 'nope'), undefined)
t.equal(balanced(/\{/, '}', 'no opening}'), undefined)
t.equal(balanced('{', /\}/, '{no closing'), undefined)

t.strictSame(
  balanced(/\s+\{\s+/, /\s+\}\s+/, 'pre  {   in{nest}   }  post'),
  {
    start: 3,
    end: 17,
    pre: 'pre',
    body: 'in{nest}',
    post: 'post',
  },
)

// the matched text of a regexp `a` also occurs earlier in the string
t.strictSame(balanced(/(?<=x)a/, 'b', 'ab xa-b'), {
  start: 4,
  end: 6,
  pre: 'ab x',
  body: '-',
  post: '',
})
t.equal(balanced(/\{$/, '}', '{a}{'), undefined)
t.equal(balanced(/\bif\b/, /\bend\b/, 'gift x end if'), undefined)

// Text identical to the closing delimiter can precede the regexp match.
t.strictSame(balanced('{', /\}$/, '{x}y}'), {
  start: 0,
  end: 4,
  pre: '',
  body: 'x}y',
  post: '',
})
t.strictSame(balanced(/\bif\b/, /\bend\b/g, 'gift if friend end!'), {
  start: 5,
  end: 15,
  pre: 'gift ',
  body: ' friend ',
  post: '!',
})
