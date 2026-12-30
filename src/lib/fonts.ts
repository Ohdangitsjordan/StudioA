import { cancelRender, continueRender, delayRender } from "remotion";

// Loads a font file and makes the render wait for it, so no frame is ever
// drawn in the wrong font. If it can't load, the render stops with an error.
export const loadWebFont = (family: string, weight: string, url: string) => {
  const handle = delayRender(`Loading font ${family} ${weight}`);
  new FontFace(family, `url(${url}) format("woff2")`, { weight })
    .load()
    .then((font) => {
      document.fonts.add(font);
      continueRender(handle);
    })
    .catch((error) => cancelRender(error));
};
