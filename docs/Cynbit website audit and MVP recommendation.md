# Cynbit website audit and MVP recommendation

Prepared 22 December 2026 for the Full Stack Developer Intern assessment

## Verdict

**Build it, but reframe it.** Build a guided project brief that turns a plain-language business problem into a clear inquiry. Treat the service recommendation as a supporting output, not the main attraction.

- **Verified:** the contact form does not ask about goals, existing systems, budget or timeline, and I found no questionnaire or recommender on the pages checked.
- **Not verified:** that customers struggle to choose a service or describe their needs. There are no analytics or user interviews behind this yet.
- **Main challenge:** Cynbit offers only a few service groups, so choosing one is unlikely to be the hard part. Saying what you need is the more plausible difficulty.

## How this was checked

I read text summaries of the [home](https://www.cynbit.in/), [services](https://www.cynbit.in/services), [contact](https://www.cynbit.in/contact), [products](https://www.cynbit.in/products) and [case studies](https://www.cynbit.in/case-studies) pages, plus [one case study](https://www.cynbit.in/case-studies/sofiasa-erp-modernization). These were stored copies retrieved on 22 December.

I could **not** render the site, click through it, submit a form, view it on mobile, inspect its code or network traffic, or measure performance or accessibility. Anything about layout, validation or behaviour needs your own check in a browser.

## Website audit

### What the pages show

| Area | Observed on the site | What it may mean for a non-technical buyer (my reading) |
| --- | --- | --- |
| Home | Leads with AI automation. “Start discovery” goes to the contact page; “View work” goes to case studies | “Discovery” suggests a guided step, but the visitor gets a general form |
| Services | AI agents, software and cloud, digital marketing and SEO, plus a technology list. Home presents these as four pillars | Terms such as cognitive automation and distributed architectures describe solutions, not business problems |
| Service links | The home page’s service links all point to the same services page | The visitor has to find the relevant part alone |
| Contact form | Full name, email, company (optional), industry (optional), message | Short and easy, but the message box carries all the requirements |
| Contact options | Email, three phone numbers, address, a stated 24-hour response | Good alternatives that the prototype should keep visible |
| Case studies | 13 listed. The one opened reports outcome metrics | Useful proof, but not connected to a visitor’s own need |
| Products | TenantEase, Revio and Cynbit Studio, with a separate demo form | Some buyers may need a product, not a custom build |

### Current journey

1. Land on the home page and read about AI and engineering capabilities.
2. Open Services and work out which group matches the business problem.
3. Optionally browse case studies to find a similar one.
4. Select a call to action and reach the contact form.
5. Write the requirements unaided in one message box.
6. Wait for a reply, where the basics probably get asked (assumption).

The likely friction points are steps 2 and 5. Both are inferences from page content, not observed user behaviour.

### Smaller issues worth checking in a browser

- The products page demo button read “Request Studio Demo” although the form offers three products. It may change on selection.
- Product buttons link to `#inquiry`, but the reader found no element with that ID.
- Home cites 99.9% system stability while the case studies page cites 99.99% uptime. These may measure different things.

### Developer checks still to do (about 30 minutes)

- Run Lighthouse on the three assessment pages, mobile and desktop, and save the reports.
- Test at 360 px width and with the keyboard only.
- Inspect the contact form for labels, `required` attributes and error states. Do not send test inquiries to the real company.

## Does the problem exist?

**Plausible, not proven.** The missing structure is real; its cost to Cynbit is unknown. There is also a case against the feature:

- A five-field form is already low effort. A long questionnaire could lose people the form would have captured.
- Many buyers prefer to phone or email.
- Budget questions can put people off, especially when they have no idea of costs.

**A cheap test before building:** ask three non-technical people to imagine a business problem, find the right Cynbit service and write the inquiry. Note where they hesitate and what their message leaves out. This takes under an hour and gives your report real evidence, though only from a tiny sample.

## Existing functionality

I found no questionnaire, estimator, recommender or brief generator on the pages listed above. The closest things are the contact form, the product demo form with its product selector, and the “Start discovery” button. I did not check the blog, careers or internship pages.

The idea is not new in the wider market. Clutch has a [guided, AI-powered project brief](https://clutch.co/fast-project-brief), and WeblineIndia offers a [project discovery tool](https://weblineindia.com/tools/software-discovery-tool.html). Do not present it as novel. Its value is in fitting Cynbit’s own services, products and past work.

## Problem statement

> A business owner who knows their problem but not the technology has no guided way on Cynbit’s site to turn it into a clear request. The contact form leaves goals, current tools and timing to a blank message box, which may produce vague inquiries and extra follow-up.

## Proposed solution

**Cynbit Smart Project Discovery** is an optional path from “Start discovery”, next to the existing short form and never replacing it.

### Refinements that make it distinctive

1. **Start from problems, not services.** Offer choices like “We do too much by hand” or “Customers can’t find us online”.
2. **Show value before asking for contact details.** The visitor sees the brief first, then decides whether to send it.
3. **Allow “Not sure” everywhere.** Keep budget optional and in ranges. Show no price estimate, since I found no published pricing.
4. **Explain each recommendation.** For example: “Suggested because you re-type orders between two systems.”
5. **Point to products when they fit.** Reviews suggest Revio; rentals suggest TenantEase. Leave out Cynbit Studio, which is aimed at learners.
6. **Connect a relevant case study** as proof, using only what its page says.
7. **List open questions for the call** and let the visitor edit, copy or download the brief.

Non-technical users may also welcome the site’s existing promise of a 24-hour reply on the confirmation screen.

### Alternatives considered

| Option | Strength | Weakness | Decision |
| --- | --- | --- | --- |
| Add prompts to the contact form | Very cheap, little friction | Too small to show full-stack work | Mention in report as the baseline |
| Guided brief with rules | Predictable, explainable, testable | Rules need hand-written content | **Recommended** |
| AI chatbot | Handles free text | Cost, unpredictable advice, more to secure | Skip |
| Cost estimator | Attractive to buyers | Needs pricing data you don’t have | Skip |

## Business justification

These are expected benefits to test, not results.

| Benefit | For | How to measure after launch |
| --- | --- | --- |
| Easier to explain a need | Customer | Completion rate and time to complete |
| Clearer inquiries | Cynbit sales | Share of briefs with goal, current tools and timeline |
| Fewer clarification rounds | Both | Follow-up messages before the first call |
| Better routing | Cynbit | How often staff change the suggested service |
| More completed inquiries | Cynbit | Compare with the existing form; could go up or down |

## Recommended MVP

### Scope

- **Four short steps:** problem (pick up to two); current tools; who will use it, plus an optional description; timeline and optional budget.
- **Result:** suggested service or product, the reason, one related case study and an editable brief.
- **Submit:** name, email, optional company and a consent checkbox, then a reference number.
- **Backend:** `POST /api/briefs` with server-side validation, rate limiting, a spam honeypot and database storage.
- **Quality:** mobile layout, keyboard access, back button that keeps answers, clear error states.

**Out of scope:** AI generation, price estimates, user accounts, email or CRM integration, and an analytics dashboard.

### Technology

React, TypeScript and Vite for the front end; Node.js, Express and TypeScript for the API; hosted PostgreSQL. This is your stated stack, and the services page also lists TypeScript, React and PostgreSQL. Serve both from one deployment to avoid cross-origin setup. Free hosting can sleep when idle, so check the live link before submitting.

Label the prototype as an unofficial assessment concept, avoid copying Cynbit’s logo or page text, and use made-up test data.

### Time plan

| Work | Hours |
| --- | --- |
| Project setup and an early deployment | 1.0 |
| Questions, recommendation rules, case study mapping | 1.5 |
| Questionnaire interface | 3.0 |
| Result and brief screen | 1.5 |
| API, database and validation | 2.0 |
| Tests for rules and API | 0.75 |
| Mobile and accessibility pass | 0.75 |
| Technical report and README | 1.5 |
| **Total** | **12.0** |

The user test and browser checks add about 1.5 hours. If time runs short, drop download first, then the case study match. A protected admin list of briefs is a stretch goal of about one more hour.

Assuming the deadline is 2:48 AM IST on 24 December, you had about 32 hours at 7 PM on 22 December. Aim to submit on the evening of the 23rd.

### Done means

- A first-time user can finish on a phone in about three minutes (a target to test).
- A submitted brief is stored and returns a reference number.
- Invalid input is rejected by the server, not only the browser.
- The repository has small, meaningful commits and setup steps.
- The report states measured results only, plus limitations.

## Final recommendation

Proceed with the guided brief. Pitch it as **“helping customers explain their problem”**, not “helping them choose a service”. Keep the existing form as the quick route, use simple rules, and state openly that the need is a hypothesis you tested only lightly. That honesty, with a small and reliable build, should serve the assessment better than a larger AI feature.
