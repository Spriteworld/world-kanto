#!/usr/bin/env python3
"""
FRLG's doors that open: SILPH CO.'s, which the CARD KEY opens, the POKéMON MANSION's, which its statues' secret switch
swaps, CINNABAR GYM's quiz doors, the barrier before GIOVANNI in the ROCKET HIDEOUT, and the ELITE FOUR's: the way in
shuts behind the player, and the way on opens once that room's member is beaten in this run of the League.

pokefirered draws them with `setmetatile` (data/scripts/{silphco_doors,pokemon_mansion}.inc and the maps' scripts.inc).
Here the masters have the maps with every door open, and what a closed door looks like is laid over that on the
`ground` layer (what is drawn over the player on `middle`), under `placeable` objects that a flag hides (`hidden_if`,
docs/map_building.md). What opens them are `trigger` objects with our commands (docs/scriptables.md); the texts are the
decomp's.

build_kanto_frlg.py uses this when it builds a map. Run it by itself to put them in the master as it is, without
rebuilding it (hand edits stay; a rerun changes nothing). New tiles rewrite frlg_extra, which frlg_reads.py tags:

    python3 worlds/kanto/master/maps/frlg_doors.py && python3 worlds/kanto/master/maps/frlg_reads.py
    python3 worlds/_mapbuild/update_maps.py kanto
"""
import functools
import pathlib
import re
import sys

HERE = pathlib.Path(__file__).parent

SILPH = tuple(f'SilphCo_{i}F' for i in range(2, 12))
MANSION = ('PokemonMansion_1F', 'PokemonMansion_2F', 'PokemonMansion_3F', 'PokemonMansion_B1F')
HIDEOUT = 'RocketHideout_B4F'
GYM = 'CinnabarIsland_Gym'
LEAGUE = {f'PokemonLeague_{w}sRoom': w for w in ('Lorelei', 'Bruno', 'Agatha', 'Lance')}
MAPS = SILPH + MANSION + (HIDEOUT, GYM) + tuple(LEAGUE)

MANSION_FLAG = 'pokemon_mansion_switch_state'
HIDEOUT_GRUNTS = ('RocketHideoutBF4Grunt', 'RocketHideoutBF4Grunt2')   # placed by hand

# The gym's six quizzes: (the right answer is YES, who battles over a wrong one). Its trainers are placed by hand.
QUIZZES = [
    (True, 'CinnabarGymBurglar1'), (False, 'CinnabarGymNerd3'), (False, 'CinnabarGymNerd2'),
    (False, 'CinnabarGymDerek'), (True, 'CinnabarGymBurglar3'), (False, 'CinnabarGymBurglar2'),
]


def _c(cmd, **value):
    return {'propertytype': f'cmd-{cmd}', 'type': 'class', 'value': {'cmd': cmd, **value}}


def _if(comparison, *flags):
    return {'comparison': comparison, 'type': 'flag', 'value': [{'type': 'string', 'value': f} for f in flags]}


def _if_flag(key, then, other):
    return _c('if_flag', key=key, value='true', then=then, **{'else': other})


def place_of(m, n, fm):
    """(our name of FRLG map `n`, where its (0, 0) is in the master `m`)."""
    import frlg_puzzles as P
    if n == GYM:   # built by hand, on FRLG's coordinates
        return 'CinnabarGym', m.location('CinnabarGym')
    return P.loc_name(n), P.offset(m, P.loc_name(n), fm)


# ── What the doors look like ───────────────────────────────────────────────

@functools.cache
def _metatiles():
    import build_kanto_frlg as B
    h = (pathlib.Path(B.DEFAULT_DECOMP) / 'include/constants/metatile_labels.h').read_text()
    return {k: int(v, 0) for k, v in re.findall(r'#define (METATILE_\w+)\s+(0x[0-9A-Fa-f]+)', h)}


@functools.cache
def _source(path):
    import build_kanto_frlg as B
    return (pathlib.Path(B.DEFAULT_DECOMP) / path).read_text()


