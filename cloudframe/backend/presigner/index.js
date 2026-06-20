const { S3Client, PutObjectCommand } = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");

const s3 = new S3Client();

exports.handler = async (event) => {
    const { filename, type } = event.queryStringParameters || {};
    const bucket = "cloudframe-raw-uploads";

    if (!filename || !type) {
        return {
            statusCode: 400,
            body: JSON.stringify({ error: "Filename and content type are required" })
        };
    }

    try {
        const command = new PutObjectCommand({
            Bucket: bucket,
            Key: filename,
            ContentType: type
        });

        // Generate pre-signed URL valid for 300 seconds (5 minutes)
        const url = await getSignedUrl(s3, command, { expiresIn: 300 });

        return {
            statusCode: 200,
            headers: {
                "Access-Control-Allow-Origin": "*",
                "Access-Control-Allow-Methods": "GET, OPTIONS",
                "Access-Control-Allow-Headers": "Content-Type"
            },
            body: JSON.stringify({ url })
        };
    } catch (error) {
        console.error("Error generating pre-signed URL:", error);
        return {
            statusCode: 500,
            body: JSON.stringify({ error: "Internal server error" })
        };
    }
};
