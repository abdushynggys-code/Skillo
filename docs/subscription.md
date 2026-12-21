# EnglishBoost subscription plan

Last updated: 21 December 2026

This is the living source of truth for EnglishBoost subscriptions. Update the feature status and decision log as the app changes. Do not connect payments or advertising until this plan is approved.

## Current product direction

The app is student-only for now. Tutor accounts, Classes, live classrooms, and the tutor homework scanner are unavailable. The earlier Free/Pro classroom rules below are deferred proposals, not current product behavior. No billing or advertising is connected.

Students can scan their own homework or notes to create a private study guide with similar practice questions and vocabulary. The current safety limit is **10 photo batches per student per UTC day**, with up to six photos per batch. Every attempt counts, including unreadable photos. This limit is separate from the earlier 200-scan Free/Pro proposal, which remains undecided.

## Status labels

- **Built**: available in the app now.
- **Planned**: agreed, but not implemented yet.
- **Coming soon**: visible in the app as an upcoming feature.
- **Decide later**: intentionally not final yet.

## Earlier product rules (deferred)

1. Free and Pro accounts can create unlimited classes.
2. Every class has a maximum of 30 students, regardless of plan.
3. Pro does not unlock more classes or more students.
4. A tutor must always be able to correct AI-generated assignments and lessons. Correcting AI mistakes is not a paid feature.
5. Free includes 200 AI homework scans. The allowance reset period will be confirmed before billing is built; the current recommendation is 200 each month.
6. Pro includes unlimited AI homework scans. Normal abuse and automated-use protection may still apply, but there should be no ordinary user-facing scan cap.
7. Independent students without a tutor will receive a Pro guided-AI retry experience.
8. Payments and ads will only be connected after the plan and the paid features are approved.

## Plan comparison

| Area | Free | Pro | Current status |
| --- | --- | --- | --- |
| Classes | Unlimited | Unlimited | **Paused:** Classes are unavailable in the student-only app |
| Students | Maximum 30 students in each class | Same as Free | **Paused:** class membership is unavailable |
| Student course | Full core course, normal results and standard retries | Full core course plus guided AI retry | Standard course is **Built**; guided AI retry is **Planned** |
| Student AI Help | 10 tutor-style questions per UTC day | Same while plans are undecided | **Built:** server-enforced daily allowance |
| Student self-scan | 10 photo batches per UTC day while plans are undecided | Same while plans are undecided | **Built:** private study guides and practice questions |
| Tutor homework scanner | 200 scans per allowance period | Unlimited | **Paused:** earlier plan is undecided |
| AI course recalculation | Included after a successful tutor scan | Included | **Paused** with the tutor scanner |
| Correct AI output | Tutor can edit generated assignments and lessons | Same as Free | **Paused** with tutor tools |
| Vocabulary from student scans | Included | Included | **Built:** useful words appear in each study guide |
| Live lessons | Included | Included; future premium enhancements can be decided later | **Paused** |
| Tutor personal training | Visible as a Pro preview | Included when released | **Paused** |
| Advertising | Possible Free ads after approval | No ads | **Decide later:** no ad provider or placement is connected |
| Billing | No payment required | Paid subscription | **Decide later:** no payment provider is connected |

## What counts as one AI scan

The current student scanner accepts a photo/camera batch of up to six images. One submitted batch counts as one daily attempt. For any future Free/Pro tutor scanner, choose one exact billing unit:

- One submitted photo batch.
- One learner assignment generated from a batch.
- One individual photo.

Recommended definition: **one submitted photo batch for one learner equals one scan**. This is still an open implementation decision; the Free allowance remains 200 regardless of the final counting rule.

## Pro guided AI retry for independent students

This feature is for a student learning without a connected tutor. It should help the student think again instead of immediately revealing the answer.

Proposed flow:

1. The student finishes a lesson or quiz.
2. Incorrect answers are collected into a short retry round at the end.
3. Before each retry, the student can request an AI hint.
4. The AI can provide a concept reminder, a small tip, or a similar example without directly giving the original answer.
5. The student answers a new or reshaped version of the question.
6. If the answer is still incorrect, the app gives a clear explanation and records the skill for future review.
7. The personal course uses those results when choosing later practice.

