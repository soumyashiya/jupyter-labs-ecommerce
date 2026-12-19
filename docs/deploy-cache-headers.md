# Cache headers for the production server

`index.html` is currently served without a `Cache-Control` header, so browsers
decide for themselves how long to keep it. Phones can go on showing the previous
release after a deploy. Missing images also return the home page with a 200
instead of a 404, which hides failed uploads.

Add these to the existing nginx `server` block (keep the `/api` rules as they are):

```nginx
# The page itself: always check for a newer build.
location = /index.html {
    add_header Cache-Control "no-cache";
}

# Hashed scripts and styles: safe to keep for a year.
location /assets/ {
    add_header Cache-Control "public, max-age=31536000, immutable";
    try_files $uri =404;
}

# Files whose names do not change between builds.
location ~ ^/(images|videos|fonts)/ {
    add_header Cache-Control "public, max-age=14400";
    try_files $uri =404;
}

location / {
    try_files $uri /index.html;
}
```

## Every release

1. `npm run build`
2. Upload the whole `dist` folder, including `images` and `fonts`.
3. Purge the Cloudflare cache.
4. Open `/assets-check` (any unknown address): the 404 page prints the build time.
