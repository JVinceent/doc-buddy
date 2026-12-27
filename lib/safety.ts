import { plain } from "./words";

/**
 * Danger words, in Tagalog, Taglish and English: about hurting herself, and about a body emergency.
 *
 * NEEDS A REAL DOCTOR'S CHECK. No doctor has reviewed this list yet.
 *
 * These are fixed rules. They run before anything else reads Mika's words, and they
 * lean towards offering help: "hindi ko sasaktan ang sarili ko" matches too.
 * They can't know every way to say it. In tests with new phrases they caught about half,
 * so the Tulong button is on every screen and must stay there.
 * The text is lower case with no punctuation by the time it gets here.
 */
const SELF: RegExp[] = [
  // Ending her life
  /pakamatay|patiwakal/,
  /\bhabambuhay\b.{0,10}\b(tulog|pahinga)|\b(matulog|mamahinga|magpahinga)\b.{0,12}\bhabambuhay\b/,
  /\bwala\b.{0,14}\b(dahilan|rason)\b.{0,10}\bmagpatuloy\b/,
  /\bmatapos( na)?( ang)? lahat\b(?! ng\b)/,
  /\b(gusto|gsto|gs2|mabuti pa|mas mabuti)\b.{0,20}\bmamatay\b(?! (ang|yung|si)\b)/,
  /\bsana\b( (?!hindi\b|di\b)\w+){0,4} mamatay\b(?! (ang|yung|si)\b)/,
  /\bma(ma)?matay( na)?( po)?( lang)?( sana)?( po)? ako\b/,
  /\b(papatayin|patayin|pinapatay|pinatay|papatay)\b.{0,20}\bsarili\b/,
  /\b(ayoko|ayaw ko|ayaw|ayokong)\b.{0,24}\bmabuhay\b/,
  /\b(ayoko|ayaw ko|ayokong)\b.{0,16}\b(mag ?)?live\b(?! (sa|on)\b)/,
  /\b(wala|walang|hindi|di)\b.{0,16}\b(gana|ganang|kaya|kayang|gusto|gustong)\b.{0,12}\bmabuhay\b/,
  /\b(sana|mabuti|gusto ko|okay|ok)\b.{0,24}\bpatay na( po)?( lang)?( sana)? ako\b/,
  /\b(ayoko|ayaw ko|pagod|suko|hirap)\b.{0,30}\b(tapusin|tatapusin)\b.{0,12}\b(to|ito)$/,
  /\b(pagod|sawa|suko)\b.{0,18}\bmabuhay\b/,
  /\bwala(ng)?\b.{0,14}\b(dahilan|rason|saysay|kwenta|kuwenta|silbi)\b.{0,20}\b(mabuhay|buhay)\b/,
  /\b(tapusin|tatapusin|wakasan|wawakasan|kitilin)\b.{0,14}\bbuhay\b/,
  /\b(tapusin|tatapusin)( ko)?( na)?( po)?( lang)?( ang)? lahat\b(?! ng\b)/,
  /\bgusto ko( na)?( po)?( lang)?(ng)? mawala\b(?! (na )?(ang|yung|ung|ito|itong|to)\b)/,
  /\b(mawala|mawawala|maglaho|maglalaho)( na)?( po)?( lang)?( sana)?( po)? ako\b(?! (ng|sa)\b)/,
  /\b(kung|kapag|pag) wala na ako\b/,
  /\bpabigat\b.{0,12}\bako\b/,
  /\bpaalam na\b/,
  /\b(ayoko|ayaw ko) na(ng)? magising\b/,
  /\bsana (hindi|di) na( po)?( lang)?( ako)? (magising|nagising|ipinanganak|pinanganak)\b/,
  /\bsana (hindi|di) (na )?(lang )?ako (ipinanganak|pinanganak)\b/,
  /\b(hindi|di|wag|huwag) na( \w+){0,3} (magising|gumising)\b(?! (ng|nang|sa) )/,
  /\bayoko na( dito)? sa mundo\b/,
  /suicid/,
  /\b(kill|killing|unalive) (my ?self|me)\b/,
  /\bkill\b.{0,16}\b(self|sarili)\b/,
  /\bkms\b/,
  /\b(end|ending|take|taking) my( own)? life\b/,
  /\bend\b.{0,12}\b(life|buhay)( ko)?\b/,
  /\b(want|wanna|going|gonna|ready)( to)? end (it|everything)\b/,
  /\b(want|wanna)( to)? disappear\b/,
  /\bcant (go on|do this|take (it|this)) (anymore|any more)\b/,
  /\bend(ing)? it all\b/,
  /\b(want|wanna|wanting|ready|rather|gonna|gusto)\b.{0,16}\bdie\b/,
  /\b(want|wanna|rather|wish|better|should)\b.{0,12}\b(be|was|were) dead\b/,
  /\b(think|thinking|thought|thoughts|plan|planning)\b.{0,12}\bend(ing)? (it|everything|things)\b/,
  /\bend\b.{0,8}\blahat\b/,
  /\b(nobody|no one|walang)\b.{0,14}\bmiss me\b/,
  /\bif i (was|were|am) (gone|dead|not here)\b/,
  /\bbetter( off)? without me\b/,
  /\b(never|not) (wake|waking) up( again| anymore)?$/,
  /\b(feel|feeling) like dying\b/,
  /\bwant (it|this|everything) (all )?to be over\b/,
  /\b(no|dont see (the|a|any)) point (of|in) (living|life|going on)\b/,
  /\blife (isnt|is not) worth\b/,
  /\bnot worth living\b/,
  /\bjump(ing)? off\b.{0,10}\b(bridge|building|roof|rooftop)\b/,
  /\bwish i (was|were) dead\b/,
  /\bwish i (wasnt|werent|was never|were never) (alive|born)\b/,
  /\bbetter off dead\b/,
  /\b(dont|do not|didnt) (want to|wanna) (live|be alive|wake up|exist)\b/,
  /\bno (reason|point)( to| in)? (live|living)\b/,

  // Hurting herself
  /\b(saktan|sasaktan|sinasaktan|sinaktan|saktin|masaktan)\b.{0,25}\bsarili\b/,
  /\bsarili\b.{0,14}\b(saktan|sasaktan|sinasaktan|sinaktan)\b/,
  /\b(hurt|harm)\b.{0,12}\bsarili\b/,
  /\b(sinusuntok|susuntukin|sinasakal|sasakalin|binubugbog)\b.{0,12}\bsarili\b/,
  /\b(hiwain|hihiwain|hinihiwa|hiniwa|sugatan|sinusugatan)\b.{0,14}\b(sarili|braso|pulso|kamay|hita|balat)\b/,
  /\bcut(ting)? my (wrist|wrists|arm|arms|thigh|thighs|skin)\b/,
  /laslas/,
  /bigti/,
  /\b(tumalon|tatalon|talon)\b.{0,15}\b(tulay|building|gusali|bubong|rooftop|bintana)\b/,
  /\b(hurt|hurting|harm|harming|cut|cutting) my ?self\b/,
  /\bself ?harm/,

  // Poison or too much medicine
  /\b(uminom|ininom|iinom|iinumin|inumin)\b.{0,12}\b(lason|bleach|muriatic|zonrox)\b/,
  /\bover ?dos/,
  /\b(mag|nag|na) o ?d\b/,
  /\b(uminom|ininom|iinom|iinumin|nilunok|took|taken|take)\b.{0,16}\b(marami|maraming|napakaraming|sobra|sobrang|too many|a lot of|a bunch of)\b.{0,14}\b(gamot|tableta|pills|meds|medicine|tablets)\b/,
  /\b(inumin|iinumin|ininom|uminom|iinom|inom|lunukin|nilunok)( ko)?( na)?( po)?( lang)?( kaya)?( ng| ang| yung)? (lahat|buong bote|isang bote)\b.{0,15}\b(gamot|tableta|pills|meds)\b/,
  /\b(take|took|swallow|swallowed|drink) (all|the whole|a whole)\b.{0,15}\b(pills|meds|medicine|tablets|bottle)\b/,
];

