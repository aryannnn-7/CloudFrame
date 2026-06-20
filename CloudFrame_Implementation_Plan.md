# CloudFrame
## Implementation Plan
*Serverless Image Upload and Processing System*
Version 1.0 | Academic Prototype | AWS Academy Learners Lab

---

## 1. Purpose and Scope

This implementation plan outlines the concrete tasks, sequence, tools, and checkpoints required to build and demonstrate the CloudFrame project inside the AWS Academy Learners Lab. It is structured as five sequential phases, each with a clear goal and defined deliverable. A student working alone should be able to complete the full prototype in approximately 2–3 weeks of part-time effort.

**Learners Lab constraints accounted for in this plan:**

| Constraint | How it is handled |
|---|---|
| IAM role creation is restricted | Use the pre-existing `LabRole` provided automatically by the Learners Lab |
| CloudFront is not available | Output images are served directly via public S3 URLs |

The plan covers all three system layers:

- **Infrastructure** — S3 buckets and IAM via LabRole
- **Backend** — AWS Lambda function for image processing
- **Frontend** — Single-page HTML/JS upload interface

---

## 2. Prerequisites

Before starting Phase 1, confirm all of the following are in place:

| Requirement | Notes |
|---|---|
| AWS Academy Learners Lab access | Log in via your institution's AWS Academy portal and start the lab session |
| AWS credentials from the lab | Click **AWS Details** in the lab panel to get your temporary Access Key, Secret, and Session Token |
| AWS CLI installed | Install via the official AWS docs. Run `aws configure` using the lab credentials |
| Node.js 18+ | Required to write and package the Lambda function and install the sharp image library |
| Basic JavaScript knowledge | Familiarity with async/await, fetch(), and DOM manipulation is sufficient |
| Text editor or IDE | VS Code is recommended |

> **Important:** Learners Lab sessions expire (typically after 4 hours). Save your work locally and note your resource names — you may need to re-enter credentials when you resume a new session. Your AWS resources (S3 buckets, Lambda functions) persist between sessions as long as you use the same lab account.

---

## 3. Phase Overview

| # | Phase | Goal | Est. Time |
|---|---|---|---|
| 1 | Lab Environment Setup | Configure CLI with Learners Lab credentials | 1–2 hours |
| 2 | S3 Bucket Configuration | Create buckets, configure permissions and CORS | 1–2 hours |
| 3 | Lambda Function | Write, package, and deploy the image processor | 4–6 hours |
| 4 | Event Trigger | Connect S3 upload event to Lambda | 1 hour |
| 5 | Frontend Interface | Build upload UI with S3 public URL output | 3–4 hours |

---

## Phase 1 — Lab Environment Setup

**Goal:** Your local machine is connected to the Learners Lab AWS environment and ready for resource creation.

### Tasks

1. Log in to your AWS Academy portal and open the Learners Lab module.
2. Click **Start Lab** and wait for the lab status indicator to turn green.
3. Click **AWS Details** and copy your **Access Key ID**, **Secret Access Key**, and **Session Token**.
4. Open your terminal and run `aws configure`. Enter the key and secret when prompted. Set region to `us-east-1` and output format to `json`.
5. Because Learners Lab uses temporary credentials with a session token, run one additional command:
   ```
   aws configure set aws_session_token <your-session-token>
   ```
6. Verify the connection:
   ```
   aws s3 ls
   ```
7. Install Node.js 18+ if not already installed. Verify with `node --version`.
8. Create your project folder:
   ```
   mkdir cloudframe && cd cloudframe
   npm init -y
   npm install sharp @aws-sdk/client-s3
   ```

> **Tip:** When your lab session expires and you start a new one, you will receive a new set of temporary credentials. Repeat steps 3–5 to update your CLI before continuing work.

### Acceptance Criteria

- `aws s3 ls` returns without errors
- `node --version` shows v18 or higher

---

## Phase 2 — S3 Bucket Configuration

**Goal:** Two S3 buckets exist — one for raw uploads and one for processed outputs — with correct permissions and CORS settings.

### Tasks

