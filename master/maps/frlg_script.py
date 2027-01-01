"""
Short names for the script commands (docs/scriptables.md) the hand-made FRLG scenes are written in, and `Ctx`, what a
scene module needs of the decomp: its texts, its people and its trainers.
"""
import pathlib
import re

import frlg_events as E

LEFTOVER = re.compile(r'\{(?:FONT|PAUSE|COLOR|SHADOW|HIGHLIGHT|PLAY_SE|PLAY_BGM|CLEAR)\w*(?: [^}]*)?\}')


def c(cmd, **value):
    return {'propertytype': f'cmd-{cmd}', 'type': 'class', 'value': {'cmd': cmd, **value}}


def _else(other):
    return {'else': list(other)} if other else {}


def iff(key, then, other=(), value='true', comparison=None):
    return c('if_flag', key=key, value=value, **({'comparison': comparison} if comparison else {}), then=then, **_else(other))


def ifv(key, value, then, other=()):
    return c('if_var', key=key, value=value, then=then, **_else(other))


def ifg(key, value, then, other=(), comparison='eq'):
    """if_var on a value of the whole game's; `value` may be `of(other key)`."""
    return c('if_var', key=key, **(value if isinstance(value, dict) else {'value': value}), scope='game', comparison=comparison,
             then=then, **_else(other))


def gvar(key, value):
    """Set a value of the whole game's; `value` may be `of(other key)`."""
    return c('set_var', key=key, **(value if isinstance(value, dict) else {'value': value}), scope='game')


def of(key):
    return {'value_var': key}


def braille(*lines):
    return c('braille', text='\n'.join(lines))


def has(item, then, other=()):
    return c('if_has_item', item=item, qty=1, then=then, **_else(other))


def flag(key, value=True):
    return c('set_flag', key=key, value=value)


def var(key, value):
    return c('set_var', key=key, value=value)


def give(item, qty=1):
    return c('give_item', item=item, qty=qty)


def take(item):
    return c('remove_item', item=item, qty=1)


def texture(who, name):
    return c('npc_texture', target=who, texture=name)


def look(who, direction):
    return c('look-npc', target=who, direction=direction)


def face(who, other):
    return c('face_char', character1=who, character2=other)


def bang(who):
    return c('show_exclamation', target=who)


def wait(ms):
    return c('wait', duration=ms)


def sound(key):
    return c('play_sound', key=key)


def bgm(key='map'):
    return c('bgm_start', key=key)


def gone(*names):
    return [c('remove_npc', name=n) for n in names]


def walk(who, *path, **extra):
    """`who` (or 'player') walks the directions of `path`; 'down*3' is three steps. Nobody but the player is stopped by walls."""
    steps = [d for p in path for d in [p.split('*')[0]] * int((p.split('*') + [1])[1])]
    if who == 'player':
        return c('move_player', path=steps, **extra)
    return c('move_npc', character=who, path=steps, noclip=True, **extra)


def par(*branches):
    """The branches (lists of commands) at the same time. One of a single command is just that command, as the editor saves it."""
    return c('parallel', branches=[b[0] if len(b) == 1 else {'propertytype': 'branch', 'type': 'class', 'value': {'commands': list(b)}}
                                   for b in branches])


def when(comparison, *flags):
    """only_if on flags alone: 'eq' all set, 'neq' all unset, 'in' any set, 'nin' none set."""
    return {'comparison': comparison, 'type': 'flag', 'value': [{'type': 'string', 'value': f} for f in flags]}


def enter(name, x, y, script, only_if=None, w=1, h=1):
    return (name, 'trigger', x, y, w, h, {'trigger': 'enter', 'script-repeatable': True, 'script': script,
                                          **({'only_if': only_if} if only_if else {})})


def on_load(name, script, only_if=None, background=False):
    return (name, 'trigger', 0, 0, 1, 1, {'trigger': 'map_enter', 'script-repeatable': True, 'script': script,
                                          **({'background': True} if background else {}),
                                          **({'only_if': only_if} if only_if else {})})


def at_landing(name, then):
    """In a script that runs when Kanto loads: only for a player who came out at the warpLocation `name`."""
    return c('if_npc_at', name='player', anchor=name, then=then)


def count(key, comparison, value):
    """only_if on a flag that is a number."""
    return {'comparison': comparison, 'key': key, 'type': 'flag', 'value': [{'type': 'string', 'value': str(value)}]}


def journals(k, fm, name, text, only_if=None):
    """The POKéMON JOURNALs on a map's desk, each saying the decomp's `text`."""
    lying = [o for kind in ('object_events', 'bg_events') for o in fm.json.get(kind) or [] if str(o.get('script')).endswith('PokemonJournal')]
    k.asked.update(o['script'] for o in lying)
    return [(f'{name}Journal{i}', 'trigger', o['x'], o['y'], 1, 1, {
        'script-repeatable': True, 'script': [c('text', text=k.t(text))], **({'only_if': only_if} if only_if else {})})
        for i, o in enumerate(lying, 1)]