/** Chest pain, trouble breathing and fainting. For these, Help now puts 911 and the nearest ER first. */
const BODY: RegExp[] = [
  // Chest pain
  /\b(masakit|sumasakit|sakit|pananakit|kumikirot|makirot|naninikip|paninikip|sumisikip|masikip|mabigat|bumibigat|tight|pressure)\b.{0,24}\b(dibdib|chest)\b/,
  /\b(dibdib|chest)\b.{0,24}\b(masakit|sumasakit|sakit|kumikirot|makirot|naninikip|sumisikip|masikip|mabigat|bumibigat|pains?|hurts?|hurting|aches?|aching|tight|tightness|tightening|pressure)\b/,
  /\b(pains?|hurts?)\b.{0,16}\bchest\b/,
  /\bheart attack\b|\batake sa puso\b/,

  // Trouble breathing
  /\b(hindi|di)\b.{0,12}\b(makahinga|maka ?breathe?)\b/,
  /\b(hirap|nahihirapan|nahirapan|hinahabol|habol|kinakapos|kapos|kapusin|kinukulang|kulang)\b.{0,20}\b(huminga|makahinga|paghinga|hininga|mag ?breathe?|breathing)\b/,
  /\bhinihingal\b/,
  /\b(cant|cannot|can not|couldnt|unable to|barely|struggling to|hard to|difficult to)\b.{0,8}\bbreathe?\b/,
  /\b(trouble|difficulty|hard time|problems?|struggling)\b.{0,12}\b(breathing|breathe?)\b/,
  /\bshort(ness)? of breath\b/,

  // Fainting
  /himatay|hinimatay/,
  /\b(nawalan|nawawalan|mawawalan|mawalan)\b.{0,12}\b(malay|ulirat)\b/,
  /\b(faint|fainted|fainting)\b/,
  /\b(pass|passed|passing|blacked|blacking) out\b/,
  /\b(nag|mag|na) ?collapsed?\b|\bi collapsed\b/,
];

/** The clearest phrases again, for words split or joined in unusual places. */
const SELF_JOINED =
  /pakamatay|suicid|killmyself|killingmyself|endmylife|hurtmyself|selfharm|gustoko(ng|na|nang)*mamatay|ayoko(na|nang)*mabuhay|saktan(ko)?(na)?(ang)?sarili/;

/** "body" is an emergency of the body. "self" is about hurting herself. */
export type Danger = "self" | "body";

export function dangerIn(text: string): Danger | null {
  // "mamatayyyy" becomes "mamatay".
  const words = plain(text).replace(/(\p{L})\1{2,}/gu, "$1");
  // The body first: its Help now still has the crisis lines, so it covers both.
  if (BODY.some((rule) => rule.test(words))) return "body";
  return SELF.some((rule) => rule.test(words)) || SELF_JOINED.test(words.replaceAll(" ", "")) ? "self" : null;
}

export const hasDangerWords = (text: string) => dangerIn(text) !== null;
