# Avatar Mini Commander study data

The journal shows balance changes across **500,230 completed games**. This directory contains the frozen decks, simulation records, scripts, engine patches, analysis, and the original standalone journal. The study archive stays in the GitHub repository.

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
| `results/evolution-gorge-worst-pair-001/comparison.json` | Final Gorge matchup data |
| `results/evolution-gorge-worst-pair-001/report.md` | Twelve worst-matchup cycles and Gorge pilot audits |
| `results/forge-illustrated-calibration-001/report.md` | How the previous lineup ranked in Forge |
| `results/toph-matched-replays/report.md` | Matched Forge and Gorge action traces |
| `results/forge-toph-pilot-001/report.md` | Independent Forge trials of earlier casting and counter stacking |

The checked-out engine branches are available separately. [Forge fork](https://github.com/kumavis/forge/tree/avatar-mini-commander) · [Gorge fork](https://github.com/kumavis/gorge/tree/avatar-mini-commander)
