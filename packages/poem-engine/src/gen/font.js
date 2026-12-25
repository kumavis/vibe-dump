// 5x7 dot-matrix lettering, one byte per column, bit 0 = top row. Drawn as overlapping squares so it stays a clean solid.
const G = {
  A:'7E1111117E',B:'7F49494936',C:'3E41414122',D:'7F4141221C',E:'7F49494941',F:'7F09090901',G:'3E4149497A',H:'7F0808087F',I:'00417F4100',J:'2040413F01',K:'7F08142241',L:'7F40404040',M:'7F020C027F',N:'7F0408107F',O:'3E4141413E',P:'7F09090906',Q:'3E4151215E',R:'7F09192946',S:'4649494931',T:'01017F0101',U:'3F4040403F',V:'1F2040201F',W:'3F4038403F',X:'6314081463',Y:'0708700807',Z:'6151494543',
  0:'3E5149453E',1:'00427F4000',2:'4261514946',3:'2141454B31',4:'1814127F10',5:'2745454539',6:'3C4A494930',7:'0171090503',8:'3649494936',9:'064949291E',
  ',':'0050300000','.':'0060600000','-':'0808080808','?':'0201510906',':':'0036360000','=':'1414141414','/':'2010080402','+':'08083E0808',' ':'0000000000','!':'00005F0000',
}
const clean = s => s.toUpperCase().replace(/—/g, '-')
export const textWidth = (s, px) => (clean(s).length * 6 - 1) * px

/** Squares (as polygons) for a line of text; lower left corner at x,y. px = size of one dot. mirror = reads correctly from below. */
export function textPolys(s, px, x = 0, y = 0, mirror = false) {
  const out = [], o = px * 0.08, W = textWidth(s, px)
  clean(s).split('').forEach((ch, i) => {
    const g = G[ch] || G['?']
    for (let c = 0; c < 5; c++) {
      const b = parseInt(g.slice(c * 2, c * 2 + 2), 16)
      for (let r = 0; r < 7; r++) if (b >> r & 1) {
        let x0 = (i * 6 + c) * px - o, x1 = x0 + px + 2 * o
        if (mirror) [x0, x1] = [W - x1, W - x0]
        const y0 = (6 - r) * px - o, y1 = y0 + px + 2 * o
        out.push([[x + x0, y + y0], [x + x1, y + y0], [x + x1, y + y1], [x + x0, y + y1]])
      }
    }
  })
  return out
}
