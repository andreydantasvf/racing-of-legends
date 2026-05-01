import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Racing of Legends',
    short_name: 'RoL',
    description: 'Campeonatos de League of Legends entre amigos',
    start_url: '/',
    display: 'standalone',
    background_color: '#0d1019',
    theme_color: '#0d1019',
    icons: [
      { src: '/favicon192.png', sizes: '192x192', type: 'image/png' },
      { src: '/favicon512.png', sizes: '512x512', type: 'image/png' }
    ]
  };
}
