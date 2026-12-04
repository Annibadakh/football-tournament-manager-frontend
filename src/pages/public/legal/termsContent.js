// Terms of use text (drafted for the owner's review before launch; not legal advice)
import { CONTACT_EMAIL } from "@/constants/common.constants";

export const TERMS_SUMMARY = `**In short:** use Maidaan fairly and honestly. Organizers run their own tournaments and are responsible for them, including entry fees and refunds. Scores entered by scorers are the tournament's record. We can block accounts that misuse the app. Questions: ${CONTACT_EMAIL}.`;

export const TERMS_SECTIONS = [
  {
    heading: "Agreeing to these terms",
    body: [
      "By creating an account or using Maidaan you agree to these terms and to our Privacy policy. If you're under 18, a parent or lawful guardian must agree on your behalf.",
    ],
  },
  {
    heading: "Your account",
    body: [
      [
        "Give your real name and your own email address and mobile number. One person, one account.",
        "Keep your password private. Organizers and admins also confirm each new sign-in with a code we email them; don't share it.",
        "You're responsible for what happens on your account. If you think someone else has used it, change your password and use **Log out of all devices**.",
        "After several wrong passwords we lock the account for a short time to protect it. Resetting your password unlocks it.",
      ],
    ],
  },
  {
    heading: "Organizers and tournaments",
    body: [
      [
        "Organizers are accounts created by Maidaan's admins. They create tournaments, set the rules, entry fees and limits, approve teams and publish fixtures.",
        "**The organizer runs the tournament, not Maidaan.** The organizer is responsible for the venue, the safety of players, the conduct of matches, prizes, and any decision to cancel or change the tournament.",
        "Organizers must describe their tournament honestly (dates, venue, fee, format, prizes) and follow the rule book they publish.",
      ],
    ],
  },
  {
    heading: "Teams and players",
    body: [
      [
        "Captains register teams and invite players. Adding a player confirms that they (or, for players under 18, their parent or guardian) agreed to be part of the squad.",
        "A player can be in only one team per tournament. Squads can be locked by the organizer.",
        "Players appear on public tournament pages with their name, photo and football record (see the Privacy policy).",
      ],
    ],
  },
  {
    heading: "Entry fees, payments and refunds",
    body: [
      [
        "Entry fees are set by the organizer. Online payments are processed by Razorpay, and a convenience fee shown before you pay is added to cover payment charges.",
        "Paying an entry fee secures a place only once the organizer confirms the team, as shown in the app.",
        "**Refunds are decided and paid by the organizer**, including when a tournament is cancelled or a team withdraws or is removed. Maidaan shows payments that are due for a refund but does not hold the money.",
        "Every payment gets a receipt you can download.",
      ],
    ],
  },
  {
    heading: "Scores, results and live streams",
    body: [
      [
        "Scorers chosen by the organizer enter goals, cards and results during matches. These become the tournament's official record; organizers and admins can correct mistakes, and corrections are logged.",
        "Live streams and replays are YouTube videos added by the tournament's media team. The person who adds a stream must have the right to show it.",
      ],
    ],
  },
  {
    heading: "Fair use",
    body: [
      "Don't:",
      [
        "create fake accounts, teams or tournaments, or pretend to be someone else;",
        "enter false scores or results, or tamper with another team's squad;",
        "upload photos or text that are offensive, hateful, sexual, or that you don't have the right to share;",
        "harass other players, officials or organizers;",
        "try to break, overload, scrape or get around the security of the app.",
      ],
      "We may remove content, block accounts or cancel tournaments that break these rules. A blocked person can write to us to ask why.",
    ],
  },
  {
    heading: "Deleting your account",
    body: [
      'You can ask to delete your account at any time from **Security → Delete my account**. An admin reviews the request, removes your personal data and emails you. Match results, goals and awards stay in tournament history as "Deleted player". Details are in the Privacy policy.',
    ],
  },
  {
    heading: "Our responsibility",
    body: [
      'We work hard to keep Maidaan available and accurate, but it\'s provided "as is": live scores can be delayed and the app can sometimes be unavailable. To the extent the law allows, Maidaan is not responsible for how tournaments are run, for injuries or losses at matches, or for disputes between organizers, teams and players. Nothing in these terms limits rights you have under Indian consumer law.',
    ],
  },
  {
    heading: "Changes and contact",
    body: [
      "If these terms change in a way that matters, we'll show the new version when you next sign in and ask you to accept it.",
      `These terms are governed by the laws of India. Questions or complaints: **${CONTACT_EMAIL}**.`,
    ],
  },
];
