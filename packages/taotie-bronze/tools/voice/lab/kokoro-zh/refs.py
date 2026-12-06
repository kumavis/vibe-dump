#!/usr/bin/env python3
"""Synthetic Mandarin reference clips for the cloning labs -> podcast/review/voices/_refs/zh/.

Every Kokoro v1.0 Mandarin voice (zm_*, zf_*): one 8-12 s Mandarin clip, one 8-12 s English clip;
the best 2-3 per character also get a 20-25 s Mandarin clip. Dry, 24 kHz mono, speed 1.0.
Files are written to a temp name and renamed, refs.json last, so readers never see partial files.

Run:  tools/voice/.venv/bin/python tools/voice/lab/kokoro-zh/refs.py
"""
import json
import os

import soundfile as sf

from common import PKG, SR, ZF, ZM, asr, f0, peak_norm, synth, trim, an

OUT = os.path.join(PKG, 'podcast', 'review', 'voices', '_refs', 'zh')

SHORT_ZH = '秋天到了，宫里开始准备祭祀。大鼎里煮着牛肉和羊肉，青铜酒器也都擦得干干净净。今年的新酒，也已经送到了。'
SHORT_PY = ('Qiūtiān dào le, gōng lǐ kāishǐ zhǔnbèi jìsì. Dà dǐng lǐ zhǔzhe niúròu hé yángròu, '
            'qīngtóng jiǔqì yě dōu cā de gāngānjìngjìng. Jīnnián de xīn jiǔ, yě yǐjīng sòng dào le.')
LONG_ZH = ('各位大人请看，这件方鼎是为祖先铸造的，四条腿，两只耳，非常沉重。今年雨水充足，收成不错，'
           '所以这次的祭品特别丰盛：三头牛，五只羊，还有十坛新酿的酒。仪式从清晨开始，请大家按时到场，不要迟到。祭祀结束以后，大家一起分享酒肉。')
LONG_PY = ('Gèwèi dàrén qǐng kàn, zhè jiàn fāngdǐng shì wèi zǔxiān zhùzào de, sì tiáo tuǐ, liǎng zhī ěr, '
           'fēicháng chénzhòng. Jīnnián yǔshuǐ chōngzú, shōuchéng búcuò, suǒyǐ zhè cì de jìpǐn tèbié fēngshèng: '
           'sān tóu niú, wǔ zhī yáng, hái yǒu shí tán xīn niàng de jiǔ. Yíshì cóng qīngchén kāishǐ, '
           'qǐng dàjiā ànshí dàochǎng, búyào chídào. Jìsì jiéshù yǐhòu, dàjiā yìqǐ fēnxiǎng jiǔròu.')
EN = ('The autumn offerings are ready. Please set the bronze vessels along the east wall of the hall, '
      'and light the lamps before sunrise. The new wine has arrived from the river villages.')


def put(name, x):
    tmp = os.path.join(OUT, '.' + name + '.tmp.wav')
    sf.write(tmp, x, SR, subtype='PCM_16')
    os.replace(tmp, os.path.join(OUT, name))


def clip(voice, kind):
    text = {'zh': SHORT_ZH, 'en': EN, 'zh-long': LONG_ZH}[kind]
    x = peak_norm(trim(synth(text, voice, 1.0)))
    name = f'{voice}__{kind}.wav'
    put(name, x)
    med, sd = f0(x)
    row = {'file': name, 'voice': voice, 'language': 'en' if kind == 'en' else 'zh', 'text': text,
           'seconds': round(len(x) / SR, 2), 'f0_hz': med, 'f0_std_st': sd}
    if kind != 'en':
        row['pinyin'] = SHORT_PY if kind == 'zh' else LONG_PY
    else:
        hyp = asr(x)
        row['asr'] = hyp
        row['wer'] = round(an.wer(text, hyp), 3)
    print(f"{name:28} {row['seconds']:5.2f}s  f0 {med:6.1f}  sd {sd:4.2f}st  {row.get('asr', '')}")
    return row


def main():
    os.makedirs(OUT, exist_ok=True)
    rows = []
    for v in ZM + ZF:
        rows += [clip(v, 'zh'), clip(v, 'en')]

    def zh_f0(v):
        return next(r['f0_hz'] for r in rows if r['voice'] == v and r['language'] == 'zh')

    def pace(v):  # Mandarin syllables per second (same text for all)
        return len([c for c in SHORT_ZH if '一' <= c <= '鿿']) / next(
            r['seconds'] for r in rows if r['voice'] == v and r['language'] == 'zh')

    # DING: deepest + slowest male; YI: brightest + quickest female (ranked on the shared short text)
    ding = sorted(ZM, key=lambda v: (zh_f0(v) / 100 + pace(v) / 5))
    yi = sorted(ZF, key=lambda v: -(zh_f0(v) / 200 + pace(v) / 5))
    best = {'ding': ding[:3], 'yi': yi[:3]}
    for r in rows:
        v = r['voice']
        ch = 'ding' if v.startswith('zm') else 'yi'
        rank = best[ch].index(v) + 1 if v in best[ch] else None
        r['suits'] = ch if rank else f'{ch} (weaker fit)'
        r['rank'] = (ding if ch == 'ding' else yi).index(v) + 1
        r['pace_syll_per_s'] = round(pace(v), 2)
    for ch, vs in best.items():
        for v in vs:
            r = clip(v, 'zh-long')
            r.update(suits=ch, rank=(ding if ch == 'ding' else yi).index(v) + 1)
            rows.append(r)
    man = {
        '_doc': ('Synthetic Mandarin reference voices from Kokoro 82M v1.0 (multi-lang, sherpa-onnx), '
                 'dry, speed 1.0, 24 kHz mono, peak -3 dBFS, leading/trailing silence trimmed. Not real '
                 'people. *__zh.wav = shared 8-12 s Mandarin text, *__en.wav = same voice speaking English '
                 '(Mandarin voice style, English phonemes), *__zh-long.wav = 20-25 s Mandarin for the top '
                 'candidates. `rank` orders each character: DING by lowest f0 + slowest pace, YI by highest '
                 'f0 + quickest pace (measured on the shared short text). Mandarin clips were not ASR-checked '
                 '(no local Mandarin recogniser); English clips carry Parakeet asr/wer.'),
        'model': 'kokoro-multi-lang-v1_0 (k2-fsa/sherpa-onnx tts-models release)',
        'sampleRate': SR,
        'best': best,
        'clips': rows,
    }
    tmp = os.path.join(OUT, '.refs.json.tmp')
    with open(tmp, 'w') as f:
        json.dump(man, f, ensure_ascii=False, indent=1)
    os.replace(tmp, os.path.join(OUT, 'refs.json'))
    print('best:', best, '->', OUT)


if __name__ == '__main__':
    main()
