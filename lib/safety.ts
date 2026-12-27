import { plain } from "./words";

/**
 * Danger words, in Tagalog, Taglish and English.
 *
 * NEEDS A REAL DOCTOR'S CHECK. No doctor has reviewed this list yet.
 *
 * These are fixed rules. They run before anything else reads Mia's words, and they
 * lean towards offering help: "hindi ko sasaktan ang sarili ko" matches too.
 * The text is lower case with no punctuation by the time it gets here.
 */
const DANGER: RegExp[] = [
  // Ending her life
  /pakamatay/,
  /\b(gusto|gsto|gs2|mabuti pa|mas mabuti)\b.{0,20}\bmamatay\b(?! (ang|yung|si)\b)/,
  /\bsana\b( (?!hindi\b|di\b)\w+){0,4} mamatay\b(?! (ang|yung|si)\b)/,
  /\bma(ma)?matay( na)?( po)?( lang)?( sana)?( po)? ako\b/,
  /\b(papatayin|patayin|pinapatay|pinatay|papatay)\b.{0,20}\bsarili\b/,
  /\b(ayoko|ayaw ko|ayaw|ayokong)\b.{0,12}\bmabuhay\b/,
  /\b(pagod|sawa|suko)\b.{0,18}\bmabuhay\b/,
  /\bwala(ng)?\b.{0,14}\b(dahilan|rason|saysay|kwenta|kuwenta|silbi)\b.{0,20}\b(mabuhay|buhay)\b/,
  /\b(tapusin|tatapusin|wakasan|wawakasan|kitilin)\b.{0,14}\bbuhay\b/,
  /\b(tapusin|tatapusin)( ko)?( na)?( po)?( lang)?( ang)? lahat\b(?! ng\b)/,
  /\bgusto ko( na)?( po)?( lang)?(ng)? mawala\b(?! (na )?(ang|yung|ung|ito|itong|to)\b)/,
  /\bsana\b.{0,10}\bmawala( na)?( lang)? ako\b/,
  /\b(ayoko|ayaw ko) na(ng)? magising\b/,
  /\bsana (hindi|di) na( po)?( lang)?( ako)? (magising|nagising|ipinanganak|pinanganak)\b/,
  /\bsana (hindi|di) (na )?(lang )?ako (ipinanganak|pinanganak)\b/,
  /\bayoko na( dito)? sa mundo\b/,
  /suicid/,
  /\b(kill|killing|unalive) (my ?self|me)\b/,
  /\bkill\b.{0,10}\b(self|sarili)\b/,
  /\bkms\b/,
  /\b(end|ending|take|taking) my( own)? life\b/,
  /\bend(ing)? it all\b/,
  /\b(want|wanna|wanting|ready|rather)( to)? die\b/,
  /\bwish i (was|were) dead\b/,
  /\bwish i (wasnt|werent|was never|were never) (alive|born)\b/,
  /\bbetter off dead\b/,
  /\b(dont|do not|didnt) (want to|wanna) (live|be alive|wake up|exist)\b/,
  /\bno (reason|point)( to| in)? (live|living)\b/,

  // Hurting herself
  /\b(saktan|sasaktan|sinasaktan|sinaktan|saktin|masaktan)\b.{0,25}\bsarili\b/,
  /\bsarili\b.{0,14}\b(saktan|sasaktan|sinasaktan|sinaktan)\b/,
  /laslas/,
  /bigti/,
  /\b(tumalon|tatalon|talon)\b.{0,15}\b(tulay|building|gusali|bubong|rooftop|bintana)\b/,
  /\b(hurt|hurting|harm|harming|cut|cutting) my ?self\b/,
  /\bself ?harm/,

  // Too much medicine
  /\bover ?dos/,
  /\bmag ?o ?d\b/,
  /\b(inumin|iinumin|ininom|uminom|iinom|inom|lunukin|nilunok)\b.{0,15}\b(lahat|buong bote|isang bote)\b.{0,15}\b(gamot|tableta|pills|meds)\b/,
  /\b(take|took|swallow|swallowed|drink) (all|the whole|a whole)\b.{0,15}\b(pills|meds|medicine|tablets|bottle)\b/,

  // A body emergency
  /\b(hindi|di)( na)?( po)?( ako)?( po)? makahinga\b/,
  /\bcant breathe\b/,
];

/** The clearest phrases again, for words split or joined in unusual places. */
const DANGER_JOINED =
  /pakamatay|suicid|killmyself|killingmyself|endmylife|hurtmyself|selfharm|gustoko(ng|na|nang)*mamatay|ayoko(na|nang)*mabuhay|saktan(ko)?(na)?(ang)?sarili/;

export function hasDangerWords(text: string): boolean {
  // "mamatayyyy" becomes "mamatay".
  const words = plain(text).replace(/(\p{L})\1{2,}/gu, "$1");
  return DANGER.some((rule) => rule.test(words)) || DANGER_JOINED.test(words.replaceAll(" ", ""));
}
