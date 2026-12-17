# RecallDesk

### Memory-Powered Intelligent Customer Support

Built for HackWithHyderabad 4.0.

## Overview

RecallDesk is an AI-powered customer support platform that remembers previous customer issues, conversations and unsuccessful troubleshooting attempts to deliver personalized assistance across sessions.

## Problem Statement

Traditional customer support systems repeatedly ask customers to explain their issues and retry unsuccessful solutions. RecallDesk addresses this problem through persistent memory and context-aware AI assistance.

## Key Features

- Real AI-powered support using Groq
- Persistent customer memory using Hindsight Cloud
- Cross-session memory retrieval
- Customer, administrator and support agent dashboards
- Manual human support replies
- Support ticket management
- Customer feedback retention
- Visual memory trace
- 24 fictional preloaded customer profiles
- Persistent SQLite database

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, TypeScript, Vite |
| Backend | Python |
| Database | SQLite |
| AI | Groq — GPT-OSS 20B |
| Memory | Hindsight Cloud |
| Authentication | Role-based sessions |

## Architecture

Customer Message → Python Backend → Hindsight Retrieval → Groq AI → Personalized Response → SQLite Storage and Hindsight Retention.

Human support replies are also stored in SQLite and retained in Hindsight.

## Getting Started

Requirements: Node.js 20+, Python 3.10+, Groq API key and Hindsight Cloud API key.

Install dependencies using `npm install`.

Configure the following environment variables:

- GROQ_API_KEY
- GROQ_MODEL=openai/gpt-oss-20b
- HINDSIGHT_API_KEY
- HINDSIGHT_URL=https://api.hindsight.ai

On macOS, if certificate verification fails, set SSL_CERT_FILE=/etc/ssl/cert.pem.

Start the application using `npm run dev`.

Frontend: http://localhost:5173

Backend: http://localhost:8000

The database and fictional demo customers are created automatically.

## Demo Accounts

| Role | Email |
|---|---|
| Admin | admin@demo.in |
| Support Agent | agent@demo.in |
| Customer | customer1@demo.in |

Default demo password: Recall123!

New customers can also register.

## Hindsight Demonstration

1. Report an Airtel WiFi issue occurring every evening at 8 PM.
2. Mention that restarting the router twice was unsuccessful.
3. Sign out and log in again.
4. Ask the AI to recall the previous issue.
5. Inspect the retrieved Hindsight memories.

Testing confirmed successful retrieval of the internet provider, recurring issue, specific time and failed troubleshooting attempt.

## Verified Functionality

- macOS local execution
- TypeScript validation
- Groq AI responses
- Hindsight retention and retrieval
- Cross-session memory
- Manual support agent reply endpoint
- Human support advice retention

## Current Limitations

- Local hackathon prototype, not production-ready.
- Customer portal requires refresh to receive new agent replies.
- Retrieved memories may contain duplicate information.
- Without-memory comparison is illustrative.
- AI also uses SQLite conversation history.
- Development dependency vulnerabilities require remediation.

## Security

Never commit API keys or real customer data. Environment files, databases and dependencies are excluded through .gitignore.

## Vision

RecallDesk aims to make customer support more intelligent, personalized and continuous by combining persistent memory, artificial intelligence and human assistance.