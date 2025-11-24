# 🇰🇪 Pesa Yangu | Kenya Fiscal Tracker

This is an open-source dashboard visualizing Kenya's government spending, debt, and tax revenue in real-time. Built to bridge the gap between complex Treasury PDFs and the average citizen. This project aims to demistify further all government data for the average citizen in Kenya to promote truth and transparency.

### Data Privacy & Architecture
This repository contains the **Frontend Source Code** (React/Vite).

**Note on Data Pipeline:**
To ensure data integrity and prevent manipulation of fiscal figures, the ETL (Extract, Transform, Load) pipeline and the raw dataset generation are hosted in a separate, secured environment. The JSON files in `src/data/` in this repository contain **sample data** for development and code review purposes.

### 🛠 Tech Stack
- React (Vite)
- Tailwind CSS
- Recharts
- Lucide Icons

### Running Locally
1. Clone the repo
2. `npm install`
3. `npm run dev`