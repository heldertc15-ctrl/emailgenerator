# AI Email HTML Generator

## Project Documentation

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Target Audience](#target-audience)
3. [User Flow](#user-flow)
4. [Features](#features)
5. [Technical Architecture](#technical-architecture)
6. [UI/UX Guidelines](#uiux-guidelines)
7. [AI Integration](#ai-integration)
8. [Development Roadmap](#development-roadmap)
9. [Monetization Strategy](#monetization-strategy)
10. [Success Metrics](#success-metrics)
11. [Risks and Mitigations](#risks-and-mitigations)
12. [Future Considerations](#future-considerations)

---

## Project Overview

### Description

A web application that enables users to generate professional, email-client-compatible HTML code for promotional emails through natural language prompts, image uploads, and color scheme selection. The generated HTML is designed to be copied and pasted directly into email marketing platforms like Mailchimp.

### Problem Statement

Small business owners and non-technical users want to create professional promotional emails but face several barriers:

- Email HTML is complex (table-based layouts, inline CSS, client compatibility)
- Existing template builders can be limiting and generic
- Hiring developers for custom emails is expensive
- Learning email HTML coding is time-consuming

### Solution

An AI-powered tool that translates plain English descriptions into production-ready email HTML, removing the technical barrier while giving users creative control over their email marketing.

### Value Proposition

> "Describe your email in plain English, get professional HTML code ready for Mailchimp in seconds."

---

## Target Audience

### Primary Persona: "Sarah - Small Business Owner"

| Attribute | Description |
|-----------|-------------|
| **Role** | Small business owner (bakery, boutique, consulting, etc.) |
| **Technical Level** | Non-technical, no coding knowledge |
| **Goal** | Send professional promotional emails to customers |
| **Pain Points** | Finds Mailchimp templates limiting, can't afford developers |
| **Budget** | Cost-conscious, willing to pay for tools that save time |
| **Behavior** | Prefers visual interfaces, needs guidance and hand-holding |

### Secondary Personas

- **Freelance Marketers**: Managing email campaigns for multiple small clients
- **Startup Founders**: Bootstrapping marketing efforts with limited resources
- **Side Project Owners**: E-commerce sellers, course creators, newsletter writers

### User Characteristics

- Familiar with basic email marketing concepts
- Uses platforms like Mailchimp, Constant Contact, or Klaviyo
- Values speed and simplicity over advanced customization
- Trusts professional, clean interfaces

---

## User Flow

### Primary Flow: Generate Email HTML
┌─────────────────────────────────────────────────────────────────┐
│ │
│ 1. LANDING PAGE │
│ └── User arrives, understands value proposition │
│ └── CTA: "Create Your Email" │
│ │
│ 2. DESCRIBE EMAIL │
│ └── User enters natural language prompt │
│ Example: "20% off weekend sale for handmade candles" │
│ │
│ 3. UPLOAD IMAGES (Optional) │
│ └── Drag-and-drop interface │
│ └── Upload logo and/or product images │
│ └── Images uploaded to cloud storage, URLs generated │
│ │
│ 4. SELECT COLOR SCHEME │
│ └── Visual color swatches (not hex codes) │
│ └── Pre-made palettes + custom color picker option │
│ │
│ 5. GENERATE EMAIL │
│ └── AI processes inputs │
│ └── Live preview displayed alongside HTML code │
│ │
│ 6. REFINE VIA CHAT (Optional) │
│ └── User requests changes in natural language │
│ Examples: │
│ - "Make the heading bigger" │
│ - "Add a Shop Now button" │
│ - "Change the background to light gray" │
│ └── AI regenerates with modifications │
│ │
│ 7. COPY HTML │
│ └── One-click copy to clipboard │
│ └── Clear instructions for Mailchimp integration │
│ └── Optional: Link to video tutorial │
│ │
│ 8. DONE │
│ └── User pastes HTML into Mailchimp campaign │
│ │
└─────────────────────────────────────────────────────────────────┘

text


### Secondary Flows

#### Returning User Flow
User logs in
Accesses saved brand kit (logo, colors)
Pre-filled settings speed up email creation
Generate → Refine → Copy
text


#### Template Selection Flow
User chooses pre-made scenario
"Flash Sale Announcement"
"New Product Launch"
"Event Invitation"
"Newsletter Update"
Scenario pre-fills prompt suggestions
User customizes and generates
text


---

## Features

### MVP (Phase 1) - Core Functionality

| Feature | Description | Priority |
|---------|-------------|----------|
| Text Prompt Input | Large text area for describing email content | P0 |
| Image Upload | Drag-and-drop upload for logo/product images | P0 |
| Color Scheme Picker | Visual swatches with 5-6 preset palettes | P0 |
| AI Generation | Connect to Claude/GPT API for HTML generation | P0 |
| Live Preview | Real-time preview of generated email | P0 |
| HTML Code Display | Syntax-highlighted code block | P0 |
| Copy to Clipboard | One-click copy functionality | P0 |
| Mailchimp Instructions | Step-by-step paste guide | P0 |
| Mobile Responsive UI | App works on tablets and phones | P1 |
| Basic Error Handling | User-friendly error messages | P1 |

### Phase 2 - Enhanced Experience

| Feature | Description | Priority |
|---------|-------------|----------|
| Chat-Based Refinement | Modify generated email via natural language | P0 |
| Custom Color Picker | Advanced color selection beyond presets | P1 |
| Mobile Preview Toggle | Switch between desktop/mobile email preview | P1 |
| Download HTML File | Export as .html file | P2 |
| Pre-made Scenarios | Template starting points for common use cases | P1 |
| Email Testing Checklist | Automated checks for best practices | P2 |

### Phase 3 - User Accounts & Persistence

| Feature | Description | Priority |
|---------|-------------|----------|
| User Authentication | Sign up / Login functionality | P0 |
| Brand Kit Saving | Save logo, colors, fonts for reuse | P0 |
| Email History | View and re-edit previous generations | P1 |
| Multiple Brand Kits | Support for agencies/multiple businesses | P2 |

### Phase 4 - Premium Features

| Feature | Description | Priority |
|---------|-------------|----------|
| A/B Variations | Generate multiple versions for testing | P1 |
| Advanced Templates | Premium template styles | P1 |
| Priority Generation | Faster AI response times | P2 |
| API Access | Programmatic access for developers | P3 |
| Team Accounts | Multi-user collaboration | P3 |

---

## Technical Architecture

### System Overview
┌─────────────────────────────────────────────────────────────────┐
│ CLIENT LAYER │
│ ┌───────────────────────────────────────────────────────────┐ │
│ │ Next.js Frontend │ │
│ │ - React Components (shadcn/ui) │ │
│ │ - Tailwind CSS Styling │ │
│ │ - Client-side State Management │ │
│ └───────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
│
▼
┌─────────────────────────────────────────────────────────────────┐
│ SERVER LAYER │
│ ┌───────────────────────────────────────────────────────────┐ │
│ │ Next.js API Routes │ │
│ │ - /api/generate → AI generation endpoint │ │
│ │ - /api/refine → Chat-based modifications │ │
│ │ - /api/upload → Image upload handler │ │
│ └───────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
│
▼
┌─────────────────────────────────────────────────────────────────┐
│ EXTERNAL SERVICES │
│ ┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐ │
│ │ Claude API │ │ Cloudinary │ │ Database │ │
│ │ (Anthropic) │ │ (Image Hosting) │ │ (Optional) │ │
│ │ │ │ │ │ │ │
│ │ - HTML Gen │ │ - Upload │ │ - User data │ │
│ │ - Refinement │ │ - Transform │ │ - Brand kits │ │
│ │ │ │ - CDN delivery │ │ - History │ │
│ └─────────────────┘ └─────────────────┘ └─────────────────┘ │
└─────────────────────────────────────────────────────────────────┘

text


### Technology Stack

#### Frontend
| Technology | Purpose | Justification |
|------------|---------|---------------|
| **Next.js 14** | React Framework | Full-stack capabilities, excellent DX, Vercel deployment |
| **React 18** | UI Library | Component-based architecture, large ecosystem |
| **Tailwind CSS** | Styling | Rapid development, consistent design |
| **shadcn/ui** | Component Library | Beautiful, accessible, customizable components |
| **TypeScript** | Language | Type safety, better developer experience |

#### Backend
| Technology | Purpose | Justification |
|------------|---------|---------------|
| **Next.js API Routes** | Server Endpoints | Unified codebase, serverless functions |
| **Claude API (Anthropic)** | AI Generation | High-quality output, reliable, good documentation |
| **Cloudinary** | Image Hosting | Generous free tier, CDN, image transformations |

#### Infrastructure
| Technology | Purpose | Justification |
|------------|---------|---------------|
| **Vercel** | Hosting | Native Next.js support, free tier, global CDN |
| **GitHub** | Version Control | Industry standard, CI/CD integration |

#### Database (Phase 3+)
| Technology | Purpose | Justification |
|------------|---------|---------------|
| **Supabase** or **PlanetScale** | User Data | Free tiers, easy setup, scalable |

### API Endpoints

#### POST /api/generate
Generate initial email HTML from user inputs.

**Request:**
```json
{
  "prompt": "20% off weekend sale for handmade candles",
  "images": [
    {
      "url": "https://res.cloudinary.com/xxx/logo.png",
      "type": "logo"
    },
    {
      "url": "https://res.cloudinary.com/xxx/product.jpg",
      "type": "product"
    }
  ],
  "colors": {
    "primary": "#FF6B6B",
    "secondary": "#4ECDC4",
    "background": "#FFFFFF",
    "text": "#333333"
  },
  "template": "promotional"
}
Response:

JSON

{
  "success": true,
  "html": "<!DOCTYPE html>...",
  "conversationId": "uuid-for-refinements"
}
POST /api/refine
Modify generated email based on user feedback.

Request:

JSON

{
  "conversationId": "uuid-from-generate",
  "currentHtml": "<!DOCTYPE html>...",
  "refinement": "Make the heading bigger and add a Shop Now button"
}
Response:

JSON

{
  "success": true,
  "html": "<!DOCTYPE html>..."
}
POST /api/upload
Handle image uploads to Cloudinary.

Request:

text

Content-Type: multipart/form-data
file: [binary image data]
Response:

JSON

{
  "success": true,
  "url": "https://res.cloudinary.com/xxx/image.png",
  "publicId": "folder/image"
}
UI/UX Guidelines
Design Principles
Simplicity First

Every feature must justify its existence
When in doubt, leave it out
Progressive disclosure for advanced options
Visual Over Technical

Show color swatches, not hex codes
Image thumbnails, not file paths
Live preview, not just code
Hand-Holding

Clear instructions at every step
Helpful placeholder text and examples
Contextual help tooltips
Trust Through Design

Clean, professional interface
Consistent spacing and typography
Polished micro-interactions
Language Guidelines
❌ Don't Say	✅ Do Say
"Configure inline CSS parameters"	"Choose your colors"
"Upload asset to CDN"	"Add your logo"
"Parse HTML output"	"Copy your email code"
"API rate limit exceeded"	"You've created a lot of emails! Try again in a few minutes."
"Error 500"	"Something went wrong. Please try again."
UI Component Specifications
Prompt Input
text

┌─────────────────────────────────────────────────────────────┐
│  What's your email about?                                   │
│  ┌───────────────────────────────────────────────────────┐  │
│  │                                                       │  │
│  │  Placeholder: "E.g., Announcing our spring sale      │  │
│  │  with 25% off all items this weekend..."             │  │
│  │                                                       │  │
│  │                                                       │  │
│  └───────────────────────────────────────────────────────┘  │
│  💡 Tip: Include details like discount amounts, dates,      │
│     and what you're promoting                               │
└─────────────────────────────────────────────────────────────┘
Image Upload
text

┌─────────────────────────────────────────────────────────────┐
│  Add your images (optional)                                 │
│                                                             │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐         │
│  │             │  │             │  │             │         │
│  │   + Logo    │  │  + Product  │  │   + Add     │         │
│  │             │  │    Image    │  │    More     │         │
│  │             │  │             │  │             │         │
│  └─────────────┘  └─────────────┘  └─────────────┘         │
│                                                             │
│  Drag & drop or click to upload • PNG, JPG up to 5MB       │
└─────────────────────────────────────────────────────────────┘
Color Scheme Picker
text

┌─────────────────────────────────────────────────────────────┐
│  Choose your brand colors                                   │
│                                                             │
│  Popular palettes:                                          │
│  ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐    │
│  │🔴🔵 │ │🟢🟡 │ │⚫⬜ │ │🟣🩷 │ │🟤🟠 │ │ 🎨  │    │
│  │Coral │ │Fresh │ │Mono  │ │Soft  │ │Warm  │ │Custom│    │
│  └──────┘ └──────┘ └──────┘ └──────┘ └──────┘ └──────┘    │
│    ✓                                                        │
└─────────────────────────────────────────────────────────────┘
Generated Output
text

┌─────────────────────────────────────────────────────────────┐
│  Your email is ready! 🎉                                    │
│                                                             │
│  ┌─────────────────────┐  ┌──────────────────────────────┐ │
│  │                     │  │ <!DOCTYPE html>              │ │
│  │   📧 PREVIEW        │  │ <html>                       │ │
│  │                     │  │   <head>                     │ │
│  │   [Live email       │  │     <style>...               │ │
│  │    preview          │  │   </head>                    │ │
│  │    rendered         │  │   <body>                     │ │
│  │    here]            │  │     <table>...               │ │
│  │                     │  │   </body>                    │ │
│  │                     │  │ </html>                      │ │
│  │                     │  │                              │ │
│  │  📱 Desktop | Mobile│  │  [Copy HTML Code]  📋       │ │
│  └─────────────────────┘  └──────────────────────────────┘ │
│                                                             │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ Want changes? Describe them here...                   │ │
│  │ E.g., "Make the button red" or "Add a footer"         │ │
│  └───────────────────────────────────────────────────────┘ │
│                                            [Update Email]   │
└─────────────────────────────────────────────────────────────┘
Mailchimp Instructions Modal
text

┌─────────────────────────────────────────────────────────────┐
│  📋 HTML Copied!                                    [X]     │
│                                                             │
│  Now paste it into Mailchimp:                               │
│                                                             │
│  1. Open Mailchimp and create a new campaign               │
│  2. Choose "Email" → "Regular"                              │
│  3. In the template step, select "Code your own"           │
│  4. Click "Paste in code"                                   │
│  5. Paste your HTML (Ctrl+V / Cmd+V)                       │
│  6. Click "Save and Close"                                  │
│                                                             │
│  ┌───────────────────────────────────────────────────────┐ │
│  │  ▶️  Watch 30-second tutorial                         │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
│                                        [Got it!]            │
└─────────────────────────────────────────────────────────────┘
AI Integration
Provider Selection
Recommended: Claude API (Anthropic)

Criteria	Claude	GPT-4
Output Quality	Excellent	Excellent
HTML Accuracy	Very Good	Good
Following Instructions	Excellent	Good
Pricing	Competitive	Higher
Rate Limits	Generous	More restrictive
System Prompt
text

You are an expert email HTML developer specializing in creating 
promotional emails for small businesses. Your task is to generate 
complete, production-ready HTML email code.

## REQUIREMENTS

### Compatibility
- Use table-based layouts ONLY (no flexbox, no grid)
- All CSS must be inline (no <style> blocks in body)
- Support for: Gmail, Outlook (2016+), Apple Mail, Yahoo Mail
- Mobile-responsive using media queries in <head>

### Structure
- Use proper DOCTYPE: <!DOCTYPE html>
- Include viewport meta tag
- Maximum width: 600px (email standard)
- Use web-safe fonts with fallbacks

### Best Practices
- All images must have alt text
- Include preheader text
- Buttons should be bulletproof (VML for Outlook)
- Use role="presentation" on layout tables
- Include unsubscribe placeholder: {{unsubscribe_link}}

### Style Guidelines
- Clean, professional design
- Adequate white space
- Clear visual hierarchy
- Prominent call-to-action button
- Mobile-friendly tap targets (min 44px)

## OUTPUT FORMAT
Return ONLY the complete HTML code, no explanations or markdown.
The code should be ready to copy-paste into Mailchimp.
User Prompt Template
text

Create a promotional email with the following details:

**Purpose:** {user_prompt}

**Images to include:**
{for each image}
- {image_type}: {image_url}
{end for}

**Brand Colors:**
- Primary: {primary_color}
- Secondary: {secondary_color}
- Background: {background_color}
- Text: {text_color}

**Template Style:** {template_type}

Generate the complete HTML email code.
Refinement Prompt Template
text

Here is the current email HTML:

```html
{current_html}
The user wants the following changes:
"{user_refinement_request}"

Apply these changes while maintaining:

Email client compatibility
Mobile responsiveness
Inline CSS
Table-based layout
Return ONLY the updated complete HTML code.

text


### Error Handling

| Scenario | User Message | Action |
|----------|--------------|--------|
| API timeout | "Generation is taking longer than expected. Please try again." | Retry with backoff |
| Rate limit | "You've been busy! Please wait a moment before generating another email." | Show cooldown timer |
| Invalid response | "Something went wrong. Please try again." | Log error, retry once |
| Content filtered | "We couldn't generate that email. Please try rephrasing your description." | Suggest modifications |

---

## Development Roadmap

### Phase 1: MVP (Weeks 1-5)

#### Week 1-2: Frontend Foundation
- [ ] Project setup (Next.js, Tailwind, shadcn/ui)
- [ ] Landing page design and implementation
- [ ] Input form components (prompt, image upload, color picker)
- [ ] Preview pane component
- [ ] HTML code display with syntax highlighting
- [ ] Copy to clipboard functionality
- [ ] Responsive design

#### Week 3: Backend & AI Integration
- [ ] API route setup (/api/generate)
- [ ] Claude API integration
- [ ] Prompt engineering and testing
- [ ] Image upload to Cloudinary
- [ ] Error handling

#### Week 4: Polish & Integration
- [ ] Connect frontend to backend
- [ ] Loading states and animations
- [ ] Mailchimp instructions modal
- [ ] Mobile responsiveness testing
- [ ] Cross-browser testing

#### Week 5: Testing & Launch
- [ ] User testing (5 small business owners)
- [ ] Bug fixes based on feedback
- [ ] Performance optimization
- [ ] Deploy to Vercel
- [ ] Analytics setup (Vercel Analytics or Plausible)

### Phase 2: Enhanced Experience (Weeks 6-8)

- [ ] Chat-based refinement (/api/refine)
- [ ] Conversation history within session
- [ ] Pre-made scenario templates
- [ ] Desktop/mobile preview toggle
- [ ] Email testing checklist
- [ ] Download HTML file option

### Phase 3: User Accounts (Weeks 9-12)

- [ ] Authentication (NextAuth.js or Clerk)
- [ ] Database setup (Supabase)
- [ ] User dashboard
- [ ] Brand kit saving
- [ ] Email history
- [ ] Usage tracking

### Phase 4: Monetization (Weeks 13-16)

- [ ] Stripe integration
- [ ] Subscription plans
- [ ] Usage limits enforcement
- [ ] Premium features
- [ ] Billing management

---

## Monetization Strategy

### Pricing Tiers

#### Free Tier
| Feature | Limit |
|---------|-------|
| Emails per month | 3 |
| Image uploads | 2 per email |
| Refinements per email | 2 |
| Watermark | Yes ("Made with [AppName]") |
| Brand kit | No |
| History | No |

#### Pro Tier ($19/month)
| Feature | Limit |
|---------|-------|
| Emails per month | Unlimited |
| Image uploads | 10 per email |
| Refinements per email | Unlimited |
| Watermark | No |
| Brand kits | 3 |
| History | 90 days |
| Priority generation | Yes |

#### Business Tier ($49/month)
| Feature | Limit |
|---------|-------|
| Everything in Pro | ✓ |
| Brand kits | Unlimited |
| History | Unlimited |
| Team members | 5 |
| A/B variations | Yes |
| API access | Yes |
| Priority support | Yes |

### Revenue Projections (Conservative)

| Month | Free Users | Pro Users | Business Users | MRR |
|-------|------------|-----------|----------------|-----|
| 3 | 500 | 10 | 0 | $190 |
| 6 | 2,000 | 50 | 5 | $1,195 |
| 12 | 10,000 | 200 | 20 | $4,780 |

---

## Success Metrics

### Key Performance Indicators (KPIs)

#### Acquisition
| Metric | Target (Month 1) | Target (Month 6) |
|--------|------------------|------------------|
| Website visitors | 1,000 | 10,000 |
| Sign-ups | 100 | 2,000 |
| Conversion rate | 10% | 20% |

#### Engagement
| Metric | Target |
|--------|--------|
| Emails generated per user | 2+ |
| Refinements per email | 1.5+ |
| Return rate (7-day) | 30% |
| Session duration | 5+ minutes |

#### Quality
| Metric | Target |
|--------|--------|
| Generation success rate | 95%+ |
| Copy-to-clipboard rate | 80%+ |
| User satisfaction (NPS) | 40+ |

#### Revenue (Post-monetization)
| Metric | Target |
|--------|--------|
| Free to paid conversion | 5% |
| Monthly churn rate | <5% |
| Customer lifetime value | $200+ |

---

## Risks and Mitigations

### Technical Risks

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| AI generates broken HTML | Medium | High | Extensive testing, HTML validation, fallback templates |
| Email renders poorly in Outlook | High | Medium | Test in Litmus/Email on Acid, Outlook-specific VML |
| API rate limits | Low | Medium | Implement queuing, caching, rate limiting |
| Image hosting costs | Low | Low | Cloudinary free tier, image compression |

### Business Risks

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Low user adoption | Medium | High | Pre-launch validation, content marketing |
| Users find it too complex | Medium | High | Extensive UX testing, simplify ruthlessly |
| Competition from Mailchimp | Medium | Medium | Focus on simplicity, niche positioning |
| AI API cost increases | Low | Medium | Multiple provider support, pricing buffer |

### Legal/Compliance Risks

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Generated content issues | Low | Medium | Content filtering, terms of service |
| GDPR compliance | Medium | High | Proper data handling, privacy policy |
| CAN-SPAM compliance | Low | Low | Include unsubscribe placeholders |

---

## Future Considerations

### Potential Features (Backlog)

- **Email sending integration**: Send test emails directly from app
- **ESP integrations**: Direct push to Mailchimp, Klaviyo, etc.
- **Template marketplace**: User-generated templates
- **AI subject line generator**: Suggest email subject lines
- **Analytics integration**: Track email performance
- **Multilingual support**: Generate emails in different languages
- **White-label solution**: B2B offering for agencies

### Potential Pivots

- **Focus on specific niche**: E.g., only e-commerce emails
- **B2B focus**: Target agencies and marketing teams
- **Platform expansion**: Generate landing pages, social posts
- **Integration-first**: Become a Mailchimp plugin

### Technology Evolution

- **Fine-tuned models**: Train custom model on email HTML
- **Visual editor**: AI-assisted drag-and-drop editor
- **Real-time collaboration**: Multiple users editing together

---

## Appendix

### A. Competitor Analysis

| Competitor | Strengths | Weaknesses | Our Advantage |
|------------|-----------|------------|---------------|
| Mailchimp Templates | Built-in, easy | Generic, limited | Custom AI generation |
| Stripo | Powerful editor | Complex for beginners | Simpler, prompt-based |
| BeeFree | Beautiful templates | Subscription required | Free tier, AI-powered |
| Postcards (Designmodo) | Professional results | Expensive, learning curve | No design skills needed |

### B. Email Client Compatibility Matrix

| Client | Market Share | Compatibility Notes |
|--------|--------------|---------------------|
| Apple Mail | 58% | Excellent, modern CSS |
| Gmail | 28% | Good, some CSS limitations |
| Outlook | 9% | Poor, needs VML for buttons |
| Yahoo Mail | 3% | Good, similar to Gmail |
| Others | 2% | Test case-by-case |

### C. Resources

- [Litmus Email Testing](https://litmus.com)
- [Can I Email](https://caniemail.com) - CSS support reference
- [Email on Acid](https://emailonacid.com)
- [Really Good Emails](https://reallygoodemails.com) - Inspiration
- [Mailchimp HTML Import Guide](https://mailchimp.com/help/import-html-template/)

---

## Document History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | [Current Date] | [Your Name] | Initial documentation |

---

*This is a living document. Update as the project evolves.*