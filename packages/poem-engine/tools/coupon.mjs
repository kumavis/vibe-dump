// Writes the coupon: one small plate.   node tools/coupon.mjs coupon.stl [play=.2,.3,.4,.5] [hold=.2,.4,.6,.8]
import fs from 'node:fs'
import Module from 'manifold-3d'
import { toolkit } from '../src/gen/parts.js'
import { coupon } from '../src/gen/coupon2.js'
import { stl } from './export-cell2.mjs'
const K = await Module(); K.setup(); const T = toolkit(K), o = Object.fromEntries(process.argv.slice(3).map(q => q.split('=')).map(([k, v]) => [k, v.includes(',') ? v.split(',').map(Number) : +v])), c = coupon(T, o)
if (c.board.decompose().length !== 1 || c.bars.some(b => b.decompose().length !== 1)) throw new Error('a part of the coupon is in pieces')
fs.writeFileSync(process.argv[2] || 'coupon.stl', stl(c.all)); console.log(`board ${c.size.map(x => x.toFixed(1)).join(' x ')} mm, ${(c.all.volume() / 1000).toFixed(2)} cm3`)
