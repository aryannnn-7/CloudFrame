const { S3Client, GetObjectCommand, PutObjectCommand } = require("@aws-sdk/client-s3");
const sharp = require("sharp");

const s3 = new S3Client();

exports.handler = async (event) => {
    const bucket = event.Records[0].s3.bucket.name;
    const key = decodeURIComponent(event.Records[0].s3.object.key.replace(/\+/g, ' '));
    const outputBucket = "cloudframe-processed-outputs";

    try {
        // 1. Get raw image from S3
        const getCommand = new GetObjectCommand({ Bucket: bucket, Key: key });
        const response = await s3.send(getCommand);
        const buffer = await streamToBuffer(response.Body);

        // 2. Process image (Resize 800px)
        const resized800 = await sharp(buffer)
            .resize(800)
            .toFormat('webp')
            .toBuffer();

        // 3. Process image (Resize 200px thumbnail)
        const resized200 = await sharp(buffer)
            .resize(200)
            .toFormat('webp')
            .toBuffer();

        // 4. Extract metadata
        const metadata = await sharp(buffer).metadata();

        // 5. Upload to output bucket
        const baseKey = key.split('.').slice(0, -1).join('.');
        
        await s3.send(new PutObjectCommand({
            Bucket: outputBucket,
            Key: `${baseKey}-800.webp`,
            Body: resized800,
            ContentType: 'image/webp'
        }));

        await s3.send(new PutObjectCommand({
            Bucket: outputBucket,
            Key: `${baseKey}-200.webp`,
            Body: resized200,
            ContentType: 'image/webp'
        }));

        // Metadata as a JSON file
        await s3.send(new PutObjectCommand({
            Bucket: outputBucket,
            Key: `${baseKey}-metadata.json`,
            Body: JSON.stringify({
                width: metadata.width,
                height: metadata.height,
                format: metadata.format,
                originalSize: buffer.length
            }),
            ContentType: 'application/json'
        }));

        console.log(`Successfully processed ${key} and uploaded to ${outputBucket}`);

        return {
            statusCode: 200,
            body: JSON.stringify({ message: "Success" })
        };
    } catch (error) {
        console.error("Error processing image:", error);
        throw error;
    }
};

async function streamToBuffer(stream) {
    return new Promise((resolve, reject) => {
        const chunks = [];
        stream.on("data", (chunk) => chunks.push(chunk));
        stream.on("error", reject);
        stream.on("end", () => resolve(Buffer.concat(chunks)));
    });
}
