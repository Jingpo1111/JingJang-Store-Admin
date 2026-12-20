// Cloudinary photos are stored at full size (some are several MB). Ask the CDN for a
// resized copy in the best format the browser supports. Other URLs are returned unchanged.
export function cdnImage(url, width) {
  if (typeof url !== 'string' || !url.includes('res.cloudinary.com') || !url.includes('/image/upload/')) return url;
  return url.replace('/image/upload/', `/image/upload/f_auto,q_auto,c_limit,w_${width}/`);
}
