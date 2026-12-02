import Phaser from 'phaser';
import { LANGUAGES, getLanguage, setLanguage, t } from '../i18n';
import { sideRoom } from '../view/layout';
import { background, button, text } from '../view/ui';

const KEY = 'barge-racer-warning-ok';

/** Whether this browser has already said "Continue" to the warning. */
export function warningAccepted(): boolean {
  try {
    return localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

/**
 * Shown the first time the game is opened (and until someone presses Continue): who the game was
 * made for and what's in it. Continue goes on to where the game was heading (the title screen, or
 * an invite link's room); Quit closes the page when the browser allows it, otherwise says it can be
 * closed. The language can be changed here, as on the title screen.
 */
export class WarningScene extends Phaser.Scene {
  private next: { key: string; data?: object } = { key: 'Title' };

  constructor() {
    super('Warning');
  }

  init(data: { next?: string; data?: object }): void {
    if (data.next) this.next = { key: data.next, data: data.data };
  }

  create(): void {
    background(this, 0x2a1a12, 0x5a2a1a);
    this.languages();

    // A warning sign, drawn (emoji don't show on every phone).
    const g = this.add.graphics();
    g.fillStyle(0xffc83a, 1).lineStyle(6, 0x3a1a0a, 1);
    g.fillTriangle(640, 98, 590, 184, 690, 184).strokeTriangle(640, 98, 590, 184, 690, 184);
    text(this, 640, 152, '!', 54, '#3a1a0a');
    text(this, 640, 236, t('warning.title').toUpperCase(), 58, '#ffc83a').setStroke('#3a1a0a', 8);
    const body = this.add
      .text(640, 300, t('warning.text'), { fontFamily: 'Trebuchet MS, Verdana, sans-serif', fontSize: '32px', color: '#ffffff', align: 'center', wordWrap: { width: 940 }, lineSpacing: 8, resolution: 2 })
      .setOrigin(0.5, 0);
    // Longer languages: a smaller font until it fits above the buttons.
    for (let size = 31; body.height > 250 && size >= 22; size--) body.setFontSize(size);

    button(this, 430, 630, 300, 76, t('warning.quit'), () => this.quit(), { fill: 0x7a3b32, textSize: 32 });
    button(this, 850, 630, 300, 76, t('warning.continue'), () => this.accept(), { fill: 0x2d9d5a, textSize: 32 });
    this.input.keyboard?.once('keydown-ENTER', () => this.accept());
  }

  /** The language buttons, top left as on the title screen; picking one shows the warning in it. */
  private languages(): void {
    LANGUAGES.forEach((lang, i) => {
      const current = lang.code === getLanguage().code;
      const b = button(this, 90 - sideRoom(this) + i * 150, 50, 136, 46, lang.name, () => {
        setLanguage(lang.code);
        this.scene.restart({ next: this.next.key, data: this.next.data });
      }, { fill: current ? 0x2d9d5a : 0x3a2418, textSize: 20 });
      b.setAlpha(current ? 1 : 0.8);
    });
  }

  private accept(): void {
    try {
      localStorage.setItem(KEY, '1');
    } catch {
      /* private browsing: it will just ask again next time */
    }
    this.scene.start(this.next.key, this.next.data);
  }

  /** Close the page if the browser lets a page close itself (installed app); else say it can be closed. */
  private quit(): void {
    window.close();
    this.children.removeAll(true);
    background(this, 0x2a1a12, 0x5a2a1a);
    text(this, 640, 320, t('warning.closed'), 40, '#ffffff').setStroke('#3a1a0a', 6);
    button(this, 640, 440, 360, 64, t('warning.back'), () => this.scene.restart({ next: this.next.key, data: this.next.data }), { fill: 0x3d5266, textSize: 26 });
  }
}
