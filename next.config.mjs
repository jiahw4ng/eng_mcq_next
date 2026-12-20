/** @type {import('next').NextConfig} */
const nextConfig = {
   compiler: {
      // generates the same class names on the server and the client
      styledComponents: true,
   },
};

export default nextConfig;