def _drawn(path, label):
    """{(x, y): (metatile, blocks)} that the script `label` draws."""
    body = re.search(rf'^{label}::[^\n]*\n(.*?)(?=^\w+::|\Z)', _source(path), re.S | re.M)[1]
    out = {}
    for x, y, m, solid in re.findall(r'setmetatile\s+(\d+),\s*(\d+),\s*(METATILE_\w+)(?: \| \w+)?, (\w+)', body):
        out[int(x), int(y)] = (_metatiles()[m], solid not in ('0', 'FALSE'))
    assert out, label
    return out


def doors(n, fm):
    """[(name, {(x, y): (metatile, blocks)} shut, {…} open, when it is open)] of FRLG map `n`."""
    built = lambda cells: {c: (fm.metatile(*c), bool(fm.collision(*c))) for c in cells}
    if n in SILPH:
        path, floor = 'data/scripts/silphco_doors.inc', n.split('_')[1]
        out = []
        for label in re.findall(rf'^EventScript_Close{floor}Door\d*(?=::)', _source(path), re.M):
            k = label.split('Door')[1]
            shut = _drawn(path, label)
            out.append((f'Door{k}', shut, built(shut), _if('eq', silph_flag(n, k))))
        return out
    if n in MANSION:
        path, floor = 'data/scripts/pokemon_mansion.inc', n.split('_')[1]
        pressed = _drawn(path, f'PokemonMansion_EventScript_PressSwitch_{floor}')
        reset = built(pressed)
        # The script draws a statue's head with no collision, whatever the map has there: it stays as it is.
        pressed = {c: (m, reset[c][1] if _statue(m) else s) for c, (m, s) in pressed.items()}
        return [('Switch', reset, pressed, _if('eq', MANSION_FLAG))]
    if n == HIDEOUT:
        path = f'data/maps/{n}/scripts.inc'
        shut = _drawn(path, 'RocketHideout_B4F_EventScript_SetBarrier')
        return [('Barrier', shut, built(shut), _if('eq', *(f'trainer_defeated_{g}' for g in HIDEOUT_GRUNTS)))]
    if n == GYM:
        out = []
        for k, (_, trainer) in enumerate(QUIZZES, 1):
            opened = _drawn(f'data/maps/{n}/scripts.inc', f'CinnabarIsland_Gym_EventScript_OpenDoor{k}')
            out.append((f'Door{k}', built(opened), opened,
                        _if('in', quiz_flag(k), f'trainer_defeated_{trainer}', 'has_volcanobadge')))
        return out
    if n in LEAGUE:
        who, lance = LEAGUE[n], LEAGUE[n] == 'Lance'
        path = 'data/scripts/pokemon_league.inc'
        opened = _drawn(path, 'PokemonLeague_EventScript_SetDoorOpen' + ('Lance' if lance else ''))
        shut = _drawn(f'data/maps/{n}/scripts.inc', f'{n}_EventScript_SetEntryClosed') if lance else \
            _drawn(path, 'PokemonLeague_EventScript_CloseEntry')
        return [('Exit', built(opened), opened, _if('eq', beaten_flag(who))),
                ('Entry', shut, built(shut), _if('nin', entered_flag(who)))]
    return []


def _statue(m):
    return any(v == m and 'Statue' in k and 'PokemonMansion' in k for k, v in _metatiles().items())


def _until(cond):
    """When `cond` doesn't hold."""
    assert cond['comparison'] in ('in', 'nin') or len(cond['value']) == 1, cond
    return {**cond, 'comparison': 'in' if cond['comparison'] == 'nin' else 'nin'}


def silph_flag(n, k):
    return f"silph_{n.split('_')[1].lower()}_door" + (f'_{k}' if k else '')


def quiz_flag(k):
    return f'cinnabar_gym_quiz_{k}'


def beaten_flag(who):
    """Set while that member of the ELITE FOUR is beaten in this run (their `beaten-flag`)."""
    return f'league_{who.lower()}_beaten'


def entered_flag(who):
    """Set once the player has walked into that member's room in this run (cleared by frlg_league_again.py `new_run`)."""
    return f'league_{who.lower()}_entered'


