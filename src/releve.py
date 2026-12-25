#!/usr/bin/env python3
"""Outil du relevé automatique des cafés (tâche « Torréo – relevé quotidien des cafés »).

Il fait tout ce qui est mécanique (choix des enseignes, écritures, copie du site),
pour que la tâche n'ait plus qu'à lire les pages et noter ce qui a changé.

  releve.py plan FICHIER... [--n 45] [--h 5]   exports de la base (db_list, as_file) -> liste à relever
  releve.py noter NOTES                        notes -> fichiers à écrire en base (db_write_files)
  releve.py fin "phrase" --pages N             meta/tries et meta/status -> fichiers à écrire
  releve.py publier                            data/*.json, commit et push

Format des notes, une par ligne (n = numéro d'enseigne, c = numéro de café, tels que donnés par plan) :
  n ok            catalogue lu en entier ; les cafés non cités sont inchangés
  n partiel       catalogue lu en partie
  n echec         site bloqué ou catalogue introuvable
  n.c 14.5/250    nouveau prix et poids en grammes
  n.c oui | non   disponible | épuisé
  n.c absent      absent d'un catalogue lu en entier
  n + {json}      nouveau café (name et url obligatoires)
  n eshop URL     nouvelle adresse de la page cafés
  Hn vu           site consulté pour les horaires, rien à écrire
  Hn {json}       week et/ou social trouvés
"""
import datetime as dt, json, os, re, subprocess, sys, unicodedata

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TMP = os.path.join(ROOT, '.releve')
STATE = os.path.join(TMP, 'etat.json')
CAFE = {'name', 'origin', 'region', 'producer', 'variety', 'process', 'altitude', 'notes', 'use', 'decaf',
        'price', 'grams', 'available', 'lowStock', 'url', 'imageUrl'}


