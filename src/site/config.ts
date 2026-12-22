// Everything that changes without a redesign. Edit here, nowhere else.

/**
 * Is the Foundations Program form accepting answers? This one switch changes the home page,
 * /programs and /apply together. `npm run check:form` asks Google and fails when they disagree.
 */
export const applicationsOpen = false;

export const FOUNDATIONS_FORM =
  'https://docs.google.com/forms/d/e/1FAIpQLSf2Vh7hxaS61-fU4m5Vqzph02pBe2Srz4c_Fp-31NTvqubwrQ/viewform';

export const DONATE = 'https://www.paypal.com/donate/?hosted_button_id=M3V67TGZLAMDE';

export const PLAYLIST = 'https://www.youtube.com/playlist?list=PL9jRviDDab-pZfPj3IJSHN_d1ZOXDHJV2';

export const CONTACT = { email: 'support@ebhath.org', phone: '+20 120 315 5905', tel: '+201203155905' };

export const SOCIAL = [
  { name: 'YouTube', href: 'https://www.youtube.com/@ebhath' },
  { name: 'Instagram', href: 'https://www.instagram.com/globalebhath/' },
  { name: 'LinkedIn', href: 'https://www.linkedin.com/company/ebhath-international/' },
  { name: 'Facebook', href: 'https://www.facebook.com/profile.php?id=61569851004281' },
] as const;

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.ebhath.org';

/** A mail link with the subject filled in. */
export const mailto = (subject: string) => `mailto:${CONTACT.email}?subject=${encodeURIComponent(subject)}`;
