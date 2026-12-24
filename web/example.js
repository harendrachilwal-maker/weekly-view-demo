// Made-up demo data. Brightfern Studio, its people, apps and updates are all invented.
// Nothing here comes from a real Slack, task list or notes.
window.EXAMPLE = {
  company: "Brightfern Studio",
  note: "made-up demo",
  people: [
    { id: "aarav", name: "Aarav Mehta", role: "Senior engineer" },
    { id: "lena", name: "Lena Brooks", role: "Engineer" },
    { id: "ishaan", name: "Ishaan Verma", role: "Junior developer" },
    { id: "sofia", name: "Sofia Marin", role: "Designer" },
    { id: "tom", name: "Tom Okafor", role: "Marketing" }
  ],
  weeks: [
    {
      monday: "2026-12-21",
      label: "Mon Dec 21",
      updated: "Fri, 7:00 PM",
      needsYou: [
        { title: "Pick the Puddle Premium price", who: "sofia", since: "Wed",
          next: "Reply $2.99 or $3.99 a month in #pixels" },
        { title: "Approve the Driftnote 3.3 plan", who: "aarav", since: "Thu",
          next: "Read the one-page plan and reply “go” or your changes" }
      ],
      items: [
        { who: "aarav", status: "done", day: "Tue", text: "Entries now sync in under a second, down from four" },
        { who: "aarav", status: "done", day: "Thu", text: "Driftnote 3.2 is live on the App Store, with photo entries" },
        { who: "aarav", status: "blocked", day: "Wed", text: "Driftnote for Android is waiting for Google to verify the developer account" },
        { who: "aarav", status: "planned", text: "Start search across all entries for Driftnote 3.3" },
        { who: "lena", status: "done", day: "Wed", text: "Puddle reminders now stay quiet during sleep hours" },
        { who: "lena", status: "review", day: "Fri", text: "Puddle 1.8 is with Apple for review" },
        { who: "lena", status: "planned", text: "Release Puddle 1.8 as soon as Apple approves it" },
        { who: "ishaan", status: "done", day: "Mon", text: "Fixed the crash when opening Settings in dark mode" },
        { who: "ishaan", status: "review", day: "Thu", text: "Save a month of entries as a PDF, waiting for Aarav’s code review" },
        { who: "ishaan", status: "planned", text: "Let people pick the dates for the PDF" },
        { who: "sofia", status: "done", day: "Fri", text: "New Puddle weather icons, all 12, handed to Lena" },
        { who: "sofia", status: "planned", text: "Design the Puddle Premium screen once the price is set" },
        { who: "tom", status: "done", day: "Thu", text: "Holiday email sent to 18,400 people; 41% opened it" },
        { who: "tom", status: "planned", text: "Write a short getting-started guide for Driftnote" }
      ]
    },
    {
      monday: "2026-12-14",
      label: "Mon Dec 14",
      updated: "Fri, 7:00 PM",
      needsYou: [
        { title: "Sign off the holiday email", who: "tom", since: "Fri",
          next: "Read the draft and reply “OK” in #outreach" }
      ],
      items: [
        { who: "aarav", status: "done", day: "Wed", text: "Driftnote 3.2 sent to 120 beta testers" },
        { who: "aarav", status: "planned", text: "Ship Driftnote 3.2 to the App Store" },
        { who: "lena", status: "done", day: "Tue", text: "Puddle streaks now count correctly across time zones" },
        { who: "ishaan", status: "done", day: "Thu", text: "Removed the app’s unused old icons" },
        { who: "sofia", status: "done", day: "Mon", text: "Puddle weather icon sketches shared with the team" },
        { who: "sofia", status: "planned", text: "Final set of 12 icons" },
        { who: "tom", status: "done", day: "Fri", text: "Holiday email written and ready to send" }
      ]
    }
  ]
};
// Screen one of the demo: the week's messy team chat. Every message is invented.
// "keep" marks the messages the weekly view uses; the rest is noise. The founder is a made-up "Nia".
window.RAW = [
  { who: "tom",    ch: "#lounge", at: "Mon 9:12",  text: "morning all ☕ who took the good chair" },
  { who: "ishaan", ch: "#code",  at: "Mon 11:48", keep: true, text: "found it!! settings was crashing in dark mode bc of ONE missing colour 🤦 fixed + merged" },
  { who: "lena",   ch: "#lounge", at: "Mon 2:03",  text: "did the call move or am i alone in here" },
  { who: "sofia",  ch: "#pixels", at: "Tue 10:31", text: "ignore icons v2 pls. v2 was a mistake. v3 soon" },
  { who: "aarav",  ch: "#code",  at: "Tue 4:20",  keep: true, text: "sync is WAY faster now, was ~4 sec per entry and its under 1 now. shout if anything looks off" },
  { who: "lena",   ch: "#code",  at: "Tue 4:22",  text: "omg finally 🎉" },
  { who: "aarav",  ch: "#code",  at: "Wed 10:05", keep: true, text: "driftnote android still stuck 😩 google has to verify the dev account, nothing i can do til they reply" },
  { who: "tom",    ch: "#lounge", at: "Wed 1:15",  text: "cake in the kitchen 🍰" },
  { who: "ishaan", ch: "#lounge", at: "Wed 1:19",  text: "gone already??" },
  { who: "sofia",  ch: "#pixels", at: "Wed 2:31",  keep: true, text: "@Nia need a price for puddle premium before i can do the screen. 2.99 or 3.99 a month??" },
  { who: "lena",   ch: "#code",  at: "Wed 5:44",  keep: true, text: "puddle reminders dont go off while ppl are sleeping anymore, thats done" },
  { who: "tom",    ch: "#outreach", at: "Thu 11:02", keep: true, text: "holiday email went out!! 18,400 ppl, 41% opened 👀" },
  { who: "aarav",  ch: "#code",  at: "Thu 12:15", keep: true, text: "driftnote 3.2 is LIVE on the app store 🚀 photo entries and all" },
  { who: "sofia",  ch: "#code",  at: "Thu 12:16", text: "🚀🚀🚀" },
  { who: "ishaan", ch: "#code",  at: "Thu 3:09",  keep: true, text: "save-a-month-as-pdf is up, @Aarav can u review when ur free? picking the dates comes after" },
  { who: "aarav",  ch: "#code",  at: "Thu 6:40",  keep: true, text: "@Nia wrote up the 3.3 plan (1 page), mostly search across all entries. ok to start?" },
  { who: "lena",   ch: "#pixels", at: "Thu 7:02",  text: "sorry wrong channel" },
  { who: "tom",    ch: "#outreach", at: "Fri 9:40",  keep: true, text: "ppl keep asking how driftnote works lol. writing a short getting started guide next" },
  { who: "sofia",  ch: "#pixels", at: "Fri 10:20", keep: true, text: "ok FINAL final icons. all 12. files are with @Lena" },
  { who: "tom",    ch: "#lounge", at: "Fri 12:50", text: "anyone elses wifi dying" },
  { who: "sofia",  ch: "#lounge", at: "Fri 12:51", text: "mine 🙋‍♀️" },
  { who: "lena",   ch: "#code",  at: "Fri 4:55",  keep: true, text: "puddle 1.8 sent to apple, now we wait. pushing it out the min they say yes" }
];
