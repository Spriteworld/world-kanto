"""FRLG map events (NPCs, trainers, signs, static Pokémon) from the decomp.

Reads the decomp's event scripts, texts and trainer data, and classifies each
map's object and bg events into what the Kanto masters hold:

    item / hidden    item ball / hidden item           → `item`
    trainer          trainerbattle_* script            → `trainer`
    static           Pokémon sprite with a wild battle → `pkmn` (battle)
    pokemon          other Pokémon sprite              → `pkmn`
    npc              anything else                     → `npc`
    sign             bg sign with text                 → `sign`

Used by build_kanto_frlg.py; no master editing happens here.
"""
import collections
import pathlib
import re

LABEL_RE = re.compile(r'^(\w+)::?\s*$')
STRING_RE = re.compile(r'^\s*\.string\s+"(.*)"\s*$')

# FRLG sprite → project overworld texture (worlds/*/characters/sprites): the same person, under the decomp's name
# (character's scripts/build-character-sprites.py) but for these.
GFX_RENAME = {
    'OLD_MAN_1': 'old_man', 'FISHER': 'fisherman', 'TUBER_M_LAND': 'tuber_m', 'TUBER_M_WATER': 'tuber2_m',
    'SWIMMER_M_LAND': 'swimmer_m', 'SWIMMER_F_LAND': 'swimmer_f', 'SWIMMER_M_WATER': 'swimmer2_m',
    'SWIMMER_F_WATER': 'swimmer2_f', 'ROCKET_M': 'rocket_grunt_m', 'ROCKET_F': 'rocket_grunt_f',
    'NURSE': 'nurse_joy', 'POLICEMAN': 'police_man', 'PROF_OAK': 'professor_oak', 'BLUE': 'gary', 'LT_SURGE': 'surge',
}
GFX_TEXTURE = {**{g: g.lower() for g in '''
    YOUNGSTER BOY LITTLE_BOY LITTLE_GIRL RICH_BOY SITTING_BOY GBA_KID BUG_CATCHER LASS WOMAN_1 WOMAN_2 WOMAN_3 BEAUTY
    OLD_WOMAN CRUSH_GIRL BALDING_MAN MAN GENTLEMAN FAT_MAN OLD_MAN_2 OLD_MAN_LYING_DOWN MR_FUJI GYM_GUY TUBER_F CAMPER
    PICNICKER COOLTRAINER_M COOLTRAINER_F BLACK_BELT HIKER SAILOR CAPTAIN ROCKER BIKER WORKER_M WORKER_F POKE_MANIAC
    SCIENTIST BILL CELIO CHEF CLERK MG_DELIVERYMAN CHANNELER CAMERAMAN MOM DAISY GIOVANNI BROCK MISTY ERIKA KOGA
    SABRINA BLAINE LORELEI BRUNO AGATHA LANCE CABLE_CLUB_RECEPTIONIST UNION_ROOM_RECEPTIONIST TRAINER_TOWER_DUDE
'''.split()}, **GFX_RENAME}
DEFAULT_TEXTURE = 'gentleman'
# trainerPic → the battle art (worlds/_base/characters/trainer), where the name isn't the constant's own.
PIC_RENAME = {
    'RIVAL_EARLY': 'gary', 'RIVAL_LATE': 'gary_late', 'CHAMPION_RIVAL': 'gary_champion', 'POKEMANIAC': 'poke_maniac',
    'LEADER_LT_SURGE': 'surge',
}


def battle_texture(pic):
    """TRAINER_PIC_* → our battle art."""
    s = pic.removeprefix('TRAINER_PIC_')
    return PIC_RENAME.get(s) or re.sub(r'^(leader|elite_four)_', '', s.lower())


def look(gfx, pic):
    """A trainer's textures: `battle-texture` only when it isn't the overworld one's name."""
    ow, art = GFX_TEXTURE.get(gfx, DEFAULT_TEXTURE), pic and battle_texture(pic)
    return {'overworld-texture': ow, **({'battle-texture': art} if art and art != ow else {})}