def now():
    return dt.datetime.now(dt.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')


def age_h(iso):
    """Âge en heures d'une date ISO ; très grand si elle manque."""
    try:
        return (dt.datetime.now(dt.timezone.utc) - dt.datetime.fromisoformat(iso.replace('Z', '+00:00'))).total_seconds() / 3600
    except (AttributeError, ValueError):
        return 1e9


def load():
    with open(STATE, encoding='utf-8') as f:
        return json.load(f)


def save(st):
    os.makedirs(TMP, exist_ok=True)
    with open(STATE + '.tmp', 'w', encoding='utf-8') as f:
        json.dump(st, f, ensure_ascii=False)
    os.replace(STATE + '.tmp', STATE)


def one_line(v):
    return re.sub(r'\s+', ' ', str(v)).strip()


# ---- plan

def read_exports(paths):
    base = {'shops': {}, 'coffees': {}, 'meta': {}}
    for p in paths:
        with open(p, encoding='utf-8') as f:
            for line in f:
                line = line.strip()
                if not line.startswith('{'):
                    continue
                d = json.loads(line)
                if 'id' not in d or not isinstance(d.get('data'), dict):
                    continue
                kind = 'meta' if d['id'] in ('status', 'tries') else 'coffees' if 'shop' in d['data'] else 'shops'
                base[kind][d['id']] = {'data': d['data'], 'v': d['version']}
    return base


def plan(paths, n, nh):
    base = read_exports(paths)
    shops, coffees = base['shops'], base['coffees']
    if len(shops) < 3000 or len(coffees) < 2500 or set(base['meta']) != {'status', 'tries'}:
        sys.exit(f"Lecture incomplète : {len(shops)} adresses, {len(coffees)} cafés, meta {sorted(base['meta'])}. Relire toutes les pages.")
    tries = base['meta']['tries']['data']
    failed, seen = tries.get('catalog', {}), tries.get('hours', {})
    by = {}
    for cid, c in coffees.items():
        by.setdefault(c['data']['shop'], []).append(cid)

    def due(i, wait_h):
        s = shops[i]['data']
        return not s.get('catalogFrom') and age_h(s.get('checkedAt')) > 20 and age_h(failed.get(i)) > wait_h
    old = lambda ids: sorted(ids, key=lambda i: shops[i]['data'].get('checkedAt') or '')
    with_c = old(i for i in by if i in shops and due(i, 120))
    pending = old(i for i, s in shops.items() if i not in by and s['data'].get('catalog') == 'pending' and s['data'].get('site') and due(i, 168))
    empty = old(i for i, s in shops.items() if i not in by and s['data'].get('catalog') == 'eshop' and due(i, 168))
    todo = (with_c + pending + empty)[:n]
    hours = [i for i, s in shops.items() if s['data'].get('site') and not s['data'].get('week')
             and s['data'].get('hoursSrc') != 'shop' and age_h(seen.get(i)) > 720]
    hours = sorted(hours, key=lambda i: ('spe' in shops[i]['data'], i))[:nh]

    st = {'base': base, 'todo': todo, 'hours': hours, 'cafes': {}, 'done': {}, 'new': 0, 'gone': 0, 'hdone': 0,
          'due': len(with_c), 'batch': 0}
    print(f'{len(todo)} enseignes à relever (sur {len(with_c)} dues avec des cafés)')
    for k, i in enumerate(todo, 1):
        s = shops[i]['data']
        ids = sorted(by.get(i, []))
        st['cafes'][str(k)] = ids
        print(f"== {k} {one_line(s['name'])} | {one_line(s.get('eshop') or s.get('site') or 'site à trouver')}")
        for j, cid in enumerate(ids, 1):
            c = coffees[cid]['data']
            price = f"{c.get('price', '?')}/{c.get('grams', '?')}"
            print(f"{j} {one_line(c['name'])[:48]} {price}{'' if c.get('available', True) else ' épuisé'}")
    if hours:
        print('-- Horaires et réseaux')
    for k, i in enumerate(hours, 1):
        s = shops[i]['data']
        print(f"H{k} {one_line(s['name'])} | {one_line(s['site'])}{'' if s.get('social') else ' | réseau manquant'}")
    save(st)


# ---- noter

def slug(t):
    t = unicodedata.normalize('NFKD', t).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+', '-', t).strip('-')[:80]


def price_of(txt):
    m = re.fullmatch(r'(\d+(?:[.,]\d+)?)(?:/(\d+))?', txt)
    if not m:
        raise ValueError(f'prix illisible : {txt}')
    p, g = float(m[1].replace(',', '.')), int(m[2]) if m[2] else None
    if not 2 <= p <= 300 or (g is not None and not 100 <= g <= 5000):
        raise ValueError(f'prix ou poids invraisemblable : {txt}')
    return int(p) if p == int(p) else p, g


def clean_new(d):
    d = {k: v for k, v in d.items() if k in CAFE and v not in (None, '', [])}
    if not d.get('name') or not str(d.get('url', '')).startswith('https://'):
        raise ValueError('nouveau café sans name ou sans url https')
    if 'imageUrl' in d and not str(d['imageUrl']).startswith('https://'):
        del d['imageUrl']
    if 'price' in d:
        price, grams = price_of(f"{d['price']}/{d['grams']}" if 'grams' in d else str(d['price']))
        d['price'] = price
        if grams:
            d['grams'] = grams
    d.setdefault('available', True)
    return d


def check_week(w):
    ok = isinstance(w, list) and len(w) == 7 and all(
        isinstance(day, list) and all(isinstance(r, list) and len(r) == 2 and all(re.fullmatch(r'\d\d:\d\d', str(h)) for h in r) for r in day)
        for day in w)
    if not ok or not any(w):
        raise ValueError('week mal formé')
    return w


def noter(path):
    st = load()
    base, t = st['base'], now()
    shops, coffees, tries = base['shops'], base['coffees'], base['meta']['tries']['data']
    tries.setdefault('catalog', {}), tries.setdefault('hours', {})
    ops, deletes, errors = {}, [], []

    def put(coll, i, **f):
        cur = base[coll].get(i, {}).get('data', {})
        f = {k: v for k, v in f.items() if cur.get(k) != v}
        if f:
            ops.setdefault((coll, i), {}).update(f)

    with open(path, encoding='utf-8') as f:
        lines = [x.strip() for x in f if x.strip()]
    status = dict(st['done'])
    for x in lines:
        m = re.fullmatch(r'(\d+) (ok|partiel|echec)', x)
        if m:
            status[m[1]] = m[2]
    for x in lines:
        try:
            if m := re.fullmatch(r'H(\d+) (.+)', x):
                i = st['hours'][int(m[1]) - 1]
                tries['hours'][i] = t
                if m[2] == 'vu':
                    continue
                d, f = json.loads(m[2]), {}
                if d.get('week'):
                    f.update(week=check_week(d['week']), hoursSrc='site', hoursAt=t)
                if str(d.get('social', '')).startswith('https://'):
                    f['social'] = d['social'].split('?')[0] if 'profile.php' not in d['social'] else d['social']
                if f:
                    put('shops', i, **f)
                    st['hdone'] += 1
                continue
            m = re.fullmatch(r'(\d+)(?:\.(\d+))? (.+)', x)
            if not m or not 1 <= int(m[1]) <= len(st['todo']):
                raise ValueError('ligne non comprise')
            k, i, what = m[1], st['todo'][int(m[1]) - 1], m[3]
            if k not in status:
                raise ValueError("enseigne sans ligne ok, partiel ou echec")
            if m[2]:
                cid = st['cafes'][k][int(m[2]) - 1]
                c = coffees[cid]['data']
                if what in ('oui', 'non'):
                    put('coffees', cid, available=what == 'oui', checkedAt=t)
                elif what == 'absent':
                    if status[k] != 'ok':
                        raise ValueError('absent refusé : catalogue non lu en entier')
                    if c.get('available', True):
                        put('coffees', cid, available=False, checkedAt=t)
                        st['gone'] += 1
                    elif age_h(c.get('checkedAt')) > 720:
                        deletes.append(cid)
                else:
                    p, g = price_of(what)
                    if g and c.get('grams') and g != c['grams']:
                        raise ValueError(f"format différent de la base ({c['grams']} g), prix ignoré")
                    put('coffees', cid, price=p, checkedAt=t, **({'grams': g} if g else {}))
            elif what in ('ok', 'partiel'):
                keep = shops[i]['data'].get('catalog') == 'menu'
                put('shops', i, checkedAt=t, **({} if keep else {'catalog': 'eshop'}))
                tries['catalog'].pop(i, None)
                for j, s in shops.items():
                    if s['data'].get('catalogFrom') == i:
                        put('shops', j, checkedAt=t)
            elif what == 'echec':
                tries['catalog'][i] = t
            elif what.startswith('eshop https://'):
                put('shops', i, eshop=what[6:])
            elif what.startswith('+ '):
                d = clean_new(json.loads(what[2:]))
                cid = f"{i}--{slug(d['url'].rstrip('/').split('/')[-1].split('?')[0]) or slug(d['name'])}"
                if cid in coffees or ('coffees', cid) in ops:
                    cid = f"{i}--{slug(d['name'])}"
                if cid in coffees or ('coffees', cid) in ops:
                    raise ValueError(f'café déjà en base : {cid}')
                put('coffees', cid, shop=i, firstSeen=t, checkedAt=t, **d)
                st['new'] += 1
            else:
                raise ValueError('ligne non comprise')
        except (ValueError, IndexError, KeyError, TypeError) as e:
            errors.append(f'{x[:90]} -> {e}')
    st['done'] = status
    write_ops(st, ops)
    for cid in deletes:
        print('À supprimer avec db_write :', json.dumps({'op': 'delete', 'path': f'coffees/{cid}', 'ifVersion': coffees[cid]['v']}, ensure_ascii=False))
        del coffees[cid]
    for e in errors:
        print('IGNORÉ', e)
    save(st)


def write_ops(st, ops, op='merge'):
    """Écrit un fichier par document, affiche les lots pour db_write_files et met à jour la copie locale."""
    items = []
    for (coll, i), f in ops.items():
        st['batch'] += 1
        p = os.path.join(TMP, f"{st['batch']}.json")
        with open(p, 'w', encoding='utf-8') as fh:
            json.dump(f, fh, ensure_ascii=False)
        cur = st['base'][coll].get(i)
        it = {'op': op, 'path': f'{coll}/{i}', 'file_path': p}
        if cur:
            it['ifVersion'] = cur['v']
            cur['v'] += 1
            cur['data'] = dict(f) if op == 'set' else {**cur['data'], **f}
        else:
            st['base'][coll][i] = {'data': dict(f), 'v': 1}
        items.append(it)
    for k in range(0, len(items), 50):
        print(f'db_write_files, lot de {len(items[k:k + 50])} :')
        print(json.dumps(items[k:k + 50], ensure_ascii=False, separators=(',', ':')))
    if not items:
        print('Rien à écrire.')


# ---- fin et publication

def fin(phrase, pages):
    st = load()
    meta, vals = st['base']['meta'], list(st['done'].values())
    good = sum(v != 'echec' for v in vals)
    tries = meta['tries']['data']
    tries['hours'] = {i: d for i, d in tries.get('hours', {}).items() if age_h(d) < 720}
    coffees = st['base']['coffees']
    checked = sum(len(st['cafes'][k]) for k, v in st['done'].items() if v != 'echec')
    note = (f"{good} enseignes relevées, {len(vals) - good} sans succès, {max(0, st['due'] - len(vals))} encore dues ; "
            f"{st['new']} nouveaux cafés, {st['gone']} devenus absents, {st['hdone']} fiches complétées ; {pages} pages lues. {phrase}").strip()
    write_ops(st, {('meta', 'tries'): tries}, 'set')
    write_ops(st, {('meta', 'status'): {'lastRun': now(), 'shopsChecked': good, 'coffeesFound': checked + st['new'],
                                       'photos': sum('img' in c['data'] for c in coffees.values()), 'note': note}})
    save(st)
    print(note)


def publier():
    st = load()

    def git(*a):
        r = subprocess.run(['git', '-C', ROOT, *a], capture_output=True, text=True)
        if r.returncode:
            sys.exit(f'git {a[0]} a échoué : {r.stderr.strip()}')
        return r.stdout.strip()
    git('pull', '-q', '--rebase')
    for name, obj in (('shops', {i: d['data'] for i, d in st['base']['shops'].items()}),
                      ('coffees', {i: d['data'] for i, d in st['base']['coffees'].items()}),
                      ('meta', st['base']['meta']['status']['data'])):
        with open(os.path.join(ROOT, 'data', name + '.json'), 'w', encoding='utf-8') as f:
            json.dump(obj, f, ensure_ascii=False, separators=(',', ':'), sort_keys=True)
    changed = git('status', '--porcelain', 'data')
    if not changed and not git('rev-list', '@{u}..HEAD'):
        return print('Aucun changement à publier.')
    git('add', 'data')
    if changed:
        git('-c', 'user.name=brandyblue-lab', '-c', 'user.email=371385839+brandyblue-lab@users.noreply.github.com',
            'commit', '-qm', f'Relevé du {now()[:10]}')
    git('push', '-q', 'origin', 'HEAD:main')
    print('Publié :', git('log', '-1', '--format=%h %s'), '|', git('show', '--shortstat', '--format='))


def main(a):
    def opt(name, default):
        if name in a:
            k = a.index(name)
            v = int(a[k + 1])
            del a[k:k + 2]
            return v
        return default
    if a[:1] == ['plan']:
        n, nh = opt('--n', 45), opt('--h', 5)
        plan(a[1:], n, nh)
    elif a[:1] == ['noter'] and len(a) == 2:
        noter(a[1])
    elif a[:1] == ['fin']:
        pages = opt('--pages', 0)
        fin(' '.join(a[1:]), pages)
    elif a == ['publier']:
        publier()
    else:
        sys.exit(__doc__)


if __name__ == '__main__':
    main(sys.argv[1:])
