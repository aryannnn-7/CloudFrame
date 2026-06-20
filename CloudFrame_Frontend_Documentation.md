# CloudFrame
## Frontend Interface Documentation
*Serverless Image Upload and Processing System*
Version 1.0 | Academic Prototype | AWS Academy Learners Lab

---

## 1. Overview

The CloudFrame frontend is a single-page web interface that allows users to select and upload image files directly to AWS S3 using pre-signed URLs. It is intentionally lightweight — no frameworks, no build tools — making it easy to run, modify, and understand in an academic setting.

> **Learners Lab note:** CloudFront (CDN) is not available in the AWS Academy Learners Lab environment. Processed images are served directly via public S3 object URLs instead. All references to CloudFront in the original design are replaced with S3 public URLs throughout this document.

The interface covers three user-facing steps:

- Select an image file from the local device
- Trigger a pre-signed URL request and upload the file directly to S3
- View the processed output URL returned after Lambda completes

---

## 2. File Structure

The entire frontend is contained in a single folder with three files:

```
cloudframe-frontend/
├── index.html        (main UI and layout)
├── app.js            (upload logic and API calls)
└── styles.css        (basic styling)
```

No package manager or build step is required. The folder can be opened directly in any browser or served as a static site.

---

## 3. UI Components

### 3.1 File Input Area

A styled drag-and-drop zone is the primary upload mechanism. It also accepts a standard file picker as a fallback. Accepted formats are `.jpg`, `.jpeg`, `.png`, and `.webp`. Files larger than 10 MB should display a validation error before any upload attempt begins.

HTML element:

```html
<input type="file" id="imageInput" accept=".jpg,.jpeg,.png,.webp" />
```

### 3.2 Upload Button

A clearly labeled **Upload & Process** button triggers the upload sequence. The button is disabled until a valid file is selected. During processing, the label changes to `Uploading...` and a spinner appears to indicate background activity.

### 3.3 Status and Progress Display

A status bar below the upload button provides real-time feedback across four states:

| State | Message shown to user |
|---|---|
| Idle | Select an image to get started. |
| Uploading | Uploading to S3... please wait. |
| Processing | Lambda is processing your image. |
| Success | Done! Your processed image is ready. |
| Error | Upload failed. Check file type and size. |

### 3.4 Output Preview Panel

Once processing completes, a result section renders below the upload area. It displays a thumbnail of the processed image using the S3 public URL and shows clickable links to:

- Resized image (800px wide WebP)
- Thumbnail image (200px wide WebP)
- Metadata (file size, dimensions, MIME type)

> **Learners Lab note:** Output URLs will follow the format `https://<bucket-name>.s3.<region>.amazonaws.com/<key>` rather than a CloudFront domain. Update `OUTPUT_BASE_URL` in `app.js` with your output bucket's public URL base.

---

## 4. Upload Flow (app.js)

The following sequence describes what happens step by step when a user clicks the upload button:

1. User selects a file — the file input `onChange` handler validates type and size.
2. User clicks **Upload & Process** — the button is disabled and status updates to Uploading.
3. `app.js` calls the API Gateway endpoint with a GET request, passing the filename and content type as query parameters.
4. The backend Lambda returns a pre-signed S3 PUT URL valid for 5 minutes.
5. `app.js` sends the file directly to S3 using a browser `fetch()` PUT request with the pre-signed URL.
6. On successful PUT (HTTP 200), the status updates to Processing.
7. `app.js` begins polling every 2 seconds to check if the processed output is ready in S3.
8. When the output file appears in the processed bucket, polling stops and the output panel renders with the S3 public URL.

### 4.1 Pre-Signed URL Request

```javascript
const res = await fetch(
  `https://<api-gateway-url>/presign?filename=${file.name}&type=${file.type}`
);
const { url } = await res.json();
```

### 4.2 Direct S3 Upload

```javascript
await fetch(url, {
  method: 'PUT',
  headers: { 'Content-Type': file.type },
  body: file
});
```

### 4.3 Output URL Construction

Since CloudFront is not available in the Learners Lab, construct the output URL directly from S3:

```javascript
const OUTPUT_BASE_URL = 'https://cloudframe-processed-outputs.s3.us-east-1.amazonaws.com';
const outputUrl = `${OUTPUT_BASE_URL}/resized-${filename}.webp`;
```

---

## 5. CORS Configuration

Because the browser uploads directly to S3, CORS must be configured on the raw-uploads bucket. Apply the following policy in the S3 console under **Permissions > Cross-origin resource sharing (CORS)**:

```json
[
  {
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["PUT", "GET"],
    "AllowedOrigins": ["*"],
    "ExposeHeaders": []
  }
]
```

For a production deployment, `AllowedOrigins` should be narrowed to your specific domain rather than the wildcard `*`.

---

## 6. Configuration

Two values in `app.js` must be updated before the frontend will work:

| Variable | Description | Example |
|---|---|---|
| `API_BASE_URL` | API Gateway endpoint for pre-signed URL generation | `https://abc123.execute-api.us-east-1.amazonaws.com/prod` |
| `OUTPUT_BASE_URL` | Public S3 URL base for processed output images | `https://cloudframe-processed-outputs.s3.us-east-1.amazonaws.com` |

> **Learners Lab note:** `OUTPUT_BASE_URL` replaces the `CDN_BASE_URL` used in the original design. The format is `https://<bucket-name>.s3.<region>.amazonaws.com`.

---

## 7. Browser Support

The frontend uses standard browser APIs with no polyfills required:

- Google Chrome 110+
- Mozilla Firefox 110+
- Microsoft Edge 110+
- Safari 16+ (macOS and iOS)

Internet Explorer is not supported.

---

## 8. Known Limitations

- **No CDN in Learners Lab.** Images are served from S3 directly. No global edge caching — latency may be slightly higher than a production deployment, but perfectly acceptable for a prototype demo.
- Cold-start Lambda invocations may delay processing by 1–3 seconds on the first upload after an idle period.
- The polling mechanism is a simple interval check and does not use WebSockets or server-sent events. This is intentional for simplicity.
- File type validation is client-side only. Server-side Lambda validation serves as the authoritative check.
- The interface is not responsive below 360px viewport width — acceptable for a desktop-first academic prototype.

---

*CloudFrame — Frontend Documentation — Academic Prototype v1.0 | AWS Academy Learners Lab Edition*
