# LH Marketplace Lister

An Edge (or Chrome) extension that pulls vehicles from lynnwoodhonda.com and fills Facebook Marketplace's **Vehicle for sale** form: photos, details, and a description in Dat's style. It never clicks Publish. You look it over and publish it yourself.

## What's new in 1.35.33

- **Update photos + description together** on a live post: a button at the top of the Vehicle editor, in the card's ⋯ menu, and under More on the phone. Both go in with one save on Facebook; price and title stay the same. If either part fails, nothing is saved.

## What's new in 1.35.32

- Green "done" messages (Updated to version..., Imported..., Posted...) go away by themselves after about 8 seconds, and "Updated to version" no longer comes back when the page reloads. Problems stay until something replaces them.

## What's new in 1.35.31

- **Different cars aren't called duplicates.** A Civic Sedan Sport was taken for a live Civic Hatchback Sport, because body style and "Sport" were ignored when matching. Body style and trim now count, and a live post that belongs to another car in the app (its own VIN) is never a duplicate, even with the same name. Posting the same car twice still asks first.
- Re-list fresh and group posting use the same rule, so they can't pick a similar car's post.

## What's new in 1.35.30

- **Photo labels fixed.** The AI got every photo at once and lost track of which number was which (a side view called a detail, the road wheel called interior, half a steering wheel picked). Photos now go in groups of 8 with their number printed on the AI's copy, the AI says what it sees before labeling, and labels that contradict that are corrected. Skipped photos get a second try.
- **The best photo of each part is picked** (whole and sharp over cut off or blurry).
- Each photo shows what the AI thinks it is (Side, Wheel, Steering, Gauges...), so a wrong one is easy to spot.

## What's new in 1.35.29

- Closing a duplicate notice with × also clears "You already have this car."
- The auto renew line on the dashboard stays hidden until auto renew renews a car. Click it for the names, × to hide it until the next time.

## What's new in 1.35.28

- **Auto renew tells you what it did.** A notification on the PC names the cars it renewed; the dashboard shows "Auto renew on · 3 renewed today 10:04 AM" (click for the names); each renewed car's card says "Renewed 12/22", on the phone too; and the log lists them, or says nothing was ready.
- An auto renew that didn't finish (signed out, no answer) is tried again after 2 hours instead of the next day.

## What's new in 1.35.27

- **Duplicates are caught before importing.** The VIN in the link is checked first, so a car you already have is named right away ("Already posted: ... is live on Facebook since 12/18"), with Open it and Update it buttons. Links without a VIN are checked as soon as the dealer page is read, before photos, CARFAX and AI. With several links, the new cars import and the ones you have are skipped. Same on the phone.
- **Updating a car keeps its history** (posted date, Facebook post, groups, price changes). It used to be erased.
- **"The AI was busy" counts only the cars just imported,** not older ones.
- Syncs left waiting for a sign-in are cleared after 15 minutes.

## What's new in 1.35.26

- **Signed out of Facebook while you're away:** background syncs no longer pop up the sign-in page with nobody there. It opens once, when the PC is used again (in person or by remote desktop).
- **The phone app says so:** "Facebook signed out on your PC" shows at the top until it's signed in again.

## What's new in 1.35.25

