// Route segment config must be declared here, not re-exported (Next parses it statically).
export const dynamicParams = true;
export { default, alt, size, contentType, generateStaticParams } from './opengraph-image';
