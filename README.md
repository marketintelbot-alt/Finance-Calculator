# Refinance Calculator (Static + Pyodide)

This static calculator compares a current loan scenario against a refinance option.

## Features
- Inputs include current balance/rate/payment, new rate/term, and closing costs
- Outputs: new monthly payment, monthly savings, break-even months, lifetime savings estimate
- Uses Pyodide for browser-only Python calculations
- Copy Results and mobile-responsive layout

## Run locally
```bash
cd refinance-calculator
python3 -m http.server 8000
```
Then visit `http://localhost:8000`.

## Deploy to Render Static Site
- Build command: *(empty)*
- Publish directory: `.`

## Disclaimer
Estimates only. Not financial advice.