# Sprites that are props, not people: no object (their item / boulder / tree
# is handled elsewhere). OLD_AMBER and the like become a sign when they talk.
PROP_GFX = {'ITEM_BALL', 'ROCK_SMASH_ROCK', 'PUSHABLE_BOULDER', 'CUT_TREE', 'SEAGALLOP', 'SS_ANNE',
            'CLIPBOARD', 'POKEDEX', 'FOSSIL', 'TOWN_MAP', 'OLD_AMBER', 'METEORITE', 'LAPRAS_DOLL'}
DIRS = ('UP', 'DOWN', 'LEFT', 'RIGHT')


def movement(mt, rng):
    """FRLG movement type → project character props."""
    words = mt.split('_')
    dirs = [w.lower() for w in words if w in DIRS]
    if 'WANDER' in words or mt.startswith('WALK_') and 'IN_PLACE' not in mt:
        x, y = rng                               # someone who only walks one way has 0 for the other
        return {'move': True, 'move-radius-x': 0 if dirs and not {'left', 'right'} & set(dirs) else x,
                'move-radius-y': 0 if dirs and not {'up', 'down'} & set(dirs) else y, 'move-rate': 1800}
    if mt == 'LOOK_AROUND' or mt.startswith('ROTATE'):
        return {'movement-behavior': 'spinner', 'spin-rate': 2000}
    if mt.startswith('FACE_') and len(dirs) > 1:
        return {'facing-direction': dirs[0], 'movement-behavior': 'spinner', 'spin-rate': 2000,
                'spin-directions': ','.join(dirs)}
    if dirs:
        return {'facing-direction': dirs[-1]}
    return {'facing-direction': 'down'}


def species_numbers(root):
    """SPECIES_X → national dex number (FRLG species ids are dex order to 251)."""
    txt = (pathlib.Path(root) / 'include/constants/species.h').read_text()
    return {m.group(1): int(m.group(2)) for m in re.finditer(r'#define SPECIES_(\w+) (\d+)\b', txt)
            if 0 < int(m.group(2)) <= 251}


def text_to_project(parts):
    """FRLG `.string` pieces → project text: \\p is a blank line (a page
    break, as the hand-made texts write it), {PLAYER}/{RIVAL} → {player}/
    {rival}, é → {e}; other control codes are dropped."""
    s = ''.join(parts)
    s = s.split('$')[0]
    s = s.replace('\\p', '\n\n').replace('\\n', '\n').replace('\\l', '\n')
    s = s.replace('{PLAYER}', '{player}').replace('{RIVAL}', '{rival}')
    s = s.replace('{PKMN}', 'PKMN').replace('{POKEBLOCK}', 'POKéBLOCK')
    s = re.sub(r'\{[A-Z_]+(?: [^}]*)?\}', '', s)
    s = s.replace('é', '{e}').replace('É', '{E}')
    s = s.replace('\\"', '"')
    return s.strip('\n')


def species_id(const):
    s = const[len('SPECIES_'):].lower()
    return {'mr_mime': 'mr_mime', 'farfetchd': 'farfetchd'}.get(s, s)


def move_name(const):
    words = const[len('MOVE_'):].split('_')
    return ' '.join(w.capitalize() for w in words)