def _walk_in(n):
    """The steps that FRLG walks the player into a League room, less those our landing has done already."""
    if LEAGUE[n] != 'Lance':
        return ['up'] * 3
    label = f'{n}_Movement_WalkThroughCorridor'
    body = _source(f'data/maps/{n}/scripts.inc').split(f'{label}::')[1].split('step_end')[0]
    return re.findall(r'walk_(\w+)', body)[1:]


def _layers(pair, m):
    """(image of the metatile's part under the player, the part over them or None)."""
    import build_kanto_frlg as B
    import frlg_decomp as F
    if F.layer_type(pair.attr(m)) == F.LAYER_COVERED or pair.is_empty(m, 1):
        return B.key16(pair.render(m, (0, 1), backdrop=True)), None
    return B.key16(pair.render(m, (0,), backdrop=True)), B.key16(pair.render(m, (1,)))


def plan(n, cat, fm):
    """What the doors of FRLG map `n` need, in its tiles: ({(layer, x, y): gid}, [placeable, as frlg_puzzles.objects])."""
    import frlg_puzzles as P
    tiles, out = {}, []

    def gid(key, blocks):
        want = {'ge_collide': True} if blocks else {}
        return cat.get(key, want, lambda p: p == want)

    for name, shut, opened, when in doors(n, fm):
        over = {}   # (drawn while the door is open, layer) → its cells
        for c in shut:
            if shut[c] == opened[c]:
                continue
            # The map has the one that can be walked on, and the other goes over it.
            swap = opened[c][1] and not shut[c][1]
            base, cover = (shut, opened) if swap else (opened, shut)
            low, high = _layers(fm.pair, base[c][0])
            if base[c][0] != fm.metatile(*c):
                tiles['floor', *c] = gid(low, base[c][1])
                tiles['subground', *c] = 0
                tiles['top', *c] = gid(high, False) if high else 0
            low, top = _layers(fm.pair, cover[c][0])
            tiles['ground', *c] = gid(low, cover[c][1])
            over.setdefault((swap, 'ground'), set()).add(c)
            if top == high:
                continue
            if top:
                tiles['middle', *c] = gid(top, False)
                over.setdefault((swap, 'middle'), set()).add(c)
            if high:   # goes while the other is there
                over.setdefault((not swap, 'top'), set()).add(c)
        for (swap, layer), cells in sorted(over.items()):
            cond = _until(when) if swap else when
            tag = ('Open' if swap else '') + {'ground': '', 'middle': 'Top', 'top': 'Wall'}[layer]
            for i, (x, y, w, h) in enumerate(P._rects(cells), 1):
                out.append((f'{name}{tag}' + (f'_{i}' if i > 1 else ''), 'placeable', x, y, w, h,
                            {'hidden_if': cond, **({'layer': layer} if layer != 'ground' else {}),
                             **({'hide-sound': 'door'} if n in LEAGUE and name == 'Exit' and layer == 'ground' and i == 1 else {})}))
    return tiles, out


# ── What opens them ────────────────────────────────────────────────────────

