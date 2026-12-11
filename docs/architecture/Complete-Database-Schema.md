# Database Schema Specification - Core Audio Platform

## 1. Overview
This document defines the relational database schema for the Core Audio Platform using PostgreSQL (v15+). The database stores multi-tenant user metadata, project workspaces, audio asset records, processing job queues, pipeline configuration parameters, and audit logs.

## 2. Entity-Relationship Summary & Diagram
- **Users**: Manages authentication, roles, profile data, and security credentials for multi-tenant access.
- **Projects**: Groups related audio assets and processing jobs under a user or organisation.
- **Audio Assets**: Stores references to S3 object storage paths, file size, duration, format, and metadata.
- **Processing Jobs**: Tracks asynchronous audio restoration and DSP/AI tasks (queued, processing, completed, failed).
- **Job Outputs**: Links completed processing jobs to their respective output stems and storage keys.
- **Audit Logs**: Records security events, administrative actions, and critical data modifications for compliance and auditing.

