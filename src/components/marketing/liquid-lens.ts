const SVG = "http://www.w3.org/2000/svg";
/** How far, in pixels, the rim bends what is behind it. */
const BEND = -42;
let lenses = 0;

/**
 * A displacement map the exact shape of a pill: red encodes the horizontal shift,
 * blue the vertical one, and the soft grey middle leaves the centre undistorted.
 */
function pillMap(width: number, height: number) {
  const radius = height / 2;
  const rim = Math.min(width, height) * 0.16;
  const map = `<svg xmlns="${SVG}" width="${width}" height="${height}">
<linearGradient id="r" x1="1" x2="0" y1="0" y2="0"><stop stop-color="#000"/><stop offset="1" stop-color="#f00"/></linearGradient>
<linearGradient id="b" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#000"/><stop offset="1" stop-color="#00f"/></linearGradient>
<rect width="${width}" height="${height}" fill="#000"/>
<rect width="${width}" height="${height}" rx="${radius}" fill="url(#r)"/>
<rect width="${width}" height="${height}" rx="${radius}" fill="url(#b)" style="mix-blend-mode:difference"/>
<rect x="${rim}" y="${rim}" width="${width - rim * 2}" height="${height - rim * 2}" rx="${radius}" fill="#808080" style="filter:blur(${rim}px)"/>
</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(map)}`;
}

/**
 * Refraction for glass the WebGL root cannot reach: sets `--lens` on the element to
 * an SVG filter for use in `backdrop-filter`. Only Chromium can bend a backdrop, so
 * other browsers keep the blur and rim. Returns a cleanup function.
 */
export function attachLens(element: HTMLElement) {
  if (!("userAgentData" in navigator)) return () => {};

  const id = `liquid-lens-${++lenses}`;
  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("width", "0");
  svg.setAttribute("height", "0");
  svg.setAttribute("aria-hidden", "true");
  svg.style.position = "absolute";
  svg.innerHTML = `<filter id="${id}" x="0" y="0" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feImage x="0" y="0" result="map" preserveAspectRatio="none"/><feDisplacementMap in="SourceGraphic" in2="map" scale="${BEND}" xChannelSelector="R" yChannelSelector="B"/></filter>`;
  document.body.append(svg);

  const filter = svg.querySelector("filter")!;
  const image = svg.querySelector("feImage")!;
  const observer = new ResizeObserver(() => {
    const { offsetWidth: width, offsetHeight: height } = element;
    if (!width || !height) return;
    for (const node of [filter, image]) {
      node.setAttribute("width", String(width));
      node.setAttribute("height", String(height));
    }
    image.setAttribute("href", pillMap(width, height));
    element.style.setProperty("--lens", `url(#${id})`);
  });
  observer.observe(element);

  return () => {
    observer.disconnect();
    element.style.removeProperty("--lens");
    svg.remove();
  };
}
