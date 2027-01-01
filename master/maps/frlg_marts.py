"""Marts add to their stock: a clerk also sells what the marts before theirs do, where FireRed drops the cheaper items.

The towns' marts do this in worlds/kanto/items.js (`martStock`); this is for the clerks with a list on their script.
"""
# Best of each kind first, as FireRed lists them (MART_ORDER in items.js).
ORDER = (
    'ultra_ball', 'great_ball', 'poke_ball', 'full_restore', 'max_potion', 'hyper_potion', 'super_potion', 'potion', 'revive',
    'full_heal', 'antidote', 'parlyz_heal', 'awakening', 'burn_heal', 'ice_heal', 'escape_rope', 'max_repel', 'super_repel', 'repel',
)
# What the marts up to Lavender Town's sell: those before Celadon's.
UP_TO_LAVENDER = {
    'great_ball', 'poke_ball', 'super_potion', 'potion', 'revive', 'antidote', 'parlyz_heal', 'awakening', 'burn_heal',
    'ice_heal', 'escape_rope', 'super_repel', 'repel',
}


def with_earlier(goods, earlier=ORDER):
    """`goods` with the `earlier` marts' items, in ORDER; anything ORDER doesn't have goes last."""
    have = {*goods, *earlier}
    return [i for i in ORDER if i in have] + [i for i in goods if i not in ORDER]