- **Posted banner fixed** (the car's name was squeezed into the green check mark), and it shows only after the loading bar is full.
- **The loading bar is real while posting:** form, photos, groups, publishing, as the posting tab reports them.
- **The car's card shows as Active the moment it's posted** (PC and phone), marked "Just posted" until the next sync brings its Facebook details. That sync now starts 30 seconds after posting instead of 90.
- **Two cars with the same name are never mixed up.** Each live post belongs to one car. On 12/22 an older 2024 Civic Hatchback Sport that had left the website got the live one marked sold. A car is also not marked sold while another with the same name is still on the website, and old "missing" marks don't count as one of the two checks in a row.
- **Signed out of Facebook:** the login page comes to the front once, not at every sync. **One sync at a time**, also when several start together.
- **Faster writing:** the second AI model is asked after 5 seconds instead of 12.

## What's new in 1.35.24

- **History first, then features, on every car.** The AI used to open with a feature ("AWD gives you grip in the snow") before the owner and title history. The order is now fixed: history, certified warranty (if any), your notes and condition, then all features. A description that mixes it up is sent back to be fixed.

## What's new in 1.35.23

- **Faster posting.** Photos download while Facebook's form loads, buttons are noticed 3 times a second instead of once, the flat 4-second wait after uploads is now a check that nothing is still uploading, and the pauses between fields and group ticks are shorter (still random).
- **Faster group posting** ("Groups" on a live car, and Check groups): same treatment. The app also waits for the group list to finish drawing, so groups that load late aren't mistaken for "already in".
- **Time between cars is a setting** (Settings → Posting pace): Careful, 3 to 8 minutes (default, groups 5 to 10), or Faster, 2 to 4 minutes (groups 3 to 5).

## What's new in 1.35.22

- **Faster imports.** The dealer page and CARFAX are read as soon as their data is there instead of after every ad and tracker loads; the description is written while photos are sorted; with several links the next car's page is read ahead; an AI "market check" whose answer was no longer used is gone (one less AI call per car). A busy AI no longer holds the import for 20 seconds: the description is finished in the background.
- **Photo sorting can't freeze:** if the AI hasn't answered in 20 seconds, a second model is asked too.
- **Smoother dashboard.** Several background changes in a row redraw the cards once; a sync with nothing new doesn't redraw them; a Facebook sync doesn't close a price box or menu you have open.
- **CARFAX is read only once it's fully there,** so the warranty year isn't missed on a report that loads in pieces.

## What's new in 1.35.21

- **Certified cars: warranty right after the history.** The order is now history, Honda Certified / warranty, your notes, then the features. An AI description with the warranty after the features is sent back to be fixed.

## What's new in 1.35.20

- **Always 20 photos when the car has them.** One of each part first, then the best of the rest; extra steering wheel close-ups go in only when nothing else is left.
- **Faster "Rewrite with AI".** The AI uses its quick mode; if the best model hasn't answered in 12 seconds the next one is asked too and the first answer wins (a frozen model used to end in "signal timed out" after 2½ minutes). The CARFAX and the trim lookup run together, and a CARFAX read in the last 24 hours is reused (still read again if it failed or lacks the warranty date). The log shows how long each part took.

## What's new in 1.35.19

- **Features are checked before they're named.** The dealer page's "Equipped with features you'll love" box says "Leatherette Seats", "Parking Assist System" and has an "Audio & Navigation" heading, which the app read as leather seats, parking sensors and navigation. Now the dealer's own Key Features list is what counts, and the AI looks up the exact trim on the web; anything not confirmed is left out (the log says what). An AI description that names a feature the car's facts don't have is rejected and rewritten.
- **Smarter photo picks.** Each photo is labeled by the part it shows, and the post gets one of each: one steering wheel, one road wheel (an outside photo, not interior), gauges, screen, climate, shifter, cargo and so on, before second angles. Near-copies stay off.

## What's new in 1.35.18

- **Sold follows the dealer website.** Every hour from 8am to 8pm the app checks each live car's dealer page. A car missing on two checks in a row is marked sold on Facebook by itself. If it comes back on the website within two weeks, the post is marked available again.
- Safe by design: if many cars vanish at once (website down or changed), nothing is marked and the log says so; a car you put back to available yourself is left alone; cars imported without a dealer link aren't touched.
- Turn it off in Settings → Getting more views ("Mark cars sold on Facebook when they leave the dealer website").

## What's new in 1.35.17

- **Edit a live post, not just its description.** In the Vehicle editor, "Update post on Facebook" (next to Listing details) puts the title, miles, price, colors, body style, condition, fuel, transmission, clean title and the description on the live post. The title on Facebook is Year Make Model, so change the title in the Model and trim box (shown as you type). On the card's ⋯ menu: "Edit title, details and description".
- **On the phone:** Listing details now opens for live posts too, with "Save and update on Facebook".
- Only the fields Facebook offers are changed; a choice Facebook doesn't have (say a color) is skipped and named, and if the title, miles, price or description can't be typed nothing is saved.
- A car stays paired with its post after you change its title.

## What's new in 1.35.16

- **Missed "posted" signal recovered.** If Facebook posts a car but the app never hears back (the 2016 HR-V on 12/15), the next sync now sees the new post, marks the car posted with the groups ticked on its form, closes the leftover posting tab and lets the next car go.
- **No basic descriptions on fresh posts.** The AI gets 2½ minutes instead of 1 before giving up, and posting now waits for any description round already running instead of going ahead with the basic text.
- **"Search your listings" no longer reads the previous result** (it showed the Kona when looking for the HR-V); it waits for results that match the car.
- **Check groups is faster:** posts checked in the last 6 hours are skipped.
- **Automatic group posts skip groups the car went to when posted.**
- **Quieter sync:** a background sync that hiccups is retried by itself without a "Problem with sync: stuck" line, and gets a bit more time to load.

## What's new in 1.35.15

- **Group counts agree everywhere.** The card ("In 8 groups") and the group picker now count a post's groups the same way: a check on Facebook made after the car was posted is what counts; before such a check, the groups ticked when posting are added. (The picker had added those even after Facebook showed fewer, so it said 20 while the card said 8.) Same on the phone.
- **Count boxes are clickable:** Active, Not posted, Sold (and Pending) open that tab; click again to go back to All. The clicks box opens Performance.

## What's new in 1.35.14

- **Cleaner import area:** one card with the link box and Import on the first row, Honda Certified and More options under it, and the extra boxes (things to mention, CARFAX link, add by VIN) opening full width underneath, with no gaps.

## What's new in 1.35.13

- **Rewrite with AI reads the CARFAX again every time** (PC and phone), so the description uses the report's latest history and first date for the warranty year. If CARFAX can't be read, the last good copy is used and the log says why. The PC shows each step ("reading the CARFAX report…", "writing the description…").

## What's new in 1.35.12

- **Honda Certified checkbox** next to Import on the PC, in "Add a car" on the phone, and on each car (PC editor, and the phone's "Rewrite with AI" row). Ticked, the description says "Honda Certified Pre-Owned, with the Honda warranty up to YEAR!" (no "will be"), with YEAR 7 years from the first date on the CARFAX.
- **Rewrite re-reads the CARFAX** when it wasn't read before (like the Passport's, which failed on import), so the warranty year and history are filled in.

## What's new in 1.35.11

- **Warranty year:** always 7 years from the first date on the car's CARFAX. When the CARFAX couldn't be read, the line says "with the Honda warranty" without a year instead of guessing from the model year.
- **No copied warranty lines:** the AI had copied the example post's "warranty up to 2031" onto cars it doesn't apply to. A certified/warranty sentence now only appears when the app's draft has one, and a wrong year is rejected.
- **CARFAX "No window with id":** the hidden window the app reads in had just closed; it now opens a fresh one.

## What's new in 1.35.10

- **Fixed: descriptions cut off mid-sentence** (like the Odyssey's "Clean title and locally"). The AI's thinking used up the room for its answer, and a cut-off answer was used as is. It now gets much more room, a cut-off answer is never used (it tries again), and the app checks that a description ends with a full sentence.
- **Import:** when the dealer page reloads while it's being read ("Frame with ID 0 was removed"), the app reads it once more instead of failing.

## What's new in 1.35.9

- **Group posts in the small window:** when Facebook's window doesn't close after Post (Edge stops drawing a window that's covered), the app now looks again to see which groups the post is in, instead of reporting "still posting after 3 minutes". The small window also no longer gets covered by your window right away.
- **CARFAX:** CARFAX now shows a bot check ("Please enable JS and disable any ad blocker") to hidden tabs, so reports came back empty and the import said nothing. The app now reads the report in the small window when that happens, and every import says what happened with the CARFAX (read, no link yet, or couldn't be read).

## What's new in 1.35.8

- **Fixed: "List in more places is not offered"** in the new small window. Facebook draws two ⋯ buttons per listing (one for wide windows, one for narrow ones) and the app clicked the hidden one. It now clicks the one on screen (and tries the other if needed), and the window is wide enough for Facebook's normal layout. Still doesn't take focus.

## What's new in 1.35.7

- **Posting to groups (and Mark sold, Delete, Check groups) no longer takes over your browser.** Facebook only opens its ⋯ menu on screen, so these now run in their own small window in the corner that doesn't take focus: you keep typing and clicking where you are, and it closes by itself when done. (It still comes forward if Facebook asks you to log in.)

## What's new in 1.35.6

- **Sync with Facebook** no longer turns grey while a sync runs (the app syncs by itself when it opens). It shows "Syncing…" with a spinner, a click during a sync says it's already syncing, and a sync that seems stuck for 4 minutes can be started again.

## What's new in 1.35.5

- **Listing a post in more groups:** groups it's already in now show greyed out with "✓ Posted" (at the bottom of the list), are never picked again, and the button counts only new groups ("Post to 2 new groups"). That includes the groups ticked on Facebook's form when the car was first posted, which the picker used to miss, and names that differ only in capitals or spacing. On the phone and the PC.

## What's new in 1.35.4

- **Descriptions never comment on the miles.** No "low miles", "below average" or "only X miles"; the AI's text is rewritten if it does. (Cars written before this keep their text until you tap Rewrite.)
- **New groups show up by themselves.** Any group Facebook shows while the app posts, lists in groups or checks groups is added to Settings and the phone, and once a day, while you're away from the PC (8am to 9pm), the app re-reads your groups.
- **Phone (iPhone Duo):** the Cancel button on the live status stays clear of the clock bubble; unfolded and sideways, the app now recognizes the bubble too. The car page no longer jumps while you edit the description (it only redraws when something changed, and keeps what you're reading in place), and a swipe only closes it from the top edge.

## What's new in 1.35.3

- **The Pending tab is hidden** on the phone and the PC (and the PC's Pending count box). It comes back by itself only while a car is pending (for example one you marked pending on Facebook), so it never hides a car.

## What's new in 1.35.2

- **Sold cars are hidden from "All"** on the phone and the PC dashboard. They're still under the **Sold** tab.
- **Sold cars are out of the Vehicle editor list.** A car that sells while it's open in the editor closes there. Opening a sold car from the dashboard's Sold tab still works.

## What's new in 1.35.1

Tested on the PC (real extension, several pages at once) and on every iPhone Duo layout (folded, unfolded, sideways, light and dark, 150 cars). Fixes from that testing:

- **Several things at once no longer undo each other.** The PC app page, phone imports, the posting line, dealer price checks and phone sync each saved the whole car list, so two saves at nearly the same moment could lose a change (a car's "posted" status, a new import, a price). Saves now take turns and only change what they touched.
- **Import while another import runs:** the new links are lined up instead of ignored, the box clears right away for the next car, and links that fail are put back in the box.
- **Same car imported twice at once** (PC and phone): one car, not two.
- **Clicking Post twice** (or on the phone and the PC) no longer restarts a post that's halfway done. Cars already posted aren't lined up again, and a car deleted while waiting is skipped without using up a turn.
- **Two cars lined up at the same moment** both stay in the posting line.
- **Names with "&amp;"** (like the Golf R's "DCC &amp; Navigation") show and post as "&".
- **PC:** the More menu closes after a choice or a click elsewhere.
- **Phone, unfolded and turned sideways:** the filter tabs, sort button and the car's ✕ stay clear of the clock bubble.

## What's new in 1.35.0

A calmer, simpler look on both the phone and the PC, closer to an Apple app.

- **Phone:** the counts now sit in the filter tabs (no more four boxes under the clock bubble). Auto post, Auto renew, the PC requests and recent activity moved into Settings (⋯). A car shows one main button (Post, or Open on Facebook), Mark sold and Groups, and a **More** list for everything else. Description, rewrite and details fold into tidy rows. Sheets slide up and down smoothly and can be swiped down to close; tap the price to change it.
- **PC:** one link box and one Import button (notes, CARFAX and "no website link" are under More options). Sync with Facebook stays out front; the switches and the less common tools are in the **More** menu. Each car card shows its main buttons and a ⋯ menu. Settings open by section.
- **Vehicle editor:** a car closes in the editor once it's posted (it leaves the "Not posted" list), instead of staying open.

## What's new in 1.34.3

- **Removed: holding posts for busy Marketplace hours.** Posting now goes out right away (still one at a time at the safe pace), with no "post at the busy time?" question. Auto renew runs once a day between 9am and 7pm. Cars that were waiting for busy hours go out on the normal schedule after the update.
- **Phone: "Open on Facebook" opens the Facebook app directly**, without leaving a blank white page behind in the app.

## What's new in 1.34.2

- **Fixed: cars imported from the phone could vanish.** The phone's import ran in a hidden app page on the PC; the app page you had open kept its older car list and saved it back over the new one, and the cloud then deleted the car from your phone too. Every app page now takes in changes made by the others (and by the background), and the cloud only deletes a car you deleted on purpose. A car that goes missing from the list by accident is put back from the cloud.

## What's new in 1.34.1

- **Fixed: the posting form could reopen after a car posted.** Facebook shows your listings right after Publish; the app mistook that for "lost" and reopened the form. It now treats that page as done.
- **New cars no longer hide as Sold.** A car you never posted was sometimes paired with an old sold listing with a similar name and price (like a past Prius), so it showed as Sold instead of Not posted. Fixed on the PC and phone.
- **Imports show in the log** (started, finished, photos, AI or basic description, or why one failed).
- **iPhone Duo:** the buttons and pop-up close buttons stay clear of the clock and Wi-Fi bubble in the top-right corner.

## What's new in 1.34.0

- **Fresh imports get the finished AI description.** The description used to be written while the AI was also sorting photos, which used up the free Gemini per-minute allowance and quietly fell back to the basic version. Now it's written after the photos, retried once if the AI is busy, and any car still on the basic version is finished automatically within a few minutes, and before it's posted.
- **Phone app fits the iPhone Duo.** Folded, it's the usual phone layout. Unfolded, cars show three across and car details open as a centered window. Unfolded and sideways, the list stays on the left and the car you tap opens on the right, so you can flip between cars.

## What's new in 1.33.2

- **Signing back in takes three clicks.** Edge only lets a person pick a saved password from its list, so when Facebook asks for your password, clicking the "Facebook signed you out" notification now opens the exact Facebook tab that's waiting, with the password box selected. Click the box, pick your saved password, press Log in, and the job carries on in that tab.

## What's new in 1.33.1

- **Uses Edge's saved Facebook password.** If one-tap "Continue as" isn't offered, and Edge fills in your saved email and password on the login page, the app presses Log in. It only checks that Edge marked the boxes as filled; it never reads, stores or types the password. If Edge doesn't fill them (or Facebook asks for a code), you get the notification as before.

## What's new in 1.33.0

- **Logs back in by itself when it can.** If Facebook signs you out, any page the app opens presses Facebook's own one-tap "Continue as Dat" (the account saved in Edge) and carries on. The app still never reads, stores or types your password.
- **Tells you right away when it can't.** If Facebook wants your password, you get a Windows notification ("Facebook signed you out") and the dashboard warning at once, instead of syncs quietly failing for days. Click the notification, log in, and everything resumes by itself.

## What's new in 1.32.3

- **Posting after a Facebook login works.** If the posting tab lands anywhere but the vehicle form after you log in (Facebook's home page, or a "not found" page), the app sends it back to the form, up to twice, then tells you to click Post again.
- **Clicking Post again retries right away.** A car whose last try never published is no longer stuck at the back of the posting line: the old try is closed and the post starts now.
- The log now shows when each post starts.

## What's new in 1.32.2

- **Posts finish in the background.** The browser slows page timers in a background window to about one a minute, which stalled the group-ticking step until you opened the window. While Facebook is in the background, the app's pauses are now timed by the extension itself, which isn't slowed. The log shows how long the group step took.

## What's new in 1.32.1

- **Posting stays out of your way.** The Facebook window used for posting stays minimized and doesn't take focus from what you're doing, and when the post is done its tab closes and the window closes (or goes back down if another job is still running).
- **Loading bar while a car posts**, until it's published (green) or needs you (red message).
- The log now says when and why Facebook was brought to the front.

## What's new in 1.32.0

- **Loading bars.** Importing, adding and sorting photos, rewriting with AI, uploading photos, and every Facebook job (sync, mark sold, delete, groups, price) show a progress bar under the status line with the time so far. It follows real progress where the app knows it ("Vehicle 2 of 4", each import step), turns green when done, and disappears on an error.

## What's new in 1.31.4

- **Honest, believable descriptions.** The AI is told car buyers distrust hype: no "barely broken in", "like new", "mint" or "flawless", and no claims about condition or care unless your notes say so. Low miles are described with real numbers ("under half the usual miles for a 2021") instead of "super low".

## What's new in 1.31.3

- **Livelier AI descriptions.** The AI now leads with a hook (the best thing about this car), says what one or two features are like to live with (heated seats on a cold morning, CarPlay for maps and music), notes who the car suits, and mixes short and long sentences. More tired phrases are banned ("this vehicle", "features include", "loaded with"), and it still never invents facts.

## What's new in 1.31.2

- **No more repeat group posts.** The automatic group queue now sends a car only to the groups it isn't in yet, skips cars already in all your groups or no longer active, and drops anything that's been waiting more than a day.
- **A clear warning when syncing stops.** If background syncs fail 3 times in a row (signed out of Facebook, PC asleep), the dashboard says so once with "Open Facebook", and the log gets one line instead of one every 10 minutes.

## What's new in 1.31.1

- **Shorter log.** Each sync is one line, and routine syncs that found nothing new fold into a single line ("8:01 AM to 12:31 PM  Sync: 16 active, 0 pending, 20 sold (19 syncs, no change)"), so the log shows what you did and what went wrong.
- **No extra group pass.** When the groups go out with the post, the app no longer opens Facebook again afterwards for a couple of groups the form didn't offer; it names them in the log instead.

## What's new in 1.31.0

- **Groups go out with the post.** With "List new posts in my groups" on, auto publish ticks your chosen groups on Facebook's last page (after Next) and then clicks Publish, so one Publish posts to Marketplace and your groups together. Any chosen group the form doesn't show is still listed afterwards (when you step away from the PC), and groups the car is already in are skipped.

## What's new in 1.30.5

- **Group posts finish.** Facebook posts to each group in turn and keeps its window open while it works; the app used to give up after 30 seconds and close the tab, cutting the rest off. It now waits up to 3 minutes for Facebook to finish.

## What's new in 1.30.4

- **Delete selected.** Check cars that aren't posted (on the dashboard, or in the Vehicle editor's list) and click "Delete selected" to remove them from the app and your phone in one go. Cars on Facebook (live or sold) are never removed this way, so their history and stats stay.

## What's new in 1.30.3

- **Group messages tell the truth.** Facebook hides the groups a post is already in from "List in more places", which the app used to report as "not offered". Now it says "Listed in 1 new group (already in the other 18)", and only groups you've really left show as no longer offered.
- **Check groups on Facebook is right.** It now counts a group as "in" when Facebook hides it for that post, so each car's groups line fills in correctly.
- **Your group list never shrinks.** Syncing groups adds new ones and keeps the ones already known (one listing's window leaves out groups that listing is in).

## What's new in 1.30.2

- **No repeat group posts.** Listing a car in groups yourself takes it off the automatic queue, the queue skips cars already in groups, and groups that already have the post are never posted to again ("Listed in 3 new groups, already in 15").
- **Sync never takes over the screen** (it reads your listings directly), and a second sync request joins the one already running instead of starting another.
- **Stuck jobs are cleared** (PC asleep, tab closed), so they don't pile up or show as running.

## What's new in 1.30.1

- **Smoother AI descriptions.** The AI now rewrites the post as one flowing paragraph instead of lightly rewording the draft: your "Things to mention" notes are worked into real sentences ("it comes from a non-smoking, pet-free home") rather than listed. Rewording a note no longer throws the AI version away, choppy replies get sent back to the AI once to fix, and the example it learns from is your Civic post.

## What's new in 1.30.0

- **Paste a CARFAX link.** When the report isn't on the dealer page yet, paste the link (from CARFAX or your work app) in the CARFAX box when importing, or in the car's Vehicle history section ("Use this CARFAX"). The app reads it, ticks clean title when it says so, and rewrites the description with its good points. On the phone it's in Add a car and in the car's details.
- **Add a car that isn't on the website yet.** "No website link yet?" (PC) or "Not on the website yet?" (phone): type the VIN and the app looks up year, make, model, trim and drive (free NHTSA lookup), then add miles, price, your photos, CARFAX link and notes. When the car shows up on lynnwoodhonda.com, click "Add website link" in the editor; your photos, notes and CARFAX link stay.

## What's new in 1.29.1

- **Run many jobs at once without them colliding.** Jobs that need Facebook on screen (Delete, Mark sold/pending/available, List in groups, Check groups) now line up and run one after another. Hidden jobs (sync, price / photo / description edits) still run side by side.

## What's new in 1.29.0

- **No more repeat group posts.** Auto publish reported each new post twice, which queued the car for groups twice. Each post now counts once, and the group queue never holds the same car twice.
- **Automatic group posts don't take over your browser.** They wait until you've been away from the PC for 2 minutes, then run, then put you back on the tab you were on. Group posts you start yourself still run right away.

## What's new in 1.28.9

- **Delete, Mark sold/pending/available, List in groups and Check groups work again.** Facebook's "⋯" menu doesn't open in a minimized window, so these jobs now run in a normal Facebook tab for the few seconds they take; it closes and you're back in the app. Syncing and edits by listing number stay hidden.
- Fixed "full is not defined" after Check groups, Mark sold and Delete.

## What's new in 1.28.8

- **Copy log.** Next to Sync (and on every error message) a "Copy log" button copies what the app did with Facebook: each job, sync counts, errors, plus version and settings. Paste it into a message when something goes wrong.

## What's new in 1.28.7

- **Mark sold / pending / delete / groups find any listing.** The app types the car into Facebook's "Search your listings" box, so the listing shows up right away, even in the minimized window where only the first few draw.
- **Groups line comes from Facebook.** Each post shows "In groups" when Facebook says it's in at least one group; "Check groups on Facebook" fills in the names. Group-only posts (not on Marketplace) are labeled.

## What's new in 1.28.6

- **Sync no longer depends on the page being on screen.** It asks Facebook for your listings the same way the selling page does when you scroll (using your own sign-in in that tab), so the minimized window gets every active and pending listing plus the newest sold ones in a few seconds. If Facebook changes that, it falls back to reading the page.

## What's new in 1.28.5

- **Sync reads every active listing, fast.** Your selling page holds 200+ listings (mostly sold), loaded 10 at a time. Sync now uses Facebook's own filter (Available & in stock, Pending, Sold) to read all active and pending listings plus the newest sold ones, in about 20 seconds. Mark sold / pending / delete find listings the same way.

## What's new in 1.28.4

- **All your listings come in on Sync.** Facebook loads listings 10 at a time and only while the page is on screen, so a sync in the minimized window saw just the newest few. A Sync you start now brings the Facebook tab up for a moment until every listing has loaded; the first Sync each day is a full one. Background syncs still run hidden and only update what they see.

## What's new in 1.28.3

- **Sync works on the current listings page.** The Messenger chat panel's own tabs (All / Unread / Groups) made the app think it was on the tabbed listings page, so it found nothing. It now only looks at Active / Pending / Sold tabs.

## What's new in 1.28.2

- **Sync can't wipe your statuses anymore.** When Facebook's listings page hangs on its loading screen, the app reloads it once; if it still doesn't draw, you get a Try again message instead of "Synced 0 listings". An empty read never replaces what the app already knows.

## What's new in 1.28.1

- **Mark sold / pending / delete works again.** Facebook moved your listings back to `/marketplace/you/selling` and now redirects the newer address to Marketplace home, which left jobs waiting. The app opens whichever page Facebook is using, switches to the other one by itself if it gets redirected, and remembers which one worked.

## What's new in 1.28 (more views)

- **Performance tab.** Every live post's clicks per day (last 7 days), trend ↑/↓, a 2-week mini chart, days up and groups; average clicks/day per car; which groups go with the most clicks; first-photo test results; dealer price changes. Click history is saved every sync, so this gets more accurate each day.
- **Slow posts get flagged with one-tap fixes.** After 5+ days, a post well below your other cars shows "Slow". Fixes: **New first photo** (a different front shot goes first, on Facebook too; the app compares clicks/day after 3 days), **Things to mention** (rewrite and update the post), **List in groups**, and **Re-list fresh** (after 3 weeks up, once a month per car: takes the post down and posts it again as new). Also on the phone.
- **Busy hours.** New posts and renewals wait for when the most people browse (weekday evenings 5 to 9pm, weekends 10am to 8pm). Clicking Post at a slow time asks: post at the busy time, or right now.
- **Prices follow the dealer website.** Every 3 hours (8am to 8pm) each live car's dealer page is checked; when the website price changes, the app and the Facebook post change with it (a lower price also re-shows the post to people who saved it). A car that's gone from the website gets flagged "Not on the dealer website anymore. Sold?" with Mark sold. **Check dealer prices now** on the Performance tab.
- The AI learns from your best posts using real clicks per day.

## What's new in 1.27.2

- **No more leftover Facebook tabs.** Finished jobs close their tab reliably (the old timer could be cut off when the extension went idle), a car's posting tab closes a few seconds after "Posted complete", and every few minutes a clean-up closes any app tab whose work is over or was forgotten. Tabs that are still working, waiting for you to log in, or waiting for you to fix a post are left alone.
- **A post that needs you now says so.** If a field didn't fill and the post can't publish by itself, its Facebook window comes to the front and the app shows what's wrong, instead of leaving the tab sitting in the background.

## What's new in 1.27.1

- **Fixed: "Sort with AI" blanked phone photos.** Sorting dropped the link to photos that came from the phone (they live in your cloud storage), so they showed as empty boxes. Sorting now keeps them, and a car with blank photos shows **Recover photos**, which finds them again (from the import request that brought them in and the car's photo folder) and sorts them.
- **Front of the car first.** The AI now also tells which way each outside photo faces. The first photo is always a front view (front three-quarter preferred, never the back if a front shot exists), and the outside photos follow in walk-around order: front three-quarter, front, side, rear three-quarter, rear; then details, then interior.

## What's new in 1.27

- **No more Facebook tabs next to yours.** Everything the app does on Facebook, the dealer site and CARFAX now happens in one hidden (minimized) browser window. If Facebook needs you (log in, a security check), that window comes to the front, then hides again. Prefer something else? Settings → **Where the app works**: hidden window, a collapsed "LH working" tab group, or regular background tabs. (Posting in "review before publishing" mode still opens a normal tab so you can review it.)
- **Live sync.** The app now keeps itself in step with your Facebook listings: every 15 minutes between 8am and 9pm (Settings → **Keep in sync with Facebook**: 10, 15, 30, 60 minutes or off), plus a catch-up when you open the app and right after anything you change. A sale, price change or new post you make on Facebook itself shows up in the app and on the phone within that time.

## What's new in 1.25.2

- Every live post's box now shows its groups line ("In N groups ▾" or "Groups: none yet ▾"). Click it for the list, **Check on Facebook** for that one post, or **List in more groups**.

## What's new in 1.25.1

- **Smarter "same car" check.** A car only counts as already on Facebook (and only gets linked to a Facebook post on the dashboard) when the year, make and model words agree: a 2020 Accord **Hybrid Base** is no longer mistaken for a 2020 Accord **Sedan LX** just because the price was close. A shorter Facebook title (like "2022 Honda HR-V" for an HR-V EX-L) still matches when the price is close.
- **AI "high demand" errors** (Gemini busy) are retried a couple of times a few seconds apart before giving up.

## What's new in 1.25

- **Edit live posts' descriptions.** Change "Things to mention" on a car that's already on Facebook, click **Rewrite with AI**, and it offers to put the new description on the live post. **Update description on Facebook** (vehicle editor) pushes the current text anytime. On the phone: **Save, rewrite and update on Facebook** (Things to mention) and **Save and update on Facebook** (under the description). Only the description changes; photos, price and the rest stay as they are.

## What's new in 1.24

- **See which groups each post is in.** Boxes show "In N groups ▾"; click it for the list. **Check groups on Facebook** (dashboard bar) reads, for every active post, which groups Facebook shows it in, including ones you posted yourself (read only, nothing is posted). On the phone, each live car shows its groups with **Check groups on Facebook**.

## What's new in 1.23

- **Things to mention.** A second box under the import links (and on the phone's Add a car screen): write what the description must feature, like "new timing belt done, no smoke, no pets". It goes right after the "Recently arrived!" line and history, and the AI has to keep every one of them (if its version drops one, the app uses the draft that has them). Each car keeps its notes: change them in the vehicle editor ("Things to mention", then Rewrite with AI) or on the phone (Save and rewrite description).

## What's new in 1.22

- **Groups for posts already on Marketplace.** Every active post has **List in groups**: pick the groups for that post (your default groups are pre-checked; groups it's already in are shown and skipped), optionally save them as your defaults, and post. **List all in groups** (dashboard bar, and the phone menu) lines up every active post for your chosen groups, one car every 5 to 10 minutes. Boxes show "In N groups".
- **Groups on the phone.** Your synced group list and default picks are shared with the phone (pick in either place; the newest pick wins).

## What's new in 1.21

- **Use dealer website photos.** Once the dealer has real photos up, one tap swaps a car's photos (your own phone photos come off) for the dealer website photos, banner trimmed and sorted, and replaces the photos on the live Facebook post too. Dashboard box: **Use dealer photos**; vehicle editor: **Use dealer website photos**; phone: **Use dealer website photos** in the car's screen. If the dealer site still only has the generic catalog picture, it says so and changes nothing.

## What's new in 1.20 (Autopilot)

- **No more stuck "Working on Facebook…".** Every Facebook job (mark sold / pending / available, delete, price, photos, groups, sync, renew) is watched: a closed tab, a login page, or a page that stops responding (no sign of life for 90 seconds) ends it right away with a clear message and **Try again** / **Open Facebook** buttons. The phone shows the same reasons.
- **Autopilot (on by default, Settings → Autopilot).** A closed or frozen tab gets one fresh try by itself. If Facebook asks you to log in, the tab comes to the front, and the job carries on by itself the moment you're logged in (it presses Facebook's own one-tap "Continue as …" when Facebook offers it; your password is never stored or typed). A car's posting tab that gets closed by accident goes back in the posting line once; if Facebook asks you to log in mid-post, it goes back to the form and posts after you log in.

## What's new in 1.19.1

- **No more leftover duplicates.** When a sync reads the whole Active and Pending tabs on Facebook's new page, any old Active/Pending entry the app still had that isn't there anymore (a renamed title like "2011 Toyota Prius IV" → "2011 Toyota Prius Four IV", or a deleted listing) is removed instead of showing as a second box.

## What's new in 1.19

- **Facebook groups.** Settings → **Facebook groups** → **Sync my groups from Facebook** reads the groups Facebook offers in "List in more places" (nothing is posted). Check the ones to use (up to 20; 3 to 5 local car buy/sell groups is safer) and turn on **After a car posts, also list it in the groups checked below**. A few minutes after each car is published, the app lists it in those groups, one car at a time. Live cars also get a **List in groups** button on the dashboard and the phone.

## What's new in 1.18

- **Mark sold that really sticks.** On Facebook's new listings page a car could vanish from the Active tab for a moment while Facebook asked a follow-up question ("Who did you sell to?"), and the app took that as done before the question was answered. Now it answers the question, waits, and checks the car is actually under the Sold (or Pending / Active) tab before saying Done. The app also records the new status right away.
- **Sorting.** Dashboard and phone: live cars first (Active, then Pending), then cars waiting to post, then Sold. Inside each group, sort by Newest, Oldest, Price low/high, Most clicks, Lowest miles or Year. Your choice is remembered.

## What's new in 1.17.1

- **New posts show as Active.** A brand new listing can show a different word on Facebook's table for a while (for example "In review"); it now counts as Active instead of showing no status and no buttons. About a minute and a half after each post, the app quietly syncs in a background tab so the new listing shows up with its Facebook id.
- **Page width fix.** Long messages or links can no longer push the dashboard wider than the window (which cut off the right side).

## What's new in 1.17

- **Works with Facebook's new listings page.** Facebook moved "Your listings" to facebook.com/marketplace/seller/listings, a table with Active / Sold / Pending tabs. Sync now reads each tab (clicks come from the Clicks column), and Mark sold, Mark pending, Mark available, Delete, price changes and photo updates use the new "More actions" menu. The old page still works too.

## What's new in 1.16.2

- **No more "Odysseys are in high demand".** A popular model is never a reason on its own. The closing line only appears for super low miles for the year, or a car the market check found rare that also has low miles, and it's about those miles.

## What's new in 1.16.1

- **No "sells fast" / "hard to find" unless the miles are low for the year** (a 2012 CR-V with 50k, say). A popular model with normal or high miles just ends with its features.

## What's new in 1.16

- **Post does the whole thing.** Clicking **Post to Marketplace** (on the PC or the phone) now fills the form in a background tab and clicks Next and Publish by itself, then shows "Posted complete". If a must-have field (photos, price, colors…) doesn't fill, it stops and tells you which, so you can fix it and publish yourself. Turn off **When I click Post, fill in and publish by itself** in Settings to review before publishing. **Auto post** is still the separate switch that posts right after an import.

## What's new in 1.15

- **"Hard to find" only when it's true.** Each import runs a market check: Gemini looks up comparable cars for sale near Seattle (Google Search) and how fast the model sells, and only calls a car rare or in high demand when it really is, with a closing line that says why. Most cars now end without a scarcity line. Without AI, the line only appears for genuinely unusual cars (super low miles for the year, one-owner low miles, manuals, sought-after trims like Si, Type R, TRD). The check is kept for two weeks per car.

## What's new in 1.14.1

- **Dashboard layout fix.** Tall phone photos no longer stretch a car's box or push the page wider than the window; every photo fills the same 4:3 frame.

## What's new in 1.14

- **Posted complete.** When you click Publish on Facebook (or Auto post does), the app marks the car as posted and Facebook shows a "Posted complete" box with the car's name; the app shows the same message at the bottom right.
- **The car gets out of your way.** After **Post to Marketplace**, the app goes back to the dashboard, and the editor's "Not posted" list no longer shows cars already sent to Facebook (they're under "Posted or sent").

## What's new in 1.13.1

- **Description shape from Dat's Civic example.** "Recently arrived!" + the car, history (when CARFAX has it), "Comes equipped with ..." (the trim's best 3 or 4 features), then the warranty line. A Honda that just arrived (dealer page still shows the catalog picture), is up to 6 years old and under 80,000 miles gets "Will be reconditioned and Honda Certified Pre-Owned, with the Honda warranty up to 2031!" (7 years from the first sale date when CARFAX has it, otherwise from the model year). Already certified cars keep "Honda True Certified with warranty through 2031." Cars with neither still end with "... like this are getting harder to find!"

## What's new in 1.13

- **Your phone photos before importing.** On the phone, **＋** now opens **Add a car**: paste the link, add your own photos, and choose **Use only my photos**. They upload first and the PC imports the car with them.
- **Generic catalog photos detected automatically.** When the dealer site only has the stock catalog picture (new arrivals), the app knows: your photos replace it as soon as you add them (on the phone or PC), colors are read from your photos instead, and the car is never auto posted with only the catalog picture.
- **Correct drive type.** AWD was being picked up from other cars in the "Similar vehicles" strip. The drive type now comes from the car's own data on the page (for example FWD on a Civic Touring).
- **Features instead of filler.** No more "Pacific Northwest" or "making it a great…". The post now names the trim's 3 or 4 best features from the dealer's feature list, for example "This Touring comes with heated leather seats, a moonroof, navigation, and remote start." When the dealer page lists few features, the AI fills in the trim's standard ones.

## What's new in 1.12.1

- **Check for updates sees new versions right away.** It now asks GitHub directly instead of a link that can lag up to 5 minutes behind.

## What's new in 1.12

- **Colors read from the photos.** While it sorts photos, the AI now also picks the exterior and interior color from Facebook's list (light or dark grey seats become "Gray"). Interior uses what the AI sees first, since dealer interior names are often vague; exterior uses the dealer's paint name when it maps cleanly, otherwise the AI. Cars imported earlier get their colors read right before posting.
- **Auto post no longer hangs on a color box.** Both colors now count as must-have: if one can't be filled, Auto post stops right away and tells you which, instead of waiting on a greyed-out Next button. Dropdowns also get a second try if Facebook opens them empty.

## What's new in 1.11.1

- Descriptions no longer mention MPG.

## What's new in 1.11

- **Descriptions in Dat's own post shape.** Every post now follows his RDX post: "Recently arrived!" + the car + its biggest standout with real numbers (for example "only 62,472 miles (super low for a 2007)"), the CARFAX history line, "Well cared for ... making it a great ...", and "Clean, low-mileage Fits like this are getting harder to find!" With AI on, Gemini only lightly rewords that draft; if its version drops the miles, the warranty year, one owner or clean title, the app uses the draft instead.
- **Miles, MPG and all photos on the first import.** The dealer site adds the vehicle details with JavaScript after the page loads, so a fast background import sometimes missed them (no miles, 1 photo). The app now waits for them, also reads them straight from the page's HTML, and tries once more if anything is still missing.

## What's new in 1.10 (faster)

- **The PC hears phone requests right away.** The phone pings the PC through a live connection the moment you tap something, instead of waiting up to a minute for the PC's next check. The regular check now runs every 30 seconds as a backup.
- **Faster imports.** CARFAX and photo checks run at the same time, the description is written while photos are still being sorted, and fixed waits on the dealer page and CARFAX were replaced with quick checks.

## What's new in 1.9.1

- **Phone requests can't get stuck anymore.** If an import or other request stops before it finishes (the tab closed, Edge restarted, the extension updated), the PC marks it as stopped within a minute and the phone shows **Try again**. Imports also give up after 6 minutes and say which step they were stuck on, and every download and AI call now has a time limit.
- **Cancel and Try again on the phone.** Each request in the status box has **Cancel** while it's waiting or running, and **Try again** if it didn't work.
- Phone requests still go through even if another part of the sync hits an error.

## What's new in 1.9

- **Descriptions about this car, not any car.** The AI now leads with what's unusual about each vehicle: super low miles for its age (a 2007 Fit with 62k gets "about 3,200 miles a year when most cars do 12,000"), one owner, clean title with no accidents, clean condition, sold and serviced here, AWD, great MPG, a manual, CarPlay on an older car. Filler like "perfect for the Pacific Northwest" or "making it a great choice" is cut.
- **Better photo import from the phone.** Photos are read from the dealer page's full list in the dealer's order, so a background import no longer gets 2 photos or the wrong first photo.
- **Banner hidden on iPhone too.** The phone app now trims the Lynnwood Honda banner in previews (the PC already did). Facebook always gets the trimmed photos.
- **Refresh from dealer site** on the phone re-imports a car with the new photo and description rules.
- **Safe posting pace.** Cars post one at a time, 3 to 8 minutes apart, up to 5 new posts a day (change it in Settings). Extra cars wait in a posting line shown on the dashboard, with **Cancel line**. Facebook form filling also moves at a more human speed.
- **No double posts.** If a car is already Active or Pending on Facebook, the app skips it (on the PC you can choose to post anyway).
- **Gentler renewing.** At most 10 renewals per run, 6 to 15 seconds apart.

## What's new in 1.8.1 (phone app)

- **No more blinking.** The car boxes update in place instead of redrawing every refresh.
- **Live status.** A status box at the top shows what your PC is doing step by step (reading the dealer page, CARFAX, photos, writing the description, posting), then a ✓ or what went wrong.
- **Auto post and Auto renew switches on the phone.** They stay in step with the PC switches through your account; whichever you changed last wins.

## What's new in 1.8

- **Auto renew.** Turn on **Auto renew** on the dashboard and, once a day between 9am and 7pm, the extension opens Facebook's "Renew listings" screen in a background tab and renews every car listing that's ready (Facebook allows it about once a week per listing). Non-car listings, like parts, are left alone. **Renew now** does it right away, and the phone menu has **Ask PC to renew listings**. Edge needs to be open on the PC.
- **Shorter CPO line.** Certified cars now just say "Honda True Certified with warranty through 2031." (no miles or terms).

## What's new in 1.7

- **Learns from your best Facebook posts, including ones made before the app.** After each sync, the app reads the descriptions of your top three posts by clicks per day straight from Facebook (read only, in background tabs, nothing is changed) and the AI uses them as examples of what gets clicks. It re-reads them every two weeks. You can also click **Learn from my best posts** on the dashboard.

## What's new in 1.6

- **Update photos on live posts.** On the dashboard, a live car's box has **Update photos**; the vehicle editor has **Update photos on Facebook**. It replaces the photos on Facebook with the ones selected in the app, in your order, with the dealer banner trimmed. On the phone: open a car, **Edit photos** (tap to show or hide, ◀ Earlier, ★ First), **Save order**, then **Update photos on Facebook**. Works for cars that are in the app; listings you made before the app need importing first.
- **AI that learns what gets leads.** Descriptions now follow lead-focused rules (the first two or three lines carry the best selling points because that's all Facebook shows before "See more", buyer search words, no hype). The AI also studies your three best posts by clicks per day from your last Facebook sync, and any description you rewrote yourself. The editor shows which posts it learned from. Re-importing a car keeps your own rewrite.
- **Phone app doesn't zoom.** No pinch zoom, double tap zoom, or zooming in when you tap a text box.

## What's new in 1.5: the iPhone app

LH Lister for iPhone lives at **https://dattran9534.github.io/lh-marketplace-lister/**. Open it in Safari, tap Share, then **Add to Home Screen**. From the phone you can:

- See every car as a box, with Active / Pending / Sold / Not posted and clicks.
- Change prices, Mark sold / pending / available, Delete, and Post to Facebook.
- Take or pick photos and add them to a car. They show up on the PC and get posted with the car.
- Edit descriptions.
- Add a car by pasting a lynnwoodhonda.com link.

Anything that happens on Facebook is done by your PC: the phone sends the request, and the PC carries it out the next time Edge is open (the phone shows "PC online" or when it was last seen). Prices on cars that aren't on Facebook yet, photos and descriptions change right away.

### One time setup

1. In Supabase, open **SQL Editor**, paste everything from `cloud/setup.sql` (in the extension folder), and click **Run**.
2. In the PC app, open **Settings → Phone app**, paste the project URL and publishable key, enter your email and a password, and click **Create account**. Confirm the email Supabase sends, then click **Sign in**.
3. In Supabase, go to **Authentication → Sign In / Providers** and turn off **Allow new users to sign up**, so nobody else can make an account in your project.
4. On the iPhone, open the link above in Safari, sign in with the same email and password, then Share → **Add to Home Screen**.

The free Supabase plan includes 500 MB of data and 1 GB of photos. It pauses a project after 7 days with no use; if that ever happens, open supabase.com and click **Restore**.

## What's new in 1.4

- **Fixed: Mark sold and Delete.** The app now finds Facebook's confirm buttons even when other dialogs (chats, notifications) are open, answers Facebook's follow-up questions, and checks that the change really happened. If Facebook shows something unexpected, the box tells you what it said.
- **Fixed: Auto post.** It now clicks Next and Publish (Facebook labels those buttons twice, which the old version missed), and it starts by itself right after you import a car. It only stops if a must-have field (type, year, make, model, mileage, price, photos) didn't fill.
- **Works in the background.** Posting, price changes and Mark/Delete open Facebook in a tab behind the one you're on, so you can keep working. "Full sync" still opens in front for a moment because Facebook only loads older listings in a visible tab.
- **Auto refresh.** After a price change or Mark/Delete, the dashboard refreshes from Facebook by itself. If you edit a listing on Facebook directly, the dashboard picks up the change the next time you open your selling page.
- **Honda True Certified.** When the dealer page shows the Honda True Certified badge, the description says so, with Honda's 7 year/100,000 mile powertrain warranty and the date it runs to (7 years from the first sale date on the CARFAX).
- **Add your own photos.** In the vehicle editor, click "Add your photos" or drag photos onto the grid. To use iPhone photos on your PC, turn on iCloud Photos on the iPhone and install iCloud for Windows; your photos then show up in the "iCloud Photos" folder on the PC.

## What's new in 1.3

- **Dashboard home page.** Every car shows as a box: photo, price, miles, status (Not posted, Active, Pending, Sold), listed date and clicks, plus totals at the top.
- **Sync with Facebook.** Reads all your vehicle listings from your Facebook selling page and matches them to the cars in the app. Listings you made before the app show up too, marked "On Facebook only".
- **Change price** right on a box. If the car is live on Facebook, the new price is saved on Facebook too.
- **Mark sold, Mark pending, Mark available, Delete** for any Facebook listing, from its box. Delete always asks first.
- **Auto post switch.** When on, a listing publishes by itself right after it fills in, but only if every field filled without a problem. When off (the default), you review and publish yourself.
- **"Well serviced"** instead of a number of service records in descriptions.
- **First photo** is now the waterfront front three quarter shot.

### How the Facebook actions work

Sync, price changes and the Mark / Delete buttons open your Facebook selling page in a tab for a few seconds, click Facebook's own buttons (the same ones you'd click), then close the tab and bring you back. Stay logged in to Facebook in Edge. If Facebook changes its pages, the box tells you what didn't work.

## What's new in 1.2

- **Free AI.** Descriptions and photo sorting now run on Google Gemini's free tier.
- **Update now** only shows when there's actually a new version (top bar and Settings).

## What's new in 1.1

- **Post several at once.** Tick vehicles in the list and click **Post selected**. Each one opens in its own Facebook tab and fills itself.
- **Import a whole page.** Click the LH button on an inventory or search results page and it offers to import every vehicle on it.
- **AI descriptions.** Written in your voice, opening with your 📍 contact line. They use the dealer page plus the CARFAX report.
- **CARFAX, good news only.** The app reads the CARFAX report linked on the dealer page. Only positive facts go into the post (one owner, clean title, no accidents, service records, locally owned). Damage, extra owners and other negatives are left out, and the app shows you what was left out so you know before a buyer asks.
- **Photos sorted automatically.** AI labels each photo as exterior, detail, interior or other, then orders them exterior first. Engine bay, keys and papers go last.
- **Banner removed.** The Lynnwood Honda banner in the top right corner gets trimmed off any photo that has it.
- **Clean title box** ticks itself when CARFAX guarantees no title problems.
- **One-click updates** (see below).

## Install

1. Unzip `lh-marketplace-lister.zip` and copy its contents over your existing `lh-marketplace-lister` folder, replacing the old files. (Or unzip somewhere new.)
2. Go to `edge://extensions`, find **LH Marketplace Lister**, and click its **Reload** arrow. If you used a new folder, click **Load unpacked** and pick it instead.

Your saved vehicles and settings stay put. They live in Edge, not in the folder.

## Turn on AI (free)

AI writes the descriptions and sorts the photos. It uses Google Gemini's free tier, so it costs nothing.

1. Go to **aistudio.google.com**, sign in with a Google account, and click **Get API key**, then **Create API key**. No credit card needed.
2. In the app, open **Settings**, keep **AI provider** on **Google Gemini (free)**, paste the key, and click **Test**.

The free tier has a daily limit (reported around 500 requests a day for the model the app falls back to). Each car uses 2, so a normal day is well within it. If it ever runs out, the app uses its built-in writer until the limit resets at midnight Pacific.

Google says free tier requests may be used to improve its products and can be read by reviewers. The app only sends what you're about to post publicly anyway: the car's details, the positive CARFAX facts, and small copies of the photos.

Prefer Claude? Switch **AI provider** to **Anthropic Claude (paid)** and use a key from console.anthropic.com.

## One-click updates

When a new version is out, a blue bar appears at the top of the app. Click **Update now**:

- The first time, Edge asks you to pick a folder. Choose the `lh-marketplace-lister` folder you loaded (the one with `manifest.json`) and allow Edge to edit it.
- After that, updates download, install, and restart the extension by themselves. The app reopens when it's done.

You can also check by hand in **Settings → Updates**.

## Posting cars

1. On lynnwoodhonda.com, open a car (or the inventory page) and click the red **LH** button.
2. Click **Import the page I was on**. Or paste vehicle links into the box and click **Import**. Each car takes about 15 to 30 seconds while it reads the dealer page and CARFAX, checks photos, and writes the post.
3. Check photos, details, the history box and the description. **Rewrite with AI** gives you a fresh version.
4. Click **Post to Marketplace**, or tick several cars and click **Post selected**.
5. Each Facebook tab fills itself. The panel in the bottom right shows a check next to each field. Fix anything marked **!**, then click **Next** and **Publish**.
6. Back in the app, click **Mark as posted**.

## Settings

- **Opening line**: the first line of every description.
- **Remove the Lynnwood Honda banner**: on by default.
- **Default condition**: Excellent unless you change it.
- **Start filling as soon as Facebook opens**: on by default.
- **Fill the VIN on Facebook**: off by default. Facebook adds its own specs from a VIN, and in testing it showed the wrong engine size for a 2019 Pilot (1.5 instead of 3.5) with no way to edit it.
- **Fill the Location field**: off by default because Facebook already uses your location.

## Good to know

- Posting lots of listings in a few minutes can make Facebook slow you down. Five or six at a time is safer.
- Background tabs fill a bit slower because Edge saves power on tabs you're not looking at. Click into one if it seems stuck, or click **Autofill** in its panel.
- If Facebook changes its form, the panel shows which fields it couldn't fill so you can do those by hand.
