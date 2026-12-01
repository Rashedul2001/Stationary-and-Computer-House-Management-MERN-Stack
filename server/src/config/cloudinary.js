import { v2 as cloudinary } from 'cloudinary';

const PLACEHOLDERS = new Set(['', 'your_cloud_name', 'your_api_key', 'your_api_secret']);

function getCloudinaryCredentials() {
  return {
    cloudName: (process.env.CLOUDINARY_CLOUD_NAME || '').trim(),
    apiKey: (process.env.CLOUDINARY_API_KEY || '').trim(),
    apiSecret: (process.env.CLOUDINARY_API_SECRET || '').trim(),
  };
}

export function isCloudinaryConfigured() {
  const { cloudName, apiKey, apiSecret } = getCloudinaryCredentials();
  return (
    Boolean(cloudName && apiKey && apiSecret) &&
    !PLACEHOLDERS.has(cloudName) &&
    !PLACEHOLDERS.has(apiKey) &&
    !PLACEHOLDERS.has(apiSecret)
  );
}

export function configureCloudinary() {
  if (!isCloudinaryConfigured()) {
    return false;
  }
  const { cloudName, apiKey, apiSecret } = getCloudinaryCredentials();
  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });
  return true;
}

export { cloudinary };