# TM/HM number → data's item id, number and move (pokefirered include/constants/items.h ITEM_TM01_FOCUS_PUNCH …),
# the ids of data's item catalogue and HM classes ('tm01_focus_punch', 'hm01_cut').
MACHINE_IDS = {
    'TM01': 'tm01_focus_punch', 'TM02': 'tm02_dragon_claw', 'TM03': 'tm03_water_pulse', 'TM04': 'tm04_calm_mind',
    'TM05': 'tm05_roar', 'TM06': 'tm06_toxic', 'TM07': 'tm07_hail', 'TM08': 'tm08_bulk_up',
    'TM09': 'tm09_bullet_seed', 'TM10': 'tm10_hidden_power', 'TM11': 'tm11_sunny_day', 'TM12': 'tm12_taunt',
    'TM13': 'tm13_ice_beam', 'TM14': 'tm14_blizzard', 'TM15': 'tm15_hyper_beam', 'TM16': 'tm16_light_screen',
    'TM17': 'tm17_protect', 'TM18': 'tm18_rain_dance', 'TM19': 'tm19_giga_drain', 'TM20': 'tm20_safeguard',
    'TM21': 'tm21_frustration', 'TM22': 'tm22_solar_beam', 'TM23': 'tm23_iron_tail', 'TM24': 'tm24_thunderbolt',
    'TM25': 'tm25_thunder', 'TM26': 'tm26_earthquake', 'TM27': 'tm27_return', 'TM28': 'tm28_dig',
    'TM29': 'tm29_psychic', 'TM30': 'tm30_shadow_ball', 'TM31': 'tm31_brick_break', 'TM32': 'tm32_double_team',
    'TM33': 'tm33_reflect', 'TM34': 'tm34_shock_wave', 'TM35': 'tm35_flamethrower', 'TM36': 'tm36_sludge_bomb',
    'TM37': 'tm37_sandstorm', 'TM38': 'tm38_fire_blast', 'TM39': 'tm39_rock_tomb', 'TM40': 'tm40_aerial_ace',
    'TM41': 'tm41_torment', 'TM42': 'tm42_facade', 'TM43': 'tm43_secret_power', 'TM44': 'tm44_rest',
    'TM45': 'tm45_attract', 'TM46': 'tm46_thief', 'TM47': 'tm47_steel_wing', 'TM48': 'tm48_skill_swap',
    'TM49': 'tm49_snatch', 'TM50': 'tm50_overheat', 'HM01': 'hm01_cut', 'HM02': 'hm02_fly',
    'HM03': 'hm03_surf', 'HM04': 'hm04_strength', 'HM05': 'hm05_flash', 'HM06': 'hm06_rock_smash',
    'HM07': 'hm07_waterfall', 'HM08': 'hm08_dive',
}
# Item constants whose data id is not the constant lower-cased.
ITEM_RENAME = {'paralyze_heal': 'parlyz_heal'}


def item_id(const):
    """ITEM_* → data's item id: ITEM_STAR_PIECE → 'star_piece', ITEM_TM01 → 'tm01_focus_punch'."""
    s = const[len('ITEM_'):]
    if s in MACHINE_IDS:
        return MACHINE_IDS[s]
    s = s.lower()
    return ITEM_RENAME.get(s, s)


