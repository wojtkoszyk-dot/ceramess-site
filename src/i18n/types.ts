export type OfferUse = {
  label: string;
  image?: string;
  imageAlt?: string;
};

export type Dictionary = {
  meta: {
    title: string;
    description: string;
  };
  nav: {
    about: string;
    vibe: string;
    manufactory: string;
    process: string;
    contact: string;
    creator: string;
    openMenu: string;
    closeMenu: string;
  };
  hero: {
    label: string;
    titleLine1: string;
    titleLine2: string;
    titleLine3: string;
    subtitleLine1: string;
    subtitleLine2: string;
    ctaTiles: string;
    ctaWrite: string;
    imageAlt: string;
  };
  about: {
    label: string;
    title: string;
    greeting: string;
    body: string;
  };
  offer: {
    label: string;
    title: string;
    body: string;
    bodyMobileHidden: string;
    bodyAccent: string;
    formsNote: string;
    uses: OfferUse[];
    imageAlt: string;
    more: string;
    less: string;
    geometryBody: string;
    creator: string;
  };
  gallery: {
    label: string;
    title: string;
    body: string;
    photoAlts: string[];
    firstImageAlt: string;
    prev: string;
    next: string;
  };
  process: {
    label: string;
    title: string;
    body: string;
    steps: Array<{
      num: string;
      keyword: string;
      desc: string;
    }>;
  };
  contact: {
    label: string;
    title: string;
    body: string;
    emphasis: string;
    newsletter: string;
    newsletterMobile: string;
    newsletterBody: string;
    newsletterJoin: string;
    newsletterEmail: string;
    newsletterPrivacy: string;
    newsletterSuccess: string;
    newsletterError: string;
  };
  footer: {
    copyright: string;
  };
  creatorPage: {
    title: string;
    sizeLabel: string;
    sizeSmall: string;
    sizeLarge: string;
    gridSize: string;
    across: string;
    down: string;
    color: string;
    design: string;
    hint: string;
    yours: string;
    shuffle: string;
    undo: string;
    save: string;
    clear: string;
    pdfSize: string;
    pdfGlaze: string;
    pdfDown: string;
    pdfAcross: string;
  };
};
