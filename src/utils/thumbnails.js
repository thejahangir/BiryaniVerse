// YouTube thumbnail helpers.
//   mqdefault: 320x180, true 16:9, ~half the bytes of hqdefault
//   hqdefault: 480x360, 4:3 with letterbox bars (cropped by object-cover)

const YOUTUBE_ID = /^[\w-]{11}$/;

function hasYoutubeId(video) {
  return Boolean(video?.id && YOUTUBE_ID.test(video.id));
}

/** A specific thumbnail size, falling back to the record's own thumbnail. */
export function youtubeThumb(video, quality = 'hqdefault') {
  if (!hasYoutubeId(video)) return video?.thumbnail || '';
  return `https://i.ytimg.com/vi/${video.id}/${quality}.jpg`;
}

/**
 * srcset so the browser picks the 320px image where it is sharp enough
 * (small cards, low-density screens) and the 480px one elsewhere.
 */
export function youtubeThumbSrcSet(video) {
  if (!hasYoutubeId(video)) return undefined;
  return `${youtubeThumb(video, 'mqdefault')} 320w, ${youtubeThumb(video, 'hqdefault')} 480w`;
}