class Scripts:
    """Every script and text label in the decomp."""

    def __init__(self, root):
        root = pathlib.Path(root)
        files = sorted(root.glob('data/maps/*/scripts.inc')) + sorted(root.glob('data/maps/*/text.inc')) \
            + sorted(root.glob('data/scripts/*.inc')) + sorted(root.glob('data/text/*.inc')) \
            + [root / 'data/event_scripts.s']
        self.body = {}      # label → list of statement lines
        self.text = {}      # label → project text
        for f in files:
            label, lines, strings = None, [], []
            for raw in f.read_text(errors='replace').splitlines():
                line = raw.split('@')[0].rstrip()
                m = LABEL_RE.match(line)
                if m:
                    self._close(label, lines, strings)
                    label, lines, strings = m.group(1), [], []
                    continue
                sm = STRING_RE.match(raw)
                if sm:
                    strings.append(sm.group(1))
                elif line.strip():
                    lines.append(line.strip())
            self._close(label, lines, strings)

    def _close(self, label, lines, strings):
        if not label:
            return
        if strings:
            self.text[label] = text_to_project(strings)
        if lines:
            self.body[label] = lines

    def _walk(self, label, depth=0, seen=None):
        """Statements of `label`, following goto/call into local labels
        (first branch only), up to a few levels."""
        seen = seen if seen is not None else set()
        if label in seen or depth > 4:
            return
        seen.add(label)
        for st in self.body.get(label, []):
            yield st
            op, _, rest = st.partition(' ')
            args = [a.strip() for a in rest.split(',')]
            if op in ('goto', 'call'):
                yield from self._walk(args[0], depth + 1, seen)
                if op == 'goto':
                    return
            if op in ('end', 'return', 'releaseall', 'release') and op != 'release':
                return

    def first_text(self, label):
        """Text of the first msgbox/message the script shows, or None."""
        for st in self._walk(label):
            op, _, rest = st.partition(' ')
            if op in ('msgbox', 'message', 'textbox'):
                t = rest.split(',')[0].strip()
                if t in self.text:
                    return self.text[t]
            if op.startswith('trainerbattle'):
                return None
        return None

    # Script commands a plain text box can't stand in for: gifts, trades,
    # choices, shops, healing. Events using them need hand scripting.
    SCRIPTED_OPS = {'giveitem', 'additem', 'giveitem_msg', 'givemon', 'giveegg', 'multichoice',
                    'multichoicedefault', 'multichoicegrid', 'pokemart', 'pokemartdecoration', 'setwildbattle',
                    'trainerbattle', 'special', 'specialvar', 'checkitemspace', 'removeitem', 'yesnobox',
                    'dofieldeffect', 'warp', 'setrespawn'}
    QUIET_SPECIALS = {'SetHiddenItemFlag', 'GetPlayerFacingDirection', 'DisplayStringInMoneyBox',
                      'HideMoneyBox', 'GetPlayerXY', 'ShowTownMap', 'ShowWirelessCommunicationScreen',
                      'QuestLog_CutRecording', 'Script_FacePlayer', 'DisableMsgBoxWalkaway',
                      'SetWalkingIntoSignVars', 'Script_SetHelpContext', 'SetSeenMon'}

    def scripted(self, label):
        """The first command (all branches, a few levels deep) that makes
        `label` more than text, or None."""
        todo, seen = [(label, 0)], set()
        while todo:
            lab, depth = todo.pop()
            if lab in seen or depth > 4:
                continue
            seen.add(lab)
            for st in self.body.get(lab, []):
                op, _, rest = st.partition(' ')
                args = [a.strip() for a in rest.split(',')]
                if op == 'msgbox' and len(args) > 1 and args[1] == 'MSGBOX_YESNO':
                    return 'yes/no'
                if op in ('special', 'specialvar'):
                    if args[-1] not in self.QUIET_SPECIALS:
                        return f'{op} {args[-1]}'
                    continue
                if op in self.SCRIPTED_OPS or op.startswith('trainerbattle') or op.startswith('giveitem'):
                    return op
                for a in args:
                    if a in self.body and (op.startswith('goto') or op.startswith('call')):
                        todo.append((a, depth + 1))
        return None

    def trainer(self, label):
        """(TRAINER_X, intro, defeat, post-battle text) for a trainer script."""
        stmts = list(self._walk(label))
        for i, st in enumerate(stmts):
            op, _, rest = st.partition(' ')
            if not op.startswith('trainerbattle'):
                continue
            args = [a.strip() for a in rest.split(',')]
            const = args[0]
            if op == 'trainerbattle_no_intro':
                intro, defeat = None, self.text.get(args[1]) if len(args) > 1 else None
            else:
                intro = self.text.get(args[1]) if len(args) > 1 else None
                defeat = self.text.get(args[2]) if len(args) > 2 else None
            post = None
            for st2 in stmts[i + 1:]:
                op2, _, rest2 = st2.partition(' ')
                if op2 in ('msgbox', 'message'):
                    post = self.text.get(rest2.split(',')[0].strip())
                    break
            return const, intro, defeat, post, op
        return None

    def wild_battle(self, label):
        """SPECIES_*, level of a setwildbattle in the script, or None."""
        for st in self._walk(label):
            op, _, rest = st.partition(' ')
            if op == 'setwildbattle':
                a = [x.strip() for x in rest.split(',')]
                return a[0], int(a[1]) if a[1].isdigit() else None
        return None