def triggers(n, fm, texts):
    """[(name, type, x, y, w, h, props)] of what is read or pressed on FRLG map `n`, as frlg_puzzles.objects."""
    def say(label, cmd='text', **more):
        return _c(cmd, text=texts[label], **more)

    def trigger(name, b, script, **props):
        return (name, 'trigger', b['x'], b['y'], 1, 1, {**props, 'script': script})

    events, out = fm.json.get('bg_events', []), []
    if n in SILPH:
        seen = {}
        for b in events:
            k = re.search(r'EventScript_Door(\d*)$', b.get('script', ''))
            if not k:
                continue
            k, flag = k[1], silph_flag(n, k[1])
            seen[k] = seen.get(k, 0) + 1
            out.append(trigger(f'Door{k}Lock{seen[k]}', b, [_if_flag(flag, [say('Text_TheDoorIsOpen')], [
                _c('if_has_item', item='card_key', then=[
                    _c('play_sound', key='level_up'), say('Text_CardKeyOpenedDoor'),
                    _c('set_flag', key=flag, value=True), _c('play_sound', key='unlock'),
                ], **{'else': [say('Text_ItNeedsCardKey')]})])]))
    if n in MANSION:
        statues = [b for b in events if b.get('script', '').endswith('_EventScript_Statue')]
        assert statues, n
        for i, b in enumerate(statues, 1):
            out.append(trigger(f'Switch{i}', b, [say('PokemonMansion_Text_PressSecretSwitch', 'yes_no', yes=[
                say('PokemonMansion_Text_WhoWouldnt'),
                _if_flag(MANSION_FLAG, [_c('set_flag', key=MANSION_FLAG, value=False)],
                         [_c('set_flag', key=MANSION_FLAG, value=True)]),
                _c('play_sound', key='unlock'),
            ], no=[say('PokemonMansion_Text_NotQuiteYet')])], **{'player-facing': 'up'}))
    if n == GYM:
        text = 'CinnabarIsland_Gym_Text_'
        for b in events:
            q = re.search(r'EventScript_Quiz(\d)(Left|Right)$', b.get('script', ''))
            if not q:
                continue
            k = int(q[1])
            yes, trainer = QUIZZES[k - 1]
            right = [_c('play_sound', key='level_up'), say(text + 'CorrectGoOnThrough'), _if_flag(quiz_flag(k), [], [
                _c('play_sound', key='unlock'), _c('set_flag', key=quiz_flag(k), value=True)])]
            wrong = [_c('play_sound', key='boo'), say(text + 'SorryBadCall'),
                     _if_flag(f'trainer_defeated_{trainer}', [], [
                         _c('fight_trainer', trainer=trainer),
                         _if_flag(f'trainer_defeated_{trainer}', [_c('play_sound', key='unlock')], [])])]
            out.append(trigger(f'Quiz{k}{q[2]}', b, [
                say(text + 'PokemonQuizRules'),
                say(f'{text}QuizQuestion{k}', 'yes_no', yes=right if yes else wrong, no=wrong if yes else right),
            ], **{'player-facing': 'up'}))
    if n in LEAGUE:
        import frlg_puzzles as P
        import frlg_script as K
        loc, flag = P.loc_name(n), entered_flag(LEAGUE[n])
        out.append(K.on_load('WalkIn', [K.at_landing(f'{loc}W0', [
            K.walk('player', *_walk_in(n)), K.sound('unlock'), K.flag(flag)])], K.when('nin', flag)))
    return out


# ── Patching the master ────────────────────────────────────────────────────

def main():
    sys.path.insert(0, str(HERE))
    import build_kanto_frlg as B
    import frlg_decomp as F
    import frlg_events as E
    import frlg_puzzles as P
    d = F.Decomp(str(B.DEFAULT_DECOMP))
    texts = E.Scripts(B.DEFAULT_DECOMP).text
    m = P.MasterText(B.INSIDE_MASTER)
    extra = B.ExtraTileset()
    cat = B.Catalogue(m.data, extra)
    for n in MAPS:
        fm = d.load_map(n)
        loc, (ox, oy) = place_of(m, n, fm)
        tiles, placed = plan(n, cat, fm)
        for (layer, x, y), gid in sorted(tiles.items()):
            m.tile(layer, ox + x, oy + y, gid)
        for lname, objs in (('placeables', placed), ('interactions', triggers(n, fm, texts))):
            for name, otype, x, y, w, h, props in objs:
                m.put(loc + name, otype, ox + x, oy + y, w, h, props, layer=lname)
        if n in LEAGUE:   # the member is placed by hand, and FRLG's warp takes a player who walks into the shut door
            who = LEAGUE[n]
            m.add_props(loc + who, {'beaten-flag': beaten_flag(who)})
            m.add_props(loc + 'Warp1', {'only_if': _if('eq', beaten_flag(who))})
        print(f'{loc}: {len(placed)} placeables')
    if extra.added:
        extra.save()
        print(f'{extra.added} tiles added to {B.EXTRA_NAME}: run frlg_reads.py')
    print(m.path.name, 'written' if m.save() else 'unchanged')


if __name__ == '__main__':
    main()
