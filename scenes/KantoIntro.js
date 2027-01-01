import IntroScene from '@Scenes/misc/IntroScene.js';
import store from '@/store/index.js';
import { askName } from '@Utilities/namingScreen.js';
import { lazyLoadBgm, playCry, playSfx } from '@Utilities/AudioManager.js';
import background from '../intro/background.png';
import platform from '../intro/platform.png';
import oak from '../intro/oak.png';
import red from '../intro/red.png';
import leaf from '../intro/leaf.png';
import brendan from '../intro/brendan.png';
import may from '../intro/may.png';
import rival from '../intro/rival.png';

const NIDORAN_F = 29;
/** Where the people stand, and how far they step aside for the names and the questions about them. */
const MIDDLE = { x: 120, y: 64 };
const ASIDE = 60;

/** Who the player can be (the definition's `playerSprites`): the character, and the name for one left blank. */
const PLAYERS = [
  { sprite: 'red', name: 'Red' },
  { sprite: 'leaf', name: 'Leaf' },
  { sprite: 'brendan', name: 'Brendan' },
  { sprite: 'may', name: 'May' },
];
const RIVAL_NAMES = ['Green', 'Gary', 'Kaz', 'Toru'];

/**
 * Professor Oak's welcome (pokefirered's src/oak_speech.c), with its words and its timing, in frames. Where it asks
 * for a boy or a girl, ours shows everyone the player can be. The art is laid out by build-intro-sprites.py.
 */
export default class KantoIntro extends IntroScene {
  constructor() {
    super({ key: 'KantoIntro' });
  }

  init(data) {
    super.init(data);
    this.images = {
      'kanto-intro-background': background,
      'kanto-intro-platform': platform,
      'kanto-intro-oak': oak,
      'kanto-intro-red': red,
      'kanto-intro-leaf': leaf,
      'kanto-intro-brendan': brendan,
      'kanto-intro-may': may,
      'kanto-intro-rival': rival,
    };
    this.mons = [NIDORAN_F];
  }

  async play() {
    this.backdrop('kanto-intro-background');
    this.platform = this.picture('kanto-intro-platform', MIDDLE.x, 112);
    this.person = this.picture('kanto-intro-oak', MIDDLE.x, MIDDLE.y);
    lazyLoadBgm(this, 'route24');
    await this.fade('in');
    await this.wait(80);

    await this.welcome();
    await this.leave();
    await this.wait(48);
    await this.askPlayer();
    await this.leave();
    await this.wait(40);
    await this.askRival();
    await this.leave();
    await this.wait(40);
    await this.sendOff();
  }

  /** The person and the platform fade in or out. */
  async enter(who) {
    this.person.setTexture(`kanto-intro-${who}`).setX(MIDDLE.x);
    this.platform.setX(MIDDLE.x);
    await this.tween([this.person, this.platform], 32, { alpha: 1 });
  }

  async leave() {
    this.hush();
    await this.tween([this.person, this.platform], 32, { alpha: 0 });
  }

  stepAside() {
    return this.tween([this.person, this.platform], ASIDE / 2, { x: MIDDLE.x + ASIDE });
  }

  async welcome() {
    await this.say('Hello, there!\nGlad to meet you!\n\nWelcome to the world of POKéMON!\n\nMy name is OAK.\n\n'
      + 'People affectionately refer to me\nas the POKéMON PROFESSOR.');
    await this.say('This world…', { wait: false });
    await this.wait(30);

    const ball = this.ball(100, 66);
    const nidoran = this.mon(NIDORAN_F, 100, 66).setScale(0);
    playSfx(this, 'ball');
    await this.tween(nidoran, 16, { scale: 1, x: 96, y: 90 });
    ball.setVisible(false);
    playCry(this, NIDORAN_F);
    await this.wait(16);
    await this.say('…is inhabited far and wide by\ncreatures called POKéMON.\n\n'
      + 'For some people, POKéMON are pets.\nOthers use them for battling.\n\nAs for myself…\n\n'
      + 'I study POKéMON as a profession.');

    this.hush();
    ball.setVisible(true);
    playSfx(this, 'ball');
    await this.tween(nidoran, 16, { scale: 0, x: 100, y: 66 });
    await this.tween(ball, 24, { y: 40, alpha: 0 });
    ball.destroy();
    nidoran.destroy();
    await this.wait(48);
    await this.say('But first, tell me a little about\nyourself.');
  }

  async askPlayer() {
    await this.say('Now tell me.\nWhich one of these is you?', { wait: false });
    this.player = PLAYERS[await this.choosePicture(PLAYERS.map(p => ({ label: p.name, picture: `kanto-intro-${p.sprite}` })))];
    store.commit('game/SET_PLAYER_SPRITE', this.player.sprite);
    this.hush();
    await this.enter(this.player.sprite);
    await this.say('Let\'s begin with your name.\nWhat is it?');
    await this.stepAside();
    do {
      store.state.game.playerName = await askName(this, 'YOUR NAME?') || this.player.name;
      await this.say('Right…\nSo your name is {player}.', { wait: false });
    } while (!await this.yes({ left: true }));
  }

  async askRival() {
    await this.enter('rival');
    await this.say('This is my grandson.\n\nHe\'s been your rival since you both\nwere babies.\n\n…Erm, what was his name now?');
    await this.stepAside();
    for (;;) {
      const pick = await this.choose(['NEW NAME', ...RIVAL_NAMES], { left: true });
      const name = pick ? RIVAL_NAMES[pick - 1] : await askName(this, 'RIVAL\'s name?');
      store.state.game.rivalName = name || RIVAL_NAMES[0];
      await this.say('…Er, was it {rival}?', { wait: false });
      if (await this.yes({ left: true })) break;
      await this.say('Your rival\'s name, what was it now?', { wait: false });
    }
    await this.say('That\'s right! I remember now!\nHis name is {rival}!');
  }

  async sendOff() {
    await this.enter(this.player.sprite);
    await this.say('{player}!\n\nYour very own POKéMON legend is\nabout to unfold!\n\n'
      + 'A world of dreams and adventures\nwith POKéMON awaits! Let\'s go!');
    this.hush();
    await this.wait(30);
    this.fadeMusic(1000);
    // Into the world: the player shrinks, feet in place, to the size of the map's people, and turns white.
    this.person.setOrigin(0.5, 1).setY(MIDDLE.y + 48);
    this.time.delayedCall(40 * 1000 / 60, () => playSfx(this, 'warp_in'));
    this.tween(this.platform, 30, { alpha: 0 });
    for (const scale of [0.875, 0.75, 0.625, 0.5, 0.375]) {
      await this.wait(16);
      this.person.setScale(scale);
    }
    this.person.setTintFill(0xffffff);
    await this.wait(36);
    await this.fade('out');
  }
}