class Trainers:
    """src/data/trainers.h + trainer_parties.h."""

    def __init__(self, root):
        root = pathlib.Path(root)
        th = (root / 'src/data/trainers.h').read_text()
        tp = (root / 'src/data/trainer_parties.h').read_text()
        self.parties = {}
        for m in re.finditer(r'static const struct (\w+) (\w+)\[\] = \{(.*?)\};', tp, re.S):
            mons = []
            for blk in re.findall(r'\{([^{}]*(?:\{[^{}]*\}[^{}]*)*)\}', m.group(3)):
                mon = {}
                for k, v in re.findall(r'\.(\w+)\s*=\s*([^,\n]+(?:\{[^}]*\})?)', blk):
                    mon[k] = v.strip().rstrip(',')
                mv = re.search(r'\.moves\s*=\s*\{([^}]*)\}', blk)
                if mv:
                    mon['moves'] = [x.strip() for x in mv.group(1).split(',') if x.strip() and x.strip() != 'MOVE_NONE']
                if 'species' in mon:
                    mons.append(mon)
            self.parties[m.group(2)] = mons
        self.info = {}
        for m in re.finditer(r'\[(TRAINER_\w+)\]\s*=\s*\{(.*?)\n    \},', th, re.S):
            body = m.group(2)
            g = lambda k: (re.search(r'\.' + k + r'\s*=\s*([^\n]+?),?\n', body) or [None, None])[1]
            name = re.search(r'\.trainerName\s*=\s*_\("(.*)"\)', body)
            party = re.search(r'\.party\s*=\s*\w+\((\w+)\)', body)
            items = re.search(r'\.items\s*=\s*\{([^}]*)\}', body)
            self.info[m.group(1)] = {
                'class': g('trainerClass'), 'pic': g('trainerPic'),
                'name': name.group(1) if name else '', 'double': 'TRUE' in (g('doubleBattle') or ''),
                'party': self.parties.get(party.group(1), []) if party else [],
                'items': [x.strip() for x in items.group(1).split(',')
                          if x.strip() not in ('', 'ITEM_NONE')] if items else [],
            }

    def team(self, const):
        """trainer-pokemon list values for the master."""
        out = []
        for mon in self.info.get(const, {}).get('party', []):
            v = {'level': int(mon.get('lvl', 0)), 'species': species_id(mon['species'])}
            if mon.get('heldItem') and mon['heldItem'] != 'ITEM_NONE':
                v['item'] = item_id(mon['heldItem'])
            for i, mv in enumerate(mon.get('moves', [])[:4]):
                v[f'move{i + 1}'] = move_name(mv)
            out.append({'propertytype': 'trainer-pokemon', 'type': 'class', 'value': v})
        return out

    def items(self, const):
        """The trainer's battle items (trainers.h `.items`, used by the enemy AI) as an inventory-entry list
        for `trainer-items` / start_battle `items`: one entry per item, in order, repeats counted."""
        out = []
        for it in self.info.get(const, {}).get('items', []):
            iid = item_id(it)
            if out and out[-1]['value']['name'] == iid:
                out[-1]['value']['qty'] += 1
            else:
                out.append({'propertytype': 'inventory-entry', 'type': 'class', 'value': {'name': iid, 'qty': 1}})
        return out


def display_name(name):
    """CAROL → Carol; keeps names like 'GENTLEMAN' readable."""
    name = name.replace('é', 'e')
    return ' '.join(w.capitalize() for w in name.split(' ')) if name.isupper() else name


class Event(collections.namedtuple('Event', 'kind x y data')):
    """kind: item, hidden, trainer, static, pokemon, npc, sign, skip."""


