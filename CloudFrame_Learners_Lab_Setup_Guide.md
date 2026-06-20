# CloudFrame — Getting Started
## AWS Academy Learners Lab Setup Guide
*Read this before anything else*

---

## What is the Learners Lab?

AWS Academy Learners Lab is a sandboxed AWS environment provided by your institution. It gives you access to real AWS services without needing a personal credit card or billing account. A few things work differently compared to a standard AWS account — this guide explains what to expect and how to work within those boundaries for the CloudFrame project.

---

## What is available in the Learners Lab

| Service | Available | Notes |
|---|---|---|
| S3 (object storage) | Yes | Full access — create buckets, upload files, set policies |
| AWS Lambda | Yes | Full access — create, deploy, and trigger functions |
| API Gateway | Yes | Full access — create REST APIs and deploy stages |
| CloudWatch Logs | Yes | Full access — use for Lambda debugging |
| IAM — using existing roles | Yes | `LabRole` is pre-built and ready to assign |
| IAM — creating new roles | **No** | Restricted. Always use `LabRole` instead |
| CloudFront (CDN) | **No** | Not available. Use S3 public URLs for output images |

---

## The most important thing to know: LabRole

Every time the CloudFrame implementation plan asks you to assign an IAM role to a Lambda function, you will use a pre-built role called **LabRole**. You do not need to create it — it already exists in your lab account.

When creating a Lambda function, under the **Permissions** section choose:

> **Use an existing role → LabRole**

`LabRole` has permission to read from and write to S3, which is all CloudFrame needs. If you accidentally try to create a new role you will receive an Access Denied error — just go back and select `LabRole` instead.

---

## Sessions and credentials

The Learners Lab runs in time-limited sessions, typically 4 hours. Here is what this means for your work:

**Your resources persist.** S3 buckets, Lambda functions, and API Gateway configurations are saved between sessions. You do not need to rebuild everything each time.

**Your credentials do not persist.** Each new session generates a new temporary Access Key, Secret, and Session Token. Every time you start a new lab session you must update your local AWS CLI.

### Updating your credentials each session

1. Click **Start Lab** in the portal and wait for the green status indicator.
2. Click **AWS Details** and copy the three values: Access Key ID, Secret Access Key, and Session Token.
3. In your terminal run:
   ```
   aws configure
   ```
   Enter the new Access Key and Secret when prompted. Keep region as `us-east-1` and output as `json`.
4. Then set the session token separately:
   ```
   aws configure set aws_session_token <paste-your-session-token-here>
   ```
5. Test it:
   ```
   aws s3 ls
   ```
   If you see your bucket list (or an empty response with no error), you are connected.

> **Tip:** Do this at the start of every work session before running any AWS CLI commands. It only takes about 60 seconds.

---

## No CloudFront — here is what changes

The standard CloudFrame design uses Amazon CloudFront to serve processed images through a fast global CDN. CloudFront is not available in the Learners Lab, so CloudFrame is adapted to serve processed images directly from the S3 output bucket instead.

The only practical difference you will notice is the output URL format:

| Original design | Learners Lab version |
|---|---|
| `https://d1abc.cloudfront.net/resized-photo.webp` | `https://cloudframe-processed-outputs.s3.us-east-1.amazonaws.com/resized-photo.webp` |

Everything else — the upload flow, Lambda processing, and frontend behaviour — works identically. For an academic prototype this is perfectly fine.

---

## Recommended working approach

Because sessions are time-limited, a little planning goes a long way.

**Session 1 (Phases 1–2):** Get your CLI connected and both S3 buckets created and configured. This is quick and sets the foundation.

**Session 2 (Phase 3):** Write and deploy the Lambda function. This is the most involved phase — budget a full session for it. Test thoroughly before ending.

**Session 3 (Phase 4):** Connect the S3 trigger and run the end-to-end backend test. Usually takes under an hour if Phase 3 is solid.

**Session 4 (Phase 5):** Build the frontend and API Gateway. Run the complete demo from browser to S3 output.

---

## Quick reference: key resource names

Use these exact names throughout the project to match the documentation:

| Resource | Name |
|---|---|
| Raw upload bucket | `cloudframe-raw-uploads` |
| Processed output bucket | `cloudframe-processed-outputs` |
| Lambda processor function | `cloudframe-processor` |
| Lambda pre-signer function | `cloudframe-presigner` |
| IAM role | `LabRole` (pre-existing, do not create) |
| AWS region | `us-east-1` |
| API Gateway stage | `prod` |

---

## If something goes wrong

**"Access Denied" when creating an IAM role** — You do not need to create a role. Select `LabRole` from the existing roles list when setting up Lambda.

**"Access Denied" on S3 PutObject from Lambda** — Confirm your Lambda function's execution role is set to `LabRole`, not a custom role or no role.

**AWS CLI says "ExpiredTokenException"** — Your session expired. Start a new lab session and re-run `aws configure` + `aws configure set aws_session_token`.

**S3 output URL returns a 403 error** — The output bucket needs a public read bucket policy. Check Phase 2 of the implementation plan.

**Lambda says "Cannot find module 'sharp'"** — The `sharp` library uses native binaries. Make sure you built your `function.zip` on a Linux machine or inside an Amazon Linux Docker container to match the Lambda runtime architecture.

---

*CloudFrame — Learners Lab Setup Guide — Academic Prototype v1.0*
