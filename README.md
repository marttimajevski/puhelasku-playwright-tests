# PuheLasku – Voice-to-Invoice & AI Work Estimator
Building AI course project

**Live site & closed test:** [https://www.puhelasku.fi](https://www.puhelasku.fi)
**Automated E2E tests:** [https://github.com](https://github.com)  
**Suomeksi:** [README.fi.md](README.fi.md)

## Summary
PuheLasku is a voice-first invoicing and quoting mobile and web application built for independent tradespeople and contractors. Instead of typing invoices on a computer late in the evening, users speak the job details into their phone right at the work site. The system turns the speech into structured quote or invoice rows, estimates hours and materials when needed, and lets the customer approve the quote via a simple link.

## Background
Many solo entrepreneurs and tradespeople spend hours on administration and billing after long, physically demanding workdays. Another common issue in contracting is underpricing complex jobs when trying to estimate hours and material costs quickly under time pressure. I built PuheLasku to solve both problems: to cut down evening paperwork and help contractors price jobs accurately before leaving the site.

## How is it used?
The contractor opens the app on-site and records a short voice note describing the job, such as installation hours, hourly rate, materials, and VAT. The audio is transcribed and parsed into a ready-to-check draft.

If the contractor needs help pricing a larger job, they can describe the task in plain words and let the estimator break it down into clear phases (demolition, installation, finishing) with a difficulty adjustment ranging from -10% to +40%. Once the quote looks right, it is shared as a link. When the customer approves it with their name, the quote converts into a Finvoice 3.0 or online-payable invoice with one click.

## Data sources and AI methods
The application processes real-time voice dictations from users, fetches official company details from the Finnish YTJ business registry, and applies Finnish VAT rules (25.5%, 13.5%, 10%, and 0%).

Under the hood, Finnish Automatic Speech Recognition (ASR) converts speech into text, and a Large Language Model (LLM) extracts structured JSON data to populate the invoice rows and work phase estimates. To make sure the web platform and user flows stay reliable across updates, I also built an automated Playwright end-to-end test suite that runs on GitHub Actions.

## Challenges
Construction sites and workshops are noisy environments, which can affect speech-to-text accuracy. Because of this, the app always presents a clear, editable draft so the user can verify numbers before sending anything to a customer.

Additionally, AI-generated work-hour and material estimates are meant as practical starting points rather than absolute rules—the contractor always holds the final responsibility for pricing. Finally, strict GDPR and privacy requirements mean that voice recordings are deleted immediately after processing and are never stored or used for model training.

## What next?
Next, I plan to make the work estimator learn from each contractor's own past quotes and realized hours so the time estimates adapt to their personal working pace. I also aim to expand direct accounting integrations and add simple cash-flow forecasting for small businesses.

## Acknowledgments
Developed as part of the PuheLasku service and submitted as a final project for the Building AI course by the University of Helsinki and Reaktor.

