# Food Delivery Platform

A full-stack food delivery platform inspired by Wolt. Customers browse restaurants, view menus and place orders; restaurant owners manage their restaurants and menus. The system runs on the web and on mobile, with a Node.js server, a C++ server and MongoDB, all started together with Docker.

**Tech stack:** C++ · Node.js (Express) · React · React Native (Expo) · MongoDB · Docker · GoogleTest · JWT · bcrypt

## Team

A second-year team project in the Advanced Programming course at Bar-Ilan University, built by **Gali Oved**, **Nataf Cohen** and **Maya Gedalya**. All three of us worked across every part of the system, from the C++ server and the Node.js server to the web and mobile clients, and contributed equally.

## Architecture

```mermaid
flowchart LR
    W[React web app] -- REST + JWT --> N[Node.js server<br/>Express]
    M[React Native mobile app] -- REST + JWT --> N
    N -- Mongoose --> DB[(MongoDB)]
    N -- TCP commands --> C[C++ server]
    C -- file persistence --> F[(Data file)]
```

- **Node.js server**: the REST API for users, owners, restaurants, products, orders and search. It is built in layers (routes, controllers, services, repositories) over a storage interface with two implementations: MongoDB and an in-memory store.
- **C++ server**: a TCP server that keeps track of which products each user has viewed, saves that data to a file, and implements a recommendation algorithm. It understands the commands `POST`, `PATCH`, `GET`, `DELETE` and `help`, and answers with HTTP-style status codes (200, 201, 204, 400, 404). The Node.js server reports product views to it.
- **Recommendation algorithm (`GET`)**: users who share more viewed products with the target user get a higher weight. Products viewed by similar users who also viewed the target product are scored by those weights. The result is up to 10 products, excluding the target product and products the user has already viewed.

## Features

### For customers
- Browse restaurants, view menus, add items to the cart with quantities and special notes, and place orders.
- "Closest to me": restaurants are sorted by geographic distance from the user's active address.
- A profile area with tabs for personal details, saved addresses (including a home address), order history and favorite restaurants.
- Dark and light mode, switched in real time.

### For restaurant owners
- A management interface to create restaurants and update their details (opening hours, location, categories).
- Full CRUD for menu products, including image upload.
- Client-side form validation (coordinates, passwords and more) gives immediate feedback and saves unnecessary API calls.

## Security

- **Authentication and roles**: login returns a JWT. Every request that needs authorization goes through an `AuthenticatedFetch` wrapper that attaches the token, and the server checks the role (customer or owner) on each protected route.
- **Protected routes on the client**: `UserRoute` and `OwnerRoute` block pages the current role may not access, and `AuthContext` keeps the login state for the whole app.
- **Password storage**: passwords are hashed with bcrypt (salted, cost factor 10) and are never stored in plain text.
- **Secrets**: the JWT signing key is read from the `JWT_SECRET` environment variable, never from the code. The Node.js server refuses to start without it.

## Testing

The C++ server has **56 unit and integration tests** written with GoogleTest, in the `tests` folder:

| Area | Test files | Tests | What is covered |
| --- | --- | --- | --- |
| Commands | `testPost`, `testPatch`, `testGet`, `testDelete`, `testHelp` | 37 | Valid and invalid commands; existing and missing users and products; non-numeric IDs; empty, partial and garbage input; tabs and multiple spaces in the input |
| Recommendations | `testGet` | (within the 37) | Correct output and ordering, a maximum of 10 results, excluding the target product and already-viewed products, recovery after invalid input |
| Persistence | `testSaveData`, `testLoadData`, `testDeleteData` | 12 | File format, append mode, creating a missing file, loading data after a restart, persistence after updates and deletes, deletes that do not affect other users |
| Server and protocol | `testServer`, `testStatusCode` | 7 | Accepting client connections, failing when the port is already in use, and returning 200, 201, 204, 400 and 404 in the right cases |

Run the tests in Docker:

```powershell
docker build -f Dockerfile.tests -t food-delivery-tests .
docker run --rm food-delivery-tests
```

## Getting Started

