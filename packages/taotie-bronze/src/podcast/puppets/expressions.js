// Expression presets shared by the lab, the pose sheet and (optionally) the show engine.
// Plain partial poses over the shared face channels; body channels where a gesture needs them.
export const EXPRESSIONS = {
  rest: {},
  talk: { jaw: 0.7 },
  oo: { jaw: 0.45, mouthWide: -1 },
  ee: { jaw: 0.3, mouthWide: 1, smile: 0.3 },
  smile: { smile: 1, eyeWide: -0.15, browL: 0.25, browR: 0.25 },
  frown: { smile: -1, browL: -0.35, browR: -0.35, browTilt: 0.2 },
  angry: { browTilt: 1, browL: -0.55, browR: -0.55, eyeWide: -0.35, smile: -0.6, snout: 1, jaw: 0.15 },
  sad: { browTilt: -1, browL: 0.2, browR: 0.2, smile: -0.8, gazeY: -0.5, eyeWide: -0.25 },
  surprised: { browL: 1, browR: 1, eyeWide: 1, jaw: 0.75, mouthWide: -0.55 },
  skeptical: { browL: 1, browR: -0.7, smile: -0.3, gazeX: -0.6, eyeWide: -0.15 },
  smug: { smile: 0.6, blinkL: 0.45, blinkR: 0.45, browL: 0.3, browR: -0.2, gazeX: 0.5 },
  blink: { blinkL: 1, blinkR: 1 },
  wink: { blinkL: 1, smile: 0.6, browR: 0.3 },
}
