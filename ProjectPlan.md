# Lost and Found Items Tracker - Project Plan

## 1. Application Overview
**Name:** Lost and Found Items Tracker  
**Purpose:** A community platform where users can post lost or found items, browse listings, and claim items if they're the rightful owners.

## 2. Core Features
### CRUD Operations:
- **Create:** Post lost/found items with description, category, location, date, photos
- **Read:** Browse all items (public), view item details
- **Update:** Edit item details (owner only)
- **Delete:** Remove items (owner only with confirmation)

### Authentication:
- Local registration/login
- GitHub OAuth login
- Protected routes for posting/editing

### Additional Feature:
**Image Uploading** so the user can attach pictures of the lost or found items.

## 3. Database Schema

### User Collection:
```javascript
{
    username: String,
    email: String,
    password: String,
    githubId: String,
    createdAt: Date
}