1. Open the S3 console and click **Create bucket**.
2. Name the first bucket `cloudframe-raw-uploads`. Select `us-east-1` as the region. Leave all other defaults and create it.
3. Repeat for a second bucket named `cloudframe-processed-outputs`. **Uncheck Block all public access** and acknowledge the warning — this is required for the output images to be publicly accessible.
4. On the **output bucket**, go to **Permissions > Bucket policy** and add a public read policy:
   ```json
   {
     "Version": "2012-10-17",
     "Statement": [
       {
         "Effect": "Allow",
         "Principal": "*",
         "Action": "s3:GetObject",
         "Resource": "arn:aws:s3:::cloudframe-processed-outputs/*"
       }
     ]
   }
   ```
5. On the **raw bucket**, go to **Management > Lifecycle rules** and add a rule to expire (delete) objects after 7 days to manage storage costs.
6. On the **raw bucket**, go to **Permissions > Cross-origin resource sharing (CORS)** and paste:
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

> **Learners Lab note — No IAM role creation needed.** The Learners Lab provides a pre-built role called `LabRole`. You will assign this role to your Lambda functions in Phase 3 instead of creating a custom role.

### Acceptance Criteria

- Both buckets appear in the S3 console
- Manually uploading a test file to the raw bucket via the console succeeds
- The output bucket has a public read policy applied

---

## Phase 3 — Lambda Function

**Goal:** A working Lambda function that receives an S3 event, processes the uploaded image, and saves results to the output bucket.

### Tasks

1. In your project folder, create the file `index.js`.
2. At the top of the file, import the AWS S3 SDK and the `sharp` library.
3. Write the `exports.handler` async function — it receives an `event` object from S3.
4. Extract the bucket name and object key from `event.Records[0].s3`.
5. Use the S3 client `GetObject` to retrieve the raw image as a Buffer.
6. Use `sharp` to resize the image to 800px width and save as WebP — this is the main output.
7. Use `sharp` again to resize to 200px width for the thumbnail WebP.
8. Extract metadata using `sharp(buffer).metadata()` — capture width, height, and format.
9. Use `S3 PutObject` to upload both processed files to `cloudframe-processed-outputs`.
10. Log the output keys using `console.log` for debugging in CloudWatch.
11. Package everything:
    ```
    zip -r function.zip index.js node_modules/
    ```
12. In the Lambda console, click **Create function > Author from scratch**.
13. Set runtime to **Node.js 20.x**.
14. Under **Permissions**, choose **Use an existing role** and select **LabRole** from the dropdown.

    > **Learners Lab note:** `LabRole` is the pre-configured IAM role provided by AWS Academy. It has sufficient permissions for S3 and Lambda. Do not attempt to create a new role — IAM role creation is restricted in the Learners Lab.

15. Upload your `function.zip` under **Code > Upload from > .zip file**.
16. Set the **timeout to 30 seconds** and **memory to 512 MB** under **Configuration > General**.

### Testing the Lambda

1. In the Lambda console, click **Test** and configure a test event using the **S3 Put** template.
2. Replace the bucket name and key in the test event with a file you manually uploaded to `cloudframe-raw-uploads`.
3. Click **Test** and verify the execution result shows **Success**.
4. Check **CloudWatch Logs** to confirm the output keys were logged.
5. Open `cloudframe-processed-outputs` in S3 and confirm both WebP files appear.

### Acceptance Criteria

- Lambda executes without error on a test invocation
- Both output files (800px and 200px WebP) appear in the output bucket after the test

---

## Phase 4 — S3 Event Trigger

**Goal:** Uploading any image to the raw bucket automatically fires the Lambda function.

### Tasks

1. Open your Lambda function in the console and click **Add trigger**.
2. Select **S3** as the trigger source.
3. Choose `cloudframe-raw-uploads` as the bucket.
4. Set **Event types** to **PUT**.
5. Optionally add a **Suffix filter** of `.jpg` to limit triggers to JPEG files.
6. Acknowledge the recursive invocation warning (safe because input and output buckets are separate) and save.

### End-to-End Test

1. Upload a `.jpg` or `.png` file to `cloudframe-raw-uploads` via the S3 console.
2. Wait 5–10 seconds, then refresh `cloudframe-processed-outputs`.
3. Confirm the processed WebP files appear automatically without any manual Lambda invocation.
4. Check CloudWatch Logs to confirm Lambda was triggered and completed successfully.

