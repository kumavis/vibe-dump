"""Write podcast/review/voices/orpheus/manifest.json from .work/samples.json (+ Kokoro baseline)."""
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..', 'podcast', 'review', 'voices', 'orpheus'))
samples = json.load(open(os.path.join(HERE, '.work', 'samples.json')))
kokoro = json.load(open(os.path.join(HERE, '.work', 'kokoro_baseline.json')))
for s in samples:
    s.pop('broken', None)

manifest = {
    'model': 'orpheus',
    'title': 'Orpheus TTS 3B 0.1-ft (Canopy Labs), MLX 4-bit, via mlx-audio 0.6.5',
    'source': 'mlx-community/orpheus-3b-0.1-ft-4bit (1.89 GB, used for every sample); '
              'mlx-community/snac_24khz (0.08 GB, SNAC audio codec decoder); '
              'mlx-community/orpheus-3b-0.1-ft-6bit (2.71 GB, A/B only, no objective gain; since removed from the cache). '
              'Official canopylabs/orpheus-3b-0.1-ft is gated on Hugging Face (not used, no terms accepted). '
              'PyPI: mlx-audio 0.6.5, mlx 0.32.4.',
    'license': 'Model card: Apache-2.0 (Canopy Labs); SNAC codec: MIT. Caveat: Orpheus is fine-tuned from '
               'meta-llama/Llama-3.2-3B-Instruct, so the Llama 3.2 Community License (attribution, acceptable-use '
               'policy, 700M-MAU clause) arguably still binds the weights; commercial use is allowed under it.',
    'runtime': 'MLX on Metal (Apple GPU) through mlx-audio\'s Orpheus/llama model; 4-bit LLM emits SNAC tokens '
               '(~86/s of audio), SNAC decodes to 24 kHz mono. Python 3.12 venv at tools/voice/lab/orpheus/.venv.',
    'disk_gb': 2.5,
    'disk_note': 'Now: 4-bit 1.89 + SNAC 0.08 GB in ~/.cache/huggingface/hub + 0.49 GB venv. Peak during the '
                 'bake-off was 5.2 GB; the 6-bit A/B build and a 28 MB bf16 tokenizer stub (mlx-audio fetches its '
                 'tokenizer from the bf16 repo by default; synth.py now redirects it to the 4-bit repo) were removed '
                 'with `hf cache rm`.',
    'rtf': 0.57,
    'rtf_note': 'Median over all final takes with the GPU shared with other jobs; 6-bit ran at ~0.9. '
                'Early runs while another job saturated the GPU were ~3.5.',
    'peak_ram_gb': 3.6,
    'controls': 'Voice is chosen by prefixing the prompt with one of 8 names (tara, leah, jess, leo, dan, mia, zac, '
                'zoe; all American, no British option; only leo, dan and zac are male). Inline tags <laugh> <chuckle> '
                '<sigh> <cough> <sniffle> <groan> <yawn> <gasp> really work: <laugh>/<chuckle> insert an audible '
                'laugh (+0.5-1 s) and lift pitch movement around it (YI lines: F0 std 3.1-3.9 -> 4.0-5.0 st); <sigh> '
                'and <gasp> often come out as a voiced "ah/uh/ugh" the ASR transcribes. Punctuation is the main '
                'delivery control: "..." gives real loaded pauses, "!" raises pitch and energy, commas slow it down. '
                'ALL-CAPS emphasis is harmful (4-bit model garbles or spells the word). Sampling: temperature 0.4-0.9 '
                'and top_p 0.8-0.95 change delivery per seed more than any systematic expressiveness (F0 std moved '
                '<0.5 st on average restrained->pushed); temperature >=1.1 starts dropping/mangling words. '
                'Repetition penalty must stay >=1.1; raising it to 1.4 speeds delivery slightly. There is no speed, '
                'pitch or emotion-intensity knob; seed variance is large, so re-rolling is the practical directing tool.',
    'verdict': 'Noticeably more alive than Kokoro: natural prosody, real laughs/chuckles and loaded pauses, and YI '
               '(leah) has ~60% more pitch movement than the Kokoro bf_isabella cast take; it is stable (WER ~0.03-0.05 '
               'after ASR homophone fixes, ~20% of takes needed one re-roll, no runaway/clipped takes) and faster than '
               'real time at 4-bit. Weak spots: no British voices, no explicit shouting or speed control (the outraged '
               'lines rise ~+9 st in pitch, but whether they read as yelled needs ears; the disclaimer is only ~40% '
               'faster than her normal rate), and DING (leo) is a mid-range '
               'American baritone (median F0 ~118 Hz), not deep or grand without the existing pitch-down FX chain.',
    'casting': {
        'ding': {'primary': 'leo', 'second': 'zac',
                 'why': 'only 3 male voices. leo: lowest pitch on calm lines, most pitch movement, cleanest; zac: '
                        'slowest/grandest pacing but flatter and prone to long gaps; dan: expressive but pitched '
                        'high (180-250 Hz when emphatic), wrong for a cauldron.'},
        'yi': {'primary': 'leah', 'second': 'mia',
               'why': 'leah: brightest (median F0 ~220-260 Hz), most expressive with tags; mia: bright and quick, a '
                      'little flatter; jess quick but lower/darker; tara and zoe slower with long internal pauses.'},
    },
    'objective_summary': {
        'orpheus': {'leo': {'f0_hz': 118, 'f0_std_st': 3.85, 'loud_range_db': 26.5, 'words_per_s': 2.73, 'wer': 0.043},
                    'zac': {'f0_hz': 124, 'f0_std_st': 3.06, 'loud_range_db': 22.3, 'words_per_s': 1.89, 'wer': 0.03},
                    'leah': {'f0_hz': 220, 'f0_std_st': 3.68, 'loud_range_db': 24.7, 'words_per_s': 2.3, 'wer': 0.027},
                    'mia': {'f0_hz': 221, 'f0_std_st': 3.23, 'loud_range_db': 22.7, 'words_per_s': 2.69, 'wer': 0.05}},
        'kokoro_baseline': {k['file']: {x: k[x] for x in ('f0_hz', 'f0_std_st', 'loud_range_db', 'wer', 'seconds')}
                            for k in kokoro},
        'notes': 'Kokoro takes speak different (longer) lines, so this is indicative only. wer here = WER vs `text` '
                 'ignoring interjections and Parakeet homophones (every one/everyone, Zhou/Joe, cry into/crying to); '
                 'raw wer is per sample. F0 std is per take, in semitones about the take median.',
        'variants': 'Mean F0 std (st) leo restrained/pushed/directed 3.73/3.90/3.87, loudness range 25.1/25.2/27.8 dB; '
                    'leah 3.38/3.89/3.73, 22.2/24.5/26.0 dB.',
    },
    'samples': samples,
}
json.dump(manifest, open(os.path.join(OUT, 'manifest.json'), 'w'), indent=1)
print(len(samples), 'samples ->', OUT)
