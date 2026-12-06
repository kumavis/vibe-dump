"""Which files are a voice preset's target-speaker prompt, and the English-prompted Dia takes of a line."""
import glob, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import synth

REV = synth.REV


def target_files(voice):
    k = synth.VOICES[voice][0]
    p = synth.CLIPS[k][0]
    return p if isinstance(p, list) else [p]


def english_files(lid):
    pat = {'y3': ['y3__cast-isabella__t*.wav', 'y3__alt-emma__t1.wav'], 'd6': ['d6__cast-lewis__t*.wav']}
    if lid in pat:
        return sorted(f for g in pat[lid] for f in glob.glob(os.path.join(REV, 'dia', g)))
    sp = 'y' if lid.startswith('y') else 'd'
    return sorted(glob.glob(os.path.join(REV, 'dia', f'{sp}*__{"alt-emma" if sp == "y" else "cast-lewis"}__t*.wav')))
