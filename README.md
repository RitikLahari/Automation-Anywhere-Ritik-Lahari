# Automation Anywhere Playwright Assignment

## Overview

This project automates the Automation Anywhere Community Edition using **Playwright** following the **Page Object Model (POM)** design pattern.

The assignment covers:

- **Use Case 1:** Message Box Task Bot
- **Use Case 2:** Form Builder with Rules Configuration

---

# Project Structure

```
automation-anywhere-playwright-assignment/
│
├── pages/
│   ├── DashboardPage.js
│   ├── LoginPage.js
│   ├── TaskBotPage.js
│   ├── FormBuilderPage.js
│   └── RulesBuilderPage.js
│
├── tests/
│   ├── auth.setup.js
│   ├── use-case-1/
│   │     └── message-box-task.spec.js
│   └── use-case-2/
│         └── form-rules-builder.spec.js
│
├── test-data/
│
├── utils/
│
├── playwright.config.js
├── .env
├── package.json
└── README.md
```

---

# Framework & Tools Used

- Playwright
- JavaScript (Node.js)
- Playwright Test Runner
- Page Object Model (POM)
- Dotenv
- Git & GitHub

---

# Prerequisites

- Node.js (v18 or later)
- npm
- Automation Anywhere Community Edition Account
- Google Chrome

---

# Installation

Clone the repository:

```bash
git clone <repository-url>
```

Go inside the project:

```bash
cd automation-anywhere-playwright-assignment
```

Install dependencies:

```bash
npm install
```

Install Playwright browsers:

```bash
npx playwright install
```

---

# Environment Configuration

Create a `.env` file in the project root.

Example:

```env
BASE_URL=https://community.cloud.automationanywhere.digital

EMAIL=your_email@example.com
PASSWORD=your_password

TASK_CREATE_API_FRAGMENT=
TASK_SAVE_API_FRAGMENT=
FORM_CREATE_API_FRAGMENT=
FORM_SAVE_API_FRAGMENT=
```

> Update the email and password with your Automation Anywhere Community Edition credentials.

---

# Authentication

Generate the Playwright authentication state:

```bash
npx playwright codegen --save-storage=playwright/.auth/user.json https://community.cloud.automationanywhere.digital
```

Login once and close the browser.
The authentication state will be reused by all tests.

---

# Test Execution

## Run All Tests

```bash
npm test
```

---

## Run Use Case 1 Pass all test cases 

```bash
npm run test:uc1
```

output photo for use case 1 

![alt text](output1-1.jpeg)

---

## Run Use Case 2

```bash
npm run test:uc2
```

output photo for use case 2 :


![alt text](output2.jpeg)





![alt text](<Screenshot (299).png>)
---

## Run in Headed Mode

```bash
npm run test:headed
```

---

## Run Debug Mode

```bash
npm run test:debug
```

---

## Open Playwright UI

```bash
npm run test:ui
```

---

## Open HTML Report

```bash
npm run report
```

---

# Test Organization

## Use Case 1

**File**

```
tests/use-case-1/message-box-task.spec.js
```

### Scenario

Create and save a Task Bot containing a Message Box action.

### Tags

```
@ui
@usecase1
@taskbot
```

---

## Use Case 2

**File**

```
tests/use-case-2/form-rules-builder.spec.js
```

### Scenario

Create a Form, configure two text boxes manually , create rules, and save the form.

### Tags

```
@ui
@usecase2
@form
@rules
```

---

# Framework Features

- Page Object Model (POM)
- Reusable page classes
- Reusable utility methods
- Environment-based configuration
- Storage state authentication
- API response validation
- UI assertions
- Functional assertions
- Playwright HTML Reports
- Screenshots on failure
- Trace collection on failure

---

# Assertions Performed

## UI Assertions

- Element visibility
- Element enabled state
- Field values
- Successful save confirmation

---

## Functional Assertions

### Use Case 1

- Login
- Navigate to Automation
- Create Task Bot
- Add Message Box action
- Configure Message Box
- Save Task Bot

---

### Use Case 2

- Create Form
- Configure two Text Boxes
- Create Form Rules
- Configure Conditions
- Configure Actions
- Save Form

---

## API Assertions

Network responses are validated during:

- Task Bot creation
- Task Bot save
- Form creation
- Form save

---

# Reports

Playwright automatically generates:

- HTML Report
- Screenshots on Failure
- Trace Files

View report:

```bash
npm run report
```

---

# Notes

- Tests use a reusable authenticated session (`playwright/.auth/user.json`).
- Environment variables are managed using `.env`.
- The framework follows the Page Object Model for maintainability and reusability.
- Dynamic data is generated to avoid duplicate object names.
- Playwright traces and screenshots are retained for failed test cases.

---

# Author

**Ritik Lahari**

NIT Jamshedpur

Playwright UI Automation Assignment