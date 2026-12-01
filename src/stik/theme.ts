import {loadFont as loadTitle} from '@remotion/google-fonts/LuckiestGuy';
import {loadFont as loadHand} from '@remotion/google-fonts/PatrickHand';

/** Learn with Stik — long-form 16:9 YouTube. One look for every season; only the prop and the accent object change. */
export const W = 1920;
export const H = 1080;
export const FPS = 30;

export const C = {
  paper: '#FBF7EE', // notebook paper
  paperDark: '#F1EADB',
  grid: '#E4DCCB',
  ink: '#1C1B22', // every outline
  inkSoft: '#5B5866',
  scarf: '#FF6B1A', // Stik's signature orange — the channel colour
  money: '#22A45D', // finance season: gains
  loss: '#E5484D', // losses, danger
  sky: '#3E7BFA', // neutral info
  gold: '#FFC93C', // coins, highlights
  marker: '#FFE36E', // highlighter behind words
  white: '#FFFFFF',
};

const t = loadTitle('normal', {weights: ['400'], subsets: ['latin', 'latin-ext']});
const h = loadHand('normal', {weights: ['400'], subsets: ['latin', 'latin-ext']});

export const F = {
  title: t.fontFamily, // chunky, for chapter cards, big numbers, thumbnails
  hand: h.fontFamily, // handwritten, for labels and on-screen notes
};

/** Stroke width of the whole world. Everything is drawn with the same pen. */
export const PEN = 9;
