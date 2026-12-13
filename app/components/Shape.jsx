"use client";

import dynamic from "next/dynamic";

// Loads the 3D scene only in the browser, after the page has rendered,
// so three.js doesn't slow down the first paint.
const Shape = dynamic(() => import("./Shape3D"), { ssr: false });

export default Shape;