def classify(mj, scripts, trainers, item_ball_item, species):
    """The map's events as Event tuples (FRLG coordinates). `species` is
    species_numbers()."""
    out = []
    for i, o in enumerate(mj.get('object_events') or []):
        if o.get('type') == 'clone':
            continue
        gfx = o.get('graphics_id', '')[len('OBJ_EVENT_GFX_'):]
        script, flag = o.get('script', ''), o.get('flag', '0')
        mt = o.get('movement_type', '')[len('MOVEMENT_TYPE_'):]
        base = {'index': i, 'gfx': gfx, 'script': script, 'flag': flag, 'movement': mt,
                'range': (int(o.get('movement_range_x', 0)), int(o.get('movement_range_y', 0))),
                'sight': o.get('trainer_sight_or_berry_tree_id', '0'),
                'trainer_type': o.get('trainer_type', '')}
        has_script = script and script != '0x0'
        wb = scripts.wild_battle(script) if has_script else None
        if gfx == 'ITEM_BALL':
            it = item_ball_item(script)
            if it:
                out.append(Event('item', o['x'], o['y'], dict(base, item=it)))
            elif wb:                               # Power Plant's ELECTRODE "items"
                out.append(Event('static', o['x'], o['y'], dict(base, wild=wb, text=None)))
            else:
                out.append(Event('skip', o['x'], o['y'], dict(base, why='item ball without item')))
            continue
        tr = scripts.trainer(script) if has_script else None
        if tr:
            out.append(Event('trainer', o['x'], o['y'], dict(base, trainer=tr)))
            continue
        text = scripts.first_text(script) if has_script else None
        if gfx in species:
            out.append(Event('static' if wb else 'pokemon', o['x'], o['y'],
                             dict(base, wild=wb, text=text, dex=species[gfx])))
            continue
        if gfx in PROP_GFX:
            if text and gfx not in ('ITEM_BALL', 'CUT_TREE', 'ROCK_SMASH_ROCK', 'PUSHABLE_BOULDER'):
                out.append(Event('sign', o['x'], o['y'], dict(base, text=text, prop=True)))
            else:
                out.append(Event('skip', o['x'], o['y'], dict(base, why='prop')))
            continue
        if gfx.startswith('VAR_'):
            out.append(Event('skip', o['x'], o['y'], dict(base, why='dynamic sprite', text=text)))
            continue
        out.append(Event('npc', o['x'], o['y'], dict(base, text=text)))
    for b in mj.get('bg_events') or []:
        if b['type'] == 'hidden_item':
            out.append(Event('hidden', b['x'], b['y'], {'item': b['item'], 'flag': b.get('flag'), 'underfoot': b.get('underfoot'),
                                                        'quantity': b.get('quantity')}))
        elif b['type'] == 'sign':
            out.append(Event('sign', b['x'], b['y'], {'script': b.get('script', ''),
                                                      'text': scripts.first_text(b.get('script', '')),
                                                      'facing': b.get('player_facing_dir', '')}))
    return out


def player_facing(facing):
    """The `player-facing` of a sign that is only read from one side (BG_EVENT_PLAYER_FACING_*)."""
    way = {'NORTH': 'up', 'SOUTH': 'down', 'WEST': 'left', 'EAST': 'right'}.get(facing.rsplit('_', 1)[-1])
    return {'player-facing': way} if way else {}


def init_hidden_flags(root):
    """FLAG_HIDE_* set by EventScript_ResetAllMapFlags at a new game: objects
    that only appear after a story event."""
    txt = (pathlib.Path(root) / 'data/event_scripts.s').read_text()
    body = txt[txt.index('EventScript_ResetAllMapFlags::'):]
    body = body[:re.search(r'^\s*end\s*$', body, re.M).end()]
    return set(re.findall(r'setflag (FLAG_HIDE_\w+)', body))
