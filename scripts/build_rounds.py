"""Builds src/games/rarity/rounds/*.json from the scripts/rounds_part*.py sources."""
import importlib.util, json, math, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'src', 'games', 'rarity', 'rounds')
METHOD = ("Shares are AI-estimated (by Claude) percentages of players who would give each answer first, "
          "judged from how famous the answer is, how directly it fits the prompt, and how large the answer pool is. "
          "Rarity = 40 × log10(100 ÷ share), capped at 100. They are estimates, not measured survey data.")
rounds = {}
for f in sorted(os.listdir(HERE)):
    if f.startswith('rounds_part') and f.endswith('.py'):
        spec = importlib.util.spec_from_file_location(f[:-3], os.path.join(HERE, f))
        m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
        rounds.update(m.R)
os.makedirs(OUT, exist_ok=True)
for rid, r in rounds.items():
    answers = []
    seen = set()
    for line in r['answers'].strip().splitlines():
        name, rest = line.split(':', 1)
        parts = rest.split('|')
        share = float(parts[0])
        if share < 0.005: continue  # drop joke/placeholder lines
        key = name.lower()
        if key in seen: sys.exit(f'duplicate {name} in {rid}')
        seen.add(key)
        a = {'name': name, 'share': share}
        if len(parts) > 1: a['aliases'] = parts[1:]
        answers.append(a)
    out = {'id': rid, 'prompt': r['prompt'], 'topic': r['topic'], 'difficulty': r['difficulty'],
           'source': 'ai-estimated', 'method': METHOD, 'answers': answers}
    with open(os.path.join(OUT, rid + '.json'), 'w') as fh:
        json.dump(out, fh, ensure_ascii=False, indent=1)
    print(rid, len(answers))
