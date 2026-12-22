// Self-hosted. One family for the whole site and for the print on the paper stair.
import { Schibsted_Grotesk } from 'next/font/google';

const schibsted = Schibsted_Grotesk({ variable: '--f-schibsted', subsets: ['latin'], display: 'swap' });

export const fontVariables = schibsted.variable;
