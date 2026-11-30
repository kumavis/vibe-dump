# Avatar Mini Commander study data

The journal shows balance changes across **939,142 completed games**. This directory contains the frozen decks, simulation records, scripts, engine patches, analysis, and the original standalone journal. The study archive stays in the GitHub repository.

Download `avatar-mini-commander-study.tar.gz` and `SHA256SUMS` from this directory. Verify it and extract it from the directory containing the download.

```sh
shasum -a 256 -c SHA256SUMS
tar -xzf avatar-mini-commander-study.tar.gz
cd avatar-mini-commander-study
python3 scripts/build-blog-data.py
```

Inside the archive, start with these files.

| File | Contents |
| --- | --- |
| `README.md` | Study rules, experiment history, and build instructions |
| `results/evolution-gorge-worst-pair-001/playtest-guide.md` | Current five decklists and how to play them |
| `results/evolution-gorge-worst-pair-001/comparison.json` | Original 12-cycle holdout |
| `results/evolution-gorge-worst-pair-001/report.md` | Twelve worst-matchup cycles and Gorge pilot audits |
| `results/gorge-historical-holdout-001/report.md` | Equal-allocation historical comparison and independent Gorge confirmation |
| `results/forge-browser-finalist-001/report.md` | Forge ranking on the five current decks |
| `research/acquisition-browser-finalist.json` | Current illustrated buying list and overlap |
| `results/forge-illustrated-calibration-001/report.md` | How the previous lineup ranked in Forge |
| `results/toph-matched-replays/report.md` | Matched Forge and Gorge action traces |
| `results/forge-toph-pilot-001/report.md` | Independent Forge trials of earlier casting and counter stacking |

The checked-out engine branches are available separately. [Forge fork](https://github.com/kumavis/forge/tree/avatar-mini-commander) · [Gorge fork](https://github.com/kumavis/gorge/tree/avatar-mini-commander)
