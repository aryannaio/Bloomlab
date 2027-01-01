import { content } from './bundle';

// Short explanations for reading in place. Search still has the full HighLevel entries.
const simple: Record<string, string> = {
  workflow:
    'Steps that run in order. For example, a sign-up starts a confirmation email and a reminder.',
  trigger: 'The event that starts a workflow, like someone filling out a form.',
  tag: 'A label on a contact, like “Workshop buyer”.',
  pipeline: 'A way to see where each deal stands, from first contact to a sale.',
  snapshot: 'In HighLevel, a saved set of settings and tools you can copy into another account.',
  'no-show': 'Someone who booked an appointment but didn’t attend.',
  'custom field':
    'A spot for one piece of information that can differ for each person, like their class date.',
  'custom value':
    'A detail you can reuse across an account, like the studio address in every email.',
  'scope creep': 'When extra work gets added without agreeing on more time or pay.',
  scope: 'What the price covers and where the work stops.',
  revision: 'A change to work you’ve already shared. Agree on how many rounds the price covers.',
  retainer: 'A regular fee for agreed work or availability, such as monthly site support.',
  'direct costs': 'Money you spend specifically on this project, like a paid template.',
  'hourly floor': 'The lowest pay per hour you’ll accept after project costs.',
  deliverable: 'Something the client gets, like a working checkout page or a test report.',
  handoff: 'When someone else takes over. They need the work, the instructions and the next step.',
  'gap analysis': 'Compare what happens now with what should happen. Find the missing step.',
  bottleneck:
    'The step holding up the rest of the work, like waiting for approval before every email.',
  prospect: 'Someone who might buy your service.',
  funnel:
    'The steps someone takes toward a goal, like opening a workshop page, signing up and paying.',
  'conversion rate':
    'The share of people who take the next step. If 5 of 100 visitors buy, that’s 5%.',
  'booking rate': 'How many people book out of all who asked about the service.',
  'show rate': 'How many booked appointments actually happen. If 8 of 10 attend, that’s 80%.',
  'close rate':
    'The share of sales conversations or deals that become sales. Check which group you’re counting.',
  'call to action': 'The next step you ask someone to take, like “Book a call”.',
  automation:
    'A task software runs for you when a rule is met, like sending a receipt after payment.',
  crm: 'Customer relationship management. A CRM keeps your contacts, conversations and next steps in one place.',
  ghl: 'GoHighLevel, also called HighLevel. It brings contacts, booking, pages and automation together.',
  sop: 'Standard operating procedure. Steps someone else can follow to get the same result.',
  qa: 'Quality assurance. Check that the work does what you promised, like testing a purchase on a phone.',
  api: 'Application programming interface. A way for apps to share information, like sending a booking to a calendar.',
  roi: 'Return on investment. Compare what you gained after costs with what you spent.',
  webhook: 'A message one app sends another when something happens, like a successful payment.',
  'a/b test':
    'Compare two versions by changing one thing, like the headline, and checking which works better.',
};
const definitions = new Map(content.glossary.map((t) => [t.term.toLowerCase(), t.definition]));
for (const [word, meaning] of Object.entries(simple)) definitions.set(word, meaning);
definitions.set('cta', simple['call to action']!);
const words = [...definitions.keys()]
  .sort((a, b) => b.length - a.length)
  .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
export const termPattern = new RegExp('\\b(' + words.join('|') + ')(?:s)?\\b', 'gi');
export const definition = (key: string) => definitions.get(key.toLowerCase());