Free students keep ordinary answer feedback and standard retries. The personalized AI hints, tips, and reshaped retry questions are the Pro benefit.

Initial scope: independent students without a tutor. Whether tutor-connected students also receive this feature will be decided after testing.

## Tutor personal training

Show this feature as **Personal Tutor Training — Coming soon · Pro** until it is ready.

Possible training topics:

- Planning a focused lesson.
- Reviewing and correcting AI-generated work.
- Giving useful student feedback.
- Using scan results to adjust a student's course.
- Teaching a small group with mixed ability levels.

The Coming soon card must not start a payment or claim that the training is already available.

## Ads and payments rollout

### Stage 1 — Build and test the value

- Enforce the universal 30-student class limit.
- Add scan counting without blocking existing users during development.
- Build and test the guided AI retry.
- Finish the first version of Personal Tutor Training.
- Confirm the Free scan reset period and what counts as one scan.

### Stage 2 — Approve the final offer

- Review this document and lock the launch features.
- Choose the Pro price, trial length, and billing period.
- Decide whether Free accounts will show ads and approve every placement.
- Complete a privacy and safety review before showing ads to student accounts.
- Decide what happens when a Pro subscription expires or a payment fails.

### Stage 3 — Connect services

- Add the selected payment provider, checkout, cancellation, billing management, and secure subscription webhooks.
- Add server-checked plan entitlements; do not rely only on hidden buttons in the browser.
- Connect an ad provider only after placements are approved.
- Keep lessons, live sessions, answer checking, and guided retries free from disruptive ad interruptions.
- Test upgrades, downgrades, cancellations, failed payments, scan allowance resets, and restored access.

## Decisions still open

- Does the Free allowance reset monthly, yearly, or another way? Current recommendation: monthly.
- Does one scan mean a photo batch, a learner generation, or each photo?
- What is the final Pro price?
- Will Pro have a free trial?
- Which non-disruptive screens may contain Free-plan ads?
- Does guided AI retry later expand to students who are connected to a tutor?
- Which future analytics or live-lesson enhancements should become Pro features?

## Implementation tracker

| Work item | Status | Notes |
| --- | --- | --- |
| Student homework self-scan | Built | Up to six images per batch; creates a private study guide, practice questions, and vocabulary; 10 attempts per UTC day |
| Tutor homework photo/camera scanner | Paused | Earlier tutor flow is unavailable in the student-only app |
| Tutor assignment correction | Paused | Tutor tools are unavailable |
| Standard course retry | Built | Available after an incorrect course result |
| Personal Tutor Training card | Paused | Tutor tools are unavailable |
| Universal 30-student class cap | Paused | Classes are unavailable |
| Free/Pro account entitlements | Planned | No subscription tables or access checks exist yet |
| AI scan counting | Planned | Counting unit and reset period must be finalized first |
| Pro guided AI retry | Planned | Hints, tips, explanation, and reshaped retry questions |
| Advertising | Decide later | Provider and placements are not selected |
| Payments | Decide later | Provider, price, and billing rules are not selected |

## Decision log

- **31 October 2026:** Created the living Free/Pro plan.
- **31 October 2026:** Set unlimited classes for both plans and removed class-count and total-student-count differences.
- **31 October 2026:** Set one universal maximum of 30 students per class.
- **31 October 2026:** Set Free AI scanning to 200 and Pro AI scanning to unlimited; allowance period and counting unit remain to be confirmed.
- **31 October 2026:** Added a planned Pro guided-AI retry for independent students.
- **31 October 2026:** Deferred ads and payment integration until the plan and paid features are approved.
- **9 December 2026:** Added student AI Help with 10 questions per student per UTC day. This is an initial safety and cost limit, not a final Free/Pro entitlement.
- **21 December 2026:** Switched the active app to student-only and paused tutor, class, live classroom, and tutor scanner features. Added student self-scan with 10 photo-batch attempts per UTC day; Free/Pro scan entitlements remain undecided.