def spot(name, x, y, direction='down'):
    """A named place on the map a scene warps or walks to (outdoors a scene can't say x and y)."""
    return (name, 'location-anchor', x, y, 1, 1, {'facing-direction': direction})


def sign(name, x, y, script, w=1):
    """Something to press A at that does more than show one text."""
    return (name, 'trigger', x, y, w, 1, {'script-repeatable': True, 'script': script})


class Texts(dict):
    """The decomp's texts without the codes our text box has no use for."""

    def __init__(self, texts):
        super().__init__({k: LEFTOVER.sub('', v) for k, v in texts.items()})


class Ctx:
    def __init__(self, scripts, inside, root):
        self.scripts, self.inside, self.root = scripts, inside, pathlib.Path(root)
        self.texts, self._trainers = Texts(scripts.text), None
        self.asked = set()

    @property
    def trainers(self):
        if self._trainers is None:
            self._trainers = E.Trainers(self.root)
        return self._trainers

    def t(self, key, **fill):
        out = self.texts[key]
        for k, v in fill.items():
            out = out.replace('{%s}' % k, v)
        assert 'STR_VAR' not in out, f'{key}: fill {out!r}'
        return out

    def say(self, prefix):
        return lambda key, **fill: c('text', text=self.t(prefix + key, **fill))

    def ask(self, text, yes, no=()):
        return c('yes_no', text=self.t(text), yes=yes, no=list(no))

    def event(self, fm, script=None, gfx=None, nth=0):
        """The object event of map `fm` with that script label (without the map's name) or sprite."""
        full = script and (script if '_EventScript_' in script else f'{fm.name}_EventScript_{script}')
        found = [o for o in fm.json['object_events'] if (o.get('script') == full if script else
                                                         o['graphics_id'].removeprefix('OBJ_EVENT_GFX_') == gfx)]
        assert len(found) > nth, f'{fm.name}: no {full or gfx} #{nth}'
        if full:
            self.asked.add(full)
        return found[nth]

    def npc(self, name, fm, script, say, only_if=None, nth=0, **extra):
        """The person FRLG has there, with our `say` commands. `extra` changes any property, or `x`, `y` (padded)."""
        o = self.event(fm, script, nth=nth)
        gfx = o['graphics_id'].removeprefix('OBJ_EVENT_GFX_')
        at = extra.pop('x', o['x']), extra.pop('y', o['y'])
        return (name, 'npc', *at, 1, 1, {
            'overworld-texture': E.GFX_TEXTURE.get(gfx, E.DEFAULT_TEXTURE), 'script-repeatable': True, 'script': say,
            **E.movement(o['movement_type'].removeprefix('MOVEMENT_TYPE_'), (int(o['movement_range_x']), int(o['movement_range_y']))),
            **({'only_if': only_if} if only_if else {}), **extra})

    def trainer(self, name, fm, script, const, texts, only_if=None, nth=0, **extra):
        """A trainer FRLG's scripts battle; `texts`: (intro, defeated, after) commands' texts or None."""
        o, info = self.event(fm, script, nth=nth), self.trainers.info[const]
        at = extra.pop('x', o['x']), extra.pop('y', o['y'])
        items = self.trainers.items(const)
        return (name, 'trainer', *at, 1, 1, {
            'trainer-name': E.display_name(info['name']),
            **E.look(o['graphics_id'].removeprefix('OBJ_EVENT_GFX_'), info['pic']), 'seen-radius': 0,
            **E.movement(o['movement_type'].removeprefix('MOVEMENT_TYPE_'), (int(o['movement_range_x']), int(o['movement_range_y']))),
            **{k: self.t(v) for k, v in zip(('text-intro', 'text-defeated', 'text-post-defeat'), texts) if v},
            'trainer-pokemon': self.trainers.team(const), **({'trainer-items': items} if items else {}),
            **({'only_if': only_if} if only_if else {}), **extra})

    def battle(self, const, defeat):
        """start_battle against a trainer who isn't a trainer object; lost, the scene stops and is there again next time."""
        info, items = self.trainers.info[const], self.trainers.items(const)
        return c('start_battle', type='trainer', name=E.display_name(info['name']), team=self.trainers.team(const),
                 post_defeat_text=self.t(defeat), **{'battle-texture': E.battle_texture(info['pic'])}, **({'items': items} if items else {}))

    def stock(self, fm):
        """The item ids of the map's `pokemart`, joined for open_shop."""
        inc = (self.root / 'data' / 'maps' / fm.name / 'scripts.inc').read_text()
        label = re.search(r'\bpokemart (\w+)', inc)[1]
        items = inc.split(f'{label}::', 1)[1].split('ITEM_NONE', 1)[0]
        return ','.join(E.item_id('ITEM_' + i) for i in re.findall(r'\.2byte ITEM_(\w+)', items))