**Prerequisites:** Docker Desktop and Windows PowerShell.

Start the whole system (MongoDB, the Node.js server, the C++ server, the web app and the mobile app) with demo data:

```powershell
.\run-project.ps1
```

Default ports: Node.js 5000, C++ 8080, web app 3000, Expo 8081. To choose other ports:

```powershell
.\run-project.ps1 -NodePort <NODE_PORT> -CppPort <CPP_PORT> -ReactPort <REACT_PORT> -ReactNativePort <REACT_NATIVE_PORT>
```

Ports must be between 1024 and 65535, free, and different from each other.

- The script finds your LAN IP for the Expo mobile client, and generates a random `JWT_SECRET` for the run unless you set one in your environment or in a `.env` file (see `.env.example`).
- About 15 seconds after startup, a seed script fills the database with 21 demo restaurants and 87 dishes, all with photos.
- **Web app:** open http://localhost:3000. **Mobile app:** scan the QR code shown in the terminal with Expo Go.
- **Demo accounts** (password `Password123!` for both): owner `master_admin`, customer `demo_user`.

## Workflow

We worked in Agile sprints managed in Jira (epics, stories and sub-tasks). Every feature was developed in its own branch and merged into `main` only through a pull request reviewed and approved by another team member.

## Screenshots

### Web app

| Home page | Restaurant menu and cart |
| :---: | :---: |
| <img alt="Home page with restaurants sorted by distance" src="docs/screenshots/web-home.jpg" /> | <img alt="Restaurant menu with items in the cart" src="docs/screenshots/web-restaurant-cart.jpg" /> |
| **Dark mode** | **Owner dashboard** |
| <img alt="Home page in dark mode" src="docs/screenshots/web-dark-mode.jpg" /> | <img alt="Owner dashboard with managed restaurants" src="docs/screenshots/web-owner-dashboard.jpg" /> |

<p align="center"><img width="600" alt="Owner menu management" src="docs/screenshots/web-menu-management.jpg" /><br/><em>Menu management for restaurant owners</em></p>

### Mobile app

| Login | Registration | Light mode | Dark mode |
| :---: | :---: | :---: | :---: |
| <img width="200" alt="Login screen" src="https://github.com/user-attachments/assets/2f2e39ad-09f3-4b97-9a31-031a4ea363bc" /> | <img width="200" alt="Registration screen" src="https://github.com/user-attachments/assets/349ce40a-e055-4f3b-aef7-b3559859dcd9" /> | <img width="200" alt="Home page in light mode" src="https://github.com/user-attachments/assets/4e3ae229-4229-4e81-af6f-f10c7c0f1aad" /> | <img width="200" alt="Home page in dark mode" src="https://github.com/user-attachments/assets/67492297-d1e1-4c56-a4c0-ccd6f9ece80a" /> |

| Shopping cart | Profile | Owner home page | Adding a restaurant |
| :---: | :---: | :---: | :---: |
| <img width="200" alt="Shopping cart" src="https://github.com/user-attachments/assets/c85dfb39-c621-4174-99d8-1584a61ad1ca" /> | <img width="200" alt="User profile" src="https://github.com/user-attachments/assets/82dbda8d-a7d8-4f55-9ea5-bdc1ce96ed1c" /> | <img width="200" alt="Owner home page" src="https://github.com/user-attachments/assets/33e9dd17-7502-4db2-8f09-d6b88eea3277" /> | <img width="200" alt="Adding a restaurant" src="https://github.com/user-attachments/assets/c354f5da-6af8-4b5a-9dde-f35a9fb9d108" /> |

More screenshots, including the order process, are in [wiki/screenshots.md](wiki/screenshots.md). Food photos in the demo data are free images from [Unsplash](https://unsplash.com/license).

## Documentation

The `wiki` folder explains each part in more detail:

- [Environment Setup](wiki/Environment-Setup.md)
- [Authentication and Roles](wiki/Authentication-and-Roles.md)
- [CRUD Operations](wiki/CRUD-Operations.md)
- [UI/UX and Features](wiki/UI-UX-and-Features.md)
- [Screenshots](wiki/screenshots.md)
