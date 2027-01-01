import { Poppins } from 'next/font/google';
import localFont from 'next/font/local';

// The three fonts of the Darse Quran Academy website, from the same files.
const poppins = Poppins({ variable: '--font-poppins', subsets: ['latin'], weight: ['400', '500', '600', '700'] });

const sourceSerif = localFont({
  src: '../../public/fonts/source-serif-4-latin.woff2',
  weight: '200 900',
  adjustFontFallback: 'Times New Roman',
  variable: '--font-source-serif',
});

const indoPak = localFont({
  src: '../../public/fonts/indopak-nastaleeq.woff2',
  weight: '400',
  // Its brackets, hyphen and digits are blank, so another font draws them.
  declarations: [{ prop: 'unicode-range', value: 'U+20, U+600-65F, U+66A-6FF, U+200C-200F, U+FB50-FDFF, U+FE70-FEFF' }],
  variable: '--font-indo-pak',
});

export const fontVariables = `${poppins.variable} ${sourceSerif.variable} ${indoPak.variable}`;
