// Paths to files in /public. On GitHub Pages the site lives in a subfolder (/Lumnos), and plain
// strings like "/videos/a.mp4" don't get that prefix automatically, so wrap them in asset().
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
export const asset = (path: string) => `${BASE_PATH}${path}`;
