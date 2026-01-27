/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
      {
        protocol: "https",
        hostname: "loremflickr.com",
      },
      {
        protocol: 'https',
        hostname: 'https://degusta.onrender.com',
        port: '',
        pathname: '/**', // Permite todas as imagens da minha api
      },
    ],
  },
}

module.exports = nextConfig
