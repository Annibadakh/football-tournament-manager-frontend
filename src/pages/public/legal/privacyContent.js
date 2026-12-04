// Privacy policy text (drafted for the owner's review before launch; not legal advice).
// Written for India's Digital Personal Data Protection Act, 2023. Keep it in step with what the
// app actually collects and with the retention periods in the backend's nightly cleanup.
import { CONTACT_EMAIL } from "@/constants/common.constants";

export const PRIVACY_SUMMARY = `**In short:** we collect what we need to run football tournaments: your account details, your football record and payments for entry fees. Your football record is public; your email, mobile number and date of birth are not (only your age is shown). We don't sell your data or show ads based on what you do. You can see, correct or delete your data, and ask us anything at ${CONTACT_EMAIL}.`;

export const PRIVACY_SECTIONS = [
  {
    heading: "Who we are",
    body: [
      `Maidaan ("we", "us") is a platform for organising and following local football tournaments in India. We decide why and how your personal data is used, so under the Digital Personal Data Protection Act, 2023 (DPDP Act) we are the **Data Fiduciary**. You are the **Data Principal**.`,
      `Questions, requests and complaints about your data: **${CONTACT_EMAIL}**. We reply within 7 days and resolve requests within 30 days.`,
    ],
  },
  {
    heading: "What we collect",
    body: [
      [
        "**Account:** full name, email address, mobile number, password (stored only as a one-way hash, never readable by anyone), role and account status.",
        "**Profile (optional):** photo, date of birth, gender, city, bio and playing positions.",
        "**Football record:** teams and squads you join, matches you play, goals, assists, cards, Player of the Match and awards. Scorers and organizers record these during matches.",
        "**Payments:** entry fees paid online go through Razorpay. We keep the amount, status, Razorpay order and payment ids and the receipt. **We never see or store your card, UPI or bank details.** Offline payments recorded by an organizer keep the mode (cash, UPI, bank transfer) and a reference.",
        "**Security and usage:** sign-in times, the device type and browser, IP address, failed sign-in attempts and one-time codes. Organizers' and admins' actions are recorded in an audit log.",
        "**Messages:** in-app notifications and the emails we send you, and your email preferences.",
      ],
      "We don't collect Aadhaar, PAN, precise location, contacts or any sensitive data beyond what's listed.",
    ],
  },
  {
    heading: "Why we use it (purposes)",
    body: [
      [
        "To create and secure your account: sign-in, email verification, 2-step sign-in for organizers and admins, locking an account after repeated wrong passwords.",
        "To run tournaments: team registration, squads, invites, fixtures, live scores, standings, awards and receipts.",
        "To show public tournament pages: results, squads, top scorers and player profiles.",
        "To send you what you asked for or need: verification codes, invites, match and team updates (you can turn the optional ones off in your profile).",
        "To keep Maidaan safe and working: preventing abuse, fixing errors, and answering legal requests.",
      ],
      "We process your data on the basis of the consent you give when you create your account, and for the legitimate uses the DPDP Act allows (for example, keeping payment records the law requires). You can withdraw consent at any time by deleting your account (section 8); that doesn't affect what was done before.",
    ],
  },
  {
    heading: "What is public",
    body: [
      "Tournament pages are public so families and fans can follow them. For **verified players** this shows your name, photo, age, city, bio, playing positions and football record on squads, match pages, leaderboards and your player profile.",
      "**Never public:** your email address, mobile number, exact date of birth (only your age is shown), payment details and sign-in information. Organizers and staff of a tournament you join see what they need to run it, such as squad lists and team contacts.",
    ],
  },
  {
    heading: "Who we share it with",
    body: [
      "We don't sell or rent personal data, and we don't use it for advertising profiles. We share only what each service needs to work for us (our **Data Processors**):",
      [
        "**Amazon Web Services** (Mumbai region, India): hosting, database and photo storage.",
        "**Razorpay:** online payments for entry fees.",
        "**Our email provider:** sending codes, invites and updates.",
        "**Sentry:** error reports, so we can fix crashes (sign-in cookies, tokens and IP addresses are removed before sending).",
        "**Google (Places):** finding cities and grounds when you type a location. **YouTube:** live streams and replays are YouTube videos embedded on match pages; YouTube's own privacy policy applies when you play them.",
      ],
      "We may also share data when the law requires it, for example with a court or a government agency with legal authority.",
    ],
  },
  {
    heading: "Children",
    body: [
      "Many tournaments are for young players (U12, U14 and more). Under the DPDP Act anyone under 18 is a child. A child may use Maidaan only with the **consent of a parent or lawful guardian**, who creates the account or agrees to it being created, and can contact us to see, correct or delete the child's data.",
      "We don't track children's behaviour, show them targeted ads, or use their data in ways likely to harm them. Captains and organizers who add a young player to a squad confirm that the player's parent or guardian has agreed.",
    ],
  },
  {
    heading: "How long we keep it",
    body: [
      {
        table: {
          head: ["Data", "Kept for"],
          rows: [
            ["Your account and profile", "Until you delete your account"],
            ["Sign-in sessions", "30 days after they expire"],
            ["One-time codes (sign-in, verification, password reset)", "7 days"],
            ["Remembered devices (2-step sign-in)", "30 days, removed once expired"],
            ["Finished invites", "90 days"],
            ["Notifications", "90 days"],
            ["Organizer and admin audit log", "2 years"],
            ["Payments and receipts", "8 years (Indian accounting and tax law)"],
            ["Match results and events", "Kept: they are the tournament's record (see section 8)"],
          ],
        },
      },
    ],
  },
  {
    heading: "Your rights",
    body: [
      [
        "**Access:** see the personal data we hold about you; most of it is on your profile page. Ask us for a summary.",
        "**Correction:** edit your profile at any time, or ask us to correct anything you can't edit.",
        '**Deletion:** ask to delete your account from **Security → Delete my account**. An admin reviews the request (usually within 7 days). Your name, email, mobile number, photo, date of birth, city, bio, positions, notifications and sign-ins are removed. Match results, goals and awards stay so tournament history adds up, but they show as **"Deleted player"** and no longer link to you. Payment records stay for the period the law requires. We may have to wait until a tournament you organize or captain a team in has finished.',
        "**Grievances:** write to us first; if you're not satisfied you can complain to the **Data Protection Board of India**.",
        "**Nominate** someone to exercise these rights if you die or can't act for yourself, by writing to us.",
      ],
    ],
  },
  {
    heading: "Security",
    body: [
      "Data travels over HTTPS and is stored encrypted in India. Passwords are hashed, sessions expire and can be signed out everywhere, organizers and admins sign in with an emailed code, accounts lock after repeated wrong passwords, and admin actions are logged. Backups are encrypted.",
      "If a breach affects your data, we'll tell you and the Data Protection Board as the DPDP Act requires.",
    ],
  },
  {
    heading: "Cookies and storage",
    body: [
      'We use only what the app needs: a secure cookie that keeps you signed in, a cookie that remembers a trusted device if you tick "remember this device", and your browser\'s storage for preferences such as dark mode. No advertising or third-party tracking cookies.',
    ],
  },
  {
    heading: "Changes to this policy",
    body: [
      "If we change this policy in a way that matters, we'll show the new version when you next sign in and ask you to accept it before you continue.",
    ],
  },
];
