/**
 * The still preview for one of our videos: `scripts/video-posters.mjs` writes `<name>.poster.jpg`
 * next to every video in public/assets. Gallery tiles show it instead of loading the video.
 * Pass `srcSet={`${poster} 960w`}` to SmartImage: there is no `.800` copy of a poster.
 */
export const videoPoster = (src: string) => src.replace(/\.(mp4|mov)$/i, ".poster.jpg");
