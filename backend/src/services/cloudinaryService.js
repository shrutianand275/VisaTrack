const cloudinary = require("../config/cloudinary");
const { Readable } = require("stream");

const uploadToCloudinary = (file, userId) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: `visatrack/users/${userId}`,
        resource_type: "auto",
        type: "private",
        use_filename: false,
        unique_filename: true,
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }

        resolve({
          publicId: result.public_id,
          secureUrl: result.secure_url,
          resourceType: result.resource_type,
          format: result.format,
          originalFilename: file.originalname,
          fileSize: result.bytes,
        });
      }
    );

    Readable.from(file.buffer).pipe(stream);
  });
};

const deleteFromCloudinary = async (publicId, resourceType = "image") => {
  if (!publicId) return;

  return cloudinary.uploader.destroy(publicId, {
    resource_type: resourceType,
    type: "private",
    invalidate: true,
  });
};

const generatePrivateUrl = (publicId, resourceType = "image") => {
  return cloudinary.url(publicId, {
    secure: true,
    sign_url: true,
    type: "private",
    resource_type: resourceType,
    attachment: true,
  });
};

module.exports = {
  uploadToCloudinary,
  deleteFromCloudinary,
  generatePrivateUrl,
};