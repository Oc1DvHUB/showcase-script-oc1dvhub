
const { handleUpload } = require('@vercel/blob/client');
const { verify } = require('./_lib');

module.exports = async function (req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const jsonResponse = await handleUpload({
      body: req.body,
      request: req,

      onBeforeGenerateToken: async (pathname, clientPayload) => {
        const session = verify(clientPayload);

        if (!session || session.r !== 'dev') {
          throw new Error('Sesi Developer tidak valid. Silakan login ulang.');
        }

        return {
          allowedContentTypes: [
            'image/jpeg',
            'image/png',
            'image/webp',
            'image/gif',
            'image/avif'
          ],
          maximumSizeInBytes: 10 * 1024 * 1024,
          addRandomSuffix: true,
          tokenPayload: JSON.stringify({
            purpose: 'oc1dvhub-product-image'
          })
        };
      },

      onUploadCompleted: async ({ blob }) => {
        console.log('Product image uploaded:', blob.pathname);
      }
    });

    return res.status(200).json(jsonResponse);

  } catch (error) {
    console.error('Blob upload error:', error);

    return res.status(400).json({
      error: error.message || 'Upload gambar gagal.'
    });
  }
};
