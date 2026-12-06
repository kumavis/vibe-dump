#!/usr/bin/env python3
"""Write picks.json (same shape as takes/yi/picks.json) for the S2 re-voicings, from renders.json + metrics.json.
  python3 vc_picks.py   (both folders)"""
import json
import statistics as st
from pathlib import Path

HERE = Path(__file__).resolve().parent
TAKES = HERE.parents[3] / 'podcast/clips/07-cold-open-mixed/takes'
DIA = json.load(open(TAKES / 'yi/picks.json'))
REF = json.load(open(HERE / 'refs/dia-yi/dia-yi-ref.json'))

# Chosen from the measurements (speaker similarity to Dia's take, F0 within ~1 st of the set, WER, laugh on L04).
CHOICE = {
    'yi-fish-clone': {'1': 't3', '2': 't1', '4': 't1', '6': 't2', '8': 't1', '10': 't1'},
    'yi-fish-perline': {'1': 't2', '2': 't2', '4': 't1', '6': 't1', '8': 't1', '10': 't1'},
}
NOTES = {
    'yi-fish-clone': {
        '1': 'L01 is inside the reference clip, so S2 largely re-performs Dia\'s reading (F0 contour r 0.97).',
        '2': 'In the reference clip too (contour r 0.98).',
        '4': 'Laugh present: Parakeet hears "Haha" at the end (t3 also laughs, "Ha ha", but sits 1.5 st higher). '
             'Homophones Poor/E./Wineside scored as errors here (the Dia lab scored them as correct), hence wer 0.46.',
        '6': 'Closest pitch to the set (192 Hz); t1 is more similar to Dia but 1.8 st higher.',
        '8': 'In the reference clip (contour r 0.97). "Shahng" heard as "Shang".',
        '10': 'In the reference clip.',
    },
    'yi-fish-perline': {
        '4': 'Only usable take: t2 (7.3 s) and t3 (12.3 s, 300 Hz, speaker sim 0.70) ran on/broke after the [laughing] '
             'tag. No laugh is recognisable in t1 (ASR has no "ha"); it is 1.4 s longer than Dia\'s take.',
    },
}


def main():
    for d, choice in CHOICE.items():
        out = TAKES / d
        R = {r['file']: r for r in json.load(open(out / 'renders.json'))}
        M = {m['file']: m for m in json.load(open(out / 'metrics.json'))}
        lines = {}
        for i, t in choice.items():
            files = sorted(f for f in R if f.startswith(f'L{int(i):02d}__'))
            pick = f'L{int(i):02d}__{t}.wav'
            r, m = R[pick], M[pick]
            src = M['dia:' + DIA['lines'][i]['pick']]
            lines[i] = dict(
                pick=pick, alternates=[f for f in files if f != pick], text=DIA['lines'][i]['text'],
                emotion=DIA['lines'][i]['emotion'], sent=r['sent'], seed=r['seed'], seconds=m['seconds'], wer=m['wer'],
                asr=m['asr'], f0_hz=m['f0_hz'], f0_std_st=m['f0_std_st'],
                spk_sim=m['spk_sim_to_dia_take'], spk_sim_to_dia_set=m['spk_sim_to_dia_set'],
                f0_contour_r_vs_dia=m.get('f0_contour_r'),
                quality_vs_dia={'hf_above_4k': [src['hf4k'], m['hf4k']], 'hf_above_8k': [src['hf8k'], m['hf8k']],
                                'noise_floor_db': [src['noise_floor_db'], m['noise_floor_db']], '_order': '[dia, fish]'},
                dia_source=DIA['lines'][i]['pick'], notes=NOTES[d].get(i, ''))
        f0s = [v['f0_hz'] for v in lines.values()]
        import math
        spread = 12 * math.log2(max(f0s) / min(f0s))
        doc = dict(
            voice='fish-s2 / ' + ('clone of Dia YI picks' if d.endswith('clone') else "per-line: Dia's own take as reference"),
            prompt=(f"Reference = refs/dia-yi/dia-yi-ref.wav ({REF['seconds']} s: Dia picks {', '.join(REF['from'])} "
                    f"joined with 0.35 s gaps) + transcript: \"{REF['text']}\"") if d.endswith('clone') else
                   "Each line: reference = Dia's picked take of that same line with its exact words; S2 then speaks the same words (L04 adds [laughing]).",
            settings=dict(model='mlx-community/fish-audio-s2-pro-8bit via mlx-audio 0.6.5 (tools/voice/lab/fish-s2/synth.py)',
                          temperature=0.7, top_p=0.7, top_k=30, seed='100*line_index + take', sample_rate=44100,
                          post='trimmed to 60 ms head/tail (RMS gate -45 dB re peak), peak-normalised to -3 dBFS; no FX'),
            method=('t1 plain words, t2/t3 with an inline emotion tag from the script ([skeptical], [conspiratorial, low voice], '
                    '[delighted], [deadpan]; none for neutral), all L04 takes end with [laughing]. ' if d.endswith('clone') else
                    'Three seeds per line, same text as the reference. ') +
                   'Picked from measurements only (nobody has listened): speaker similarity to the Dia take (Resemble VoiceEncoder, '
                   'cosine), F0 close to the set, WER, laugh on L04. Caveat: four of the six lines (1, 2, 8, 10) are inside the '
                   'clone reference, and per-line uses the line itself, so S2 mostly re-performs Dia\'s timing and pitch '
                   '(F0-contour r ~0.9-0.98): this is a re-synthesis of Dia\'s performance in S2\'s codec, not a new reading.'
            if True else '',
            lines=lines,
            set_stats=dict(f0_median_hz=f0s, f0_spread_st=round(spread, 2),
                           mean_spk_sim_to_dia_take=round(st.mean(v['spk_sim'] for v in lines.values()), 3),
                           takes_rendered=len(R)))
        json.dump(doc, open(out / 'picks.json', 'w'), indent=1, ensure_ascii=False)
        print(d, 'f0 spread', round(spread, 2), 'st, sim', doc['set_stats']['mean_spk_sim_to_dia_take'])


if __name__ == '__main__':
    main()