### Acceptance Criteria

- Uploading to the raw bucket without any manual action produces output files in the processed bucket

---

## Phase 5 — Frontend Interface

**Goal:** A working web page where a user can upload an image and see the processed result served directly from S3.

> **Learners Lab note:** CloudFront is not available. All processed image output URLs point directly to the public S3 object URL (`https://<bucket>.s3.<region>.amazonaws.com/<key>`) rather than a CDN domain.

### 5A — Set Up API Gateway for Pre-Signed URLs

1. In the Lambda console, create a second function named `cloudframe-presigner`.
2. Assign **LabRole** as the execution role (same as the processor function).
3. This function generates a pre-signed S3 PUT URL for the raw bucket. It should accept `filename` and `type` as query string parameters and return the URL with a 300-second expiry.
4. In **API Gateway**, create a new REST API.
5. Add a **GET** method on a `/presign` resource and integrate it with the presigner Lambda.
6. Enable **CORS** on the `/presign` resource.
7. Deploy the API to a stage named `prod` and note the **Invoke URL**.

### 5B — Build the Frontend

1. Create `index.html` with a file input, an **Upload & Process** button, a status bar, and a results section.
2. Create `app.js`. Set two configuration variables at the top:
   ```javascript
   const API_BASE_URL = 'https://<your-api-gateway-url>/prod';
   const OUTPUT_BASE_URL = 'https://cloudframe-processed-outputs.s3.us-east-1.amazonaws.com';
   ```
3. On button click, call `API_BASE_URL/presign` to get the pre-signed URL.
4. Use `fetch()` with method `PUT` to upload the file directly to S3.
5. After upload succeeds, poll every 2 seconds to check if the processed file exists in the output bucket.
6. When found, render the image using `OUTPUT_BASE_URL/<output-key>` as the `src`.
7. Add basic error handling for network failures and unsupported file types.

### Final End-to-End Test

1. Open `index.html` in a browser (or serve locally with `npx serve .`).
2. Select a JPEG or PNG image and click **Upload & Process**.
3. Verify the status bar progresses through Uploading → Processing → Done.
4. Confirm the processed image renders in the results section via the S3 public URL.

### Acceptance Criteria

- Full upload-to-display flow completes in under 20 seconds on a stable connection
- Processed images load from the public S3 URL in the output bucket

---

## 6. Common Issues and Fixes

| Issue | Fix |
|---|---|
| **LabRole not found in dropdown** | Ensure your lab session is active and you are in the `us-east-1` region. LabRole is region-scoped to the lab. |
| **Lambda times out on large images** | Increase timeout to 60s and memory to 1024 MB under Configuration > General. |
| **CORS error in browser console** | Confirm the CORS policy is saved on `cloudframe-raw-uploads` and that the fetch PUT includes the correct `Content-Type` header. |
| **sharp module not found** | `sharp` uses native binaries. Build your zip on a Linux machine or use an Amazon Linux Docker container to match the Lambda runtime. |
| **Access Denied on S3 PutObject** | LabRole should have sufficient S3 access. If denied, check you selected LabRole — not a new role — during Lambda creation. |
| **S3 image URL returns 403** | Confirm the output bucket has the public read bucket policy applied (Phase 2, step 4). Without it, objects are private by default. |
| **Credentials expired mid-session** | Learners Lab sessions time out. Click AWS Details in the lab panel, copy the new credentials, and re-run `aws configure` + the session token command. |
| **Cold start delay on first upload** | Expected behaviour. Lambda may take 1–3 seconds to initialise after being idle. Subsequent uploads are faster. |

---

## 7. Final Deliverables

Upon completing all five phases the following should exist and be demonstrable:

- Two S3 buckets (`cloudframe-raw-uploads` and `cloudframe-processed-outputs`) with correct permissions and CORS
- A deployed Lambda processor function using `LabRole` with an S3 event trigger
- A pre-signer Lambda function exposed via API Gateway
- A single-page frontend (`index.html` + `app.js`) that demonstrates the full upload-to-S3-URL pipeline
- End-to-end test evidence (CloudWatch log screenshot + browser showing rendered output image)

---

*CloudFrame — Implementation Plan — Academic Prototype v1.0 | AWS Academy Learners Lab Edition*
