# Deployment Guide

This guide explains how to deploy the Budget Tracker application.

## Prerequisites
- Node.js (v18 or higher)
- MongoDB (Local or Atlas)

## Local Deployment
1.  **Install Dependencies**:
    ```bash
    npm install
    cd server && npm install
    ```

2.  **Environment Variables**:
    Create a `.env` file in the `server` directory:
    ```env
    PORT=3000
    MONGO_URI=mongodb://localhost:27017/budget-tracker
    ```

3.  **Build and Run**:
    Run the following command from the root directory:
    ```bash
    npm run start:prod
    ```
    This will:
    - Build the Angular application to `dist/budget-tracker`.
    - Start the Express server serving the static files.

4.  **Access**:
    Open `http://localhost:3000` in your browser.

## Cloud Deployment (e.g., Render, Heroku)
1.  **Build Command**:
    ```bash
    npm install && npm run build && cd server && npm install
    ```

2.  **Start Command**:
    ```bash
    npm run server
    ```

3.  **Environment Variables**:
    Set `MONGO_URI` in your cloud provider's dashboard.

## Directory Structure
- `src/`: Angular Frontend
- `server/`: Node.js/Express Backend
- `dist/`: Built artifacts (generated after build)

## Docker Deployment

You can run the entire application (Frontend + Backend) using Docker Compose.

1.  **Prerequisites**:
    - Docker Desktop installed and running.

2.  **Run**:
    ```bash
    docker-compose up --build
    ```

3.  **Access**:
    - Frontend: `http://localhost:8080`
    - Backend API: `http://localhost:8080/api` (proxied) or `http://localhost:3000` (direct)

4.  **Stop**:
    ```bash
    docker-compose down
    ```
