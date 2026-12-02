// workbox-config.js
module.exports = {
  globDirectory: 'build/',
  globPatterns: ['**/*.{html,js,css,json,png,jpg,svg,ico}'],
  swDest: 'build/service-worker.js',
  clientsClaim: true,
  skipWaiting: true,
  runtimeCaching: [

  ],
  globIgnores: [
    '**/node_modules/**',
    '**/workbox-config.js'
  ],
  swDest: 'build/service-worker.js',
  clientsClaim: true,
  skipWaiting: true,
  runtimeCaching: [
    {
      urlPattern: /^https:\/\/spse\.inaproc\.id\//,
      handler: 'StaleWhileRevalidate',
      options: {
        cacheName: 'spse-external',
        expiration: {
          maxEntries: 50,
          maxAgeSeconds: 24 * 60 * 60
        }
      }
    },
    {
      urlPattern: /^https:\/\/shinamelodi\.github\.io\/spse-scraper-react\/api\//,
      handler: 'NetworkFirst',
      options: {
        cacheName: 'api-searches',
        networkTimeoutSeconds: 3,
        expiration: {
          maxEntries: 100,
          maxAgeSeconds: 7 * 24 * 60 * 60
        }
      }
    },
    {
      urlPattern: /\.(?:png|jpg|jpeg|svg|gif)$/,
      handler: 'CacheFirst',
      options: {
        cacheName: 'images',
        expiration: {
          maxEntries: 100,
          maxAgeSeconds: 30 * 24 * 60 * 60
        }
      }
    }
  ]
};